import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Pause, Play, RotateCcw, Square, Volume2 } from 'lucide-react';
import {
  formatAudioTime,
  getPrayerAudioUrl,
  SILENT_UNLOCK_WAV_URI,
} from '../services/ttsService';

interface AudioPlayerBarProps {
  textToRead: string;
  title?: string;
}

export const AudioPlayerBar: React.FC<AudioPlayerBarProps> = ({ textToRead }) => {
  const [status, setStatus] = useState<'idle' | 'loading' | 'playing' | 'paused'>('idle');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRate] = useState<0.75 | 1 | 1.25 | 1.5>(1);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loadedTextRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    // Stop and reset whenever textToRead changes
    abortRef.current?.abort();
    abortRef.current = null;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.onloadedmetadata = null;
      audioRef.current.ondurationchange = null;
      audioRef.current.ontimeupdate = null;
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.removeAttribute('src');
      audioRef.current.load();
    }
    loadedTextRef.current = null;
    setStatus('idle');
    setCurrentTime(0);
    setDuration(0);
    setErrorMsg(null);
  }, [textToRead]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.onloadedmetadata = null;
        audioRef.current.ondurationchange = null;
        audioRef.current.ontimeupdate = null;
        audioRef.current.onended = null;
        audioRef.current.onerror = null;
        audioRef.current = null;
      }
    };
  }, []);

  const handlePlay = async () => {
    setErrorMsg(null);

    if (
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
          setErrorMsg('Toque em Ouvir novamente para iniciar o áudio.');
        }
      } else {
        audioRef.current.pause();
        setStatus('paused');
      }
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    // Create/unlock HTMLAudioElement synchronously within user tap for mobile browsers (iOS/Android)
    let audio = audioRef.current;
    if (!audio) {
      audio = new Audio();
      audio.preload = 'auto';
      audioRef.current = audio;
    }
    audio.onloadedmetadata = null;
    audio.ondurationchange = null;
    audio.ontimeupdate = null;
    audio.onended = null;
    audio.onerror = null;
    try {
      audio.src = SILENT_UNLOCK_WAV_URI;
      void audio.play().catch(() => {});
    } catch {
      // ignore unlock errors
    }

    setStatus('loading');
    setCurrentTime(0);
    setDuration(0);

    try {
      const url = await getPrayerAudioUrl(textToRead, 'Charon', controller.signal);
      if (controller.signal.aborted) return;

      audio.pause();
      audio.onloadedmetadata = () => {
        if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
          setDuration(audio.duration);
        }
      };
      audio.ondurationchange = () => {
        if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
          setDuration(audio.duration);
        }
      };
      audio.ontimeupdate = () => {
        if (audio) setCurrentTime(audio.currentTime);
      };
      audio.onended = () => {
        setStatus('idle');
        setCurrentTime(0);
      };
      audio.onerror = () => {
        setStatus('idle');
        loadedTextRef.current = null;
        setErrorMsg('Não foi possível reproduzir o áudio neste aparelho. Tente novamente.');
      };

      audio.src = url;
      audio.playbackRate = rate;
      audio.load();
      loadedTextRef.current = textToRead;

      await audio.play();
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
      setStatus('playing');
    } catch (err: unknown) {
      if ((err as { name?: string })?.name === 'AbortError') return;
      loadedTextRef.current = null;
      setStatus('idle');
      const rawName = (err as { name?: string })?.name;
      if (rawName === 'NotAllowedError') {
        setErrorMsg('Toque em "Tentar novamente" para liberar o som neste navegador.');
      } else {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Não foi possível preparar o áudio agora. Tente novamente.'
        );
      }
    }
  };

  const handlePause = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setStatus('paused');
    }
  };

  const handleResume = async () => {
    if (audioRef.current) {
      setErrorMsg(null);
      try {
        audioRef.current.playbackRate = rate;
        await audioRef.current.play();
        setStatus('playing');
      } catch {
        setErrorMsg('Toque novamente para continuar o áudio.');
      }
    }
  };

  const handleStop = () => {
    abortRef.current?.abort();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setStatus('idle');
    setCurrentTime(0);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setCurrentTime(val);
    if (audioRef.current) {
      audioRef.current.currentTime = val;
    }
  };

  const handleSkip = (seconds: number) => {
    if (audioRef.current && duration > 0) {
      const newTime = Math.max(0, Math.min(duration, audioRef.current.currentTime + seconds));
      audioRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const handleRateChange = (newRate: 0.75 | 1 | 1.25 | 1.5) => {
    setRate(newRate);
    if (audioRef.current) {
      audioRef.current.playbackRate = newRate;
    }
  };

  return (
    <div className="rounded-3xl bg-[#22402C] text-white p-5 shadow-xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-white/15 text-[#E8CFA1] flex items-center justify-center shrink-0">
            <Volume2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="font-serif text-base font-semibold text-white leading-tight truncate">
              Ouvir com Voz Natural
            </p>
            <p className="text-xs text-white/80 truncate mt-0.5">
              {status === 'loading'
                ? 'Preparando áudio...'
                : status === 'playing'
                ? 'Reproduzindo áudio...'
                : status === 'paused'
                ? 'Áudio pausado'
                : 'Voz masculina natural · Calma e reverente'}
            </p>
          </div>
        </div>

        {/* Speed Switcher */}
        <div className="flex items-center gap-1 bg-white/10 rounded-xl p-1 shrink-0">
          {([0.75, 1, 1.25, 1.5] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => handleRateChange(r)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors min-h-[32px] ${
                rate === r ? 'bg-white text-[#22402C]' : 'text-white/80 hover:text-white'
              }`}
            >
              {r}x
            </button>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl bg-red-500/20 border border-red-300/30 px-3.5 py-2.5 text-xs text-amber-100 flex flex-wrap items-center justify-between gap-2"
        >
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={handlePlay}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 px-3 py-1 font-semibold text-white shrink-0 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Tentar novamente</span>
          </button>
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

        {status === 'idle' || status === 'paused' ? (
          <button
            type="button"
            onClick={status === 'paused' ? handleResume : handlePlay}
            className="h-12 px-6 rounded-full bg-white text-[#22402C] hover:bg-[#F4EFE4] font-semibold text-sm inline-flex items-center gap-2 shadow-md transition-all"
          >
            <Play className="w-4 h-4 fill-[#22402C]" />
            <span>{status === 'paused' ? 'Continuar' : 'Ouvir'}</span>
          </button>
        ) : status === 'playing' ? (
          <button
            type="button"
            onClick={handlePause}
            className="h-12 px-6 rounded-full bg-white text-[#22402C] hover:bg-[#F4EFE4] font-semibold text-sm inline-flex items-center gap-2 shadow-md transition-all"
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
