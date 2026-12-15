import React, { useEffect, useState } from 'react';
import { Headphones, Pause, Play, Volume2, X } from 'lucide-react';
import { AUDIO_MEDITATIONS } from '../data/content';
import type { AudioMeditation } from '../types/app';

interface AudioPlayerSheetProps {
  open: boolean;
  onClose: () => void;
}

export const AudioPlayerSheet: React.FC<AudioPlayerSheetProps> = ({ open, onClose }) => {
  const [activeTrack, setActiveTrack] = useState<AudioMeditation>(AUDIO_MEDITATIONS[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speechSupported] = useState(
    typeof window !== 'undefined' && 'speechSynthesis' in window
  );

  useEffect(() => {
    if (!open && speechSupported) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    }
  }, [open, speechSupported]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const togglePlay = (track: AudioMeditation) => {
    if (!speechSupported) {
      setActiveTrack(track);
      setIsPlaying((prev) => !prev);
      return;
    }

    if (isPlaying && activeTrack.id === track.id) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      return;
    }

    window.speechSynthesis.cancel();
    setActiveTrack(track);

    const utterance = new SpeechSynthesisUtterance(track.script);
    utterance.lang = 'pt-BR';
    utterance.rate = 0.9;
    utterance.pitch = 1.0;
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);

    setIsPlaying(true);
    window.speechSynthesis.speak(utterance);
  };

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
                Áudios de Oração
              </h2>
              <p className="text-xs text-[#6B655D]">Meditações guiadas para acalmar a alma</p>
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
              onClick={() => togglePlay(activeTrack)}
              aria-label={isPlaying ? 'Pausar meditação' : 'Ouvir meditação'}
              className="w-12 h-12 rounded-full bg-white text-[#22402C] flex items-center justify-center shrink-0 hover:bg-[#F4EFE4] transition-colors shadow-md"
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
            </button>
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs text-white/80">
            <Volume2 className="w-3.5 h-3.5" />
            <span>{isPlaying ? 'Reproduzindo narração acolhedora em português...' : 'Toque para ouvir em voz guiada'}</span>
          </div>
        </div>

        <div className="space-y-2.5">
          {AUDIO_MEDITATIONS.map((track) => {
            const current = activeTrack.id === track.id;
            const playingThis = current && isPlaying;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => togglePlay(track)}
                className={`w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl border text-left transition-colors min-h-[60px] ${
                  current
                    ? 'bg-white border-[#22402C]/40 shadow-xs'
                    : 'bg-white border-[#EAE4D9] hover:border-[#22402C]/25'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                      playingThis ? 'bg-[#22402C] text-white' : 'bg-[#F4EFE4] text-[#22402C]'
                    }`}
                  >
                    {playingThis ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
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
