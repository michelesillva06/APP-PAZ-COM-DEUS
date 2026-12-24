import React from 'react';
import { BookOpen, Heart, Home, Sprout } from 'lucide-react';
import { DoveEmblem, PrayingHandsIcon } from './BrandIcons';
import { PWAInstallButton } from './PWAInstallButton';
import { UserAvatar } from './UserAvatar';
import type { ScreenId, UserProfile } from '../types/app';

interface BottomNavProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
}

const BOTTOM_ITEMS: Array<{
  id: string;
  screen: ScreenId;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  { id: 'home', screen: 'home', label: 'Início', icon: Home },
  { id: 'journey', screen: 'journey', label: 'Leitura', icon: BookOpen },
  { id: 'prayers', screen: 'prayers', label: 'Orações', icon: PrayingHandsIcon },
  { id: 'myjourney', screen: 'myjourney', label: 'Jornada', icon: Sprout },
  { id: 'favorites', screen: 'favorites', label: 'Favoritos', icon: Heart },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeScreen, onNavigate }) => {
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#FAF8F4]/95 backdrop-blur-md border-t border-[#E6DFD1] shadow-[0_-6px_24px_rgba(34,64,44,0.08)] pb-safe"
    >
      <div className="grid grid-cols-5 items-center h-[74px] sm:h-[78px] max-w-2xl mx-auto px-2 sm:px-4 gap-1">
        {BOTTOM_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeScreen === item.screen;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.screen)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center min-h-[54px] py-1.5 px-1 rounded-2xl transition-all duration-150 active:scale-95 ${
                isActive
                  ? 'text-[#22402C]'
                  : 'text-[#6B655D] hover:text-[#2E261E] hover:bg-[#F1ECE2]/70'
              }`}
            >
              <span
                className={`flex items-center justify-center w-12 h-8 sm:w-14 sm:h-8 rounded-full transition-colors duration-150 ${
                  isActive ? 'bg-[#E5ECE4]' : ''
                }`}
              >
                <Icon
                  className={`w-[22px] h-[22px] transition-transform duration-150 ${
                    isActive ? 'scale-105' : ''
                  }`}
                  strokeWidth={isActive ? 2.25 : 1.75}
                />
              </span>
              <span
                className={`text-[11px] sm:text-[12.5px] mt-0.5 tracking-tight whitespace-nowrap leading-none ${
                  isActive ? 'font-bold text-[#22402C]' : 'font-medium'
                }`}
              >
                {item.label}
              </span>
              {isActive && (
                <span
                  aria-hidden="true"
                  className="mt-1 w-1.5 h-1.5 rounded-full bg-[#C59B52]"
                />
              )}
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
    { screen: 'home', label: 'Início', icon: <Home className="w-[18px] h-[18px]" strokeWidth={1.85} /> },
    { screen: 'journey', label: 'Leitura', icon: <BookOpen className="w-[18px] h-[18px]" strokeWidth={1.85} /> },
    { screen: 'prayers', label: 'Orações', icon: <PrayingHandsIcon className="w-[18px] h-[18px]" strokeWidth={1.85} /> },
    { screen: 'myjourney', label: 'Minha Jornada', icon: <Sprout className="w-[18px] h-[18px]" strokeWidth={1.85} /> },
    { screen: 'favorites', label: 'Favoritos', icon: <Heart className="w-[18px] h-[18px]" strokeWidth={1.85} /> },
  ];

  const progressPercent = Math.round((completedCount / 21) * 100);

  return (
    <aside className="hidden md:flex md:flex-col md:w-64 lg:w-72 shrink-0 bg-gradient-to-b from-[#FAF8F4] via-[#FAF7F1] to-[#F4EFE4] border-r border-[#E6DFD1] min-h-screen sticky top-0 h-screen px-5 py-6 justify-between">
      <div>
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-3 text-left w-full mb-7 group rounded-2xl p-1.5 -mx-1.5 hover:bg-[#F1EBE0]/60 transition-colors"
        >
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#22402C] to-[#172C1E] border border-[#C59B52]/40 flex items-center justify-center shrink-0 shadow-[0_4px_12px_rgba(34,64,44,0.18)]">
            <DoveEmblem className="w-6 h-6" color="#E8CFA1" />
          </div>
          <div className="min-w-0">
            <span className="font-serif text-[19px] font-semibold text-[#2E261E] leading-tight block group-hover:text-[#22402C] transition-colors">
              Encontrando a Paz com Deus
            </span>
            <span className="text-xs text-[#6B655D] mt-0.5 block">
              Fé, oração e esperança
            </span>
          </div>
        </button>

        <nav aria-label="Menu principal" className="space-y-1.5">
          {primaryLinks.map((item) => {
            const active = activeScreen === item.screen;
            return (
              <button
                key={item.screen}
                type="button"
                onClick={() => onNavigate(item.screen)}
                className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl text-sm transition-all duration-150 whitespace-nowrap active:scale-[0.98] ${
                  active
                    ? 'bg-[#22402C] text-white font-semibold shadow-[0_6px_16px_rgba(34,64,44,0.2)]'
                    : 'text-[#2E261E] hover:bg-[#EFECE4]/80 font-medium'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span className={active ? 'text-[#E8CFA1]' : 'text-[#4B684E]'}>{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </span>
                {active && (
                  <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#E8CFA1] shrink-0" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="my-5 border-t border-[#E6DFD1]" />
      </div>

      <div className="space-y-3 pt-4 border-t border-[#E6DFD1]">
        <PWAInstallButton />
        <button
          type="button"
          onClick={() => onNavigate('myjourney')}
          className="w-full flex items-center gap-3 p-3 rounded-2xl bg-white border border-[#E5DEC9] hover:border-[#C59B52] transition-all text-left shadow-[0_2px_10px_rgba(34,64,44,0.04)] active:scale-[0.98]"
        >
          <UserAvatar
            name={user.name}
            avatarUrl={user.avatarUrl}
            sizeClass="w-10 h-10"
            textClass="text-base"
          />
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-sm font-semibold text-[#2E261E] truncate">{user.name}</p>
            <div className="flex items-center justify-between text-[11px] text-[#6B655D] tabular-nums">
              <span>Jornada de 21 dias</span>
              <span className="font-semibold text-[#22402C]">{completedCount}/21</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#EDE7DA] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#22402C] to-[#C59B52] transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </button>
      </div>
    </aside>
  );
};
