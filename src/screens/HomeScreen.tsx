import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Check,
  ChevronRight,
  Heart,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Share2,
  Sparkles,
  Sprout,
  X,
} from 'lucide-react';
import { AudioPlayerBar } from '../components/AudioPlayerBar';
import { PrayingHandsIcon } from '../components/BrandIcons';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { UserAvatar } from '../components/UserAvatar';
import {
  DAILY_ENCOURAGEMENT_BY_DAY,
  DAILY_PRACTICAL_EXERCISES,
} from '../data/appCompanionContent';
import { ASSETS } from '../data/content';
import { ALL_EBOOK_ITEMS } from '../data/ebookContent';
import { getPrayerAudioUrl, SILENT_UNLOCK_WAV_URI } from '../services/ttsService';
import type { FavoriteItem, ScreenId, UserProfile } from '../types/app';
import type { SharePayload } from '../utils/shareCardGenerator';

interface HomeScreenProps {
  user: UserProfile;
  completedDays: number[];
  completedExercises: Record<number, string>;
  todayDateStamp: string;
  onToggleExercise: (dayNumber: number) => void;
  favorites: FavoriteItem[];
  onToggleFavorite: (item: Omit<FavoriteItem, 'savedAt'>) => void;
  onShare: (payload: SharePayload) => void;
  onNavigate: (screen: ScreenId) => void;
  onOpenReading?: (itemId: string) => void;
  onOpenPrayer?: (prayerId: string) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  user,
  completedDays,
  completedExercises,
  todayDateStamp,
  onToggleExercise,
  favorites,
  onToggleFavorite,
  onShare,
  onNavigate,
  onOpenReading,
  onOpenPrayer,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);

  // Inline audio state for "Mensagem diária de ânimo"
  const [encouragementAudioStatus, setEncouragementAudioStatus] = useState<
    'idle' | 'loading' | 'playing' | 'paused'
  >('idle');
  const [encouragementAudioError, setEncouragementAudioError] = useState<string | null>(null);
  const encouragementAudioRef = useRef<HTMLAudioElement | null>(null);
  const encouragementAbortRef = useRef<AbortController | null>(null);
  const loadedEncouragementScriptRef = useRef<string | null>(null);

  const nextUnreadDay =
    ALL_EBOOK_ITEMS.find(
      (item) => item.type === 'day' && item.dayNumber && !completedDays.includes(item.dayNumber)
    ) || ALL_EBOOK_ITEMS[ALL_EBOOK_ITEMS.length - 1];

  const currentDayNumber = nextUnreadDay.dayNumber || 21;
  const progressPercent = Math.round((completedDays.length / 21) * 100);
  const firstName = user.name.split(' ')[0] || 'Amiga';

  const dailyEncouragement =
    DAILY_ENCOURAGEMENT_BY_DAY[currentDayNumber] || DAILY_ENCOURAGEMENT_BY_DAY[1];
  const dailyExercise =
    DAILY_PRACTICAL_EXERCISES[currentDayNumber] || DAILY_PRACTICAL_EXERCISES[1];
  const isExerciseDoneToday = completedExercises[currentDayNumber] === todayDateStamp;

  const isMsgFav = favorites.some((f) => f.id === nextUnreadDay.id && f.type === 'devotional');

  const fullTextToRead = [
    nextUnreadDay.title,
    nextUnreadDay.bibleRef || '',
    ...nextUnreadDay.message,
    nextUnreadDay.heartQuote,
  ].join('. ');

  const encouragementScript = `Mensagem diária de ânimo, Dia ${currentDayNumber}. ${nextUnreadDay.heartQuote}. ${dailyEncouragement}`;

  useEffect(() => {
    encouragementAbortRef.current?.abort();
    encouragementAbortRef.current = null;
    if (encouragementAudioRef.current) {
      encouragementAudioRef.current.pause();
      encouragementAudioRef.current.currentTime = 0;
    }
    loadedEncouragementScriptRef.current = null;
    setEncouragementAudioStatus('idle');
    setEncouragementAudioError(null);
  }, [encouragementScript]);

  useEffect(() => {
    return () => {
      encouragementAbortRef.current?.abort();
      if (encouragementAudioRef.current) {
        encouragementAudioRef.current.pause();
        encouragementAudioRef.current.onended = null;
        encouragementAudioRef.current.onerror = null;
        encouragementAudioRef.current = null;
      }
    };
  }, []);

  const handleToggleEncouragementAudio = async () => {
    setEncouragementAudioError(null);

    if (
      encouragementAudioRef.current &&
      loadedEncouragementScriptRef.current === encouragementScript &&
      encouragementAudioRef.current.src
    ) {
      if (!encouragementAudioRef.current.paused) {
        encouragementAudioRef.current.pause();
        setEncouragementAudioStatus('paused');
      } else {
        try {
          await encouragementAudioRef.current.play();
          setEncouragementAudioStatus('playing');
        } catch {
          setEncouragementAudioError('Toque novamente para reproduzir a mensagem.');
        }
      }
      return;
    }

    encouragementAbortRef.current?.abort();
    const controller = new AbortController();
    encouragementAbortRef.current = controller;

    let audio = encouragementAudioRef.current;
    if (!audio) {
      audio = new Audio();
      audio.preload = 'auto';
      encouragementAudioRef.current = audio;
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

    setEncouragementAudioStatus('loading');

    try {
      const audioUrl = await getPrayerAudioUrl(encouragementScript, 'Charon', controller.signal);
      if (controller.signal.aborted) return;

      audio.pause();
      audio.onended = () => {
        setEncouragementAudioStatus('idle');
      };
      audio.onerror = () => {
        loadedEncouragementScriptRef.current = null;
        setEncouragementAudioStatus('idle');
        setEncouragementAudioError('Não foi possível reproduzir o áudio agora. Tente novamente.');
      };

      audio.src = audioUrl;
      audio.load();
      loadedEncouragementScriptRef.current = encouragementScript;
      await audio.play();
      setEncouragementAudioStatus('playing');
    } catch (err: unknown) {
      if ((err as { name?: string })?.name === 'AbortError') return;
      loadedEncouragementScriptRef.current = null;
      setEncouragementAudioStatus('idle');
      setEncouragementAudioError(
        err instanceof Error
          ? err.message
          : 'Não foi possível preparar o áudio. Tente novamente.'
      );
    }
  };

  const handleShareMessage = () => {
    onShare({
      kicker: 'Mensagem do Dia · Encontrando a Paz com Deus',
      title: nextUnreadDay.title,
      verseText: nextUnreadDay.heartQuote,
      verseRef: nextUnreadDay.bibleRef || 'Mariza Mendanha',
      bodyText: nextUnreadDay.message[0],
      imageUrl: nextUnreadDay.imageUrl || ASSETS.morningHorizon,
    });
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-5 pb-24 md:pb-10 animate-fade-in">
      {/* Mobile Brand Eyebrow */}
      <div className="md:hidden flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[#E8E1D3]">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-xl bg-[#22402C] flex items-center justify-center shrink-0">
            <Sparkles className="w-3.5 h-3.5 text-[#C59B52]" />
          </div>
          <div className="min-w-0">
            <p className="font-serif text-base font-semibold text-[#2E261E] leading-none truncate">
              Encontrando a Paz com Deus
            </p>
            <p className="text-[11px] text-[#6B655D] leading-tight mt-0.5">
              Fé, oração e esperança
            </p>
          </div>
        </div>
        <PWAInstallButton compact />
      </div>

      {/* Top Greeting Header */}
      <header className="flex items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('myjourney')}
            className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-sm shrink-0"
            aria-label="Abrir Minha Jornada"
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
              Que a paz de Deus guarde seu coração hoje.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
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

      {/* Notifications Panel */}
      {showNotifications && (
        <div className="mb-5 rounded-2xl bg-white border border-[#EAE4D9] p-4 shadow-md">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-serif text-xl font-semibold text-[#2E261E]">Lembretes de Fé</h2>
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
                if (onOpenReading) {
                  onOpenReading(nextUnreadDay.id);
                } else {
                  onNavigate('journey');
                }
              }}
              className="w-full text-left p-3 rounded-xl bg-[#FAF8F4] hover:bg-[#F4EFE4] transition-colors flex items-center justify-between gap-2"
            >
              <div>
                <p className="font-semibold text-[#2E261E]">Leitura de hoje disponível</p>
                <p className="text-xs text-[#6B655D] mt-0.5">
                  Continue sua jornada no {nextUnreadDay.title}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#6B655D] shrink-0" />
            </button>
          </div>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        <div className="lg:col-span-7 space-y-5">
          {/* Devocional Hero Card */}
          <section aria-label="Devocional do Dia">
            <div className="relative rounded-3xl overflow-hidden shadow-[0_6px_24px_rgba(34,64,44,0.12)] min-h-[224px] sm:min-h-[248px] flex items-center">
              <img
                src={nextUnreadDay.imageUrl || ASSETS.dailyBible}
                alt={nextUnreadDay.title}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[#241A0F]/90 via-[#2A1E12]/65 to-[#241A0F]/25"
              />

              <button
                type="button"
                onClick={() =>
                  onToggleFavorite({
                    id: nextUnreadDay.id,
                    type: 'devotional',
                    title: nextUnreadDay.title,
                    subtitle: nextUnreadDay.bibleRef || nextUnreadDay.subtitle || '',
                    verseRef: nextUnreadDay.bibleRef,
                    fullText: nextUnreadDay.heartQuote,
                    imageUrl: nextUnreadDay.imageUrl,
                  })
                }
                aria-label={isMsgFav ? 'Remover dos favoritos' : 'Favoritar devocional'}
                className="absolute top-3.5 right-3.5 z-10 w-10 h-10 rounded-full bg-black/35 hover:bg-black/55 backdrop-blur-xs text-white flex items-center justify-center transition-colors"
              >
                <Heart className={`w-4 h-4 ${isMsgFav ? 'fill-[#E8CFA1] text-[#E8CFA1]' : ''}`} />
              </button>

              <div className="relative z-10 p-5 sm:p-7 max-w-[440px]">
                <p className="text-xs font-medium text-[#EADBC2] tracking-wide">
                  Devocional de Hoje · {nextUnreadDay.subtitle || 'Encontrando a Paz com Deus'}
                </p>
                <h2 className="font-serif text-[24px] sm:text-[28px] font-semibold text-white mt-1 leading-tight">
                  {nextUnreadDay.title}
                </h2>
                <p className="text-[13px] sm:text-sm text-white/92 mt-2 leading-relaxed italic font-serif">
                  {nextUnreadDay.heartQuote}
                </p>
                <p className="text-xs font-medium text-[#E8CFA1] mt-1.5">
                  {nextUnreadDay.bibleRef}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenReading ? onOpenReading(nextUnreadDay.id) : onNavigate('journey')
                    }
                    className="inline-flex items-center gap-2 rounded-full bg-[#22402C]/95 hover:bg-[#193020] border border-white/25 px-4 py-2 text-xs sm:text-sm font-medium text-white transition-colors min-h-[40px] whitespace-nowrap shadow-sm"
                  >
                    <span>Ler reflexão completa</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenPrayer
                        ? onOpenPrayer(`ebook-prayer-${currentDayNumber}`)
                        : onNavigate('prayers')
                    }
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/18 hover:bg-white/28 backdrop-blur-xs border border-white/25 px-3.5 py-2 text-xs sm:text-sm font-medium text-white transition-colors min-h-[40px] whitespace-nowrap"
                  >
                    <span>Ler oração</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleShareMessage}
                    aria-label="Compartilhar mensagem"
                    className="w-10 h-10 rounded-full bg-white/18 hover:bg-white/28 backdrop-blur-xs text-white flex items-center justify-center transition-colors"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Audio Player Bar */}
          <AudioPlayerBar textToRead={fullTextToRead} title={nextUnreadDay.title} />

          {/* Mensagem diária de ânimo */}
          <section
            aria-label="Mensagem diária de ânimo"
            className="rounded-3xl bg-white border border-[#EAE4D9] p-5 sm:p-6 shadow-2xs space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#FDF6E8] text-[#8E6928] flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-serif text-xl font-semibold text-[#2E261E] leading-tight">
                    Mensagem diária de ânimo
                  </h2>
                  <p className="text-xs text-[#6B655D]">
                    Ligada ao Dia {currentDayNumber} da jornada
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-[#F4EFE4] border border-[#E7DFCE] p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#22402C] mb-1">
                Frase para guardar no coração (e-book)
              </p>
              <p className="font-serif italic text-base sm:text-lg text-[#2E261E] leading-relaxed">
                {nextUnreadDay.heartQuote}
              </p>
            </div>

            <div className="rounded-2xl bg-[#FDF9F0] border border-[#E5D7B8] p-4 space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B4F23]">
                Palavra breve de encorajamento — orientação do aplicativo
              </p>
              <p className="text-sm text-[#2E261E] leading-relaxed">
                {dailyEncouragement}
              </p>
            </div>

            {encouragementAudioError && (
              <div className="rounded-xl bg-[#FDF2F2] border border-[#F2D0CD] px-3 py-2 text-xs text-[#9E352B] flex items-center justify-between gap-2">
                <span>{encouragementAudioError}</span>
                <button
                  type="button"
                  onClick={() => void handleToggleEncouragementAudio()}
                  className="inline-flex items-center gap-1 font-semibold underline shrink-0"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Tentar novamente</span>
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                disabled={encouragementAudioStatus === 'loading'}
                onClick={() => void handleToggleEncouragementAudio()}
                className={`h-10 px-4 rounded-full text-xs font-semibold inline-flex items-center gap-2 transition-colors ${
                  encouragementAudioStatus === 'playing'
                    ? 'bg-[#22402C] text-white'
                    : 'bg-[#F4EFE4] hover:bg-[#EAE2D2] text-[#22402C]'
                }`}
              >
                {encouragementAudioStatus === 'loading' ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Preparando áudio...</span>
                  </>
                ) : encouragementAudioStatus === 'playing' ? (
                  <>
                    <Pause className="w-3.5 h-3.5 fill-white" />
                    <span>Pausar áudio</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-[#22402C]" />
                    <span>
                      {encouragementAudioStatus === 'paused'
                        ? 'Continuar mensagem'
                        : 'Ouvir mensagem de ânimo'}
                    </span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() =>
                  onShare({
                    kicker: `Mensagem diária de ânimo · Dia ${currentDayNumber}`,
                    title: nextUnreadDay.title,
                    verseText: nextUnreadDay.heartQuote,
                    verseRef: nextUnreadDay.bibleRef || 'Encontrando a Paz com Deus',
                    bodyText: dailyEncouragement,
                    imageUrl: nextUnreadDay.imageUrl || ASSETS.morningHorizon,
                  })
                }
                className="h-10 px-4 rounded-full border border-[#D8D0C3] bg-white hover:bg-[#F4EFE4] text-[#2E261E] text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Compartilhar ânimo</span>
              </button>
            </div>
          </section>

          {/* Quick Access Tiles (Leitura e Orações) */}
          <section aria-label="Acesso rápido">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onNavigate('journey')}
                className="flex items-center gap-3 rounded-2xl bg-[#FBF9F5] border border-[#EAE4D9] p-4 hover:border-[#22402C]/35 hover:bg-white transition-all text-left shadow-2xs"
              >
                <div className="w-11 h-11 rounded-xl bg-[#E4ECE4] text-[#22402C] flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#2E261E]">Leitura</p>
                  <p className="text-xs text-[#6B655D]">E-book de 21 dias</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('prayers')}
                className="flex items-center gap-3 rounded-2xl bg-[#FBF9F5] border border-[#EAE4D9] p-4 hover:border-[#22402C]/35 hover:bg-white transition-all text-left shadow-2xs"
              >
                <div className="w-11 h-11 rounded-xl bg-[#EFE6D5] text-[#4E3622] flex items-center justify-center shrink-0">
                  <PrayingHandsIcon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#2E261E]">Orações</p>
                  <p className="text-xs text-[#6B655D]">E-book e situações</p>
                </div>
              </button>
            </div>
          </section>
        </div>

        {/* Right Column / Journey Progress + Exercício de hoje */}
        <div className="lg:col-span-5 space-y-5">
          <section aria-label="Sua Jornada">
            <div className="rounded-3xl bg-white border border-[#EAE4D9] p-6 shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-[#22402C]/10 text-[#22402C] flex items-center justify-center">
                    <Sprout className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-serif text-xl font-semibold text-[#2E261E]">Minha Jornada</h2>
                    <p className="text-xs text-[#6B655D]">Encontrando a Paz com Deus · 21 dias</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#22402C] bg-[#F4EFE4] px-3 py-1 rounded-full tabular-nums">
                  {completedDays.length}/21
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="h-2 w-full rounded-full bg-[#EAE4D9] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#22402C] transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <p className="text-xs text-[#6B655D]">
                  Próximo passo: <strong>{nextUnreadDay.title}</strong>
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  onOpenReading ? onOpenReading(nextUnreadDay.id) : onNavigate('journey')
                }
                className="w-full h-11 rounded-full bg-[#22402C] hover:bg-[#193020] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <span>Continuar leitura</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </section>

          {/* Exercício de hoje — orientação do aplicativo */}
          <section aria-label="Exercício prático de hoje">
            <div className="rounded-3xl bg-[#FDF9F0] border border-[#E5D7B8] p-6 shadow-2xs space-y-3.5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B4F23]">
                  Exercício de hoje — orientação do aplicativo
                </p>
                <h2 className="font-serif text-xl font-semibold text-[#2E261E] mt-1">
                  {dailyExercise.title}
                </h2>
                <p className="text-[11px] text-[#6B655D] mt-0.5">
                  Dia {currentDayNumber} · Prática complementar (não altera o exercício do e-book)
                </p>
              </div>

              <p className="text-sm text-[#2E261E] leading-relaxed">
                {dailyExercise.instruction}
              </p>

              <button
                type="button"
                onClick={() => onToggleExercise(currentDayNumber)}
                className={`w-full h-11 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
                  isExerciseDoneToday
                    ? 'bg-[#22402C] text-white'
                    : 'bg-white border border-[#D4C5A3] text-[#22402C] hover:bg-[#F4EFE4]'
                }`}
              >
                <Check className="w-4 h-4" />
                <span>
                  {isExerciseDoneToday
                    ? 'Feito hoje (salvo neste aparelho)'
                    : 'Marcar como feito hoje'}
                </span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
