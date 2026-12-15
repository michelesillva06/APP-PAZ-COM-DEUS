import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Heart,
  Moon,
  Search,
  Share2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { PRAYERS } from '../data/content';
import type { FavoriteItem, PrayerCategory, PrayerItem } from '../types/app';

interface PrayersScreenProps {
  onBack: () => void;
  favorites: FavoriteItem[];
  onToggleFavorite: (item: Omit<FavoriteItem, 'savedAt'>) => void;
}

const CATEGORIES: PrayerCategory[] = ['Todas', 'Família', 'Saúde', 'Trabalho', 'Paz', 'Gratidão'];

export const PrayersScreen: React.FC<PrayersScreenProps> = ({
  onBack,
  favorites,
  onToggleFavorite,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<PrayerCategory>('Todas');
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activePrayer, setActivePrayer] = useState<PrayerItem | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredPrayers = useMemo(() => {
    return PRAYERS.filter((p) => {
      const matchCategory = selectedCategory === 'Todas' || p.category === selectedCategory;
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchCategory && matchQuery;
    });
  }, [selectedCategory, query]);

  const isFav = (id: string) => favorites.some((f) => f.id === id && f.type === 'prayer');

  const handleListen = (prayer: PrayerItem) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      `${prayer.title}. ${prayer.verseText}. ${prayer.body.join(' ')}`
    );
    utterance.lang = 'pt-BR';
    utterance.rate = 0.92;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleShare = async (prayer: PrayerItem) => {
    const shareText = `${prayer.title}\n${prayer.verseText} (${prayer.verseRef})\n\n${prayer.body.join('\n\n')}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: prayer.title, text: shareText });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    await navigator.clipboard?.writeText(shareText);
    setCopiedId(prayer.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const closeDetail = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setActivePrayer(null);
  };

  if (activePrayer) {
    const fav = isFav(activePrayer.id);
    return (
      <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-12">
        <header className="flex items-center justify-between mb-5">
          <button
            type="button"
            onClick={closeDetail}
            aria-label="Voltar para orações"
            className="w-11 h-11 rounded-full flex items-center justify-center text-[#2E261E] hover:bg-[#EFECE4] transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="text-sm font-medium text-[#6B655D]">
            {activePrayer.category} · {activePrayer.duration}
          </span>
          <button
            type="button"
            onClick={() =>
              onToggleFavorite({
                id: activePrayer.id,
                type: 'prayer',
                title: activePrayer.title,
                subtitle: activePrayer.subtitle,
              })
            }
            aria-label={fav ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
            className="w-11 h-11 rounded-full flex items-center justify-center text-[#22402C] hover:bg-[#EFECE4] transition-colors"
          >
            <Heart className={`w-5 h-5 ${fav ? 'fill-[#22402C]' : ''}`} />
          </button>
        </header>

        <article className="rounded-3xl bg-white border border-[#EAE4D9] overflow-hidden shadow-[0_4px_20px_rgba(30,45,36,0.05)]">
          <div className="relative h-48 sm:h-56 overflow-hidden">
            {activePrayer.imageUrl ? (
              <img
                src={activePrayer.imageUrl}
                alt={activePrayer.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <div
                className={`w-full h-full bg-gradient-to-br ${activePrayer.themeGradient} flex items-center justify-center`}
              >
                <Moon className="w-14 h-14 text-white/40" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
            <div className="absolute bottom-5 left-6 right-6 text-white">
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold leading-tight">
                {activePrayer.title}
              </h1>
              <p className="text-sm text-white/85 mt-1">{activePrayer.subtitle}</p>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-5">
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

            <div className="pt-4 border-t border-[#EAE4D9] flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleListen(activePrayer)}
                className="flex-1 min-w-[160px] h-11 rounded-full bg-[#22402C] hover:bg-[#193020] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
              >
                {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                <span>{isSpeaking ? 'Parar áudio' : 'Ouvir oração'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleShare(activePrayer)}
                className="h-11 px-5 rounded-full border border-[#D8D0C3] bg-[#FAF8F4] hover:bg-[#F4EFE4] text-[#2E261E] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
              >
                {copiedId === activePrayer.id ? (
                  <>
                    <Check className="w-4 h-4 text-[#22402C]" />
                    <span>Copiada</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4" />
                    <span>Compartilhar</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-24 md:pb-12">
      {/* Top Bar matching reference */}
      <header className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={onBack}
          aria-label="Voltar ao início"
          className="w-11 h-11 rounded-full flex items-center justify-center text-[#2E261E] hover:bg-[#EFECE4] transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-serif text-[26px] font-semibold text-[#2E261E]">Orações</h1>
        <button
          type="button"
          onClick={() => {
            setSearchOpen((v) => !v);
            if (searchOpen) setQuery('');
          }}
          aria-label="Buscar orações"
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
            placeholder="Buscar por tema, manhã, família, saúde..."
            autoFocus
            className="w-full h-11 px-4 rounded-2xl bg-white border border-[#DED8CC] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
          />
        </div>
      )}

      {/* Filter Tabs matching reference */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-4">
        {CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 min-h-[38px] ${
                active
                  ? 'bg-[#22402C] text-white shadow-xs'
                  : 'bg-[#FBF9F5] border border-[#E5DFD3] text-[#2E261E] hover:bg-[#F4EFE4]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Prayer Cards List matching reference */}
      {filteredPrayers.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#EAE4D9] p-8 text-center">
          <p className="font-serif text-xl text-[#2E261E]">Nenhuma oração encontrada</p>
          <p className="text-sm text-[#6B655D] mt-1">
            Tente outro termo ou selecione a categoria Todas.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredPrayers.map((prayer) => (
            <button
              key={prayer.id}
              type="button"
              onClick={() => setActivePrayer(prayer)}
              className="w-full rounded-2xl bg-white border border-[#EAE4D9] p-2.5 pr-4 shadow-[0_2px_10px_rgba(30,45,36,0.04)] hover:border-[#22402C]/35 transition-all flex items-center gap-3.5 text-left"
            >
              <div className="w-[78px] h-[58px] rounded-xl overflow-hidden shrink-0 relative">
                {prayer.imageUrl ? (
                  <img
                    src={prayer.imageUrl}
                    alt={prayer.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div
                    className={`w-full h-full bg-gradient-to-br ${prayer.themeGradient} flex items-center justify-center`}
                  >
                    <Moon className="w-6 h-6 text-white/80" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-[15px] font-semibold text-[#2E261E] truncate">
                  {prayer.title}
                </h2>
                <p className="text-xs text-[#6B655D] truncate mt-0.5">{prayer.subtitle}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#8C857B] shrink-0" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
