import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Heart,
  Loader2,
  Pause,
  Play,
  Search,
  Share2,
  Sparkles,
} from 'lucide-react';
import { SpeechReaderBar } from '../components/SpeechReaderBar';
import { ASSETS, PRAYERS } from '../data/content';
import { useSpeechReader } from '../hooks/useSpeechReader';
import {
  formatAudioTime,
  getPrayerAudioUrl,
  VOICE_OPTIONS,
  type VoiceId,
} from '../services/ttsService';
import type {
  FavoriteItem,
  PrayerCategory,
  PrayerItem,
  ReadingHistoryItem,
} from '../types/app';
import type { SharePayload } from '../utils/shareCardGenerator';

interface PrayersScreenProps {
  dailyPrayer: PrayerItem;
  onBack: () => void;
  favorites: FavoriteItem[];
  onToggleFavorite: (item: Omit<FavoriteItem, 'savedAt'>) => void;
  onShare: (payload: SharePayload) => void;
  onRecordReading?: (item: Omit<ReadingHistoryItem, 'id' | 'readAt'>) => void;
  preferredVoice?: VoiceId;
  onVoiceChange?: (voice: VoiceId) => void;
}

const CATEGORIES: PrayerCategory[] = ['Todas', 'Família', 'Saúde', 'Trabalho', 'Paz', 'Gratidão'];

export const PrayersScreen: React.FC<PrayersScreenProps> = ({
  dailyPrayer,
  onBack,
  favorites,
  onToggleFavorite,
  onShare,
  onRecordReading,
  preferredVoice = 'Kore',
  onVoiceChange,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<PrayerCategory>('Todas');
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activePrayer, setActivePrayer] = useState<PrayerItem | null>(null);
  const [selectedVoice, setSelectedVoice] = useState<VoiceId>(preferredVoice);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [audioError, setAudioError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loadedKeyRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const speechReader = useSpeechReader();

  const stopAudio = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsLoadingAudio(false);
    setIsSpeaking(false);
    setAudioCurrentTime(0);
  };

  useEffect(() => {
    setSelectedVoice(preferredVoice);
  }, [preferredVoice]);

  useEffect(() => {
    if (activePrayer) {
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
      speechReader.stop();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current = null;
      }
    };
  }, []);

  const allPrayers = useMemo(() => [dailyPrayer, ...PRAYERS], [dailyPrayer]);

  const filteredPrayers = useMemo(() => {
    return allPrayers.filter((p) => {
      const matchCategory = selectedCategory === 'Todas' || p.category === selectedCategory;
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.verseRef.toLowerCase().includes(q);
      return matchCategory && matchQuery;
    });
  }, [allPrayers, selectedCategory, query]);

  const isFav = (id: string) => favorites.some((f) => f.id === id && f.type === 'prayer');

  const handleListen = async (prayer: PrayerItem, voiceOverride?: VoiceId) => {
    speechReader.stop();
    const voice = voiceOverride ?? selectedVoice;
    const key = `${voice}::${prayer.id}`;
    setAudioError(null);

    if (audioRef.current && loadedKeyRef.current === key && audioRef.current.src) {
      if (!audioRef.current.paused) {
        audioRef.current.pause();
        setIsSpeaking(false);
      } else {
        try {
          await audioRef.current.play();
          setIsSpeaking(true);
        } catch {
          setAudioError('Toque novamente para reproduzir a oração.');
        }
      }
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    if (audioRef.current) {
      audioRef.current.pause();
    }

    setIsSpeaking(false);
    setAudioCurrentTime(0);
    setAudioDuration(0);
    setIsLoadingAudio(true);

    try {
      const prayerScript = `${prayer.title}. ${prayer.verseText}. ${prayer.body.join(' ')}`;
      const audioUrl = await getPrayerAudioUrl(prayerScript, voice, controller.signal);
      if (controller.signal.aborted) return;

      let audio = audioRef.current;
      if (!audio) {
        audio = new Audio();
        audioRef.current = audio;
      }

      audio.onloadedmetadata = () => {
        if (audio && Number.isFinite(audio.duration)) {
          setAudioDuration(audio.duration);
        }
      };
      audio.ontimeupdate = () => {
        if (audio) setAudioCurrentTime(audio.currentTime);
      };
      audio.onended = () => {
        setIsSpeaking(false);
        setAudioCurrentTime(0);
      };
      audio.onerror = () => {
        setIsSpeaking(false);
        setIsLoadingAudio(false);
        setAudioError('Não foi possível carregar a voz neural da oração.');
      };

      audio.src = audioUrl;
      loadedKeyRef.current = key;
      await audio.play();
      setIsSpeaking(true);
    } catch (err: unknown) {
      if ((err as { name?: string })?.name === 'AbortError') return;
      setAudioError(
        err instanceof Error ? err.message : 'Não foi possível gerar a voz neural da oração.'
      );
      setIsSpeaking(false);
    } finally {
      if (abortRef.current === controller) {
        setIsLoadingAudio(false);
      }
    }
  };

  const handleVoiceChange = (voice: VoiceId) => {
    if (voice === selectedVoice) return;
    const wasActive = isSpeaking || isLoadingAudio;
    stopAudio();
    loadedKeyRef.current = null;
    setSelectedVoice(voice);
    onVoiceChange?.(voice);
    if (wasActive && activePrayer) {
      void handleListen(activePrayer, voice);
    }
  };

  const handleSharePrayer = (prayer: PrayerItem) => {
    stopAudio();
    speechReader.stop();
    onShare({
      kicker: `${prayer.category} · Oração`,
      title: prayer.title,
      verseText: prayer.verseText,
      verseRef: prayer.verseRef,
      bodyText: prayer.body[0],
      imageUrl: prayer.imageUrl || ASSETS.morningHorizon,
    });
  };

  const closeDetail = () => {
    stopAudio();
    speechReader.stop();
    loadedKeyRef.current = null;
    setAudioDuration(0);
    setAudioError(null);
    setActivePrayer(null);
  };

  if (activePrayer) {
    const fav = isFav(activePrayer.id);
    const prayerFullText = [
      activePrayer.title,
      activePrayer.subtitle,
      `${activePrayer.verseText} (${activePrayer.verseRef})`,
      ...activePrayer.body,
    ].join('. ');

    return (
      <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-24 md:pb-12 animate-fade-in">
        <header className="flex items-center justify-between mb-5">
          <button
            type="button"
            onClick={closeDetail}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#22402C] hover:text-[#193020] min-h-[44px] min-w-[44px] items-center"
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
          <div className="relative h-64 sm:h-80 w-full overflow-hidden bg-[#22402C]">
            {activePrayer.imageUrl ? (
              <img
                src={activePrayer.imageUrl}
                alt={activePrayer.title}
                className="w-full h-full object-cover opacity-90"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#22402C] to-[#14261A]" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
            <div className="absolute bottom-5 left-6 right-6 text-white">
              <span className="inline-block px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-xs font-medium text-[#E8CFA1] mb-2">
                {activePrayer.category}
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold leading-tight">
                {activePrayer.title}
              </h1>
              <p className="text-sm text-white/85 mt-1">{activePrayer.subtitle}</p>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Neural Audio Player (Gemini TTS) */}
            <div className="rounded-2xl bg-[#22402C] text-white p-5 space-y-4 shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-serif text-lg font-semibold">Oração em Voz Neural (Realista)</h3>
                  <p className="text-xs text-white/80 mt-0.5">Narrado com emoção e tom humano</p>
                </div>
                <div className="inline-flex rounded-xl bg-white/10 p-1 gap-1">
                  {VOICE_OPTIONS.map((voice) => {
                    const selected = selectedVoice === voice.id;
                    return (
                      <button
                        key={voice.id}
                        type="button"
                        onClick={() => handleVoiceChange(voice.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs transition-colors min-h-[32px] ${
                          selected
                            ? 'bg-white text-[#22402C] font-semibold shadow-xs'
                            : 'text-white/80 hover:text-white font-medium'
                        }`}
                      >
                        {voice.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {(isSpeaking || audioCurrentTime > 0) && audioDuration > 0 && (
                <div className="space-y-1">
                  <div className="h-1.5 w-full rounded-full bg-white/20 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#D6AF66] transition-all duration-200"
                      style={{
                        width: `${Math.min(100, (audioCurrentTime / audioDuration) * 100)}%`,
                      }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-white/75 tabular-nums">
                    <span>{isSpeaking ? 'Reproduzindo voz neural...' : 'Áudio pausado'}</span>
                    <span>
                      {formatAudioTime(audioCurrentTime)} / {formatAudioTime(audioDuration)}
                    </span>
                  </div>
                </div>
              )}

              {audioError && (
                <div className="rounded-xl bg-red-500/20 border border-red-300/30 px-3.5 py-2 text-xs text-amber-200">
                  {audioError}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={isLoadingAudio}
                  onClick={() => {
                    speechReader.stop();
                    void handleListen(activePrayer);
                  }}
                  className="flex-1 min-w-[160px] h-12 rounded-full bg-white hover:bg-[#F4EFE4] text-[#22402C] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  {isLoadingAudio ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#22402C]" />
                      <span>Sintetizando voz natural...</span>
                    </>
                  ) : isSpeaking ? (
                    <>
                      <Pause className="w-4 h-4 fill-[#22402C]" />
                      <span>Pausar Oração</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 ml-0.5 fill-[#22402C]" />
                      <span>{audioCurrentTime > 0 ? 'Continuar Oração' : 'Ouvir em Voz Natural'}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleSharePrayer(activePrayer)}
                  className="h-12 px-5 rounded-full border border-white/30 bg-white/10 hover:bg-white/20 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Compartilhar</span>
                </button>
              </div>
            </div>

            {/* Secondary Device Reader */}
            <SpeechReaderBar
              status={speechReader.status}
              rate={speechReader.rate}
              errorMsg={speechReader.errorMsg}
              onPlay={() => {
                stopAudio();
                speechReader.playText(prayerFullText);
              }}
              onPause={speechReader.pause}
              onResume={speechReader.resume}
              onStop={speechReader.stop}
              onChangeRate={speechReader.changeRate}
              label="Leitura automática rápida (Aparelho)"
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

            <div className="pt-4 border-t border-[#EAE4D9] flex items-center justify-between">
              <button
                type="button"
                onClick={() => handleSharePrayer(activePrayer)}
                className="w-full h-12 rounded-full bg-[#22402C] hover:bg-[#193020] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-md"
              >
                <Share2 className="w-4 h-4" />
                <span>Compartilhar Oração ou Imagem</span>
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
          className="inline-flex items-center gap-2 text-sm font-medium text-[#22402C] hover:text-[#193020] min-h-[44px] min-w-[44px] items-center"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Início</span>
        </button>
        <h1 className="font-serif text-2xl font-bold text-[#2E261E]">Orações Diárias</h1>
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
        <div className="mb-4 animate-fade-in">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por tema, palavra ou versículo..."
            className="w-full h-12 px-4 rounded-2xl bg-white border border-[#D8D0C3] text-[#2E261E] placeholder:text-[#8C8275] focus:outline-none focus:ring-2 focus:ring-[#22402C] text-sm"
            autoFocus
          />
        </div>
      )}

      {/* Categories */}
      <div className="flex gap-2 overflow-x-auto pb-3 mb-5 no-scrollbar">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors min-h-[36px] ${
              selectedCategory === cat
                ? 'bg-[#22402C] text-white shadow-xs'
                : 'bg-[#F4EFE4] text-[#6B655D] hover:bg-[#EAE4D9] hover:text-[#2E261E]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Daily Highlight Card */}
      {!query && selectedCategory === 'Todas' && (
        <div
          onClick={() => setActivePrayer(dailyPrayer)}
          className="group relative rounded-3xl bg-[#22402C] text-white p-6 sm:p-8 mb-6 overflow-hidden cursor-pointer shadow-xl hover:shadow-2xl transition-all"
        >
          {dailyPrayer.imageUrl && (
            <div className="absolute inset-0 overflow-hidden">
              <img
                src={dailyPrayer.imageUrl}
                alt={dailyPrayer.title}
                className="w-full h-full object-cover opacity-35 group-hover:scale-105 transition-transform duration-700"
              />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#14261A] via-[#22402C]/80 to-transparent" />
          <div className="relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-xs font-medium text-[#E8CFA1] mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Oração do Dia · {dailyPrayer.category}</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold leading-tight group-hover:text-[#E8CFA1] transition-colors">
              {dailyPrayer.title}
            </h2>
            <p className="text-sm text-white/85 mt-2 line-clamp-2 max-w-2xl">
              {dailyPrayer.subtitle}
            </p>
            <div className="mt-5 flex items-center justify-between">
              <span className="text-xs font-medium text-[#E8CFA1]">Toque para ouvir em voz neural</span>
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white group-hover:bg-white group-hover:text-[#22402C] transition-colors">
                <ChevronRight className="w-5 h-5" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Prayers Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filteredPrayers.map((prayer) => {
          const fav = isFav(prayer.id);
          return (
            <div
              key={prayer.id}
              onClick={() => setActivePrayer(prayer)}
              className="group rounded-3xl bg-white border border-[#EAE4D9] p-5 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F4EFE4] text-[#22402C] text-xs font-medium">
                    {prayer.category}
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
                      });
                    }}
                    aria-label={fav ? 'Remover favorito' : 'Favoritar'}
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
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
                <p className="text-xs text-[#6B655D] mt-1 line-clamp-2">{prayer.subtitle}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#F2ECE1] flex items-center justify-between text-xs text-[#6B655D]">
                <span>{prayer.verseRef}</span>
                <span className="font-semibold text-[#22402C] group-hover:translate-x-0.5 transition-transform">
                  Ouvir e orar →
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
