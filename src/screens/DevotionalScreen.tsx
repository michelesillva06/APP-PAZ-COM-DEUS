import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Headphones,
  Heart,
  NotebookPen,
  Share2,
} from 'lucide-react';
import { SpeechReaderBar } from '../components/SpeechReaderBar';
import { useSpeechReader } from '../hooks/useSpeechReader';
import type {
  DailyDevotional,
  FavoriteItem,
  ReadingHistoryItem,
  ScreenId,
} from '../types/app';
import type { SharePayload } from '../utils/shareCardGenerator';

interface DevotionalScreenProps {
  devotional: DailyDevotional;
  onBack: () => void;
  onNavigate: (screen: ScreenId) => void;
  onOpenAudio: () => void;
  onShare: (payload: SharePayload) => void;
  onRecordReading?: (item: Omit<ReadingHistoryItem, 'id' | 'readAt'>) => void;
  favorites: FavoriteItem[];
  onToggleFavorite: (item: Omit<FavoriteItem, 'savedAt'>) => void;
}

export const DevotionalScreen: React.FC<DevotionalScreenProps> = ({
  devotional,
  onBack,
  onNavigate,
  onOpenAudio,
  onShare,
  onRecordReading,
  favorites,
  onToggleFavorite,
}) => {
  const [expanded, setExpanded] = useState(false);

  const reader = useSpeechReader();

  // Stop reader automatically on unmount or when switching content
  useEffect(() => {
    return () => {
      reader.stop();
    };
  }, [devotional.id]);

  useEffect(() => {
    onRecordReading?.({
      itemId: devotional.id,
      itemType: 'devotional',
      title: devotional.title,
      subtitle: devotional.dateLabel,
    });
  }, [devotional.id, devotional.title, devotional.dateLabel]);

  const isFav = favorites.some(
    (f) => f.id === devotional.id && f.type === 'devotional'
  );

  const fullTextSnapshot = [
    devotional.subtitle,
    '',
    `${devotional.verseText} (${devotional.verseRef})`,
    '',
    devotional.leadParagraph,
    ...devotional.paragraphs,
    '',
    `Oração: ${devotional.closingPrayer}`,
  ].join('\n');

  const handleStartReading = () => {
    const textToRead = [
      devotional.title,
      devotional.subtitle,
      devotional.verseText,
      devotional.leadParagraph,
      ...devotional.paragraphs,
      'Oração do dia:',
      devotional.closingPrayer,
    ].join('. ');
    reader.playText(textToRead);
  };

  const handleShareDevotional = () => {
    reader.stop();
    onShare({
      kicker: `Devocional · ${devotional.dateLabel}`,
      title: devotional.title,
      verseText: devotional.verseText,
      verseRef: devotional.verseRef,
      bodyText: devotional.leadParagraph,
      imageUrl: devotional.imageUrl,
    });
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-12">
      <header className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={() => {
            reader.stop();
            onBack();
          }}
          aria-label="Voltar"
          className="w-11 h-11 rounded-full flex items-center justify-center text-[#2E261E] hover:bg-[#EFECE4] transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-serif text-[23px] sm:text-2xl font-semibold text-[#2E261E]">
          Devocional do Dia
        </h1>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleShareDevotional}
            aria-label="Compartilhar devocional"
            className="w-11 h-11 rounded-full flex items-center justify-center text-[#2E261E] hover:bg-[#EFECE4] transition-colors"
          >
            <Share2 className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() =>
              onToggleFavorite({
                id: devotional.id,
                type: 'devotional',
                title: devotional.title,
                subtitle: `${devotional.dateLabel} · ${devotional.verseRef}`,
                verseRef: devotional.verseRef,
                fullText: fullTextSnapshot,
                imageUrl: devotional.imageUrl,
              })
            }
            aria-label={isFav ? 'Remover dos favoritos' : 'Salvar devocional'}
            className="w-11 h-11 rounded-full flex items-center justify-center text-[#22402C] hover:bg-[#EFECE4] transition-colors"
          >
            <Heart className={`w-5 h-5 ${isFav ? 'fill-[#22402C]' : ''}`} />
          </button>
        </div>
      </header>

      <article className="space-y-5">
        <div className="rounded-3xl overflow-hidden h-48 sm:h-64 shadow-xs border border-[#EAE4D9]">
          <img
            src={devotional.imageUrl}
            alt={devotional.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Ouvir a leitura controls */}
        <SpeechReaderBar
          status={reader.status}
          rate={reader.rate}
          errorMsg={reader.errorMsg}
          onPlay={handleStartReading}
          onPause={reader.pause}
          onResume={reader.resume}
          onStop={reader.stop}
          onChangeRate={reader.changeRate}
          label="Ouvir a leitura"
        />

        <div className="text-center px-2 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#22402C]">
            {devotional.dateLabel}
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2E261E]">
            {devotional.title}
          </h2>
          <p className="text-sm sm:text-base font-medium text-[#4A433B] max-w-lg mx-auto">
            {devotional.subtitle}
          </p>
        </div>

        <p className="text-[15px] sm:text-base text-[#2E261E]/90 leading-relaxed text-center max-w-xl mx-auto">
          {devotional.leadParagraph}
        </p>

        <div className="rounded-2xl bg-[#F4EFE4] border border-[#E7DFCE] p-5 sm:p-6 text-center">
          <p className="font-serif italic text-lg sm:text-xl text-[#2E261E] leading-relaxed">
            {devotional.verseText}{' '}
            <span className="not-italic font-sans text-xs sm:text-sm font-semibold text-[#6B655D]">
              ({devotional.verseRef})
            </span>
          </p>
        </div>

        {expanded && (
          <div className="rounded-3xl bg-white border border-[#EAE4D9] p-5 sm:p-7 space-y-5 shadow-2xs">
            <div className="space-y-3.5 text-[15px] text-[#2E261E] leading-relaxed">
              {devotional.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            <div className="pt-4 border-t border-[#EAE4D9]">
              <h3 className="font-serif text-xl font-semibold text-[#2E261E] mb-2">
                Para refletir hoje
              </h3>
              <ul className="space-y-2 text-sm text-[#4A433B] list-disc pl-5">
                {devotional.reflectionQuestions.map((q, i) => (
                  <li key={i}>{q}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-[#FAF8F4] border border-[#E6E0D4] p-4">
              <p className="text-xs font-semibold text-[#22402C] mb-1">Oração do dia</p>
              <p className="text-sm italic text-[#2E261E] leading-relaxed">
                {devotional.closingPrayer}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  reader.stop();
                  onNavigate('journal');
                }}
                className="h-11 rounded-full border border-[#22402C]/30 bg-white hover:bg-[#F4EFE4] text-[#22402C] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
              >
                <NotebookPen className="w-4 h-4" />
                <span>Anotar no Diário</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  reader.stop();
                  onOpenAudio();
                }}
                className="h-11 rounded-full border border-[#22402C]/30 bg-[#F4EFE4] hover:bg-[#EAE2D2] text-[#22402C] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Headphones className="w-4 h-4" />
                <span>Ouvir oração</span>
              </button>
              <button
                type="button"
                onClick={handleShareDevotional}
                className="h-11 rounded-full bg-[#22402C] hover:bg-[#193020] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Share2 className="w-4 h-4" />
                <span>Compartilhar</span>
              </button>
            </div>
          </div>
        )}

        <div className="pt-1 flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="flex-1 h-12 rounded-full bg-[#22402C] hover:bg-[#193020] active:scale-[0.99] text-white font-medium text-[15px] inline-flex items-center justify-center gap-2 shadow-sm transition-all"
          >
            <span>{expanded ? 'Recolher reflexão' : 'Refletir mais'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          {!expanded && (
            <button
              type="button"
              onClick={handleShareDevotional}
              className="h-12 px-6 rounded-full border border-[#D8D0C3] bg-white hover:bg-[#F4EFE4] text-[#2E261E] font-medium text-sm inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span>Compartilhar</span>
            </button>
          )}
        </div>
      </article>
    </div>
  );
};
