import React, { useEffect, useMemo, useState } from 'react';
import { Headphones, Loader2, Pause, Play, Volume2, X } from 'lucide-react';
import { AUDIO_MEDITATIONS } from '../data/content';
import { useSpeechReader } from '../hooks/useSpeechReader';
import type { VoiceId } from '../services/ttsService';
import type { AudioMeditation } from '../types/app';

interface AudioPlayerSheetProps {
  open: boolean;
  onClose: () => void;
  dailyAudio?: AudioMeditation;
  preferredVoice?: VoiceId;
  onVoiceChange?: (voice: VoiceId) => void;
}

const RATES = [0.75, 1, 1.25, 1.5] as const;

export const AudioPlayerSheet: React.FC<AudioPlayerSheetProps> = ({
  open,
  onClose,
  dailyAudio,
}) => {
  const tracks = useMemo(
    () => (dailyAudio ? [dailyAudio, ...AUDIO_MEDITATIONS] : AUDIO_MEDITATIONS),
    [dailyAudio]
  );
  const [activeTrack, setActiveTrack] = useState<AudioMeditation>(tracks[0]);

  const speechReader = useSpeechReader({
    onEnded: () => {},
  });

  useEffect(() => {
    if (open) {
      setActiveTrack(tracks[0]);
    } else {
      speechReader.stop();
    }
  }, [open, tracks]);

  useEffect(() => {
    return () => {
      speechReader.stop();
    };
  }, []);

  const handlePlayTrack = (track: AudioMeditation) => {
    setActiveTrack(track);
    const fullText = `${track.title}. ${track.subtitle || ''}. ${track.script}`;
    speechReader.playText(fullText);
  };

  const handleTogglePlay = () => {
    if (speechReader.status === 'playing') {
      speechReader.pause();
    } else if (speechReader.status === 'paused') {
      speechReader.resume();
    } else {
      handlePlayTrack(activeTrack);
    }
  };

  if (!open) return null;

  const isPlaying = speechReader.status === 'playing';
  const isPaused = speechReader.status === 'paused';
  const isLoading = speechReader.status === 'loading';
  const isActiveTrack = speechReader.status !== 'idle';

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
                Áudios de Oração
              </h2>
              <p className="text-xs text-[#6B655D]">Meditações guiadas com voz natural</p>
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

        {/* Speed Switcher */}
        <div className="mb-4 flex items-center justify-between bg-[#EFECE4] rounded-2xl p-2">
          <span className="text-xs font-semibold text-[#2E261E] ml-2">Velocidade da voz</span>
          <div className="flex items-center gap-1">
            {RATES.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => speechReader.changeRate(r)}
                className={`px-3 py-1 rounded-xl text-xs font-semibold transition-colors min-h-[32px] ${
                  speechReader.rate === r
                    ? 'bg-white text-[#22402C] shadow-xs'
                    : 'text-[#6B655D] hover:text-[#2E261E]'
                }`}
              >
                {r}x
              </button>
            ))}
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
              onClick={handleTogglePlay}
              aria-label={
                isLoading
                  ? 'Preparando narração'
                  : isPlaying
                    ? 'Pausar meditação'
                    : 'Ouvir meditação'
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

          <div className="mt-3 flex items-center justify-between gap-2 text-xs text-white/80">
            <span className="inline-flex items-center gap-1.5 truncate">
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {isLoading
                  ? 'Preparando voz natural...'
                  : isPlaying
                    ? 'Lendo meditação em voz natural...'
                    : isPaused
                      ? 'Leitura pausada'
                      : 'Toque para ouvir em voz natural'}
              </span>
            </span>
          </div>
        </div>

        {speechReader.errorMsg && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700">
            {speechReader.errorMsg}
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
                onClick={() => handlePlayTrack(track)}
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
