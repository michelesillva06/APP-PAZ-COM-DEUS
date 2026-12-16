import React, { useState, useEffect } from 'react';
import { ArrowLeft, Check, ChevronRight, Heart, Share2, Sparkles, X } from 'lucide-react';
import { AudioPlayerBar } from '../components/AudioPlayerBar';
import { DAILY_PRACTICAL_EXERCISES } from '../data/appCompanionContent';
import { ALL_EBOOK_ITEMS, EBOOK_INTRO_ITEMS, EBOOK_JOURNEY_1_ITEMS, EBOOK_JOURNEY_2_ITEMS, EBOOK_JOURNEY_3_ITEMS, EBOOK_OUTRO_ITEMS, type EbookItem } from '../data/ebookContent';
import { ASSETS } from '../data/content';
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
    const lastId = window.localStorage.getItem('paz_com_deus_last_reading_id');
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

  const nextUnreadDay = ALL_EBOOK_ITEMS.find(
    (item) => item.type === 'day' && item.dayNumber && !completedDays.includes(item.dayNumber)
  ) || EBOOK_JOURNEY_1_ITEMS[0];

  const handleShare = (item: EbookItem) => {
    onShare({
      kicker: item.type === 'day' ? `Dia ${item.dayNumber} · Encontrando a Paz com Deus` : 'Devocional · Mariza Mendanha',
      title: item.title,
      verseText: item.heartQuote,
      verseRef: item.bibleRef || 'Mariza Mendanha',
      bodyText: item.message[0],
      imageUrl: item.imageUrl || ASSETS.morningHorizon,
    });
  };

  const currentIndex = selectedItem ? ALL_EBOOK_ITEMS.findIndex((i) => i.id === selectedItem.id) : -1;
  const prevItem = currentIndex > 0 ? ALL_EBOOK_ITEMS[currentIndex - 1] : null;
  const nextItem = currentIndex >= 0 && currentIndex < ALL_EBOOK_ITEMS.length - 1 ? ALL_EBOOK_ITEMS[currentIndex + 1] : null;

  const fontClass = fontSize === 'sm' ? 'text-sm' : fontSize === 'lg' ? 'text-lg sm:text-xl' : 'text-base sm:text-[17px]';

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-28 md:pb-12 animate-fade-in">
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
          Leitura
        </h1>
        <span className="text-xs font-semibold text-[#22402C] tabular-nums pr-2">
          {completedDays.length}/21 dias
        </span>
      </header>

      {/* Hero Banner */}
      <section className="relative rounded-3xl overflow-hidden h-48 sm:h-56 shadow-[0_6px_22px_rgba(34,64,44,0.12)] mb-6">
        <img
          src={ASSETS.challengeMountain}
          alt="Encontrando a Paz com Deus"
          className="w-full h-full object-cover"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#192820]/90 via-[#192820]/50 to-black/15" />
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-5 px-6 text-center text-white">
          <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-xs font-medium text-[#E8CFA1] mb-2">
            Por Mariza Mendanha
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold leading-tight">
            Encontrando a Paz com Deus
          </h2>
          <p className="text-xs sm:text-sm text-white/85 mt-1">E-book Devocional Completo</p>
        </div>
      </section>

      {/* Continue reading prompt */}
      <div className="mb-6">
        <button
          type="button"
          onClick={() => setSelectedItem(nextUnreadDay)}
          className="w-full rounded-2xl bg-[#22402C] text-white p-5 text-left shadow-lg hover:bg-[#193020] transition-all flex items-center justify-between gap-4"
        >
          <div>
            <p className="text-xs text-[#E8CFA1] font-medium">Continuar leitura</p>
            <h3 className="font-serif text-xl font-semibold mt-0.5">{nextUnreadDay.title}</h3>
            <p className="text-xs text-white/80 mt-1">{nextUnreadDay.subtitle || 'Toque para prosseguir na jornada'}</p>
          </div>
          <div className="w-11 h-11 rounded-full bg-white/20 flex items-center justify-center shrink-0">
            <ChevronRight className="w-5 h-5 text-white" />
          </div>
        </button>
      </div>

      {/* Introductory Pages */}
      <div className="mb-6 space-y-3">
        <h3 className="font-serif text-lg font-semibold text-[#2E261E] px-1">Páginas Iniciais</h3>
        <div className="rounded-3xl bg-white border border-[#EAE4D9] divide-y divide-[#F0EBE1] shadow-2xs overflow-hidden">
          {EBOOK_INTRO_ITEMS.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-3 px-5 py-4 hover:bg-[#FAF8F4] transition-colors">
              <button
                type="button"
                onClick={() => setSelectedItem(item)}
                className="flex-1 text-left min-w-0"
              >
                <p className="text-sm sm:text-base font-semibold text-[#2E261E] truncate">{item.title}</p>
                <p className="text-xs text-[#6B655D] truncate mt-0.5">{item.subtitle}</p>
              </button>
              <button
                type="button"
                onClick={() => setSelectedItem(item)}
                aria-label={`Ler ${item.title}`}
                className="w-9 h-9 rounded-full bg-[#F4EFE4] flex items-center justify-center text-[#22402C] hover:bg-[#EAE4D9] shrink-0"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Journey 1 */}
      <div className="mb-6 space-y-3">
        <div className="px-1">
          <h3 className="font-serif text-lg font-semibold text-[#2E261E]">Primeira Jornada</h3>
          <p className="text-xs text-[#6B655D]">Dias 1 a 7: Fortalecendo os primeiros passos da fé</p>
        </div>
        <div className="rounded-3xl bg-white border border-[#EAE4D9] divide-y divide-[#F0EBE1] shadow-2xs overflow-hidden">
          {EBOOK_JOURNEY_1_ITEMS.map((item) => {
            const done = item.dayNumber ? completedDays.includes(item.dayNumber) : false;
            return (
              <div key={item.id} className="flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-[#FAF8F4] transition-colors">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => item.dayNumber && onToggleDay(item.dayNumber)}
                    aria-label={done ? `Desmarcar Dia ${item.dayNumber}` : `Concluir Dia ${item.dayNumber}`}
                    className={`w-7 h-7 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                      done ? 'bg-[#22402C] border-[#22402C] text-white' : 'border-[#8C857B]/55 hover:border-[#22402C]'
                    }`}
                  >
                    {done && <Check className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    className="min-w-0 flex-1 text-left py-1"
                  >
                    <p className={`text-sm sm:text-[15px] font-medium truncate ${done ? 'text-[#6B655D]' : 'text-[#2E261E]'}`}>
                      {item.title}
                    </p>
                    <p className="text-xs text-[#6B655D] truncate">{item.bibleRef}</p>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  aria-label={`Abrir ${item.title}`}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[#8C857B] hover:bg-[#EFECE4] shrink-0"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Journey 2 */}
      <div className="mb-6 space-y-3">
        <div className="px-1">
          <h3 className="font-serif text-lg font-semibold text-[#2E261E]">Segunda Jornada</h3>
          <p className="text-xs text-[#6B655D]">Dias 8 a 14: Aprendendo a confiar e descansar em Deus</p>
        </div>
        <div className="rounded-3xl bg-white border border-[#EAE4D9] divide-y divide-[#F0EBE1] shadow-2xs overflow-hidden">
          {EBOOK_JOURNEY_2_ITEMS.map((item) => {
            const done = item.dayNumber ? completedDays.includes(item.dayNumber) : false;
            return (
              <div key={item.id} className="flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-[#FAF8F4] transition-colors">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => item.dayNumber && onToggleDay(item.dayNumber)}
                    aria-label={done ? `Desmarcar Dia ${item.dayNumber}` : `Concluir Dia ${item.dayNumber}`}
                    className={`w-7 h-7 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                      done ? 'bg-[#22402C] border-[#22402C] text-white' : 'border-[#8C857B]/55 hover:border-[#22402C]'
                    }`}
                  >
                    {done && <Check className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    className="min-w-0 flex-1 text-left py-1"
                  >
                    <p className={`text-sm sm:text-[15px] font-medium truncate ${done ? 'text-[#6B655D]' : 'text-[#2E261E]'}`}>
                      {item.title}
                    </p>
                    <p className="text-xs text-[#6B655D] truncate">{item.bibleRef}</p>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  aria-label={`Abrir ${item.title}`}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[#8C857B] hover:bg-[#EFECE4] shrink-0"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Journey 3 */}
      <div className="mb-6 space-y-3">
        <div className="px-1">
          <h3 className="font-serif text-lg font-semibold text-[#2E261E]">Terceira Jornada</h3>
          <p className="text-xs text-[#6B655D]">Dias 15 a 21: Vivendo uma fé renovada e permanecendo na presença de Deus</p>
        </div>
        <div className="rounded-3xl bg-white border border-[#EAE4D9] divide-y divide-[#F0EBE1] shadow-2xs overflow-hidden">
          {EBOOK_JOURNEY_3_ITEMS.map((item) => {
            const done = item.dayNumber ? completedDays.includes(item.dayNumber) : false;
            return (
              <div key={item.id} className="flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-[#FAF8F4] transition-colors">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => item.dayNumber && onToggleDay(item.dayNumber)}
                    aria-label={done ? `Desmarcar Dia ${item.dayNumber}` : `Concluir Dia ${item.dayNumber}`}
                    className={`w-7 h-7 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                      done ? 'bg-[#22402C] border-[#22402C] text-white' : 'border-[#8C857B]/55 hover:border-[#22402C]'
                    }`}
                  >
                    {done && <Check className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    className="min-w-0 flex-1 text-left py-1"
                  >
                    <p className={`text-sm sm:text-[15px] font-medium truncate ${done ? 'text-[#6B655D]' : 'text-[#2E261E]'}`}>
                      {item.title}
                    </p>
                    <p className="text-xs text-[#6B655D] truncate">{item.bibleRef}</p>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  aria-label={`Abrir ${item.title}`}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[#8C857B] hover:bg-[#EFECE4] shrink-0"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Closing Page */}
      <div className="mb-6 space-y-3">
        <h3 className="font-serif text-lg font-semibold text-[#2E261E] px-1">Página Final</h3>
        <div className="rounded-3xl bg-white border border-[#EAE4D9] divide-y divide-[#F0EBE1] shadow-2xs overflow-hidden">
          {EBOOK_OUTRO_ITEMS.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-3 px-5 py-4 hover:bg-[#FAF8F4] transition-colors">
              <button
                type="button"
                onClick={() => setSelectedItem(item)}
                className="flex-1 text-left min-w-0"
              >
                <p className="text-sm sm:text-base font-semibold text-[#2E261E] truncate">{item.title}</p>
                <p className="text-xs text-[#6B655D] truncate mt-0.5">{item.subtitle}</p>
              </button>
              <button
                type="button"
                onClick={() => setSelectedItem(item)}
                aria-label={`Ler ${item.title}`}
                className="w-9 h-9 rounded-full bg-[#F4EFE4] flex items-center justify-center text-[#22402C] hover:bg-[#EAE4D9] shrink-0"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Reading Detail Modal / Screen */}
      {selectedItem && (() => {
        const fav = isFav(selectedItem.id);
        const isDone = selectedItem.dayNumber ? completedDays.includes(selectedItem.dayNumber) : false;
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
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-2 sm:p-4">
            <div className="w-full max-w-3xl rounded-3xl bg-[#FAF8F4] border border-[#EAE4D9] shadow-2xl max-h-[92vh] flex flex-col overflow-hidden animate-fade-in">
              {/* Modal Header */}
              <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-[#EAE4D9]">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#22402C]/10 text-[#22402C]">
                    {selectedItem.type === 'day' ? `Dia ${selectedItem.dayNumber} de 21` : selectedItem.type === 'intro' ? 'Introdução' : 'Encerramento'}
                  </span>
                </div>
                
                <div className="flex items-center gap-2">
                  {/* Font Size Adjuster */}
                  <div className="flex items-center bg-[#F4EFE4] rounded-full p-1 gap-1">
                    <button
                      type="button"
                      onClick={() => setFontSize('sm')}
                      className={`px-2 py-1 rounded-full text-xs font-semibold ${fontSize === 'sm' ? 'bg-[#22402C] text-white' : 'text-[#6B655D]'}`}
                      title="Fonte menor"
                    >
                      A-
                    </button>
                    <button
                      type="button"
                      onClick={() => setFontSize('base')}
                      className={`px-2 py-1 rounded-full text-xs font-semibold ${fontSize === 'base' ? 'bg-[#22402C] text-white' : 'text-[#6B655D]'}`}
                      title="Fonte normal"
                    >
                      A
                    </button>
                    <button
                      type="button"
                      onClick={() => setFontSize('lg')}
                      className={`px-2 py-1 rounded-full text-xs font-semibold ${fontSize === 'lg' ? 'bg-[#22402C] text-white' : 'text-[#6B655D]'}`}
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
                        subtitle: selectedItem.bibleRef || selectedItem.subtitle || 'Encontrando a Paz com Deus',
                        verseRef: selectedItem.bibleRef,
                        fullText: selectedItem.heartQuote,
                        imageUrl: selectedItem.imageUrl,
                      })
                    }
                    aria-label={fav ? 'Remover favorito' : 'Favoritar'}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                      fav ? 'bg-[#22402C] text-[#E8CFA1]' : 'bg-[#F4EFE4] text-[#6B655D] hover:bg-[#EAE4D9]'
                    }`}
                  >
                    <Heart className={`w-5 h-5 ${fav ? 'fill-[#E8CFA1]' : ''}`} />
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
                    onClick={() => {
                      setSelectedItem(null);
                    }}
                    aria-label="Fechar"
                    className="w-10 h-10 rounded-full bg-[#F4EFE4] text-[#6B655D] hover:bg-[#EAE4D9] flex items-center justify-center transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Modal Body (Scrollable) */}
              <div className="p-6 sm:p-8 overflow-y-auto space-y-6 flex-1">
                <div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2E261E] leading-tight">
                    {selectedItem.title}
                  </h2>
                  {selectedItem.subtitle && (
                    <p className="text-sm text-[#6B655D] mt-1">{selectedItem.subtitle}</p>
                  )}
                  {selectedItem.bibleRef && (
                    <div className="mt-3 inline-block rounded-2xl bg-[#F4EFE4] px-4 py-2 border border-[#E7DFCE]">
                      <p className="font-serif italic text-sm text-[#2E261E]">
                        {selectedItem.bibleRef}
                      </p>
                    </div>
                  )}
                </div>

                {/* Gemini TTS Audio Player */}
                <AudioPlayerBar
                  key={selectedItem.id}
                  textToRead={fullFullText}
                  title={selectedItem.title}
                />

                {/* 1. Mensagem do dia */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#22402C]">1. Mensagem do dia</h4>
                  <div className={`space-y-3 text-[#2E261E] leading-relaxed ${fontClass}`}>
                    {selectedItem.message.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                </div>

                {/* 2. Reflexão pessoal */}
                {selectedItem.reflection.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#22402C]">2. Reflexão pessoal</h4>
                    <div className="rounded-2xl bg-white border border-[#EAE4D9] p-5 space-y-2">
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
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#22402C]">3. Oração</h4>
                    <div className="rounded-2xl bg-[#F4EFE4] border border-[#E7DFCE] p-5">
                      {selectedItem.prayer.map((pr, idx) => (
                        <p key={idx} className={`text-[#2E261E] italic leading-relaxed ${fontClass}`}>
                          {pr}
                        </p>
                      ))}
                    </div>
                  </div>
                )}

                {/* 4. Exercício prático (original do e-book) */}
                {selectedItem.practice.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#22402C]">
                      4. Exercício prático (e-book)
                    </h4>
                    <div className="rounded-2xl bg-white border border-[#EAE4D9] p-5">
                      {selectedItem.practice.map((prac, idx) => (
                        <p key={idx} className={`text-[#2E261E] font-medium leading-relaxed ${fontClass}`}>
                          {prac}
                        </p>
                      ))}
                    </div>
                  </div>
                )}

                {/* Exercício de hoje — orientação do aplicativo (camada prática complementar) */}
                {selectedItem.type === 'day' &&
                  selectedItem.dayNumber &&
                  DAILY_PRACTICAL_EXERCISES[selectedItem.dayNumber] && (() => {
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
                        <div className="rounded-2xl bg-[#FDF9F0] border border-[#E5D7B8] p-5 space-y-3">
                          <p className="font-serif text-lg font-semibold text-[#2E261E]">
                            {extraEx.title}
                          </p>
                          <p className={`text-[#2E261E] leading-relaxed ${fontClass}`}>
                            {extraEx.instruction}
                          </p>
                          <button
                            type="button"
                            onClick={() => onToggleExercise(selectedItem.dayNumber!)}
                            className={`inline-flex items-center gap-2 px-4 h-10 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
                              exerciseDoneToday
                                ? 'bg-[#22402C] text-white'
                                : 'bg-white border border-[#D4C5A3] text-[#22402C] hover:bg-[#F4EFE4]'
                            }`}
                          >
                            <Check className="w-4 h-4" />
                            <span>
                              {exerciseDoneToday
                                ? 'Feito hoje (salvo neste aparelho)'
                                : 'Marcar como feito hoje'}
                            </span>
                          </button>
                        </div>
                      </div>
                    );
                  })()}

                {/* 5. Frase para guardar no coração (Green and Gold card) */}
                {selectedItem.heartQuote && (
                  <div className="space-y-3 pt-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#22402C]">5. Frase para guardar no coração</h4>
                    <div className="rounded-2xl bg-[#22402C] border-2 border-[#D6AF66] p-6 text-center text-white shadow-lg space-y-2">
                      <Sparkles className="w-6 h-6 text-[#D6AF66] mx-auto" />
                      <p className="font-serif italic text-lg sm:text-xl text-[#F7F4EE] leading-relaxed">
                        {selectedItem.heartQuote}
                      </p>
                      <p className="text-xs text-[#D6AF66] font-medium uppercase tracking-wider">
                        Encontrando a Paz com Deus
                      </p>
                    </div>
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
                      className={`px-5 h-12 rounded-full font-semibold text-sm inline-flex items-center gap-2 transition-colors ${
                        isDone ? 'bg-[#22402C] text-white' : 'bg-[#EFECE4] text-[#22402C] hover:bg-[#EAE4D9]'
                      }`}
                    >
                      <Check className="w-4 h-4" />
                      <span>{isDone ? 'Concluído' : 'Marcar como lido'}</span>
                    </button>
                  )}

                  <div className="flex items-center gap-2 ml-auto">
                    {prevItem && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedItem(prevItem);
                        }}
                        className="px-4 h-11 rounded-full border border-[#D8D0C3] bg-white hover:bg-[#F4EFE4] text-[#2E261E] text-sm font-medium transition-colors"
                      >
                        ← Dia anterior
                      </button>
                    )}
                    {nextItem && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedItem(nextItem);
                        }}
                        className="px-4 h-11 rounded-full bg-[#22402C] hover:bg-[#193020] text-white text-sm font-semibold transition-colors"
                      >
                        Próximo dia →
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
