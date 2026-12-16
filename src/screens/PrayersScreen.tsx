import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Compass,
  Heart,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Search,
  Share2,
} from 'lucide-react';
import { AudioPlayerBar } from '../components/AudioPlayerBar';
import {
  SITUATIONAL_PRAYERS,
  type SituationalPrayer,
} from '../data/appCompanionContent';
import { ASSETS } from '../data/content';
import { ALL_EBOOK_ITEMS } from '../data/ebookContent';
import {
  getPrayerAudioUrl,
  SILENT_UNLOCK_WAV_URI,
} from '../services/ttsService';
import type {
  FavoriteItem,
  PrayerItem,
  ReadingHistoryItem,
} from '../types/app';
import type { SharePayload } from '../utils/shareCardGenerator';

interface PrayersScreenProps {
  onBack: () => void;
  favorites: FavoriteItem[];
  onToggleFavorite: (item: Omit<FavoriteItem, 'savedAt'>) => void;
  onShare: (payload: SharePayload) => void;
  onRecordReading?: (item: Omit<ReadingHistoryItem, 'id' | 'readAt'>) => void;
  initialPrayerId?: string | null;
  onClearInitialPrayer?: () => void;
}

interface UnifiedPrayerDetail {
  id: string;
  source: 'ebook' | 'app-situational';
  title: string;
  subtitle: string;
  verseRef: string;
  verseText: string;
  body: string[];
  practicalStep?: string;
  imageUrl: string;
}

function ebookToDetail(item: PrayerItem): UnifiedPrayerDetail {
  return {
    id: item.id,
    source: 'ebook',
    title: item.title,
    subtitle: item.subtitle,
    verseRef: item.verseRef,
    verseText: item.verseText,
    body: item.body,
    imageUrl: item.imageUrl || ASSETS.morningHorizon,
  };
}

function situationalToDetail(item: SituationalPrayer): UnifiedPrayerDetail {
  return {
    id: item.id,
    source: 'app-situational',
    title: item.title,
    subtitle: `${item.situationTag} · Orientação do aplicativo`,
    verseRef: item.verseRef,
    verseText: item.verseText,
    body: item.prayer,
    practicalStep: item.practicalStep,
    imageUrl: item.imageUrl || ASSETS.morningHorizon,
  };
}

export const PrayersScreen: React.FC<PrayersScreenProps> = ({
  onBack,
  favorites,
  onToggleFavorite,
  onShare,
  onRecordReading,
  initialPrayerId,
  onClearInitialPrayer,
}) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activePrayer, setActivePrayer] = useState<UnifiedPrayerDetail | null>(null);

  // Card inline audio state
  const [playingPrayerId, setPlayingPrayerId] = useState<string | null>(null);
  const [loadingPrayerId, setLoadingPrayerId] = useState<string | null>(null);
  const [cardAudioError, setCardAudioError] = useState<{
    id: string;
    message: string;
  } | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loadedIdRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const ebookPrayers = useMemo<PrayerItem[]>(() => {
    return ALL_EBOOK_ITEMS.filter((i) => i.type === 'day' && i.dayNumber).map((item) => ({
      id: `ebook-prayer-${item.dayNumber}`,
      title: `Dia ${item.dayNumber} — ${item.title.replace(/^DIA \d+ —\s*/, '')}`,
      subtitle: item.subtitle || 'Encontrando a Paz com Deus',
      category: 'Paz' as const,
      duration: '1 min',
      verseRef: item.bibleRef || 'Leitura bíblica do dia',
      verseText: item.heartQuote,
      body: item.prayer,
      imageUrl: item.imageUrl || ASSETS.morningHorizon,
      themeGradient: 'from-[#22402C] via-[#193020] to-[#132018]',
    }));
  }, []);

  useEffect(() => {
    if (initialPrayerId) {
      const ebookTarget = ebookPrayers.find((p) => p.id === initialPrayerId);
      if (ebookTarget) {
        setActivePrayer(ebookToDetail(ebookTarget));
      } else {
        const sitTarget = SITUATIONAL_PRAYERS.find((p) => p.id === initialPrayerId);
        if (sitTarget) {
          setActivePrayer(situationalToDetail(sitTarget));
        }
      }
      onClearInitialPrayer?.();
    }
  }, [initialPrayerId, ebookPrayers, onClearInitialPrayer]);

  const stopListAudio = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setLoadingPrayerId(null);
    setPlayingPrayerId(null);
  };

  useEffect(() => {
    if (activePrayer) {
      stopListAudio();
      onRecordReading?.({
        itemId: activePrayer.id,
        itemType: 'prayer',
        title: activePrayer.title,
        subtitle: activePrayer.verseRef,
      });
    }
  }, [activePrayer?.id]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.onended = null;
        audioRef.current.onerror = null;
        audioRef.current = null;
      }
    };
  }, []);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredEbookPrayers = useMemo(() => {
    if (!normalizedQuery) return ebookPrayers;
    return ebookPrayers.filter(
      (p) =>
        p.title.toLowerCase().includes(normalizedQuery) ||
        p.subtitle.toLowerCase().includes(normalizedQuery) ||
        p.verseRef.toLowerCase().includes(normalizedQuery) ||
        p.body.some((line) => line.toLowerCase().includes(normalizedQuery))
    );
  }, [ebookPrayers, normalizedQuery]);

  const filteredSituationalPrayers = useMemo(() => {
    if (!normalizedQuery) return SITUATIONAL_PRAYERS;
    return SITUATIONAL_PRAYERS.filter(
      (p) =>
        p.title.toLowerCase().includes(normalizedQuery) ||
        p.situationTag.toLowerCase().includes(normalizedQuery) ||
        p.verseRef.toLowerCase().includes(normalizedQuery) ||
        p.practicalStep.toLowerCase().includes(normalizedQuery) ||
        p.prayer.some((line) => line.toLowerCase().includes(normalizedQuery))
    );
  }, [normalizedQuery]);

  const isFav = (id: string) => favorites.some((f) => f.id === id && f.type === 'prayer');

  const buildFavoriteFullText = (prayer: UnifiedPrayerDetail) => {
    const parts = [...prayer.body];
    if (prayer.practicalStep) {
      parts.push(`Passo prático (orientação do aplicativo): ${prayer.practicalStep}`);
    }
    return parts.join('\n\n');
  };

  const buildAudioScript = (prayer: UnifiedPrayerDetail) => {
    const parts = [prayer.title, ...prayer.body];
    if (prayer.practicalStep) {
      parts.push(`Passo prático: ${prayer.practicalStep}`);
    }
    return parts.join('. ');
  };

  const handleCardListen = async (e: React.MouseEvent, prayer: UnifiedPrayerDetail) => {
    e.stopPropagation();
    setCardAudioError(null);

    if (
      audioRef.current &&
      loadedIdRef.current === prayer.id &&
      audioRef.current.src
    ) {
      if (!audioRef.current.paused) {
        audioRef.current.pause();
        setPlayingPrayerId(null);
      } else {
        try {
          await audioRef.current.play();
          setPlayingPrayerId(prayer.id);
        } catch {
          setCardAudioError({
            id: prayer.id,
            message: 'Toque novamente para reproduzir a oração.',
          });
        }
      }
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    let audio = audioRef.current;
    if (!audio) {
      audio = new Audio();
      audio.preload = 'auto';
      audioRef.current = audio;
    }
    audio.pause();
    audio.onended = null;
    audio.onerror = null;
    try {
      audio.src = SILENT_UNLOCK_WAV_URI;
      void audio.play().catch(() => {});
    } catch {
      // ignore unlock errors
    }

    setPlayingPrayerId(null);
    setLoadingPrayerId(prayer.id);

    try {
      const prayerScript = buildAudioScript(prayer);
      const audioUrl = await getPrayerAudioUrl(prayerScript, 'Charon', controller.signal);
      if (controller.signal.aborted) return;

      audio.pause();
      audio.onended = () => {
        setPlayingPrayerId(null);
      };
      audio.onerror = () => {
        setPlayingPrayerId(null);
        setLoadingPrayerId(null);
        loadedIdRef.current = null;
        setCardAudioError({
          id: prayer.id,
          message: 'Não foi possível reproduzir o áudio desta oração.',
        });
      };

      audio.src = audioUrl;
      audio.load();
      loadedIdRef.current = prayer.id;
      await audio.play();
      setPlayingPrayerId(prayer.id);
    } catch (err: unknown) {
      if ((err as { name?: string })?.name === 'AbortError') return;
      loadedIdRef.current = null;
      setPlayingPrayerId(null);
      setCardAudioError({
        id: prayer.id,
        message:
          err instanceof Error
            ? err.message
            : 'Não foi possível preparar o áudio. Tente novamente.',
      });
    } finally {
      if (abortRef.current === controller) {
        setLoadingPrayerId(null);
      }
    }
  };

  const handleSharePrayer = (prayer: UnifiedPrayerDetail) => {
    stopListAudio();
    onShare({
      kicker:
        prayer.source === 'ebook'
          ? 'Oração do e-book · Encontrando a Paz com Deus'
          : 'Oração por situação · Encontrando a Paz com Deus',
      title: prayer.title,
      verseText: prayer.verseText,
      verseRef: prayer.verseRef,
      bodyText: prayer.body[0],
      imageUrl: prayer.imageUrl || ASSETS.morningHorizon,
    });
  };

  const closeDetail = () => {
    stopListAudio();
    setActivePrayer(null);
  };

  if (activePrayer) {
    const fav = isFav(activePrayer.id);
    const prayerFullText = buildAudioScript(activePrayer);

    return (
      <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-24 md:pb-12 animate-fade-in">
        <header className="flex items-center justify-between mb-5">
          <button
            type="button"
            onClick={closeDetail}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#22402C] hover:text-[#193020] min-h-[44px] min-w-[44px]"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Voltar às Orações</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onToggleFavorite({
                  id: activePrayer.id,
                  type: 'prayer',
                  title: activePrayer.title,
                  subtitle: activePrayer.verseRef,
                  verseRef: activePrayer.verseRef,
                  fullText: buildFavoriteFullText(activePrayer),
                  imageUrl: activePrayer.imageUrl,
                })
              }
              aria-label={fav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
              className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors shadow-xs ${
                fav
                  ? 'bg-[#22402C] text-[#E8CFA1]'
                  : 'bg-white border border-[#D8D0C3] text-[#2E261E] hover:bg-[#F4EFE4]'
              }`}
            >
              <Heart className={`w-5 h-5 ${fav ? 'fill-[#E8CFA1]' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => handleSharePrayer(activePrayer)}
              aria-label="Compartilhar oração"
              className="w-11 h-11 rounded-full bg-white border border-[#D8D0C3] text-[#2E261E] hover:bg-[#F4EFE4] flex items-center justify-center transition-colors shadow-xs"
            >
              <Share2 className="w-5 h-5" />
            </button>
          </div>
        </header>

        <article className="rounded-3xl bg-white border border-[#EAE4D9] shadow-xl overflow-hidden">
          <div className="relative h-56 sm:h-72 w-full overflow-hidden bg-[#22402C]">
            {activePrayer.imageUrl ? (
              <img
                src={activePrayer.imageUrl}
                alt={activePrayer.title}
                className="w-full h-full object-cover opacity-90"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#22402C] to-[#14261A]" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
            <div className="absolute bottom-5 left-6 right-6 text-white">
              <p className="text-xs font-medium text-[#E8CFA1] mb-1">
                {activePrayer.subtitle}
              </p>
              <h1 className="font-serif text-2xl sm:text-3xl font-semibold leading-tight">
                {activePrayer.title}
              </h1>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {activePrayer.source === 'app-situational' && (
              <div className="rounded-2xl bg-[#FDF9F0] border border-[#E5D7B8] px-4 py-2.5 text-xs text-[#6B4F23] font-medium">
                Orientação do aplicativo · Oração complementar para situações do dia a dia (não faz parte do texto original do e-book).
              </div>
            )}

            <AudioPlayerBar
              key={activePrayer.id}
              textToRead={prayerFullText}
              title={activePrayer.title}
            />

            <div className="rounded-2xl bg-[#F4EFE4] p-4 sm:p-5 text-center">
              <p className="font-serif italic text-lg sm:text-xl text-[#2E261E] leading-relaxed">
                {activePrayer.verseText}
              </p>
              <p className="text-xs font-medium text-[#6B655D] mt-1.5">
                {activePrayer.verseRef}
              </p>
            </div>

            <div className="space-y-4 text-[15px] sm:text-base text-[#2E261E] leading-relaxed">
              {activePrayer.body.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            {activePrayer.practicalStep && (
              <div className="rounded-2xl bg-[#FDF9F0] border border-[#E5D7B8] p-5 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#6B4F23]">
                  Passo prático — orientação do aplicativo
                </p>
                <p className="text-sm sm:text-base text-[#2E261E] leading-relaxed">
                  {activePrayer.practicalStep}
                </p>
              </div>
            )}

            <div className="pt-4 border-t border-[#EAE4D9]">
              <button
                type="button"
                onClick={() => handleSharePrayer(activePrayer)}
                className="w-full h-12 rounded-full bg-[#22402C] hover:bg-[#193020] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-md"
              >
                <Share2 className="w-4 h-4" />
                <span>Compartilhar Oração</span>
              </button>
            </div>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-24 md:pb-12">
      <header className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#22402C] hover:text-[#193020] min-h-[44px] min-w-[44px]"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Início</span>
        </button>
        <h1 className="font-serif text-2xl font-bold text-[#2E261E]">Orações</h1>
        <button
          type="button"
          onClick={() => setSearchOpen(!searchOpen)}
          aria-label="Pesquisar orações"
          className="w-10 h-10 rounded-full bg-[#F4EFE4] text-[#2E261E] flex items-center justify-center hover:bg-[#EAE4D9] transition-colors"
        >
          <Search className="w-5 h-5" />
        </button>
      </header>

      {searchOpen && (
        <div className="mb-5 animate-fade-in">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por dia, situação, tema ou versículo..."
            className="w-full h-12 px-4 rounded-2xl bg-white border border-[#D8D0C3] text-[#2E261E] placeholder:text-[#8C8275] focus:outline-none focus:ring-2 focus:ring-[#22402C] text-sm"
            autoFocus
          />
        </div>
      )}

      {filteredEbookPrayers.length === 0 && filteredSituationalPrayers.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#EAE4D9] p-8 text-center">
          <p className="font-serif text-xl text-[#2E261E]">Nenhuma oração encontrada</p>
          <p className="text-sm text-[#6B655D] mt-1">
            Tente buscar outro tema, dia ou limpe o termo da pesquisa.
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          {/* Bloco 1: 21 orações reais do e-book */}
          {filteredEbookPrayers.length > 0 && (
            <section aria-label="Orações do e-book" className="space-y-4">
              <div>
                <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#2E261E]">
                  Orações do e-book (Dias 1 a 21)
                </h2>
                <p className="text-xs sm:text-sm text-[#6B655D] mt-0.5">
                  As 21 orações reais de <em>Encontrando a Paz com Deus</em>, por Mariza Mendanha.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredEbookPrayers.map((prayer) => {
                  const detail = ebookToDetail(prayer);
                  const fav = isFav(prayer.id);
                  const isLoading = loadingPrayerId === prayer.id;
                  const isPlaying = playingPrayerId === prayer.id;
                  const hasError = cardAudioError?.id === prayer.id;

                  return (
                    <div
                      key={prayer.id}
                      onClick={() => setActivePrayer(detail)}
                      className="group rounded-3xl bg-white border border-[#EAE4D9] p-5 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <span className="px-2.5 py-1 rounded-full bg-[#F4EFE4] text-[#22402C] text-[11px] font-medium leading-tight">
                            {prayer.subtitle}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleFavorite({
                                id: prayer.id,
                                type: 'prayer',
                                title: prayer.title,
                                subtitle: prayer.verseRef,
                                verseRef: prayer.verseRef,
                                fullText: prayer.body.join('\n\n'),
                                imageUrl: prayer.imageUrl,
                              });
                            }}
                            aria-label={fav ? 'Remover favorito' : 'Favoritar'}
                            className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                              fav
                                ? 'bg-[#22402C] text-[#E8CFA1]'
                                : 'bg-[#FAF8F4] text-[#6B655D] hover:bg-[#F4EFE4]'
                            }`}
                          >
                            <Heart className={`w-4 h-4 ${fav ? 'fill-[#E8CFA1]' : ''}`} />
                          </button>
                        </div>

                        <h3 className="font-serif text-lg font-semibold text-[#2E261E] group-hover:text-[#22402C] transition-colors">
                          {prayer.title}
                        </h3>
                        <p className="text-xs text-[#6B655D] mt-1">{prayer.verseRef}</p>
                        <p className="text-xs text-[#6B655D] mt-2 line-clamp-2 italic">
                          {prayer.body[0]}
                        </p>
                      </div>

                      {hasError && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="rounded-xl bg-[#FDF2F2] border border-[#F2D0CD] px-3 py-2 text-xs text-[#9E352B] flex items-center justify-between gap-2"
                        >
                          <span className="leading-snug">{cardAudioError.message}</span>
                          <button
                            type="button"
                            onClick={(e) => handleCardListen(e, detail)}
                            className="inline-flex items-center gap-1 font-semibold underline shrink-0"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Tentar novamente</span>
                          </button>
                        </div>
                      )}

                      <div className="pt-3 border-t border-[#F2ECE1] flex items-center justify-between gap-2">
                        <button
                          type="button"
                          disabled={isLoading}
                          onClick={(e) => handleCardListen(e, detail)}
                          className={`h-9 px-3.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                            isPlaying
                              ? 'bg-[#22402C] text-white'
                              : 'bg-[#F4EFE4] hover:bg-[#EAE2D2] text-[#22402C]'
                          }`}
                        >
                          {isLoading ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>Preparando áudio...</span>
                            </>
                          ) : isPlaying ? (
                            <>
                              <Pause className="w-3.5 h-3.5 fill-white" />
                              <span>Pausar</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5 fill-[#22402C]" />
                              <span>Ouvir</span>
                            </>
                          )}
                        </button>

                        <span className="text-xs font-semibold text-[#22402C] group-hover:translate-x-0.5 transition-transform">
                          Ler oração →
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Bloco 2: Orações por situação — orientação do aplicativo */}
          {filteredSituationalPrayers.length > 0 && (
            <section
              aria-label="Orações para situações do dia a dia"
              className="pt-6 border-t-2 border-[#E6DFD1] space-y-4"
            >
              <div className="rounded-3xl bg-[#FDF9F0] border border-[#E5D7B8] p-5 flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#22402C]/10 text-[#22402C] flex items-center justify-center shrink-0 mt-0.5">
                  <Compass className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#2E261E]">
                    Orações para situações do dia a dia — orientação do aplicativo
                  </h2>
                  <p className="text-xs sm:text-sm text-[#6B4F23] mt-1 leading-relaxed">
                    Orações complementares de fé e acolhimento com passos práticos simples para momentos difíceis (não fazem parte do texto original da autora do e-book).
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredSituationalPrayers.map((sit) => {
                  const detail = situationalToDetail(sit);
                  const fav = isFav(sit.id);
                  const isLoading = loadingPrayerId === sit.id;
                  const isPlaying = playingPrayerId === sit.id;
                  const hasError = cardAudioError?.id === sit.id;

                  return (
                    <div
                      key={sit.id}
                      onClick={() => setActivePrayer(detail)}
                      className="group rounded-3xl bg-white border border-[#E5D7B8] p-5 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <span className="px-2.5 py-1 rounded-full bg-[#FDF6E8] border border-[#EADBC2] text-[#6B4F23] text-[11px] font-semibold leading-tight">
                            {sit.situationTag}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleFavorite({
                                id: sit.id,
                                type: 'prayer',
                                title: sit.title,
                                subtitle: `${sit.situationTag} · ${sit.verseRef}`,
                                verseRef: sit.verseRef,
                                fullText: buildFavoriteFullText(detail),
                                imageUrl: sit.imageUrl,
                              });
                            }}
                            aria-label={fav ? 'Remover favorito' : 'Favoritar'}
                            className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                              fav
                                ? 'bg-[#22402C] text-[#E8CFA1]'
                                : 'bg-[#FAF8F4] text-[#6B655D] hover:bg-[#F4EFE4]'
                            }`}
                          >
                            <Heart className={`w-4 h-4 ${fav ? 'fill-[#E8CFA1]' : ''}`} />
                          </button>
                        </div>

                        <div>
                          <h3 className="font-serif text-lg font-semibold text-[#2E261E] group-hover:text-[#22402C] transition-colors">
                            {sit.title}
                          </h3>
                          <p className="text-xs text-[#6B655D] mt-0.5">{sit.verseRef}</p>
                        </div>

                        <p className="text-xs text-[#2E261E]/85 line-clamp-2 leading-relaxed">
                          {sit.prayer[0]}
                        </p>

                        <div className="rounded-xl bg-[#FAF8F4] border border-[#EAE4D9] p-3">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-[#22402C] mb-0.5">
                            Passo prático
                          </p>
                          <p className="text-xs text-[#6B655D] line-clamp-2 leading-relaxed">
                            {sit.practicalStep}
                          </p>
                        </div>
                      </div>

                      {hasError && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="rounded-xl bg-[#FDF2F2] border border-[#F2D0CD] px-3 py-2 text-xs text-[#9E352B] flex items-center justify-between gap-2"
                        >
                          <span className="leading-snug">{cardAudioError.message}</span>
                          <button
                            type="button"
                            onClick={(e) => handleCardListen(e, detail)}
                            className="inline-flex items-center gap-1 font-semibold underline shrink-0"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Tentar novamente</span>
                          </button>
                        </div>
                      )}

                      <div className="pt-3 border-t border-[#F2ECE1] flex items-center justify-between gap-2">
                        <button
                          type="button"
                          disabled={isLoading}
                          onClick={(e) => handleCardListen(e, detail)}
                          className={`h-9 px-3.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                            isPlaying
                              ? 'bg-[#22402C] text-white'
                              : 'bg-[#F4EFE4] hover:bg-[#EAE2D2] text-[#22402C]'
                          }`}
                        >
                          {isLoading ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>Preparando áudio...</span>
                            </>
                          ) : isPlaying ? (
                            <>
                              <Pause className="w-3.5 h-3.5 fill-white" />
                              <span>Pausar</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5 fill-[#22402C]" />
                              <span>Ouvir</span>
                            </>
                          )}
                        </button>

                        <span className="text-xs font-semibold text-[#22402C] group-hover:translate-x-0.5 transition-transform">
                          Ler e ver passo →
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
