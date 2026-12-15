import React, { useState } from 'react';
import { ArrowLeft, Check, ChevronRight, X } from 'lucide-react';
import { ASSETS, JOURNEY_21_DAYS } from '../data/content';
import type { JourneyDay } from '../types/app';

interface JourneyScreenProps {
  completedDays: number[];
  onToggleDay: (dayNumber: number) => void;
  onBack: () => void;
}

export const JourneyScreen: React.FC<JourneyScreenProps> = ({
  completedDays,
  onToggleDay,
  onBack,
}) => {
  const [selectedDay, setSelectedDay] = useState<JourneyDay | null>(null);
  const nextActiveDayNumber = Math.min(21, completedDays.length + 1);
  const nextActiveDay =
    JOURNEY_21_DAYS.find((d) => !completedDays.includes(d.day)) ||
    JOURNEY_21_DAYS[20];

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-28 md:pb-12">
      <header className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={onBack}
          aria-label="Voltar"
          className="w-11 h-11 rounded-full flex items-center justify-center text-[#2E261E] hover:bg-[#EFECE4] transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-serif text-[25px] font-semibold text-[#2E261E]">
          Desafios de Fé
        </h1>
        <span className="text-xs font-semibold text-[#22402C] tabular-nums pr-2">
          {completedDays.length}/21
        </span>
      </header>

      <section className="relative rounded-3xl overflow-hidden h-44 sm:h-56 shadow-[0_6px_22px_rgba(34,64,44,0.12)] mb-4">
        <img
          src={ASSETS.challengeMountain}
          alt="Pessoa com os braços erguidos na montanha ao nascer do sol"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#192820]/85 via-[#192820]/45 to-black/15"
        />
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-5 px-4 text-center text-white">
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold leading-tight">
            Desafio de 21 Dias
          </h2>
          <p className="text-sm sm:text-base text-white/90 mt-0.5">Mais perto de Deus</p>
        </div>
      </section>

      <p className="text-sm sm:text-base text-[#2E261E]/85 text-center max-w-md mx-auto mb-5 leading-relaxed">
        Um plano especial para fortalecer sua fé e criar o hábito da oração.
      </p>

      <div className="rounded-3xl bg-white border border-[#EAE4D9] divide-y divide-[#F0EBE1] shadow-2xs overflow-hidden mb-5">
        {JOURNEY_21_DAYS.map((item) => {
          const done = completedDays.includes(item.day);
          const isCurrent = item.day === nextActiveDayNumber && !done;
          return (
            <div
              key={item.day}
              className={`flex items-center justify-between gap-3 px-4 py-3 transition-colors ${
                isCurrent ? 'bg-[#FAF8F4]' : ''
              }`}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => onToggleDay(item.day)}
                  aria-label={
                    done
                      ? `Desmarcar Dia ${item.day} como concluído`
                      : `Marcar Dia ${item.day} como concluído`
                  }
                  className={`w-7 h-7 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                    done
                      ? 'bg-[#22402C] border-[#22402C] text-white'
                      : 'border-[#8C857B]/55 hover:border-[#22402C]'
                  }`}
                >
                  {done && <Check className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDay(item)}
                  className="min-w-0 flex-1 text-left py-1"
                >
                  <p
                    className={`text-sm sm:text-[15px] font-medium truncate ${
                      done ? 'text-[#6B655D]' : 'text-[#2E261E]'
                    }`}
                  >
                    Dia {item.day} – {item.title}
                  </p>
                  <p className="text-xs text-[#6B655D] truncate">{item.theme}</p>
                </button>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDay(item)}
                aria-label={`Abrir detalhes do Dia ${item.day}`}
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#8C857B] hover:bg-[#EFECE4] shrink-0"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => setSelectedDay(nextActiveDay)}
        className="w-full h-12 rounded-full bg-[#22402C] hover:bg-[#193020] active:scale-[0.99] text-white font-medium text-[15px] shadow-md transition-all"
      >
        Acessar o desafio
      </button>

      {selectedDay && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-t-3xl md:rounded-3xl bg-[#FAF8F4] border border-[#EAE4D9] p-6 shadow-2xl max-h-[88vh] overflow-y-auto">
            <div className="w-10 h-1.5 bg-[#D8D0C3] rounded-full mx-auto mb-4 md:hidden" />
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#22402C]">
                  Dia {selectedDay.day} de 21
                </p>
                <h3 className="font-serif text-3xl font-semibold text-[#2E261E] mt-0.5">
                  {selectedDay.title}
                </h3>
                <p className="text-sm text-[#6B655D] mt-0.5">{selectedDay.theme}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDay(null)}
                aria-label="Fechar desafio do dia"
                className="w-10 h-10 rounded-full flex items-center justify-center text-[#6B655D] hover:bg-[#EFECE4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-5 rounded-2xl bg-[#F4EFE4] border border-[#E7DFCE] p-4 text-center">
              <p className="font-serif italic text-lg text-[#2E261E]">
                {selectedDay.verseText}
              </p>
              <p className="text-xs font-medium text-[#6B655D] mt-1">
                {selectedDay.verseRef}
              </p>
            </div>

            <div className="mt-4 space-y-3">
              <div className="rounded-2xl bg-white border border-[#EAE4D9] p-4">
                <p className="text-xs font-semibold text-[#22402C]">Prática de hoje</p>
                <p className="text-sm text-[#2E261E] mt-1 leading-relaxed">
                  {selectedDay.practice}
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-[#EAE4D9] p-4">
                <p className="text-xs font-semibold text-[#22402C]">Oração do dia</p>
                <p className="text-sm italic text-[#2E261E] mt-1 leading-relaxed">
                  {selectedDay.prayer}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onToggleDay(selectedDay.day);
                setSelectedDay(null);
              }}
              className="mt-5 w-full h-12 rounded-full bg-[#22402C] hover:bg-[#193020] text-white font-medium text-sm transition-colors"
            >
              {completedDays.includes(selectedDay.day)
                ? 'Marcar como pendente'
                : 'Concluir Dia ' + selectedDay.day}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
