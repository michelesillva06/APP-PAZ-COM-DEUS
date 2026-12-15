import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronRight,
  Heart,
  Search,
  Share2,
  X,
} from 'lucide-react';
import {
  BIBLE_CHAPTERS,
  BIBLE_STUDIES,
  FEATURED_BIBLE_VERSE,
} from '../data/content';
import type { BibleChapter, BibleStudy, FavoriteItem } from '../types/app';

interface BibleScreenProps {
  onBack: () => void;
  favorites: FavoriteItem[];
  onToggleFavorite: (item: Omit<FavoriteItem, 'savedAt'>) => void;
}

export const BibleScreen: React.FC<BibleScreenProps> = ({
  onBack,
  favorites,
  onToggleFavorite,
}) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [showAllStudies, setShowAllStudies] = useState(false);
  const [activeStudy, setActiveStudy] = useState<BibleStudy | null>(null);
  const [activeChapter, setActiveChapter] = useState<BibleChapter | null>(null);
  const [sharedToast, setSharedToast] = useState(false);

  const filteredStudies = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = BIBLE_STUDIES.filter(
      (s) =>
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.subtitle.toLowerCase().includes(q) ||
        s.verseRef.toLowerCase().includes(q)
    );
    return showAllStudies || q ? list : list.slice(0, 3);
  }, [query, showAllStudies]);

  const filteredChapters = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return BIBLE_CHAPTERS;
    return BIBLE_CHAPTERS.filter(
      (c) =>
        c.book.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.verses.some((v) => v.text.toLowerCase().includes(q))
    );
  }, [query]);

  const isVerseFav = favorites.some(
    (f) => f.id === FEATURED_BIBLE_VERSE.id && f.type === 'verse'
  );

  const handleShareVerse = async () => {
    const content = `${FEATURED_BIBLE_VERSE.text} — ${FEATURED_BIBLE_VERSE.reference}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Versículo do Dia', text: content });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    await navigator.clipboard?.writeText(content);
    setSharedToast(true);
    setTimeout(() => setSharedToast(false), 2000);
  };

  if (activeStudy) {
    const fav = favorites.some((f) => f.id === activeStudy.id && f.type === 'study');
    return (
      <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-12">
        <header className="flex items-center justify-between mb-5">
          <button
            type="button"
            onClick={() => setActiveStudy(null)}
            aria-label="Voltar para Bíblia"
            className="w-11 h-11 rounded-full flex items-center justify-center text-[#2E261E] hover:bg-[#EFECE4]"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="text-sm font-medium text-[#6B655D]">Estudo Bíblico</span>
          <button
            type="button"
            onClick={() =>
              onToggleFavorite({
                id: activeStudy.id,
                type: 'study',
                title: activeStudy.title,
                subtitle: activeStudy.subtitle,
              })
            }
            aria-label="Favoritar estudo"
            className="w-11 h-11 rounded-full flex items-center justify-center text-[#22402C] hover:bg-[#EFECE4]"
          >
            <Heart className={`w-5 h-5 ${fav ? 'fill-[#22402C]' : ''}`} />
          </button>
        </header>

        <article className="rounded-3xl bg-white border border-[#EAE4D9] overflow-hidden shadow-xs">
          <div className="relative h-48 sm:h-56">
            {activeStudy.imageUrl ? (
              <img
                src={activeStudy.imageUrl}
                alt={activeStudy.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className={`w-full h-full bg-gradient-to-br ${activeStudy.themeGradient}`} />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
            <div className="absolute bottom-5 left-6 right-6 text-white">
              <p className="text-xs text-[#E8CFA1]">{activeStudy.duration}</p>
              <h1 className="font-serif text-3xl font-semibold mt-0.5">{activeStudy.title}</h1>
              <p className="text-sm text-white/85">{activeStudy.subtitle}</p>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-5">
            <div className="rounded-2xl bg-[#F4EFE4] p-4 sm:p-5 text-center">
              <p className="font-serif italic text-lg text-[#2E261E]">{activeStudy.verseText}</p>
              <p className="text-xs font-medium text-[#6B655D] mt-1">{activeStudy.verseRef}</p>
            </div>

            {activeStudy.sections.map((sec, idx) => (
              <section key={idx} className="space-y-1.5">
                <h2 className="font-serif text-xl font-semibold text-[#2E261E]">{sec.heading}</h2>
                <p className="text-[15px] text-[#2E261E]/90 leading-relaxed">{sec.content}</p>
              </section>
            ))}

            <div className="rounded-2xl bg-[#22402C]/6 border border-[#22402C]/15 p-4">
              <p className="text-xs font-semibold text-[#22402C]">Aplicação prática</p>
              <p className="text-sm text-[#2E261E] mt-1 leading-relaxed">
                {activeStudy.application}
              </p>
            </div>
          </div>
        </article>
      </div>
    );
  }

  if (activeChapter) {
    return (
      <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-12">
        <header className="flex items-center justify-between mb-5">
          <button
            type="button"
            onClick={() => setActiveChapter(null)}
            aria-label="Voltar para Bíblia"
            className="w-11 h-11 rounded-full flex items-center justify-center text-[#2E261E] hover:bg-[#EFECE4]"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-serif text-2xl font-semibold text-[#2E261E]">
            {activeChapter.book} {activeChapter.chapter}
          </h1>
          <div className="w-11" />
        </header>

        <div className="rounded-3xl bg-white border border-[#EAE4D9] p-6 sm:p-8 shadow-xs space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-[#2E261E] text-center">
            {activeChapter.title}
          </h2>
          <div className="space-y-3 pt-2">
            {activeChapter.verses.map((v) => (
              <p key={v.number} className="text-[15px] sm:text-base leading-relaxed text-[#2E261E]">
                <span className="font-semibold text-[#22402C] mr-2 tabular-nums text-xs align-super">
                  {v.number}
                </span>
                {v.text}
              </p>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-24 md:pb-12">
      <header className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={onBack}
          aria-label="Voltar ao início"
          className="w-11 h-11 rounded-full flex items-center justify-center text-[#2E261E] hover:bg-[#EFECE4] transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-serif text-[26px] font-semibold text-[#2E261E]">Bíblia</h1>
        <button
          type="button"
          onClick={() => {
            setSearchOpen((v) => !v);
            if (searchOpen) setQuery('');
          }}
          aria-label="Buscar na Bíblia e estudos"
          className="w-11 h-11 rounded-full flex items-center justify-center text-[#2E261E] hover:bg-[#EFECE4] transition-colors"
        >
          {searchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
        </button>
      </header>

      {searchOpen && (
        <div className="mb-4">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar capítulo, tema ou estudo bíblico..."
            autoFocus
            className="w-full h-11 px-4 rounded-2xl bg-white border border-[#DED8CC] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
          />
        </div>
      )}

      <section aria-label="Versículo em destaque" className="mb-6">
        <div className="relative rounded-3xl overflow-hidden shadow-[0_6px_22px_rgba(34,64,44,0.1)] min-h-[175px] flex flex-col items-center justify-center text-center p-6">
          <img
            src={FEATURED_BIBLE_VERSE.imageUrl}
            alt="Paisagem dourada ao amanhecer"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#F9F4E8]/82 via-[#F5EBD6]/68 to-[#2F2415]/60"
          />

          <button
            type="button"
            onClick={() =>
              onToggleFavorite({
                id: FEATURED_BIBLE_VERSE.id,
                type: 'verse',
                title: FEATURED_BIBLE_VERSE.reference,
                subtitle: FEATURED_BIBLE_VERSE.text,
              })
            }
            aria-label={isVerseFav ? 'Remover versículo dos favoritos' : 'Salvar versículo'}
            className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-white/80 hover:bg-white text-[#22402C] flex items-center justify-center transition-colors"
          >
            <Heart className={`w-4 h-4 ${isVerseFav ? 'fill-[#22402C]' : ''}`} />
          </button>

          <div className="relative z-10 max-w-md">
            <p className="font-serif text-xl sm:text-2xl font-semibold text-[#2E261E] leading-snug">
              {FEATURED_BIBLE_VERSE.text}
            </p>
            <p className="text-xs sm:text-sm font-medium text-[#2E261E]/80 mt-1.5">
              {FEATURED_BIBLE_VERSE.reference}
            </p>
            <button
              type="button"
              onClick={handleShareVerse}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/85 hover:bg-white px-4 py-1.5 text-xs font-medium text-[#2E261E] shadow-xs transition-colors min-h-[34px]"
            >
              {sharedToast ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#22402C]" />
                  <span>Copiado</span>
                </>
              ) : (
                <>
                  <span>Compartilhar</span>
                  <Share2 className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      <section aria-label="Leitura Bíblica" className="mb-6">
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="font-serif text-xl font-semibold text-[#2E261E]">
            Leitura da Palavra
          </h2>
          <span className="text-xs text-[#6B655D]">Capítulos selecionados</span>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {filteredChapters.map((chap) => (
            <button
              key={chap.id}
              type="button"
              onClick={() => setActiveChapter(chap)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#EAE4D9] hover:border-[#22402C]/40 text-xs sm:text-sm font-medium text-[#2E261E] whitespace-nowrap shrink-0 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#22402C]" />
              <span>
                {chap.book} {chap.chapter}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section aria-label="Estudos Bíblicos">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-serif text-2xl font-semibold text-[#2E261E]">Estudos Bíblicos</h2>
          <button
            type="button"
            onClick={() => setShowAllStudies((v) => !v)}
            className="text-xs sm:text-sm font-medium text-[#22402C] hover:underline whitespace-nowrap"
          >
            {showAllStudies ? 'Mostrar menos' : 'Ver todos >'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredStudies.map((study) => (
            <button
              key={study.id}
              type="button"
              onClick={() => setActiveStudy(study)}
              className="w-full rounded-2xl bg-white border border-[#EAE4D9] p-2.5 pr-4 shadow-[0_2px_10px_rgba(30,45,36,0.04)] hover:border-[#22402C]/35 transition-all flex items-center gap-3.5 text-left"
            >
              <div className="w-[78px] h-[58px] rounded-xl overflow-hidden shrink-0">
                {study.imageUrl ? (
                  <img
                    src={study.imageUrl}
                    alt={study.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className={`w-full h-full bg-gradient-to-br ${study.themeGradient}`} />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-[15px] font-semibold text-[#2E261E] truncate">
                  {study.title}
                </h3>
                <p className="text-xs text-[#6B655D] truncate mt-0.5">{study.subtitle}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#8C857B] shrink-0" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
