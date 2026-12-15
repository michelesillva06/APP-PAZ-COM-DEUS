import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Headphones, Loader2, Pause, Play, Volume2, X } from 'lucide-react';
import { AUDIO_MEDITATIONS } from '../data/content';
import {
  formatAudioTime,
  getPrayerAudioUrl,
  VOICE_OPTIONS,
  type VoiceId,
} from '../services/ttsService';
import type { AudioMeditation } from '../types/app';

interface AudioPlayerSheetProps {
  open: boolean;
  onClose: () => void;
  dailyAudio?: AudioMeditation;
  preferredVoice?: VoiceId;
  onVoiceChange?: (voice: VoiceId) => void;
}

export const AudioPlayerSheet: React.FC<AudioPlayerSheetProps> = ({
  open,
  onClose,
  dailyAudio,
  preferredVoice = 'Kore',
  onVoiceChange,
}) => {
  const tracks = useMemo(
    () => (dailyAudio ? [dailyAudio, ...AUDIO_MEDITATIONS] : AUDIO_MEDITATIONS),
    [dailyAudio]
  );
  const [activeTrack, setActiveTrack] = useState<AudioMeditation>(tracks[0]);
  const [selectedVoice, setSelectedVoice] = useState<VoiceId>(preferredVoice);
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loadedKeyRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const stopPlayback = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsLoading(false);
    setIsPlaying(false);
    setCurrentTime(0);
  };

  useEffect(() => {
    setSelectedVoice(preferredVoice);
  }, [preferredVoice]);

  useEffect(() => {
    if (open) {
      setActiveTrack(tracks[0]);
    } else {
      stopPlayback();
    }
  }, [open, tracks]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current = null;
      }
    };
  }, []);

  const startTrack = async (track: AudioMeditation, voice: VoiceId) => {
    const key = `${voice}::${track.id}`;
    setErrorMsg(null);
    setActiveTrack(track);

    if (audioRef.current && loadedKeyRef.current === key && audioRef.current.src) {
      if (!audioRef.current.paused) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        try {
          await audioRef.current.play();
          setIsPlaying(true);
        } catch {
          setErrorMsg('Toque novamente para reproduzir a narração.');
        }
      }
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    if (audioRef.current) {
      audioRef.current.pause();
    }

    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setIsLoading(true);

    try {
      const fullText = `${track.title}. ${track.subtitle || ''}. ${track.script}`;
      const audioUrl = await getPrayerAudioUrl(fullText, voice, controller.signal);

      if (controller.signal.aborted) return;

      let audio = audioRef.current;
      if (!audio) {
        audio = new Audio();
        audioRef.current = audio;
      }

      audio.onloadedmetadata = () => {
        if (audio && Number.isFinite(audio.duration)) {
          setDuration(audio.duration);
        }
      };
      audio.ontimeupdate = () => {
        if (audio) setCurrentTime(audio.currentTime);
      };
      audio.onended = () => {
        setIsPlaying(false);
        setCurrentTime(0);
      };
      audio.onerror = () => {
        setIsPlaying(false);
        setIsLoading(false);
        setErrorMsg('Não foi possível carregar a voz neural. Verifique sua conexão.');
      };

      audio.src = audioUrl;
      loadedKeyRef.current = key;
      await audio.play();
      setIsPlaying(true);
    } catch (err: unknown) {
      if ((err as { name?: string })?.name === 'AbortError') return;
      setErrorMsg(
        err instanceof Error ? err.message : 'Não foi possível gerar a voz neural da mensagem.'
      );
      setIsPlaying(false);
    } finally {
      if (abortRef.current === controller) {
        setIsLoading(false);
      }
    }
  };

  const handleVoiceChange = (voice: VoiceId) => {
    if (voice === selectedVoice) return;
    const wasActive = isPlaying || isLoading;
    stopPlayback();
    loadedKeyRef.current = null;
    setSelectedVoice(voice);
    onVoiceChange?.(voice);
    if (wasActive) {
      void startTrack(activeTrack, voice);
    }
  };

  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-t-3xl md:rounded-3xl bg-[#FAF8F4] border border-[#EAE4D9] p-6 shadow-2xl max-h-[88vh] overflow-y-auto">
        <div className="w-10 h-1.5 bg-[#D8D0C3] rounded-full mx-auto mb-4 md:hidden" />
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#22402C]/10 flex items-center justify-center text-[#22402C]">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#2E261E] leading-tight">
                Mensagens e Orações em Voz Neural
              </h2>
              <p className="text-xs text-[#6B655D]">Vozes 100% naturais e realistas (Gemini)</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar áudios"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#6B655D] hover:bg-[#EFECE4] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Voice Selector */}
        <div className="mb-4">
          <p className="text-xs font-medium text-[#6B655D] mb-1.5">Voz da narração neural</p>
          <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-[#EFECE4] p-1">
            {VOICE_OPTIONS.map((voice) => {
              const selected = selectedVoice === voice.id;
              return (
                <button
                  key={voice.id}
                  type="button"
                  onClick={() => handleVoiceChange(voice.id)}
                  className={`min-h-[40px] rounded-xl px-2 py-1.5 text-center transition-all ${
                    selected
                      ? 'bg-white text-[#22402C] shadow-xs font-semibold'
                      : 'text-[#6B655D] hover:text-[#2E261E] font-medium'
                  }`}
                >
                  <span className="block text-xs leading-tight">{voice.label}</span>
                  <span className="block text-[10px] opacity-75 leading-tight mt-0.5">
                    {voice.description}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Now Playing Card */}
        <div className="rounded-2xl bg-[#22402C] text-white p-4 mb-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs text-[#D6AF66] font-medium">{activeTrack.verseRef}</p>
              <h3 className="font-serif text-xl font-semibold truncate mt-0.5">
                {activeTrack.title}
              </h3>
              <p className="text-xs text-white/75 mt-1 leading-relaxed line-clamp-2">
                {activeTrack.script}
              </p>
            </div>
            <button
              type="button"
              disabled={isLoading}
              onClick={() => void startTrack(activeTrack, selectedVoice)}
              aria-label={
                isLoading
                  ? 'Gerando narração neural'
                  : isPlaying
                    ? 'Pausar narração'
                    : 'Ouvir narração neural'
              }
              className="w-12 h-12 rounded-full bg-white text-[#22402C] flex items-center justify-center shrink-0 hover:bg-[#F4EFE4] disabled:opacity-90 transition-colors shadow-md"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : isPlaying ? (
                <Pause className="w-5 h-5" />
              ) : (
                <Play className="w-5 h-5 ml-0.5" />
              )}
            </button>
          </div>

          <div className="mt-3.5 space-y-1.5">
            <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#D6AF66] transition-all duration-200"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between gap-2 text-xs text-white/80">
              <span className="inline-flex items-center gap-1.5 truncate">
                <Volume2 className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  {isLoading
                    ? 'Sintetizando voz natural...'
                    : isPlaying
                      ? 'Reproduzindo voz neural acolhedora...'
                      : 'Toque para ouvir em voz natural'}
                </span>
              </span>
              {duration > 0 && (
                <span className="tabular-nums shrink-0 text-[11px] text-white/75">
                  {formatAudioTime(currentTime)} / {formatAudioTime(duration)}
                </span>
              )}
            </div>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700">
            {errorMsg}
          </div>
        )}

        <div className="space-y-2.5">
          {tracks.map((track) => {
            const current = activeTrack.id === track.id;
            const playingThis = current && isPlaying;
            const loadingThis = current && isLoading;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => void startTrack(track, selectedVoice)}
                className={`w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl border text-left transition-colors min-h-[60px] ${
                  current
                    ? 'bg-white border-[#22402C]/40 shadow-xs'
                    : 'bg-white border-[#EAE4D9] hover:border-[#22402C]/25'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                      playingThis || loadingThis
                        ? 'bg-[#22402C] text-white'
                        : 'bg-[#F4EFE4] text-[#22402C]'
                    }`}
                  >
                    {loadingThis ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : playingThis ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4 ml-0.5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#2E261E] truncate">{track.title}</p>
                    <p className="text-xs text-[#6B655D] truncate">{track.subtitle}</p>
                  </div>
                </div>
                <span className="text-xs font-medium text-[#6B655D] tabular-nums shrink-0">
                  {track.durationLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
