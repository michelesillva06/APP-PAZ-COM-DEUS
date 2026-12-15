import React from 'react';
import { Pause, Play, Square, Volume2, Loader2, Gauge } from 'lucide-react';
import type { SpeechRate } from '../hooks/useSpeechReader';

interface SpeechReaderBarProps {
  status: 'idle' | 'loading' | 'playing' | 'paused';
  rate: SpeechRate;
  errorMsg: string | null;
  onPlay: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onChangeRate: (rate: SpeechRate) => void;
  label?: string;
}

const RATES: SpeechRate[] = [0.75, 1, 1.25, 1.5];

export const SpeechReaderBar: React.FC<SpeechReaderBarProps> = ({
  status,
  rate,
  errorMsg,
  onPlay,
  onPause,
  onResume,
  onStop,
  onChangeRate,
  label = 'Ouvir a leitura',
}) => {
  const isPlaying = status === 'playing';
  const isPaused = status === 'paused';
  const isLoading = status === 'loading';
  const isActive = isPlaying || isPaused || isLoading;

  return (
    <div className="rounded-2xl bg-[#22402C] text-white p-4 shadow-md space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-white/12 text-[#E8CFA1] flex items-center justify-center shrink-0">
            <Volume2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="font-serif text-lg font-semibold leading-tight truncate">
              {label}
            </p>
            <p className="text-xs text-white/80 mt-0.5">
              {isLoading
                ? 'Preparando voz...'
                : isPlaying
                  ? 'Lendo em voz alta...'
                  : isPaused
                    ? 'Leitura pausada'
                    : 'Toque em Ouvir para leitura automática'}
            </p>
          </div>
        </div>

        {/* Speed Switcher */}
        <div className="flex items-center gap-1 bg-white/10 rounded-xl p-1 shrink-0">
          <Gauge className="w-3.5 h-3.5 text-[#E8CFA1] ml-1.5 mr-0.5 hidden sm:block" />
          {RATES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => onChangeRate(r)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors min-h-[32px] ${
                rate === r
                  ? 'bg-white text-[#22402C] shadow-xs'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              {r}x
            </button>
          ))}
        </div>
      </div>

      {errorMsg && (
        <p role="alert" className="text-xs text-amber-200 bg-black/25 rounded-xl px-3 py-2">
          {errorMsg}
        </p>
      )}

      {/* Main Controls */}
      <div className="flex items-center gap-2 pt-1">
        {!isActive ? (
          <button
            type="button"
            onClick={onPlay}
            className="flex-1 h-12 rounded-full bg-white text-[#22402C] hover:bg-[#F4EFE4] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors shadow-sm"
          >
            <Play className="w-4 h-4 ml-0.5 fill-[#22402C]" />
            <span>Ouvir</span>
          </button>
        ) : isPlaying ? (
          <>
            <button
              type="button"
              onClick={onPause}
              className="flex-1 h-12 rounded-full bg-white text-[#22402C] hover:bg-[#F4EFE4] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <Pause className="w-4 h-4 fill-[#22402C]" />
              <span>Pausar</span>
            </button>
            <button
              type="button"
              onClick={onStop}
              className="h-12 px-5 rounded-full border border-white/30 bg-white/10 hover:bg-white/25 text-white font-medium text-sm inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Square className="w-4 h-4 fill-white" />
              <span>Parar</span>
            </button>
          </>
        ) : isPaused ? (
          <>
            <button
              type="button"
              onClick={onResume}
              className="flex-1 h-12 rounded-full bg-white text-[#22402C] hover:bg-[#F4EFE4] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <Play className="w-4 h-4 ml-0.5 fill-[#22402C]" />
              <span>Continuar</span>
            </button>
            <button
              type="button"
              onClick={onStop}
              className="h-12 px-5 rounded-full border border-white/30 bg-white/10 hover:bg-white/25 text-white font-medium text-sm inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Square className="w-4 h-4 fill-white" />
              <span>Parar</span>
            </button>
          </>
        ) : (
          <button
            type="button"
            disabled
            className="flex-1 h-12 rounded-full bg-white/70 text-[#22402C] font-semibold text-sm inline-flex items-center justify-center gap-2"
          >
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Preparando...</span>
          </button>
        )}
      </div>
    </div>
  );
};
