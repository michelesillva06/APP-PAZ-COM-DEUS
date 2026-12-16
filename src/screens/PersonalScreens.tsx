import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Heart,
  Share2,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { PrayingHandsIcon } from '../components/BrandIcons';
import { ASSETS } from '../data/content';
import type {
  FavoriteItem,
  FavoriteType,
  ScreenId,
} from '../types/app';
import type { SharePayload } from '../utils/shareCardGenerator';

/* ---------------- FAVORITOS ---------------- */
interface FavoritesScreenProps {
  favorites: FavoriteItem[];
  onRemoveFavorite: (id: string, type: FavoriteType) => void;
  onShare: (payload: SharePayload) => void;
  onNavigate: (screen: ScreenId) => void;
  onOpenReading?: (itemId: string) => void;
  onOpenPrayer?: (prayerId: string) => void;
}

const FAV_FILTERS: Array<{ id: 'all' | 'devotional' | 'prayer'; label: string }> = [
  { id: 'all', label: 'Tudo' },
  { id: 'devotional', label: 'Leitura' },
  { id: 'prayer', label: 'Orações' },
];

export const FavoritesScreen: React.FC<FavoritesScreenProps> = ({
  favorites,
  onRemoveFavorite,
  onShare,
  onNavigate,
  onOpenReading,
  onOpenPrayer,
}) => {
  const [filter, setFilter] = useState<'all' | 'devotional' | 'prayer'>('all');
  const [selectedFav, setSelectedFav] = useState<FavoriteItem | null>(null);

  const filtered = useMemo(() => {
    if (filter === 'all') return favorites;
    return favorites.filter((f) => f.type === filter);
  }, [favorites, filter]);

  const iconForType = (type: FavoriteType) => {
    switch (type) {
      case 'prayer':
        return <PrayingHandsIcon className="w-5 h-5" />;
      case 'study':
      case 'verse':
        return <BookOpen className="w-5 h-5" />;
      case 'devotional':
        return <Sun className="w-5 h-5" />;
      case 'message':
        return <Sparkles className="w-5 h-5" />;
    }
  };

  const targetScreen = (type: FavoriteType): ScreenId => {
    if (type === 'prayer') return 'prayers';
    if (type === 'devotional') return 'journey';
    if (type === 'message') return 'home';
    return 'journey';
  };

  const labelForType = (type: FavoriteType) => {
    if (type === 'prayer') return 'Oração';
    if (type === 'devotional') return 'Leitura';
    return 'Favorito';
  };

  const openFullItem = (item: FavoriteItem) => {
    if (
      item.type === 'prayer' &&
      onOpenPrayer &&
      (item.id.startsWith('ebook-prayer-') || item.id.startsWith('sit-'))
    ) {
      onOpenPrayer(item.id);
      return;
    }
    if (
      item.type === 'devotional' &&
      onOpenReading &&
      (item.id.startsWith('day-') || item.id.startsWith('intro-') || item.id.startsWith('outro-'))
    ) {
      onOpenReading(item.id);
      return;
    }
    onNavigate(targetScreen(item.type));
  };

  const shareFavoriteItem = (item: FavoriteItem) => {
    onShare({
      kicker: `${labelForType(item.type)} · Favorito`,
      title: item.title,
      verseText: item.type === 'verse' ? item.subtitle : undefined,
      verseRef: item.verseRef,
      bodyText: item.fullText || item.subtitle,
      imageUrl: item.imageUrl || ASSETS.dailyBible,
    });
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-24 md:pb-12">
      <header className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          aria-label="Voltar ao início"
          className="w-11 h-11 rounded-full flex items-center justify-center text-[#2E261E] hover:bg-[#EFECE4]"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-serif text-[26px] font-semibold text-[#2E261E]">Favoritos</h1>
        <span className="text-xs font-medium text-[#6B655D] tabular-nums pr-2">
          {favorites.length} itens
        </span>
      </header>

      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-4">
        {FAV_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors min-h-[38px] ${
              filter === f.id
                ? 'bg-[#22402C] text-white'
                : 'bg-[#FBF9F5] border border-[#E5DFD3] text-[#2E261E] hover:bg-[#F4EFE4]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#EAE4D9] p-8 text-center">
          <Heart className="w-8 h-8 text-[#8C857B] mx-auto mb-2" />
          <p className="font-serif text-xl text-[#2E261E]">Nenhum favorito salvo ainda</p>
          <p className="text-sm text-[#6B655D] mt-1 max-w-sm mx-auto">
            Toque no coração em qualquer dia do e-book ou oração quando quiser guardar aqui.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((item) => (
            <div
              key={`${item.type}-${item.id}`}
              className="rounded-2xl bg-white border border-[#EAE4D9] p-3.5 shadow-[0_2px_10px_rgba(30,45,36,0.04)] flex items-center justify-between gap-2"
            >
              <button
                type="button"
                onClick={() => {
                  if (item.fullText) {
                    setSelectedFav(item);
                  } else {
                    openFullItem(item);
                  }
                }}
                className="flex items-center gap-3 min-w-0 flex-1 text-left"
              >
                <div className="w-11 h-11 rounded-xl bg-[#F4EFE4] text-[#22402C] flex items-center justify-center shrink-0">
                  {iconForType(item.type)}
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[#6B655D]">
                    {labelForType(item.type)} · {item.savedAt}
                  </p>
                  <h2 className="text-[15px] font-semibold text-[#2E261E] truncate">
                    {item.title}
                  </h2>
                  <p className="text-xs text-[#6B655D] truncate">{item.subtitle}</p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => shareFavoriteItem(item)}
                aria-label={`Compartilhar ${item.title}`}
                className="w-10 h-10 rounded-full flex items-center justify-center text-[#6B655D] hover:text-[#22402C] hover:bg-[#F4EFE4] shrink-0 transition-colors"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onRemoveFavorite(item.id, item.type)}
                aria-label={`Remover ${item.title} dos favoritos`}
                className="w-10 h-10 rounded-full flex items-center justify-center text-[#22402C] hover:bg-[#F4EFE4] shrink-0 transition-colors"
              >
                <Heart className="w-4 h-4 fill-[#22402C]" />
              </button>
            </div>
          ))}
        </div>
      )}

      {selectedFav && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-t-3xl md:rounded-3xl bg-[#FAF8F4] border border-[#EAE4D9] p-6 shadow-2xl max-h-[86vh] overflow-y-auto">
            <div className="w-10 h-1.5 bg-[#D8D0C3] rounded-full mx-auto mb-4 md:hidden" />
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <p className="text-xs font-semibold text-[#22402C]">
                  {labelForType(selectedFav.type)} · {selectedFav.savedAt}
                </p>
                <h2 className="font-serif text-2xl font-semibold text-[#2E261E] mt-0.5">
                  {selectedFav.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFav(null)}
                aria-label="Fechar leitura do favorito"
                className="w-10 h-10 rounded-full flex items-center justify-center text-[#6B655D] hover:bg-[#EFECE4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-white border border-[#EAE4D9] p-4 sm:p-5 text-sm text-[#2E261E] leading-relaxed whitespace-pre-line">
              {selectedFav.fullText}
            </div>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const item = selectedFav;
                  setSelectedFav(null);
                  openFullItem(item);
                }}
                className="w-full h-11 rounded-full bg-[#22402C] hover:bg-[#193020] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
              >
                <BookOpen className="w-4 h-4" />
                <span>Abrir completo no aplicativo</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const item = selectedFav;
                  setSelectedFav(null);
                  shareFavoriteItem(item);
                }}
                className="flex-1 h-11 rounded-full border border-[#22402C]/30 bg-white hover:bg-[#F4EFE4] text-[#22402C] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Share2 className="w-4 h-4" />
                <span>Compartilhar</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onRemoveFavorite(selectedFav.id, selectedFav.type);
                  setSelectedFav(null);
                }}
                className="h-11 px-5 rounded-full border border-[#D8D0C3] bg-white hover:bg-[#FDF2F2] text-[#9E352B] text-sm font-medium transition-colors"
              >
                Remover
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
