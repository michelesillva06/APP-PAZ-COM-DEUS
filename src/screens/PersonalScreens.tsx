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
import { PortalSheet } from '../components/PortalSheet';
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
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-24 md:pb-12 animate-fade-in">
      <header className="flex items-center justify-between mb-5">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          aria-label="Voltar ao início"
          className="w-11 h-11 rounded-full flex items-center justify-center text-[#2E261E] hover:bg-[#EFECE4] transition-colors active:scale-95"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <h1 className="font-serif text-[28px] font-semibold text-[#2E261E] leading-none">
            Favoritos
          </h1>
          <p className="text-[11px] text-[#6B655D] mt-1">
            Encontrando a Paz com Deus
          </p>
        </div>
        <span className="text-xs font-semibold text-[#22402C] tabular-nums pr-1">
          {favorites.length} {favorites.length === 1 ? 'item' : 'itens'}
        </span>
      </header>

      <div className="inline-flex items-center gap-1 p-1.5 rounded-2xl bg-[#EFECE4] mb-6 overflow-x-auto max-w-full no-scrollbar">
        {FAV_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all min-h-[38px] ${
              filter === f.id
                ? 'bg-[#22402C] text-white shadow-xs'
                : 'text-[#6B655D] hover:text-[#2E261E]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl bg-gradient-to-br from-[#FFFDF9] to-[#F5EFE2] border border-[#E5DEC9] p-8 sm:p-10 text-center shadow-[0_6px_22px_rgba(34,64,44,0.05)] space-y-4">
          <div className="w-16 h-16 rounded-full bg-[#22402C]/10 border border-[#C59B52]/40 text-[#8E6928] flex items-center justify-center mx-auto">
            <Heart className="w-7 h-7" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <p className="font-serif text-2xl font-semibold text-[#2E261E]">
              Seu cantinho de favoritos está pronto
            </p>
            <p className="text-sm text-[#6B655D] leading-relaxed">
              Toque no coração em qualquer leitura do e-book ou oração para guardar aqui as palavras que mais falaram com você.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('journey')}
              className="h-11 px-5 rounded-full bg-[#22402C] hover:bg-[#193020] text-white text-sm font-semibold inline-flex items-center gap-2 transition-all active:scale-[0.98]"
            >
              <BookOpen className="w-4 h-4" />
              <span>Explorar Leitura</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('prayers')}
              className="h-11 px-5 rounded-full border border-[#D8D0C3] bg-white hover:bg-[#F4EFE4] text-[#22402C] text-sm font-semibold inline-flex items-center gap-2 transition-all active:scale-[0.98]"
            >
              <PrayingHandsIcon className="w-4 h-4" />
              <span>Ver Orações</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filtered.map((item) => (
            <div
              key={`${item.type}-${item.id}`}
              className="rounded-3xl bg-white border border-[#E6DFD1] p-4 shadow-[0_3px_14px_rgba(34,64,44,0.04)] hover:border-[#C59B52] hover:shadow-[0_8px_22px_rgba(34,64,44,0.08)] transition-all flex items-center justify-between gap-2"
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
                className="flex items-center gap-3.5 min-w-0 flex-1 text-left py-0.5"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#F4EFE4] text-[#22402C] flex items-center justify-center shrink-0">
                  {iconForType(item.type)}
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[#8E6928]">
                    {labelForType(item.type)} · {item.savedAt}
                  </p>
                  <h2 className="font-serif text-lg font-semibold text-[#2E261E] truncate leading-snug">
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
                className="w-10 h-10 rounded-full flex items-center justify-center text-[#22402C] hover:bg-[#F4EFE4] shrink-0 transition-all active:scale-90"
              >
                <Heart className="w-4 h-4 fill-[#22402C]" />
              </button>
            </div>
          ))}
        </div>
      )}

      <PortalSheet
        open={Boolean(selectedFav)}
        onClose={() => setSelectedFav(null)}
        variant="dialog"
        maxWidthClass="sm:max-w-lg"
      >
        {selectedFav && (
          <div className="p-6 overflow-y-auto overscroll-contain max-h-[88dvh]">
            <div className="w-10 h-1.5 bg-[#D8D0C3] rounded-full mx-auto mb-4 sm:hidden" />
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <p className="text-xs font-semibold text-[#8E6928]">
                  {labelForType(selectedFav.type)} · {selectedFav.savedAt}
                </p>
                <h2 className="font-serif text-2xl font-semibold text-[#2E261E] mt-0.5 leading-snug">
                  {selectedFav.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFav(null)}
                aria-label="Fechar leitura do favorito"
                className="w-11 h-11 rounded-full flex items-center justify-center bg-[#22402C] text-white hover:bg-[#193020] shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-white border border-[#EAE4D9] p-5 text-sm sm:text-base text-[#2E261E] leading-relaxed whitespace-pre-line">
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
                className="w-full h-12 rounded-full bg-[#22402C] hover:bg-[#193020] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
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
        )}
      </PortalSheet>
    </div>
  );
};
