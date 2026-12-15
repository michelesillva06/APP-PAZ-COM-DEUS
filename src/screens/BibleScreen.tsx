import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  Heart,
  Search,
  Share2,
  X,
} from 'lucide-react';
import { SpeechReaderBar } from '../components/SpeechReaderBar';
import { ASSETS, BIBLE_CHAPTERS, BIBLE_STUDIES } from '../data/content';
import { useSpeechReader } from '../hooks/useSpeechReader';
import type {
  BibleChapter,
  BibleStudy,
  FavoriteItem,
  ReadingHistoryItem,
} from '../types/app';
import type { SharePayload } from '../utils/shareCardGenerator';

interface FeaturedVerseContext {
  id: string;
  text: string;
  reference: string;
  theme: string;
  imageUrl: string;
  contextualMessages: Array<{ ref: string; text: string }>;
}

interface BibleScreenProps {
  featuredVerse: FeaturedVerseContext;
  dailyStudy: BibleStudy;
  dateLabel: string;
  onBack: () => void;
  favorites: FavoriteItem[];
  onToggleFavorite: (item: Omit<FavoriteItem, 'savedAt'>) => void;
  onShare: (payload: SharePayload) => void;
  onRecordReading?: (item: Omit<ReadingHistoryItem, 'id' | 'readAt'>) => void;
}

export const BibleScreen: React.FC<BibleScreenProps> = ({
  featuredVerse,
  dailyStudy,
  dateLabel,
  onBack,
  favorites,
  onToggleFavorite,
  onShare,
  onRecordReading,
}) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [showAllStudies, setShowAllStudies] = useState(false);
  const [activeStudy, setActiveStudy] = useState<BibleStudy | null>(null);
  const [activeChapter, setActiveChapter] = useState<BibleChapter | null>(null);

  const speechReader = useSpeechReader();

  useEffect(() => {
    return () => {
      speechReader.stop();
    };
  }, [activeStudy?.id, activeChapter?.id]);

  useEffect(() => {
    if (activeStudy) {
      onRecordReading?.({
        itemId: activeStudy.id,
        itemType: 'study',
        title: activeStudy.title,
        subtitle: activeStudy.verseRef,
      });
    }
  }, [activeStudy?.id]);

  useEffect(() => {
    if (activeChapter) {
      onRecordReading?.({
        itemId: activeChapter.id,
        itemType: 'chapter',
        title: `${activeChapter.book} ${activeChapter.chapter}`,
        subtitle: activeChapter.title,
      });
    }
  }, [activeChapter?.id]);

  const allStudies = useMemo(() => [dailyStudy, ...BIBLE_STUDIES], [dailyStudy]);

  const filteredStudies = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = allStudies.filter(
      (s) =>
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.subtitle.toLowerCase().includes(q) ||
        s.verseRef.toLowerCase().includes(q)
    );
    return showAllStudies || q ? list : list.slice(0, 4);
  }, [allStudies, query, showAllStudies]);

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
    (f) => f.id === featuredVerse.id && f.type === 'verse'
  );

  const handleShareFeaturedVerse = () => {
    speechReader.stop();
    onShare({
      kicker: `Versículo do Dia · ${dateLabel}`,
      title: featuredVerse.theme,
      verseText: featuredVerse.text,
      verseRef: featuredVerse.reference,
      imageUrl: featuredVerse.imageUrl,
    });
  };

  if (activeStudy) {
    const fav = favorites.some((f) => f.id === activeStudy.id && f.type === 'study');
    const studyFullText = [
      activeStudy.title,
      activeStudy.subtitle,
      `${activeStudy.verseText} (${activeStudy.verseRef})`,
      '',
      ...activeStudy.sections.map((s) => `${s.heading}.\n${s.content}`),
      '',
      `Aplicação prática: ${activeStudy.application}`,
    ].join('. ');

    return (
      <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-12">
        <header className="flex items-center justify-between mb-5">
          <button
            type="button"
            onClick={() => {
              speechReader.stop();
              setActiveStudy(null);
            }}
            aria-label="Voltar para Bíblia"
            className="w-11 h-11 rounded-full flex items-center justify-center text-[#2E261E] hover:bg-[#EFECE4]"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="text-sm font-medium text-[#6B655D]">Estudo Bíblico</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                speechReader.stop();
                onShare({
                  kicker: 'Estudo Bíblico · Encontrando a Paz com Deus',
                  title: activeStudy.title,
                  verseText: activeStudy.verseText,
                  verseRef: activeStudy.verseRef,
                  bodyText: activeStudy.application,
                  imageUrl: activeStudy.imageUrl || ASSETS.dailyBible,
                });
              }}
              aria-label="Compartilhar estudo bíblico"
              className="w-11 h-11 rounded-full flex items-center justify-center text-[#2E261E] hover:bg-[#EFECE4]"
            >
              <Share2 className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() =>
                onToggleFavorite({
                  id: activeStudy.id,
                  type: 'study',
                  title: activeStudy.title,
                  subtitle: activeStudy.subtitle,
                  verseRef: activeStudy.verseRef,
                  fullText: studyFullText,
                  imageUrl: activeStudy.imageUrl || ASSETS.dailyBible,
                })
              }
              aria-label={fav ? 'Remover estudo dos favoritos' : 'Favoritar estudo'}
              className="w-11 h-11 rounded-full flex items-center justify-center text-[#22402C] hover:bg-[#EFECE4]"
            >
              <Heart className={`w-5 h-5 ${fav ? 'fill-[#22402C]' : ''}`} />
            </button>
          </div>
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
            {/* Ouvir a leitura controls */}
            <SpeechReaderBar
              status={speechReader.status}
              rate={speechReader.rate}
              errorMsg={speechReader.errorMsg}
              onPlay={() => speechReader.playText(studyFullText)}
              onPause={speechReader.pause}
              onResume={speechReader.resume}
              onStop={speechReader.stop}
              onChangeRate={speechReader.changeRate}
              label="Ouvir a leitura"
            />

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
    const chapterFullText = [
      `${activeChapter.book} capítulo ${activeChapter.chapter}`,
      activeChapter.title,
      ...activeChapter.verses.map((v) => `Versículo ${v.number}. ${v.text}`),
    ].join('. ');

    return (
      <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-12">
        <header className="flex items-center justify-between mb-5">
          <button
            type="button"
            onClick={() => {
              speechReader.stop();
              setActiveChapter(null);
            }}
            aria-label="Voltar para Bíblia"
            className="w-11 h-11 rounded-full flex items-center justify-center text-[#2E261E] hover:bg-[#EFECE4]"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-serif text-2xl font-semibold text-[#2E261E]">
            {activeChapter.book} {activeChapter.chapter}
          </h1>
          <button
            type="button"
            onClick={() => {
              speechReader.stop();
              onShare({
                kicker: `Leitura Bíblica · ${activeChapter.book} ${activeChapter.chapter}`,
                title: activeChapter.title,
                verseText: `“${activeChapter.verses[0]?.text || ''}”`,
                verseRef: `${activeChapter.book} ${activeChapter.chapter}:${activeChapter.verses[0]?.number || 1}`,
                bodyText: activeChapter.verses
                  .slice(1, 3)
                  .map((v) => `${v.number}. ${v.text}`)
                  .join(' '),
                imageUrl: ASSETS.dailyBible,
              });
            }}
            aria-label="Compartilhar capítulo"
            className="w-11 h-11 rounded-full flex items-center justify-center text-[#2E261E] hover:bg-[#EFECE4]"
          >
            <Share2 className="w-5 h-5" />
          </button>
        </header>

        <div className="rounded-3xl bg-white border border-[#EAE4D9] p-6 sm:p-8 shadow-xs space-y-5">
          {/* Ouvir a leitura controls */}
          <SpeechReaderBar
            status={speechReader.status}
            rate={speechReader.rate}
            errorMsg={speechReader.errorMsg}
            onPlay={() => speechReader.playText(chapterFullText)}
            onPause={speechReader.pause}
            onResume={speechReader.resume}
            onStop={speechReader.stop}
            onChangeRate={speechReader.changeRate}
            label="Ouvir a leitura"
          />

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
          onClick={() => {
            speechReader.stop();
            onBack();
          }}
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

      {/* Featured Verse */}
      <section aria-label="Versículo em destaque" className="mb-6">
        <div className="relative rounded-3xl overflow-hidden shadow-[0_6px_22px_rgba(34,64,44,0.1)] min-h-[185px] flex flex-col items-center justify-center text-center p-6">
          <img
            src={featuredVerse.imageUrl}
            alt="Paisagem dourada ao amanhecer"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#F9F4E8]/85 via-[#F5EBD6]/72 to-[#2F2415]/60"
          />

          <button
            type="button"
            onClick={() =>
              onToggleFavorite({
                id: featuredVerse.id,
                type: 'verse',
                title: featuredVerse.reference,
                subtitle: featuredVerse.text,
                verseRef: featuredVerse.reference,
                fullText: `${featuredVerse.text} (${featuredVerse.reference})`,
                imageUrl: featuredVerse.imageUrl,
              })
            }
            aria-label={isVerseFav ? 'Remover versículo dos favoritos' : 'Salvar versículo'}
            className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-white/85 hover:bg-white text-[#22402C] flex items-center justify-center transition-colors"
          >
            <Heart className={`w-4 h-4 ${isVerseFav ? 'fill-[#22402C]' : ''}`} />
          </button>

          <div className="relative z-10 max-w-md">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#22402C] mb-1">
              Contexto de {dateLabel} · {featuredVerse.theme}
            </p>
            <p className="font-serif text-xl sm:text-2xl font-semibold text-[#2E261E] leading-snug">
              {featuredVerse.text}
            </p>
            <p className="text-xs sm:text-sm font-medium text-[#2E261E]/85 mt-1.5">
              {featuredVerse.reference}
            </p>
            <button
              type="button"
              onClick={handleShareFeaturedVerse}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 hover:bg-white px-4 py-1.5 text-xs font-medium text-[#2E261E] shadow-xs transition-colors min-h-[36px]"
            >
              <span>Compartilhar</span>
              <Share2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Mensagens Bíblicas no Contexto de Hoje */}
      {!query && featuredVerse.contextualMessages.length > 0 && (
        <section aria-label="Mensagens bíblicas no contexto de hoje" className="mb-6">
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="font-serif text-xl font-semibold text-[#2E261E]">
              Mensagens no Contexto de Hoje
            </h2>
            <span className="text-xs text-[#6B655D]">{featuredVerse.theme}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {featuredVerse.contextualMessages.map((msg, idx) => {
              const msgId = `${featuredVerse.id}-ctx-${idx}`;
              const fav = favorites.some((f) => f.id === msgId && f.type === 'verse');
              return (
                <div
                  key={msgId}
                  className="rounded-2xl bg-[#F4EFE4] border border-[#E5DEC9] p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <p className="font-serif italic text-base text-[#2E261E] leading-relaxed">
                      {msg.text}
                    </p>
                    <p className="text-xs font-semibold text-[#22402C] mt-1.5">{msg.ref}</p>
                  </div>
                  <div className="flex items-center justify-end gap-1.5 pt-1 border-t border-[#E5DEC9]/80">
                    <button
                      type="button"
                      onClick={() =>
                        onToggleFavorite({
                          id: msgId,
                          type: 'verse',
                          title: msg.ref,
                          subtitle: msg.text,
                          verseRef: msg.ref,
                          fullText: `${msg.text} (${msg.ref})`,
                          imageUrl: featuredVerse.imageUrl,
                        })
                      }
                      aria-label={fav ? `Remover ${msg.ref} dos favoritos` : `Favoritar ${msg.ref}`}
                      className="w-9 h-9 rounded-full bg-white/80 hover:bg-white text-[#22402C] flex items-center justify-center transition-colors"
                    >
                      <Heart className={`w-4 h-4 ${fav ? 'fill-[#22402C]' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        speechReader.stop();
                        onShare({
                          kicker: `Palavra de ${dateLabel} · ${featuredVerse.theme}`,
                          title: featuredVerse.theme,
                          verseText: msg.text,
                          verseRef: msg.ref,
                          imageUrl: featuredVerse.imageUrl,
                        });
                      }}
                      aria-label={`Compartilhar ${msg.ref}`}
                      className="h-9 px-3 rounded-full bg-white/90 hover:bg-white text-xs font-medium text-[#2E261E] inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Compartilhar</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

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
