import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  MessageCircleHeart,
  NotebookPen,
} from 'lucide-react';
import { DAILY_DEVOTIONAL } from '../data/content';
import type { FavoriteItem, ScreenId } from '../types/app';

interface DevotionalScreenProps {
  onBack: () => void;
  onNavigate: (screen: ScreenId) => void;
  favorites: FavoriteItem[];
  onToggleFavorite: (item: Omit<FavoriteItem, 'savedAt'>) => void;
}

export const DevotionalScreen: React.FC<DevotionalScreenProps> = ({
  onBack,
  onNavigate,
  favorites,
  onToggleFavorite,
}) => {
  const [expanded, setExpanded] = useState(false);

  const isFav = favorites.some(
    (f) => f.id === DAILY_DEVOTIONAL.id && f.type === 'devotional'
  );

  return (
    <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-12">
      <header className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={onBack}
          aria-label="Voltar"
          className="w-11 h-11 rounded-full flex items-center justify-center text-[#2E261E] hover:bg-[#EFECE4] transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-serif text-[23px] sm:text-2xl font-semibold text-[#2E261E]">
          Devocional do Dia
        </h1>
        <button
          type="button"
          onClick={() =>
            onToggleFavorite({
              id: DAILY_DEVOTIONAL.id,
              type: 'devotional',
              title: DAILY_DEVOTIONAL.title,
              subtitle: DAILY_DEVOTIONAL.verseRef,
            })
          }
          aria-label={isFav ? 'Remover dos favoritos' : 'Salvar devocional'}
          className="w-11 h-11 rounded-full flex items-center justify-center text-[#22402C] hover:bg-[#EFECE4] transition-colors"
        >
          <Heart className={`w-5 h-5 ${isFav ? 'fill-[#22402C]' : ''}`} />
        </button>
      </header>

      <article className="space-y-5">
        <div className="rounded-3xl overflow-hidden h-48 sm:h-64 shadow-xs border border-[#EAE4D9]">
          <img
            src={DAILY_DEVOTIONAL.imageUrl}
            alt="Broto verde crescendo sob a luz da manhã"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="text-center px-2 space-y-2">
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2E261E]">
            {DAILY_DEVOTIONAL.title}
          </h2>
          <p className="text-sm sm:text-base font-medium text-[#4A433B] max-w-lg mx-auto">
            {DAILY_DEVOTIONAL.subtitle}
          </p>
        </div>

        <p className="text-[15px] sm:text-base text-[#2E261E]/90 leading-relaxed text-center max-w-xl mx-auto">
          {DAILY_DEVOTIONAL.leadParagraph}
        </p>

        <div className="rounded-2xl bg-[#F4EFE4] border border-[#E7DFCE] p-5 sm:p-6 text-center">
          <p className="font-serif italic text-lg sm:text-xl text-[#2E261E] leading-relaxed">
            {DAILY_DEVOTIONAL.verseText}{' '}
            <span className="not-italic font-sans text-xs sm:text-sm font-semibold text-[#6B655D]">
              ({DAILY_DEVOTIONAL.verseRef})
            </span>
          </p>
        </div>

        {expanded && (
          <div className="rounded-3xl bg-white border border-[#EAE4D9] p-5 sm:p-7 space-y-5 shadow-2xs">
            <div className="space-y-3.5 text-[15px] text-[#2E261E] leading-relaxed">
              {DAILY_DEVOTIONAL.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            <div className="pt-4 border-t border-[#EAE4D9]">
              <h3 className="font-serif text-xl font-semibold text-[#2E261E] mb-2">
                Para refletir hoje
              </h3>
              <ul className="space-y-2 text-sm text-[#4A433B] list-disc pl-5">
                {DAILY_DEVOTIONAL.reflectionQuestions.map((q, i) => (
                  <li key={i}>{q}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-[#FAF8F4] border border-[#E6E0D4] p-4">
              <p className="text-xs font-semibold text-[#22402C] mb-1">Oração do dia</p>
              <p className="text-sm italic text-[#2E261E] leading-relaxed">
                {DAILY_DEVOTIONAL.closingPrayer}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('journal')}
                className="h-11 rounded-full border border-[#22402C]/30 bg-white hover:bg-[#F4EFE4] text-[#22402C] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
              >
                <NotebookPen className="w-4 h-4" />
                <span>Anotar no Diário</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('assistant')}
                className="h-11 rounded-full bg-[#22402C] hover:bg-[#193020] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircleHeart className="w-4 h-4" />
                <span>Conversar sobre este tema</span>
              </button>
            </div>
          </div>
        )}

        <div className="pt-1">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="w-full h-12 rounded-full bg-[#22402C] hover:bg-[#193020] active:scale-[0.99] text-white font-medium text-[15px] inline-flex items-center justify-center gap-2 shadow-sm transition-all"
          >
            <span>{expanded ? 'Recolher reflexão' : 'Refletir mais'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </article>
    </div>
  );
};
