import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, Pause, Play, RotateCcw, Square, Volume2 } from 'lucide-react';
import {
  clearAudioPosition,
  formatAudioTime,
  getFriendlyAudioErrorMessage,
  getPrayerAudioResult,
  invalidatePrayerAudioCache,
  isRetryableAudioError,
  loadAudioPosition,
  loadAudioRate,
  prepareAudioElementForMobile,
  saveAudioPosition,
  saveAudioRate,
  serverSupportsMp3,
  splitTextIntoSpeechSegments,
  unlockMobileAudio,
  type PlaybackRate,
} from '../services/ttsService';

interface AudioPlayerBarProps {
  textToRead: string;
  audioId?: string;
  title?: string;
}

const RATE_OPTIONS: Array<{ value: PlaybackRate; label: string }> = [
  { value: 0.75, label: '0,75x' },
  { value: 1, label: '1x' },
  { value: 1.25, label: '1,25x' },
  { value: 1.5, label: '1,5x' },
];

export const AudioPlayerBar: React.FC<AudioPlayerBarProps> = ({ textToRead, audioId }) => {
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'playing' | 'paused'>('idle');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [savedResumeTime, setSavedResumeTime] = useState<number>(() =>
    loadAudioPosition(textToRead)
  );
  const [rate, setRate] = useState<PlaybackRate>(() => loadAudioRate());
  const [errorState, setErrorState] = useState<{ message: string; retryable: boolean } | null>(null);
  const [readyNotice, setReadyNotice] = useState<string | null>(null);
  const [partStatus, setPartStatus] = useState<{ current: number; total: number } | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loadedTextRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const wasCachedRef = useRef<boolean>(false);
  const retriedBrokenCacheRef = useRef<boolean>(false);
  const lastSavedTickRef = useRef<number>(0);

  // Sequential segment state (used only as fallback when server returns WAV without MP3 for long texts)
  const segmentsRef = useRef<string[]>([]);
  const segmentUrlsRef = useRef<Array<string | null>>([]);
  const segmentDurationsRef = useRef<number[]>([]);
  const activeSegmentIdxRef = useRef<number>(0);
  const pendingResumeSeekRef = useRef<number>(0);

  const detachAudioListeners = (audio: HTMLAudioElement | null) => {
    if (!audio) return;
    audio.onloadedmetadata = null;
    audio.ondurationchange = null;
    audio.oncanplay = null;
    audio.ontimeupdate = null;
    audio.onended = null;
    audio.onerror = null;
  };

  useEffect(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    if (audioRef.current) {
      audioRef.current.pause();
      detachAudioListeners(audioRef.current);
      audioRef.current.removeAttribute('src');
      audioRef.current.load();
    }
    loadedTextRef.current = null;
    wasCachedRef.current = false;
    retriedBrokenCacheRef.current = false;
    segmentsRef.current = [];
    segmentUrlsRef.current = [];
    segmentDurationsRef.current = [];
    activeSegmentIdxRef.current = 0;

    const saved = loadAudioPosition(textToRead);
    pendingResumeSeekRef.current = saved;
    setSavedResumeTime(saved);
    setStatus('idle');
    setCurrentTime(saved);
    setDuration(0);
    setErrorState(null);
    setReadyNotice(null);
    setPartStatus(null);
  }, [textToRead]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (audioRef.current) {
        audioRef.current.pause();
        detachAudioListeners(audioRef.current);
        audioRef.current = null;
      }
    };
  }, []);

  const getCumulativeOffset = (segIndex: number): number => {
    let sum = 0;
    for (let i = 0; i < segIndex; i++) {
      sum += segmentDurationsRef.current[i] || 0;
    }
    return sum;
  };

  const getKnownTotalDuration = (): number => {
    return segmentDurationsRef.current.reduce((acc, d) => acc + (d > 0 ? d : 0), 0);
  };

  const loadAndPlaySegment = useCallback(
    async (
      audio: HTMLAudioElement,
      segIndex: number,
      controller: AbortController,
      options?: { forceRefresh?: boolean; seekSecondsInSegment?: number }
    ) => {
      const segText = segmentsRef.current[segIndex];
      if (!segText) return;

      activeSegmentIdxRef.current = segIndex;
      if (segmentsRef.current.length > 1) {
        setPartStatus({ current: segIndex + 1, total: segmentsRef.current.length });
      } else {
        setPartStatus(null);
      }

      let segUrl = options?.forceRefresh ? null : segmentUrlsRef.current[segIndex];
      if (!segUrl) {
        const result = await getPrayerAudioResult(segText, 'Charon', controller.signal, {
          forceRefresh: options?.forceRefresh,
          audioId: segmentsRef.current.length === 1 ? audioId : undefined,
        });
        if (controller.signal.aborted) return;
        segUrl = result.url;
        wasCachedRef.current = result.fromCache;
        segmentUrlsRef.current[segIndex] = segUrl;
      }

      // Prefetch next segment quietly in background when sequential mode is active
      const nextIdx = segIndex + 1;
      if (nextIdx < segmentsRef.current.length && !segmentUrlsRef.current[nextIdx]) {
        const nextText = segmentsRef.current[nextIdx];
        void getPrayerAudioResult(nextText, 'Charon', controller.signal)
          .then((res) => {
            if (!controller.signal.aborted) {
              segmentUrlsRef.current[nextIdx] = res.url;
            }
          })
          .catch(() => {
            // ignore background prefetch failure; will retry cleanly when needed
          });
      }

      audio.pause();
      detachAudioListeners(audio);
      prepareAudioElementForMobile(audio);

      const applySeekIfNeeded = () => {
        if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
        segmentDurationsRef.current[segIndex] = audio.duration;
        setDuration(
          segmentsRef.current.length === 1 ? audio.duration : getKnownTotalDuration()
        );

        const targetSeek = options?.seekSecondsInSegment ?? pendingResumeSeekRef.current;
        if (
          segmentsRef.current.length === 1 &&
          targetSeek > 2 &&
          targetSeek < audio.duration - 2
        ) {
          pendingResumeSeekRef.current = 0;
          try {
            audio.currentTime = targetSeek;
            setCurrentTime(targetSeek);
          } catch {
            // ignore seek error before metadata ready
          }
        } else if (
          segmentsRef.current.length > 1 &&
          options?.seekSecondsInSegment !== undefined &&
          options.seekSecondsInSegment >= 0 &&
          options.seekSecondsInSegment < audio.duration
        ) {
          try {
            audio.currentTime = options.seekSecondsInSegment;
          } catch {
            // ignore
          }
        }
      };

      audio.onloadedmetadata = applySeekIfNeeded;
      audio.ondurationchange = () => {
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          segmentDurationsRef.current[segIndex] = audio.duration;
          setDuration(
            segmentsRef.current.length === 1 ? audio.duration : getKnownTotalDuration()
          );
        }
      };
      audio.oncanplay = applySeekIfNeeded;

      audio.ontimeupdate = () => {
        const localTime = audio.currentTime || 0;
        if (
          Number.isFinite(audio.duration) &&
          audio.duration > 0 &&
          segmentDurationsRef.current[segIndex] !== audio.duration
        ) {
          segmentDurationsRef.current[segIndex] = audio.duration;
          setDuration(
            segmentsRef.current.length === 1 ? audio.duration : getKnownTotalDuration()
          );
        }
        const totalPos = getCumulativeOffset(segIndex) + localTime;
        setCurrentTime(totalPos);

        if (segmentsRef.current.length === 1 && Date.now() - lastSavedTickRef.current > 1400) {
          lastSavedTickRef.current = Date.now();
          saveAudioPosition(textToRead, totalPos);
          setSavedResumeTime(totalPos >= 2 ? totalPos : 0);
        }
      };

      audio.onended = () => {
        const followingIdx = segIndex + 1;
        if (followingIdx < segmentsRef.current.length) {
          setStatus('loading');
          void loadAndPlaySegment(audio, followingIdx, controller).catch((err: unknown) => {
            if ((err as { name?: string })?.name === 'AbortError') return;
            setStatus('idle');
            setErrorState({
              message: getFriendlyAudioErrorMessage(
                err,
                'Não foi possível continuar o próximo trecho do áudio.'
              ),
              retryable: isRetryableAudioError(err),
            });
          });
          return;
        }
        clearAudioPosition(textToRead);
        setSavedResumeTime(0);
        setStatus('idle');
        setCurrentTime(0);
        setReadyNotice(null);
        setPartStatus(null);
      };

      audio.onerror = () => {
        if (wasCachedRef.current && !retriedBrokenCacheRef.current) {
          retriedBrokenCacheRef.current = true;
          segmentUrlsRef.current[segIndex] = null;
          setStatus('loading');
          setErrorState(null);
          void invalidatePrayerAudioCache(segText, 'Charon').then(() => {
            if (!controller.signal.aborted) {
              void loadAndPlaySegment(audio, segIndex, controller, { forceRefresh: true }).catch(
                (err: unknown) => {
                  if ((err as { name?: string })?.name === 'AbortError') return;
                  loadedTextRef.current = null;
                  setStatus('idle');
                  setErrorState({
                    message: getFriendlyAudioErrorMessage(
                      err,
                      'Não foi possível reproduzir o áudio neste aparelho. Tente novamente.'
                    ),
                    retryable: isRetryableAudioError(err),
                  });
                }
              );
            }
          });
          return;
        }

        loadedTextRef.current = null;
        setStatus('idle');
        setErrorState({
          message: 'Não foi possível reproduzir o áudio neste aparelho. Tente novamente.',
          retryable: true,
        });
      };

      audio.src = segUrl;
      audio.playbackRate = rate;
      audio.load();
      loadedTextRef.current = textToRead;

      try {
        await audio.play();
        applySeekIfNeeded();
        setReadyNotice(null);
        setStatus('playing');
      } catch (playErr: unknown) {
        const errName = (playErr as { name?: string })?.name;
        if (errName === 'NotAllowedError') {
          setStatus('ready');
          setReadyNotice('Áudio pronto! Toque em "Tocar agora" para iniciar a reprodução.');
          return;
        }
        throw playErr;
      }
    },
    [audioId, rate, textToRead]
  );

  const startPlayback = async (options?: { forceRefresh?: boolean }) => {
    setErrorState(null);
    setReadyNotice(null);

    if (
      !options?.forceRefresh &&
      audioRef.current &&
      loadedTextRef.current === textToRead &&
      audioRef.current.src
    ) {
      if (audioRef.current.paused) {
        try {
          audioRef.current.playbackRate = rate;
          await audioRef.current.play();
          setStatus('playing');
        } catch {
          setStatus('ready');
          setReadyNotice('Toque novamente em "Tocar agora" para liberar o som neste aparelho.');
        }
      } else {
        audioRef.current.pause();
        if (segmentsRef.current.length === 1) {
          saveAudioPosition(textToRead, audioRef.current.currentTime);
          setSavedResumeTime(audioRef.current.currentTime);
        }
        setStatus('paused');
      }
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    let audio = audioRef.current;
    if (!audio) {
      audio = new Audio();
      audioRef.current = audio;
    }
    detachAudioListeners(audio);
    unlockMobileAudio(audio);

    setStatus('loading');
    const savedPos = loadAudioPosition(textToRead);
    pendingResumeSeekRef.current = savedPos;

    try {
      const mp3Supported = await serverSupportsMp3();
      if (controller.signal.aborted) return;

      const segments =
        !mp3Supported && textToRead.length > 700
          ? splitTextIntoSpeechSegments(textToRead, 580)
          : [textToRead];

      segmentsRef.current = segments;
      segmentUrlsRef.current = new Array(segments.length).fill(null);
      segmentDurationsRef.current = new Array(segments.length).fill(0);
      activeSegmentIdxRef.current = 0;

      await loadAndPlaySegment(audio, 0, controller, {
        forceRefresh: options?.forceRefresh,
      });
    } catch (err: unknown) {
      if ((err as { name?: string })?.name === 'AbortError') return;
      loadedTextRef.current = null;
      setStatus('idle');
      setErrorState({
        message: getFriendlyAudioErrorMessage(
          err,
          'Não foi possível preparar o áudio agora. Tente novamente.'
        ),
        retryable: isRetryableAudioError(err),
      });
    }
  };

  const handlePause = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      if (segmentsRef.current.length === 1) {
        const pos = audioRef.current.currentTime || 0;
        saveAudioPosition(textToRead, pos);
        setSavedResumeTime(pos >= 2 ? pos : 0);
      }
      setStatus('paused');
    }
  };

  const handleResume = async () => {
    if (audioRef.current) {
      setErrorState(null);
      setReadyNotice(null);
      try {
        audioRef.current.playbackRate = rate;
        await audioRef.current.play();
        setStatus('playing');
      } catch {
        setStatus('ready');
        setReadyNotice('Toque em "Tocar agora" para liberar o áudio neste navegador.');
      }
    }
  };

  const handleStop = () => {
    abortRef.current?.abort();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    clearAudioPosition(textToRead);
    setSavedResumeTime(0);
    setStatus('idle');
    setCurrentTime(0);
    setReadyNotice(null);
    setPartStatus(null);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    if (!audioRef.current || segmentsRef.current.length > 1) return;
    setCurrentTime(val);
    audioRef.current.currentTime = val;
    saveAudioPosition(textToRead, val);
    setSavedResumeTime(val >= 2 ? val : 0);
  };

  const handleSkip = (seconds: number) => {
    if (!audioRef.current || duration <= 0) return;
    if (segmentsRef.current.length === 1) {
      const newTime = Math.max(0, Math.min(duration, audioRef.current.currentTime + seconds));
      audioRef.current.currentTime = newTime;
      setCurrentTime(newTime);
      saveAudioPosition(textToRead, newTime);
      setSavedResumeTime(newTime >= 2 ? newTime : 0);
      return;
    }
    // Sequential fallback: skip within active segment cleanly
    const segDur = audioRef.current.duration || duration;
    const newLocal = Math.max(0, Math.min(segDur, audioRef.current.currentTime + seconds));
    audioRef.current.currentTime = newLocal;
    setCurrentTime(getCumulativeOffset(activeSegmentIdxRef.current) + newLocal);
  };

  const handleRateChange = (newRate: PlaybackRate) => {
    setRate(newRate);
    saveAudioRate(newRate);
    if (audioRef.current) {
      audioRef.current.playbackRate = newRate;
    }
  };

  const primaryButtonLabel =
    status === 'paused'
      ? 'Continuar'
      : status === 'ready'
      ? 'Tocar agora'
      : savedResumeTime >= 2 && status === 'idle'
      ? `Continuar (${formatAudioTime(savedResumeTime)})`
      : 'Ouvir';

  return (
    <div className="rounded-3xl bg-gradient-to-br from-[#22402C] via-[#1E3927] to-[#172C1E] border border-[#C59B52]/35 text-white p-5 sm:p-6 shadow-[0_10px_28px_rgba(34,64,44,0.18)] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-white/12 border border-[#E8CFA1]/25 text-[#E8CFA1] flex items-center justify-center shrink-0">
            <Volume2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="font-serif text-lg font-semibold text-white leading-tight truncate">
              Ouvir com Voz Natural
            </p>
            <p className="text-xs text-[#EADBC2]/90 truncate mt-0.5">
              {status === 'loading'
                ? 'Preparando áudio...'
                : status === 'playing'
                ? partStatus
                  ? `Reproduzindo trecho ${partStatus.current} de ${partStatus.total}...`
                  : 'Reproduzindo áudio...'
                : status === 'paused'
                ? 'Áudio pausado · Posição salva'
                : status === 'ready'
                ? 'Áudio carregado neste aparelho'
                : savedResumeTime >= 2
                ? `Posição salva em ${formatAudioTime(savedResumeTime)}`
                : 'Voz masculina natural · Calma e reverente'}
            </p>
          </div>
        </div>

        {/* Speed Switcher */}
        <div className="flex items-center gap-1 bg-white/10 rounded-xl p-1 shrink-0">
          {RATE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => handleRateChange(opt.value)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors min-h-[32px] ${
                rate === opt.value ? 'bg-white text-[#22402C]' : 'text-white/80 hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {status === 'loading' && (
        <p className="text-[11.5px] text-[#EADBC2] bg-white/8 border border-[#E8CFA1]/20 rounded-2xl px-3.5 py-2.5 leading-relaxed">
          Preparando áudio... Na primeira vez pode levar até 1 minuto; depois fica salvo neste aparelho e toca rápido.
        </p>
      )}

      {readyNotice && (
        <div className="rounded-xl bg-[#C59B52]/20 border border-[#E8CFA1]/40 px-3.5 py-2.5 text-xs text-[#FAF8F4] flex flex-wrap items-center justify-between gap-2">
          <span>{readyNotice}</span>
          <button
            type="button"
            onClick={() => void handleResume()}
            className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#22402C] hover:bg-[#F4EFE4] px-3.5 py-1.5 font-semibold shrink-0 transition-colors"
          >
            <Play className="w-3.5 h-3.5 fill-[#22402C]" />
            <span>Tocar agora</span>
          </button>
        </div>
      )}

      {errorState && (
        <div
          role="alert"
          className={`rounded-xl border px-3.5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2 ${
            errorState.retryable
              ? 'bg-red-500/20 border-red-300/30 text-amber-100'
              : 'bg-[#C59B52]/20 border-[#E8CFA1]/35 text-[#FAF8F4]'
          }`}
        >
          <span className="leading-relaxed">{errorState.message}</span>
          {errorState.retryable && (
            <button
              type="button"
              onClick={() => void startPlayback({ forceRefresh: false })}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 px-3 py-1 font-semibold text-white shrink-0 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Tentar novamente</span>
            </button>
          )}
        </div>
      )}

      {/* Progress Bar */}
      {duration > 0 && (
        <div className="space-y-1">
          <input
            type="range"
            min={0}
            max={duration}
            step={0.1}
            value={Math.min(currentTime, duration)}
            onChange={handleSeek}
            disabled={segmentsRef.current.length > 1}
            aria-label="Progresso do áudio"
            className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer accent-[#D6AF66]"
          />
          <div className="flex justify-between text-[11px] text-white/75 tabular-nums">
            <span>{formatAudioTime(currentTime)}</span>
            <span>{formatAudioTime(duration)}</span>
          </div>
        </div>
      )}

      {/* Main Controls */}
      <div className="flex items-center justify-center gap-3 pt-1">
        <button
          type="button"
          onClick={() => handleSkip(-10)}
          disabled={duration <= 0}
          title="Voltar 10 segundos"
          className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-40 text-white flex items-center justify-center transition-colors text-xs font-semibold"
        >
          -10s
        </button>

        {status === 'idle' || status === 'paused' || status === 'ready' ? (
          <button
            type="button"
            onClick={
              status === 'paused' || status === 'ready'
                ? () => void handleResume()
                : () => void startPlayback()
            }
            className="h-12 px-6 rounded-full bg-white text-[#22402C] hover:bg-[#F4EFE4] font-semibold text-sm inline-flex items-center gap-2 shadow-md transition-all active:scale-[0.98]"
          >
            <Play className="w-4 h-4 fill-[#22402C]" />
            <span>{primaryButtonLabel}</span>
          </button>
        ) : status === 'playing' ? (
          <button
            type="button"
            onClick={handlePause}
            className="h-12 px-6 rounded-full bg-white text-[#22402C] hover:bg-[#F4EFE4] font-semibold text-sm inline-flex items-center gap-2 shadow-md transition-all active:scale-[0.98]"
          >
            <Pause className="w-4 h-4 fill-[#22402C]" />
            <span>Pausar</span>
          </button>
        ) : (
          <button
            type="button"
            disabled
            className="h-12 px-6 rounded-full bg-white/85 text-[#22402C] font-semibold text-sm inline-flex items-center gap-2"
          >
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Preparando áudio...</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => handleSkip(10)}
          disabled={duration <= 0}
          title="Avançar 10 segundos"
          className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-40 text-white flex items-center justify-center transition-colors text-xs font-semibold"
        >
          +10s
        </button>

        {status !== 'idle' && (
          <button
            type="button"
            onClick={handleStop}
            title="Parar áudio"
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
          >
            <Square className="w-4 h-4 fill-white" />
          </button>
        )}
      </div>
    </div>
  );
};
