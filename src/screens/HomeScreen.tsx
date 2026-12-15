import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bell,
  BookOpen,
  ChevronRight,
  Headphones,
  Heart,
  Music,
  Share2,
  Sprout,
  X,
} from 'lucide-react';
import { SpeechReaderBar } from '../components/SpeechReaderBar';
import { DoveEmblem, PrayingHandsIcon } from '../components/BrandIcons';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { UserAvatar } from '../components/UserAvatar';
import { ASSETS } from '../data/content';
import { useSpeechReader } from '../hooks/useSpeechReader';
import type { getDailyEntryForDate } from '../data/dailyYearContent';
import type { FavoriteItem, ScreenId, UserProfile } from '../types/app';
import type { SharePayload } from '../utils/shareCardGenerator';

type DailyEntry = ReturnType<typeof getDailyEntryForDate>;

interface HomeScreenProps {
  user: UserProfile;
  completedDays: number[];
  dailyEntry: DailyEntry;
  favorites: FavoriteItem[];
  onToggleFavorite: (item: Omit<FavoriteItem, 'savedAt'>) => void;
  onShare: (payload: SharePayload) => void;
  onNavigate: (screen: ScreenId) => void;
  onOpenAudio: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  user,
  completedDays,
  dailyEntry,
  favorites,
  onToggleFavorite,
  onShare,
  onNavigate,
  onOpenAudio,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const speechReader = useSpeechReader();

  useEffect(() => {
    return () => {
      speechReader.stop();
    };
  }, []);

  const { homeMessage, dailyPrayer, devotional, pack } = dailyEntry;
  const currentDay = Math.min(21, completedDays.length + 1);
  const progressPercent = Math.round((completedDays.length / 21) * 100);
  const firstName = user.name.split(' ')[0] || 'Amigo(a)';

  const isMessageFav = favorites.some(
    (f) => f.id === homeMessage.id && f.type === 'message'
  );

  const homeMessageFullText = [
    homeMessage.title,
    `${homeMessage.verseText} (${homeMessage.verseRef})`,
    devotional.leadParagraph,
  ].join('. ');

  const handleShareDailyMessage = () => {
    speechReader.stop();
    onShare({
      kicker: homeMessage.kicker,
      title: homeMessage.title,
      verseText: homeMessage.verseText,
      verseRef: homeMessage.verseRef,
      bodyText: devotional.leadParagraph,
      imageUrl: homeMessage.imageUrl,
    });
  };

  const handleShareDailyPrayer = () => {
    speechReader.stop();
    onShare({
      kicker: `Oração do Dia · ${pack.dateLabel}`,
      title: dailyPrayer.title,
      verseText: dailyPrayer.verseText,
      verseRef: dailyPrayer.verseRef,
      bodyText: dailyPrayer.body[0],
      imageUrl: dailyPrayer.imageUrl || ASSETS.morningHorizon,
    });
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-24 md:pb-10">
      {/* Top Greeting Header */}
      <header className="flex items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              speechReader.stop();
              onNavigate('profile');
            }}
            className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-sm shrink-0 focus-visible:outline-2 focus-visible:outline-[#22402C]"
            aria-label="Abrir perfil"
          >
            <UserAvatar
              name={user.name}
              avatarUrl={user.avatarUrl}
              sizeClass="w-full h-full"
              textClass="text-lg"
            />
          </button>
          <div className="min-w-0">
            <h1 className="font-serif text-[26px] sm:text-3xl font-semibold text-[#2E261E] leading-tight truncate">
              Olá, {firstName}!
            </h1>
            <p className="text-xs sm:text-sm text-[#6B655D] truncate">
              Que Deus abençoe seu dia!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="md:hidden">
            <PWAInstallButton compact />
          </div>
          <button
            type="button"
            onClick={() => setShowNotifications((v) => !v)}
            aria-label="Notificações e lembretes"
            className="relative w-11 h-11 rounded-full bg-white border border-[#EAE4D9] flex items-center justify-center text-[#2E261E] hover:bg-[#F4EFE4] transition-colors shadow-2xs"
          >
            <Bell className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Interactive Notifications Panel */}
      {showNotifications && (
        <div className="mb-5 rounded-2xl bg-white border border-[#EAE4D9] p-4 shadow-md">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-serif text-xl font-semibold text-[#2E261E]">
              Lembretes de Fé
            </h2>
            <button
              type="button"
              onClick={() => setShowNotifications(false)}
              aria-label="Fechar lembretes"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#6B655D] hover:bg-[#F4EFE4]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-2.5 text-sm">
            <button
              type="button"
              onClick={() => {
                setShowNotifications(false);
                speechReader.stop();
                onNavigate('devotional');
              }}
              className="w-full text-left p-3 rounded-xl bg-[#FAF8F4] hover:bg-[#F4EFE4] transition-colors flex items-center justify-between gap-2"
            >
              <div>
                <p className="font-semibold text-[#2E261E]">Devocional de {pack.dateLabel} disponível</p>
                <p className="text-xs text-[#6B655D] mt-0.5">Tema de hoje: {homeMessage.theme}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#6B655D] shrink-0" />
            </button>
            <button
              type="button"
              onClick={() => {
                setShowNotifications(false);
                speechReader.stop();
                onNavigate('journey');
              }}
              className="w-full text-left p-3 rounded-xl bg-[#FAF8F4] hover:bg-[#F4EFE4] transition-colors flex items-center justify-between gap-2"
            >
              <div>
                <p className="font-semibold text-[#2E261E]">Desafio de 21 Dias — Dia {currentDay}</p>
                <p className="text-xs text-[#6B655D] mt-0.5">
                  Lembrete diário programado para {user.dailyReminderTime}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#6B655D] shrink-0" />
            </button>
          </div>
        </div>
      )}

      {/* Main Responsive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        <div className="lg:col-span-7 space-y-5">
          {/* Mensagem do Dia Hero Card */}
          <section aria-label="Mensagem do Dia">
            <div className="relative rounded-3xl overflow-hidden shadow-[0_6px_24px_rgba(34,64,44,0.12)] min-h-[224px] sm:min-h-[248px] flex items-center">
              <img
                src={homeMessage.imageUrl}
                alt="Bíblia aberta sob luz dourada da manhã"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[#241A0F]/86 via-[#2A1E12]/58 to-[#241A0F]/20"
              />

              <button
                type="button"
                onClick={() =>
                  onToggleFavorite({
                    id: homeMessage.id,
                    type: 'message',
                    title: homeMessage.title,
                    subtitle: `${homeMessage.verseRef} · ${homeMessage.dateLabel}`,
                    verseRef: homeMessage.verseRef,
                    fullText: `${homeMessage.verseText} (${homeMessage.verseRef})\n\n${devotional.leadParagraph}`,
                    imageUrl: homeMessage.imageUrl,
                  })
                }
                aria-label={isMessageFav ? 'Remover mensagem dos favoritos' : 'Favoritar mensagem do dia'}
                className="absolute top-3.5 right-3.5 z-10 w-10 h-10 rounded-full bg-black/35 hover:bg-black/55 backdrop-blur-xs text-white flex items-center justify-center transition-colors"
              >
                <Heart className={`w-4 h-4 ${isMessageFav ? 'fill-[#E8CFA1] text-[#E8CFA1]' : ''}`} />
              </button>

              <div className="relative z-10 p-5 sm:p-7 max-w-[400px]">
                <p className="text-xs font-medium text-[#EADBC2] tracking-wide">
                  {homeMessage.kicker}
                </p>
                <h2 className="font-serif text-[26px] sm:text-3xl font-semibold text-white mt-1 leading-tight">
                  {homeMessage.title}
                </h2>
                <p className="text-[13px] sm:text-sm text-white/92 mt-2 leading-relaxed">
                  {homeMessage.verseText}
                </p>
                <p className="text-xs font-medium text-[#E8CFA1] mt-1.5">
                  {homeMessage.verseRef}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      speechReader.stop();
                      onNavigate('devotional');
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-[#22402C]/92 hover:bg-[#193020] border border-white/25 px-4 py-2 text-xs sm:text-sm font-medium text-white transition-colors min-h-[40px] whitespace-nowrap"
                  >
                    <span>Ler reflexão completa</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleShareDailyMessage}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/18 hover:bg-white/28 backdrop-blur-xs border border-white/25 px-3.5 py-2 text-xs sm:text-sm font-medium text-white transition-colors min-h-[40px] whitespace-nowrap"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Compartilhar</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Ouvir a leitura controls for Mensagem do Dia */}
          <SpeechReaderBar
            status={speechReader.status}
            rate={speechReader.rate}
            errorMsg={speechReader.errorMsg}
            onPlay={() => speechReader.playText(homeMessageFullText)}
            onPause={speechReader.pause}
            onResume={speechReader.resume}
            onStop={speechReader.stop}
            onChangeRate={speechReader.changeRate}
            label="Ouvir a Mensagem do Dia"
          />

          {/* 4 Quick Access Tiles */}
          <section aria-label="Acesso rápido">
            <div className="grid grid-cols-4 gap-2.5 sm:gap-3.5">
              <button
                type="button"
                onClick={() => {
                  speechReader.stop();
                  onNavigate('bible');
                }}
                className="flex flex-col items-center justify-center rounded-2xl bg-[#FBF9F5] border border-[#EAE4D9] py-3.5 px-2 shadow-[0_2px_8px_rgba(30,45,36,0.04)] hover:border-[#22402C]/35 hover:bg-white transition-all min-h-[86px]"
              >
                <div className="w-10 h-10 rounded-xl bg-[#EFE6D5] text-[#4E3622] flex items-center justify-center mb-2">
                  <BookOpen className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium text-[#2E261E] whitespace-nowrap">Bíblia</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  speechReader.stop();
                  onNavigate('prayers');
                }}
                className="flex flex-col items-center justify-center rounded-2xl bg-[#FBF9F5] border border-[#EAE4D9] py-3.5 px-2 shadow-[0_2px_8px_rgba(30,45,36,0.04)] hover:border-[#22402C]/35 hover:bg-white transition-all min-h-[86px]"
              >
                <div className="w-10 h-10 rounded-xl bg-[#EFE6D5] text-[#4E3622] flex items-center justify-center mb-2">
                  <PrayingHandsIcon className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium text-[#2E261E] whitespace-nowrap">Orações</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  speechReader.stop();
                  onOpenAudio();
                }}
                className="flex flex-col items-center justify-center rounded-2xl bg-[#FBF9F5] border border-[#EAE4D9] py-3.5 px-2 shadow-[0_2px_8px_rgba(30,45,36,0.04)] hover:border-[#22402C]/35 hover:bg-white transition-all min-h-[86px]"
              >
                <div className="w-10 h-10 rounded-xl bg-[#E7ECE5] text-[#22402C] flex items-center justify-center mb-2">
                  <Music className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium text-[#2E261E] whitespace-nowrap">Áudios</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  speechReader.stop();
                  onNavigate('journey');
                }}
                className="flex flex-col items-center justify-center rounded-2xl bg-[#FBF9F5] border border-[#EAE4D9] py-3.5 px-2 shadow-[0_2px_8px_rgba(30,45,36,0.04)] hover:border-[#22402C]/35 hover:bg-white transition-all min-h-[86px]"
              >
                <div className="w-10 h-10 rounded-xl bg-[#E4ECE4] text-[#22402C] flex items-center justify-center mb-2">
                  <Sprout className="w-5 h-5" />
                </div>
                <span className="text-[11px] sm:text-xs font-medium text-[#2E261E] leading-tight text-center">
                  Minha Jornada
                </span>
              </button>
            </div>
          </section>
        </div>

        {/* Right Column on Desktop / Below on Mobile */}
        <div className="lg:col-span-5 space-y-5">
          {/* Continue sua jornada section */}
          <section aria-label="Continue sua jornada">
            <h2 className="font-serif text-2xl font-semibold text-[#2E261E] mb-3">
              Continue sua jornada
            </h2>
            <button
              type="button"
              onClick={() => {
                speechReader.stop();
                onNavigate('journey');
              }}
              className="w-full rounded-2xl bg-white border border-[#EAE4D9] p-3.5 shadow-[0_2px_12px_rgba(30,45,36,0.05)] hover:border-[#22402C]/35 transition-all flex items-center gap-3.5 text-left"
            >
              <div className="w-[74px] h-[64px] rounded-xl overflow-hidden shrink-0 bg-[#EFECE4]">
                <img
                  src={ASSETS.devotionalSprout}
                  alt="Desafio de 21 Dias"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-semibold text-[#2E261E] truncate">
                  Desafio de 21 Dias
                </p>
                <p className="text-xs text-[#6B655D] mt-0.5 tabular-nums">
                  {completedDays.length === 0
                    ? 'Comece hoje · Dia 1 de 21'
                    : `Dia ${currentDay} de 21`}
                </p>
                <div className="mt-2 h-2 w-full rounded-full bg-[#E8E2D7] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#22402C] transition-all duration-300"
                    style={{
                      width: `${completedDays.length === 0 ? 0 : Math.max(8, progressPercent)}%`,
                    }}
                  />
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[#6B655D] shrink-0" />
            </button>
          </section>

          {/* Oração do Dia card */}
          <section aria-label="Oração do Dia">
            <div className="rounded-2xl bg-[#F4EFE4] border border-[#E5DEC9] p-4 sm:p-5">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-full bg-[#22402C] flex items-center justify-center shrink-0">
                  <DoveEmblem className="w-6 h-6" color="#FAF8F4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold text-[#6B655D] uppercase tracking-wide">
                    Oração de {pack.dateLabel}
                  </p>
                  <h3 className="font-serif text-xl font-semibold text-[#2E261E] leading-tight mt-0.5">
                    {pack.theme}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4A433B] mt-1.5 leading-relaxed line-clamp-3 italic">
                    “{dailyPrayer.body[0]}”
                  </p>
                  <div className="mt-3.5 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        speechReader.stop();
                        onNavigate('prayers');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#22402C] hover:bg-[#193020] text-white px-4 py-2 text-xs font-medium transition-colors min-h-[38px]"
                    >
                      <PrayingHandsIcon className="w-3.5 h-3.5" />
                      <span>Ler oração</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        speechReader.stop();
                        onOpenAudio();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#22402C]/25 bg-white hover:bg-[#FAF8F4] text-[#22402C] px-3.5 py-2 text-xs font-medium transition-colors min-h-[38px]"
                    >
                      <Headphones className="w-3.5 h-3.5" />
                      <span>Ouvir</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleShareDailyPrayer}
                      aria-label="Compartilhar oração do dia"
                      className="w-[38px] h-[38px] rounded-full border border-[#22402C]/25 bg-white hover:bg-[#FAF8F4] text-[#22402C] inline-flex items-center justify-center transition-colors"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
