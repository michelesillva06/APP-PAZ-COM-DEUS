import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Check,
  ChevronRight,
  Heart,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';
import { AudioPlayerBar } from '../components/AudioPlayerBar';
import { PortalSheet } from '../components/PortalSheet';
import { ResilientImage } from '../components/ResilientImage';
import { DAILY_PRACTICAL_EXERCISES } from '../data/appCompanionContent';
import { ASSETS } from '../data/content';
import {
  ALL_EBOOK_ITEMS,
  EBOOK_INTRO_ITEMS,
  EBOOK_JOURNEY_1_ITEMS,
  EBOOK_JOURNEY_2_ITEMS,
  EBOOK_JOURNEY_3_ITEMS,
  EBOOK_OUTRO_ITEMS,
  type EbookItem,
} from '../data/ebookContent';
import { getDayAudioId } from '../data/offlineAudioCatalog';
import type { FavoriteItem, ReadingHistoryItem } from '../types/app';
import type { SharePayload } from '../utils/shareCardGenerator';

interface JourneyScreenProps {
  completedDays: number[];
  onToggleDay: (dayNumber: number) => void;
  completedExercises: Record<number, string>;
  todayDateStamp: string;
  onToggleExercise: (dayNumber: number) => void;
  onBack: () => void;
  favorites: FavoriteItem[];
  onToggleFavorite: (item: Omit<FavoriteItem, 'savedAt'>) => void;
  onShare: (payload: SharePayload) => void;
  onRecordReading?: (item: Omit<ReadingHistoryItem, 'id' | 'readAt'>) => void;
  initialReadingId?: string | null;
  onClearInitialReading?: () => void;
}

export const JourneyScreen: React.FC<JourneyScreenProps> = ({
  completedDays,
  onToggleDay,
  completedExercises,
  todayDateStamp,
  onToggleExercise,
  onBack,
  favorites,
  onToggleFavorite,
  onShare,
  onRecordReading,
  initialReadingId,
  onClearInitialReading,
}) => {
  const [selectedItem, setSelectedItem] = useState<EbookItem | null>(() => {
    if (typeof window === 'undefined') return null;
    if (initialReadingId) {
      const target = ALL_EBOOK_ITEMS.find((i) => i.id === initialReadingId);
      if (target) return target;
    }
    const lastId = null; // Leitura abre na pagina principal; Continuar usa a posicao salva
    if (lastId) {
      const found = ALL_EBOOK_ITEMS.find((i) => i.id === lastId);
      if (found) return found;
    }
    return null;
  });

  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg'>(() => {
    if (typeof window === 'undefined') return 'base';
    return (window.localStorage.getItem('paz_com_deus_font_size') as 'sm' | 'base' | 'lg') || 'base';
  });

  useEffect(() => {
    if (initialReadingId) {
      const target = ALL_EBOOK_ITEMS.find((i) => i.id === initialReadingId);
      if (target) setSelectedItem(target);
      onClearInitialReading?.();
    }
  }, [initialReadingId, onClearInitialReading]);

  useEffect(() => {
    if (selectedItem) {
      window.localStorage.setItem('paz_com_deus_last_reading_id', selectedItem.id);
      if (selectedItem.type === 'day' && selectedItem.dayNumber) {
        onRecordReading?.({
          itemId: selectedItem.id,
          itemType: 'devotional',
          title: selectedItem.title,
          subtitle: selectedItem.bibleRef || selectedItem.subtitle,
        });
      }
    }
  }, [selectedItem?.id]);

  useEffect(() => {
    window.localStorage.setItem('paz_com_deus_font_size', fontSize);
  }, [fontSize]);

  const isFav = (id: string) => favorites.some((f) => f.id === id);

  const nextUnreadDay =
    ALL_EBOOK_ITEMS.find(
      (item) => item.type === 'day' && item.dayNumber && !completedDays.includes(item.dayNumber)
    ) || EBOOK_JOURNEY_1_ITEMS[0];

  const handleShare = (item: EbookItem) => {
    onShare({
      kicker:
        item.type === 'day'
          ? `Dia ${item.dayNumber} · Encontrando a Paz com Deus`
          : 'Devocional · Mariza Mendanha',
      title: item.title,
      verseText: item.heartQuote,
      verseRef: item.bibleRef || 'Mariza Mendanha',
      bodyText: item.message[0],
      imageUrl: item.imageUrl || ASSETS.morningHorizon,
    });
  };

  const currentIndex = selectedItem
    ? ALL_EBOOK_ITEMS.findIndex((i) => i.id === selectedItem.id)
    : -1;
  const prevItem = currentIndex > 0 ? ALL_EBOOK_ITEMS[currentIndex - 1] : null;
  const nextItem =
    currentIndex >= 0 && currentIndex < ALL_EBOOK_ITEMS.length - 1
      ? ALL_EBOOK_ITEMS[currentIndex + 1]
      : null;

  const fontClass =
    fontSize === 'sm'
      ? 'text-[15px] leading-[1.7]'
      : fontSize === 'lg'
      ? 'text-lg sm:text-[20px] leading-[1.8]'
      : 'text-base sm:text-[17px] leading-[1.75]';

  const journeys: Array<{
    key: string;
    title: string;
    subtitle: string;
    items: EbookItem[];
  }> = [
    {
      key: 'j1',
      title: 'Primeira Jornada',
      subtitle: 'Dias 1 a 7: Fortalecendo os primeiros passos da fé',
      items: EBOOK_JOURNEY_1_ITEMS,
    },
    {
      key: 'j2',
      title: 'Segunda Jornada',
      subtitle: 'Dias 8 a 14: Aprendendo a confiar e descansar em Deus',
      items: EBOOK_JOURNEY_2_ITEMS,
    },
    {
      key: 'j3',
      title: 'Terceira Jornada',
      subtitle: 'Dias 15 a 21: Vivendo uma fé renovada e permanecendo na presença de Deus',
      items: EBOOK_JOURNEY_3_ITEMS,
    },
  ];

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-28 md:pb-12 animate-fade-in">
      <header className="flex items-center justify-between mb-5">
        <button
          type="button"
          onClick={onBack}
          aria-label="Voltar ao Início"
          className="w-11 h-11 rounded-full flex items-center justify-center text-[#2E261E] hover:bg-[#EFECE4] transition-colors active:scale-95"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <h1 className="font-serif text-[28px] font-semibold text-[#2E261E] leading-none">
            Leitura
          </h1>
          <p className="text-[11px] text-[#6B655D] mt-1">
            Encontrando a Paz com Deus
          </p>
        </div>
        <span className="text-xs font-semibold text-[#22402C] tabular-nums pr-1">
          {completedDays.length}/21 dias
        </span>
      </header>

      {/* Hero Banner */}
      <section className="relative rounded-3xl overflow-hidden h-60 sm:h-64 border border-[#C59B52]/40 shadow-[0_10px_28px_rgba(34,64,44,0.14)] mb-6">
        <ResilientImage
          src={ASSETS.challengeMountain}
          alt="Encontrando a Paz com Deus"
          className="absolute inset-0 w-full h-full object-cover saturate-150 brightness-110 contrast-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#16271C]/92 via-[#1E3325]/55 to-[#6B4F23]/20"
        />
        <div
          aria-hidden="true"
          className="absolute inset-3 rounded-[20px] border border-[#E8CFA1]/25 pointer-events-none"
        />
        <div className="relative z-10 h-full flex flex-col items-center justify-end pb-6 px-6 text-center text-white">
          <p className="text-[15px] sm:text-base font-extrabold text-white mb-1 [text-shadow:0_2px_10px_rgba(0,0,0,0.9)]">
            Por Mariza Mendanha · E-book Devocional Completo
          </p>
          <h2 className="font-serif text-[32px] sm:text-4xl font-extrabold leading-tight [text-shadow:0_3px_14px_rgba(0,0,0,0.9)]">
            Encontrando a Paz com Deus
          </h2>
        </div>
      </section>

      {/* Continue reading prompt */}
      <div className="mb-7">
        <button
          type="button"
          onClick={() => setSelectedItem(nextUnreadDay)}
          className="w-full rounded-3xl bg-gradient-to-r from-[#22402C] via-[#1D3826] to-[#172C1E] border border-[#C59B52]/35 text-white p-5 sm:p-6 text-left shadow-[0_10px_26px_rgba(34,64,44,0.18)] hover:brightness-105 transition-all flex items-center justify-between gap-4 active:scale-[0.99]"
        >
          <div className="min-w-0">
            <p className="text-xs text-[#E8CFA1] font-medium">Continuar de onde parei</p>
            <h3 className="font-serif text-xl sm:text-2xl font-semibold mt-0.5 leading-snug">
              {nextUnreadDay.title}
            </h3>
            <p className="text-xs text-white/80 mt-1 truncate">
              {nextUnreadDay.bibleRef || nextUnreadDay.subtitle || 'Toque para prosseguir na jornada'}
            </p>
          </div>
          <div className="w-11 h-11 rounded-full bg-white/15 border border-[#E8CFA1]/30 flex items-center justify-center shrink-0">
            <ChevronRight className="w-5 h-5 text-[#E8CFA1]" />
          </div>
        </button>
      </div>

      {/* Introductory Pages */}
      <div className="mb-8 space-y-3">
        <h3 className="font-serif text-xl font-semibold text-[#2E261E] px-1">
          Páginas Iniciais
        </h3>
        <div className="rounded-3xl bg-white border border-[#E6DFD1] divide-y divide-[#F1ECE2] shadow-[0_4px_16px_rgba(34,64,44,0.04)] overflow-hidden">
          {EBOOK_INTRO_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedItem(item)}
              className="w-full flex items-center justify-between gap-3 px-5 py-4 hover:bg-[#FAF8F4] transition-colors text-left min-h-[60px]"
            >
              <div className="min-w-0">
                <p className="text-sm sm:text-base font-semibold text-[#2E261E] truncate">
                  {item.title}
                </p>
                <p className="text-xs text-[#6B655D] truncate mt-0.5">{item.subtitle}</p>
              </div>
              <span className="w-9 h-9 rounded-full bg-[#F4EFE4] flex items-center justify-center text-[#22402C] shrink-0">
                <ChevronRight className="w-4 h-4" />
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* The 3 Journeys with per-journey progress */}
      {journeys.map((journey) => {
        const journeyDoneCount = journey.items.filter(
          (it) => it.dayNumber && completedDays.includes(it.dayNumber)
        ).length;
        const journeyTotal = journey.items.length;
        const journeyPct = Math.round((journeyDoneCount / journeyTotal) * 100);

        return (
          <section key={journey.key} className="mb-8 space-y-3">
            <div className="px-1 space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h3 className="font-serif text-xl font-semibold text-[#2E261E]">
                    {journey.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#6B655D]">{journey.subtitle}</p>
                </div>
                <span className="text-xs font-semibold text-[#8E6928] tabular-nums">
                  {journeyDoneCount}/{journeyTotal} concluídos
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#EAE3D3] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#22402C] to-[#C59B52] transition-all duration-500"
                  style={{ width: `${journeyPct}%` }}
                />
              </div>
            </div>

            <div className="rounded-3xl bg-white border border-[#E6DFD1] divide-y divide-[#F1ECE2] shadow-[0_4px_16px_rgba(34,64,44,0.04)] overflow-hidden">
              {journey.items.map((item) => {
                const done = item.dayNumber ? completedDays.includes(item.dayNumber) : false;
                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-3 px-4 py-3.5 transition-colors ${
                      done ? 'bg-[#FAF9F5]' : 'hover:bg-[#FAF8F4]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => item.dayNumber && onToggleDay(item.dayNumber)}
                        aria-label={
                          done ? `Desmarcar Dia ${item.dayNumber}` : `Concluir Dia ${item.dayNumber}`
                        }
                        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all active:scale-90 ${
                          done
                            ? 'bg-gradient-to-br from-[#22402C] to-[#C59B52] text-white shadow-xs animate-check-pop'
                            : 'border-2 border-[#C8BFB0] hover:border-[#22402C] bg-white text-transparent'
                        }`}
                      >
                        <Check className="w-4 h-4" strokeWidth={2.5} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedItem(item)}
                        className="min-w-0 flex-1 text-left py-1"
                      >
                        <p
                          className={`text-sm sm:text-[15px] font-semibold truncate ${
                            done ? 'text-[#22402C]' : 'text-[#2E261E]'
                          }`}
                        >
                          {item.title}
                        </p>
                        <p className="text-xs text-[#6B655D] truncate mt-0.5">
                          {item.bibleRef}
                        </p>
                      </button>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {done && (
                        <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold text-[#8E6928]">
                          <Award className="w-3.5 h-3.5" />
                          <span>Lido</span>
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedItem(item)}
                        aria-label={`Abrir ${item.title}`}
                        className="w-10 h-10 rounded-full flex items-center justify-center text-[#6B655D] hover:bg-[#EFECE4] hover:text-[#22402C] transition-colors"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      {/* Closing Page */}
      <div className="mb-6 space-y-3">
        <h3 className="font-serif text-xl font-semibold text-[#2E261E] px-1">Página Final</h3>
        <div className="rounded-3xl bg-white border border-[#E6DFD1] divide-y divide-[#F1ECE2] shadow-[0_4px_16px_rgba(34,64,44,0.04)] overflow-hidden">
          {EBOOK_OUTRO_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedItem(item)}
              className="w-full flex items-center justify-between gap-3 px-5 py-4 hover:bg-[#FAF8F4] transition-colors text-left min-h-[60px]"
            >
              <div className="min-w-0">
                <p className="text-sm sm:text-base font-semibold text-[#2E261E] truncate">
                  {item.title}
                </p>
                <p className="text-xs text-[#6B655D] truncate mt-0.5">{item.subtitle}</p>
              </div>
              <span className="w-9 h-9 rounded-full bg-[#F4EFE4] flex items-center justify-center text-[#22402C] shrink-0">
                <ChevronRight className="w-4 h-4" />
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Reading Detail Modal */}
      {selectedItem &&
        (() => {
          const fav = isFav(selectedItem.id);
          const isDone = selectedItem.dayNumber
            ? completedDays.includes(selectedItem.dayNumber)
            : false;
          const fullFullText = [
            selectedItem.title,
            selectedItem.bibleRef || '',
            ...selectedItem.message,
            ...selectedItem.reflection,
            ...selectedItem.prayer,
            ...selectedItem.practice,
            selectedItem.heartQuote,
          ].join('. ');

          return (
            <PortalSheet
              open
              onClose={() => setSelectedItem(null)}
              variant="reader"
              maxWidthClass="sm:max-w-3xl"
            >
              {/* Sticky Modal Header */}
              <div className="shrink-0 flex items-center justify-between gap-2 px-4 sm:px-6 py-3 bg-white border-b border-[#EAE4D9]">
                <div className="flex items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() => setSelectedItem(null)}
                    aria-label="Voltar para Leitura"
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-2.5 -ml-1 rounded-full text-xs sm:text-sm font-semibold text-[#22402C] hover:bg-[#F4EFE4] transition-colors shrink-0"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span className="hidden xs:inline sm:inline">Voltar</span>
                  </button>
                  <span className="text-xs font-semibold text-[#6B655D] tabular-nums truncate">
                    {selectedItem.type === 'day'
                      ? `Dia ${selectedItem.dayNumber} de 21`
                      : selectedItem.type === 'intro'
                      ? 'Introdução'
                      : 'Encerramento'}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                  {/* Font Size Adjuster */}
                  <div className="flex items-center bg-[#F4EFE4] rounded-full p-1 gap-0.5">
                    <button
                      type="button"
                      onClick={() => setFontSize('sm')}
                      className={`min-w-[32px] h-8 px-2 rounded-full text-xs font-semibold transition-colors ${
                        fontSize === 'sm' ? 'bg-[#22402C] text-white' : 'text-[#6B655D]'
                      }`}
                      title="Fonte menor"
                    >
                      A-
                    </button>
                    <button
                      type="button"
                      onClick={() => setFontSize('base')}
                      className={`min-w-[32px] h-8 px-2 rounded-full text-xs font-semibold transition-colors ${
                        fontSize === 'base' ? 'bg-[#22402C] text-white' : 'text-[#6B655D]'
                      }`}
                      title="Fonte normal"
                    >
                      A
                    </button>
                    <button
                      type="button"
                      onClick={() => setFontSize('lg')}
                      className={`min-w-[32px] h-8 px-2 rounded-full text-xs font-semibold transition-colors ${
                        fontSize === 'lg' ? 'bg-[#22402C] text-white' : 'text-[#6B655D]'
                      }`}
                      title="Fonte maior"
                    >
                      A+
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onToggleFavorite({
                        id: selectedItem.id,
                        type: 'devotional',
                        title: selectedItem.title,
                        subtitle:
                          selectedItem.bibleRef ||
                          selectedItem.subtitle ||
                          'Encontrando a Paz com Deus',
                        verseRef: selectedItem.bibleRef,
                        fullText: selectedItem.heartQuote,
                        imageUrl: selectedItem.imageUrl,
                      })
                    }
                    aria-label={fav ? 'Remover favorito' : 'Favoritar'}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all active:scale-90 ${
                      fav
                        ? 'bg-[#22402C] text-[#E8CFA1]'
                        : 'bg-[#F4EFE4] text-[#6B655D] hover:bg-[#EAE4D9]'
                    }`}
                  >
                    <Heart
                      className={`w-5 h-5 transition-transform ${
                        fav ? 'fill-[#E8CFA1] scale-110' : ''
                      }`}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleShare(selectedItem)}
                    aria-label="Compartilhar"
                    className="w-10 h-10 rounded-full bg-[#F4EFE4] text-[#6B655D] hover:bg-[#EAE4D9] flex items-center justify-center transition-colors"
                  >
                    <Share2 className="w-5 h-5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedItem(null)}
                    aria-label="Fechar leitura"
                    className="w-11 h-11 rounded-full bg-[#22402C] text-white hover:bg-[#193020] flex items-center justify-center transition-colors shadow-xs"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Modal Body (Scrollable internally only) */}
              <div className="p-5 sm:p-8 overflow-y-auto overscroll-contain space-y-6 flex-1 min-h-0">
                  <div>
                    {selectedItem.subtitle && (
                      <p className="text-xs font-medium text-[#8E6928] mb-1">
                        {selectedItem.subtitle}
                      </p>
                    )}
                    <h2 className="font-serif text-[26px] sm:text-3xl font-bold text-[#2E261E] leading-tight">
                      {selectedItem.title}
                    </h2>
                    {selectedItem.bibleRef && (
                      <div className="mt-3 inline-block rounded-2xl bg-[#F4EFE4] px-4 py-2 border border-[#E7DFCE]">
                        <p className="font-serif italic text-sm sm:text-base text-[#2E261E]">
                          {selectedItem.bibleRef}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Gemini TTS Audio Player */}
                  <AudioPlayerBar
                    key={selectedItem.id}
                    textToRead={fullFullText}
                    audioId={
                      selectedItem.type === 'day' && selectedItem.dayNumber
                        ? getDayAudioId(selectedItem.dayNumber)
                        : undefined
                    }
                    title={selectedItem.title}
                  />

                  {/* 1. Mensagem do dia */}
                  <div className="space-y-3.5 pt-1">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#22402C]">
                      1. Mensagem do dia
                    </h4>
                    <div className={`space-y-3.5 text-[#2E261E] ${fontClass}`}>
                      {selectedItem.message.map((p, idx) => (
                        <p key={idx}>{p}</p>
                      ))}
                    </div>
                  </div>

                  {/* 2. Reflexão pessoal */}
                  {selectedItem.reflection.length > 0 && (
                    <div className="space-y-3 pt-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#22402C]">
                        2. Reflexão pessoal
                      </h4>
                      <div className="rounded-2xl bg-white border border-[#EAE4D9] p-5 space-y-2.5 shadow-2xs">
                        {selectedItem.reflection.map((ref, idx) => (
                          <p key={idx} className={`text-[#2E261E] italic ${fontClass}`}>
                            • {ref}
                          </p>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 3. Oração */}
                  {selectedItem.prayer.length > 0 && (
                    <div className="space-y-3 pt-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#22402C]">
                        3. Oração
                      </h4>
                      <div className="rounded-2xl bg-[#F4EFE4] border border-[#E7DFCE] p-5">
                        {selectedItem.prayer.map((pr, idx) => (
                          <p key={idx} className={`text-[#2E261E] italic ${fontClass}`}>
                            {pr}
                          </p>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 4. Exercício prático (e-book) */}
                  {selectedItem.practice.length > 0 && (
                    <div className="space-y-3 pt-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#22402C]">
                        4. Exercício prático (e-book)
                      </h4>
                      <div className="rounded-2xl bg-white border border-[#EAE4D9] p-5 shadow-2xs">
                        {selectedItem.practice.map((prac, idx) => (
                          <p key={idx} className={`text-[#2E261E] font-medium ${fontClass}`}>
                            {prac}
                          </p>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Exercício de hoje — orientação do aplicativo */}
                  {selectedItem.type === 'day' &&
                    selectedItem.dayNumber &&
                    DAILY_PRACTICAL_EXERCISES[selectedItem.dayNumber] &&
                    (() => {
                      const extraEx = DAILY_PRACTICAL_EXERCISES[selectedItem.dayNumber!];
                      const exerciseDoneToday =
                        completedExercises[selectedItem.dayNumber!] === todayDateStamp;

                      return (
                        <div className="space-y-2.5 pt-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-[#6B4F23]">
                              Exercício de hoje — orientação do aplicativo
                            </h4>
                            <span className="text-[11px] font-medium text-[#6B655D]">
                              Prática complementar · Não altera o texto da autora
                            </span>
                          </div>
                          <div
                            className={`rounded-2xl border p-5 space-y-3 transition-all ${
                              exerciseDoneToday
                                ? 'bg-[#F3F7F2] border-[#B6CBB6]'
                                : 'bg-[#FDF9F0] border-[#E5D7B8]'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-serif text-xl font-semibold text-[#2E261E]">
                                {extraEx.title}
                              </p>
                              {exerciseDoneToday && (
                                <span className="w-8 h-8 rounded-full bg-[#C59B52] text-white flex items-center justify-center shrink-0 animate-check-pop">
                                  <Award className="w-4 h-4" />
                                </span>
                              )}
                            </div>
                            <p className={`text-[#2E261E] ${fontClass}`}>{extraEx.instruction}</p>
                            <button
                              type="button"
                              onClick={() => onToggleExercise(selectedItem.dayNumber!)}
                              className={`inline-flex items-center gap-2 px-5 h-11 rounded-full text-xs sm:text-sm font-semibold transition-all active:scale-[0.98] ${
                                exerciseDoneToday
                                  ? 'bg-[#22402C] text-white animate-check-pop'
                                  : 'bg-white border border-[#D4C5A3] text-[#22402C] hover:bg-[#F4EFE4]'
                              }`}
                            >
                              <Check className="w-4 h-4" />
                              <span>
                                {exerciseDoneToday
                                  ? 'Feito hoje · Salvo neste aparelho'
                                  : 'Marcar como feito hoje'}
                              </span>
                            </button>
                          </div>
                        </div>
                      );
                    })()}

                  {/* 5. Frase para guardar no coração */}
                  {selectedItem.heartQuote && (
                    <div className="space-y-3 pt-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#22402C]">
                        5. Frase para guardar no coração
                      </h4>
                      <div className="rounded-3xl bg-gradient-to-br from-[#22402C] to-[#172C1E] border-2 border-[#D6AF66] p-6 text-center text-white shadow-lg space-y-2.5">
                        <Sparkles className="w-6 h-6 text-[#D6AF66] mx-auto" />
                        <p className="font-serif italic text-xl sm:text-2xl text-[#F7F4EE] leading-relaxed">
                          {selectedItem.heartQuote}
                        </p>
                        <p className="text-xs text-[#E8CFA1] font-medium tracking-wide">
                          Encontrando a Paz com Deus
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Encouraging confirmation when day is marked read */}
                  {selectedItem.dayNumber && isDone && (
                    <div className="rounded-2xl bg-[#E8F0E8] border border-[#C6DAC7] px-4 py-3 flex items-center gap-3 text-xs sm:text-sm text-[#22402C] font-medium animate-fade-in">
                      <Award className="w-5 h-5 text-[#C59B52] shrink-0" />
                      <span>
                        Dia {selectedItem.dayNumber} concluído! Que essa Palavra acompanhe os seus passos hoje.
                      </span>
                    </div>
                  )}

                  {/* Action buttons inside modal */}
                  <div className="pt-4 border-t border-[#EAE4D9] flex flex-wrap items-center justify-between gap-3">
                    {selectedItem.dayNumber && (
                      <button
                        type="button"
                        onClick={() => {
                          if (selectedItem.dayNumber) onToggleDay(selectedItem.dayNumber);
                        }}
                        className={`px-5 h-12 rounded-full font-semibold text-sm inline-flex items-center gap-2 transition-all active:scale-[0.98] ${
                          isDone
                            ? 'bg-gradient-to-r from-[#22402C] to-[#2C5238] text-white shadow-sm animate-check-pop'
                            : 'bg-[#EFECE4] text-[#22402C] hover:bg-[#EAE4D9]'
                        }`}
                      >
                        <Check className="w-4 h-4" />
                        <span>{isDone ? 'Lido · Concluído' : 'Marcar como lido'}</span>
                      </button>
                    )}

                    <div className="flex items-center gap-2 ml-auto">
                      {prevItem && (
                        <button
                          type="button"
                          onClick={() => setSelectedItem(prevItem)}
                          className="px-4 h-11 rounded-full border border-[#D8D0C3] bg-white hover:bg-[#F4EFE4] text-[#2E261E] text-sm font-medium transition-colors whitespace-nowrap"
                        >
                          ← Anterior
                        </button>
                      )}
                      {nextItem && (
                        <button
                          type="button"
                          onClick={() => setSelectedItem(nextItem)}
                          className="px-5 h-11 rounded-full bg-[#22402C] hover:bg-[#193020] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                        >
                          Próximo →
                        </button>
                      )}
                    </div>
                  </div>
                </div>
            </PortalSheet>
          );
        })()}
    </div>
  );
};
