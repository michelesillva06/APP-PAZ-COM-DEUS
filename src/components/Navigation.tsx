import React from 'react';
import {
  BookOpen,
  Heart,
  Home,
  MessageCircleHeart,
  NotebookPen,
  Sparkles,
  Sprout,
  Sun,
  User,
} from 'lucide-react';
import { PrayingHandsIcon } from './BrandIcons';
import { PWAInstallButton } from './PWAInstallButton';
import type { BottomTabId, ScreenId, UserProfile } from '../types/app';

interface BottomNavProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
}

const BOTTOM_ITEMS: Array<{
  id: BottomTabId;
  screen: ScreenId;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  { id: 'home', screen: 'home', label: 'Início', icon: Home },
  { id: 'favorites', screen: 'favorites', label: 'Favoritos', icon: Heart },
  { id: 'journal', screen: 'journal', label: 'Diário', icon: NotebookPen },
  { id: 'profile', screen: 'profile', label: 'Perfil', icon: User },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeScreen, onNavigate }) => {
  const isHomeFamily =
    activeScreen === 'home' ||
    activeScreen === 'prayers' ||
    activeScreen === 'bible' ||
    activeScreen === 'devotional' ||
    activeScreen === 'assistant' ||
    activeScreen === 'journey';

  return (
    <nav
      aria-label="Navegação principal"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FAF8F4]/95 backdrop-blur-md border-t border-[#E6E0D4] pb-safe"
    >
      <div className="grid grid-cols-4 items-center h-16 max-w-lg mx-auto">
        {BOTTOM_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.screen === 'home' ? isHomeFamily : activeScreen === item.screen;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.screen)}
              className={`flex flex-col items-center justify-center min-h-[44px] py-1.5 transition-colors ${
                isActive ? 'text-[#22402C]' : 'text-[#6B655D] hover:text-[#2E261E]'
              }`}
            >
              <Icon
                className={`w-[22px] h-[22px] ${
                  isActive && item.id === 'home' ? 'fill-[#22402C]/15' : ''
                }`}
                strokeWidth={isActive ? 2.2 : 1.75}
              />
              <span
                className={`text-[11px] mt-1 tracking-tight whitespace-nowrap ${
                  isActive ? 'font-semibold text-[#22402C]' : 'font-medium'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

interface DesktopSidebarProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  user: UserProfile;
  completedCount: number;
}

export const DesktopSidebar: React.FC<DesktopSidebarProps> = ({
  activeScreen,
  onNavigate,
  user,
  completedCount,
}) => {
  const primaryLinks: Array<{
    screen: ScreenId;
    label: string;
    icon: React.ReactNode;
  }> = [
    { screen: 'home', label: 'Início', icon: <Home className="w-[18px] h-[18px]" /> },
    { screen: 'devotional', label: 'Devocional do Dia', icon: <Sun className="w-[18px] h-[18px]" /> },
    { screen: 'prayers', label: 'Orações', icon: <PrayingHandsIcon className="w-[18px] h-[18px]" /> },
    { screen: 'bible', label: 'Bíblia e Estudos', icon: <BookOpen className="w-[18px] h-[18px]" /> },
    { screen: 'journey', label: 'Desafio de 21 Dias', icon: <Sprout className="w-[18px] h-[18px]" /> },
    { screen: 'assistant', label: 'Converse com a Palavra', icon: <MessageCircleHeart className="w-[18px] h-[18px]" /> },
  ];

  const personalLinks: Array<{
    screen: ScreenId;
    label: string;
    icon: React.ReactNode;
  }> = [
    { screen: 'favorites', label: 'Favoritos', icon: <Heart className="w-[18px] h-[18px]" /> },
    { screen: 'journal', label: 'Diário Espiritual', icon: <NotebookPen className="w-[18px] h-[18px]" /> },
    { screen: 'profile', label: 'Meu Perfil', icon: <User className="w-[18px] h-[18px]" /> },
  ];

  return (
    <aside className="hidden md:flex md:flex-col md:w-64 lg:w-72 shrink-0 bg-[#FAF8F4] border-r border-[#E6E0D4] min-h-screen sticky top-0 h-screen px-5 py-6 justify-between">
      <div>
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-3 text-left w-full mb-7 group"
        >
          <div className="w-10 h-10 rounded-2xl bg-[#22402C] flex items-center justify-center text-[#FAF8F4] shrink-0">
            <Sparkles className="w-5 h-5 text-[#C59B52]" />
          </div>
          <div>
            <span className="font-serif text-2xl font-semibold text-[#2E261E] leading-none block">
              Paz com Deus
            </span>
            <span className="text-xs text-[#6B655D] mt-0.5 block">
              Fé, oração e esperança
            </span>
          </div>
        </button>

        <nav aria-label="Menu principal" className="space-y-1">
          {primaryLinks.map((item) => {
            const active = activeScreen === item.screen;
            return (
              <button
                key={item.screen}
                type="button"
                onClick={() => onNavigate(item.screen)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#22402C] text-white font-medium shadow-xs'
                    : 'text-[#2E261E] hover:bg-[#EFECE4]'
                }`}
              >
                {item.icon}
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="my-5 border-t border-[#E6E0D4]" />

        <nav aria-label="Espaço pessoal" className="space-y-1">
          {personalLinks.map((item) => {
            const active = activeScreen === item.screen;
            return (
              <button
                key={item.screen}
                type="button"
                onClick={() => onNavigate(item.screen)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#22402C] text-white font-medium shadow-xs'
                    : 'text-[#2E261E] hover:bg-[#EFECE4]'
                }`}
              >
                {item.icon}
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 pt-4 border-t border-[#E6E0D4]">
        <PWAInstallButton />
        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="w-full flex items-center gap-3 p-2.5 rounded-2xl bg-white border border-[#EAE4D9] hover:border-[#22402C]/30 transition-colors text-left"
        >
          <img
            src={user.avatarUrl}
            alt={user.name}
            referrerPolicy="no-referrer"
            className="w-10 h-10 rounded-full object-cover shrink-0"
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[#2E261E] truncate">{user.name}</p>
            <p className="text-xs text-[#6B655D] tabular-nums">
              Jornada: {completedCount}/21 dias
            </p>
          </div>
        </button>
      </div>
    </aside>
  );
};
