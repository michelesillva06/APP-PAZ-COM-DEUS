import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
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
  Sun,
  X,
} from 'lucide-react';
import { AudioPlayerBar } from '../components/AudioPlayerBar';
import { DiscreteCrossIcon, DoveEmblem, PrayingHandsIcon } from '../components/BrandIcons';
import { ProgressRing } from '../components/ProgressRing';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { ResilientImage } from '../components/ResilientImage';
import { UserAvatar } from '../components/UserAvatar';
import {
  DAILY_ENCOURAGEMENT_BY_DAY,
  DAILY_PRACTICAL_EXERCISES,
} from '../data/appCompanionContent';
import { ASSETS } from '../data/content';
import { ALL_EBOOK_ITEMS } from '../data/ebookContent';
import { buildEbookDaySpeechText, getDayAudioId } from '../data/offlineAudioCatalog';
import {
  getFriendlyAudioErrorMessage,
  getPrayerAudioResult,
  invalidatePrayerAudioCache,
  isRetryableAudioError,
  prefetchPriorityOfflineAudios,
  prepareAudioElementForMobile,
  unlockMobileAudio,
} from '../services/ttsService';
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

function getJourneyEncouragement(completedCount: number): string {
  if (completedCount === 0) {
    return 'Seu primeiro passo começa hoje. Separe alguns minutos em paz com Deus.';
  }
  if (completedCount < 7) {
    return 'Ótimo começo! Um dia de cada vez fortalece sua caminhada na fé.';
  }
  if (completedCount < 14) {
    return 'Você já passou da primeira jornada! Continue cultivando esse descanso diário.';
  }
  if (completedCount < 21) {
    return 'Falta pouco para completar os 21 dias. Permaneça firme na presença do Pai.';
  }
  return 'Jornada concluída! Você pode reler seus dias favoritos e orar sempre que desejar.';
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
    'idle' | 'loading' | 'ready' | 'playing' | 'paused'
  >('idle');
  const [encouragementAudioError, setEncouragementAudioError] = useState<{
    message: string;
    retryable: boolean;
  } | null>(null);
  const encouragementAudioRef = useRef<HTMLAudioElement | null>(null);
  const encouragementAbortRef = useRef<AbortController | null>(null);
  const loadedEncouragementScriptRef = useRef<string | null>(null);
  const encouragementWasCachedRef = useRef<boolean>(false);
  const encouragementRetriedCacheRef = useRef<boolean>(false);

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

  const fullDayAudioId = getDayAudioId(currentDayNumber);
  const fullTextToRead =
    buildEbookDaySpeechText(currentDayNumber) ||
    [
      nextUnreadDay.title,
      nextUnreadDay.bibleRef || '',
      ...nextUnreadDay.message,
      nextUnreadDay.heartQuote,
    ].join('. ');

  const encouragementScript = `Mensagem diária de ânimo, Dia ${currentDayNumber}. ${nextUnreadDay.heartQuote}. ${dailyEncouragement}`;

  useEffect(() => {
    prefetchPriorityOfflineAudios();
  }, []);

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

  const handleToggleEncouragementAudio = async (forceRefresh = false) => {
    setEncouragementAudioError(null);

    if (
      !forceRefresh &&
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
          setEncouragementAudioStatus('ready');
          setEncouragementAudioError({
            message: 'Áudio pronto! Toque novamente para iniciar.',
            retryable: true,
          });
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
      encouragementAudioRef.current = audio;
    }
    audio.pause();
    audio.onended = null;
    audio.onerror = null;
    unlockMobileAudio(audio);
    if (!forceRefresh) {
      encouragementRetriedCacheRef.current = false;
    }

    setEncouragementAudioStatus('loading');

    try {
      const result = await getPrayerAudioResult(
        encouragementScript,
        'Charon',
        controller.signal,
        { forceRefresh }
      );
      if (controller.signal.aborted) return;

      encouragementWasCachedRef.current = result.fromCache;
      audio.pause();
      prepareAudioElementForMobile(audio);
      audio.onended = () => {
        setEncouragementAudioStatus('idle');
      };
      audio.onerror = () => {
        if (encouragementWasCachedRef.current && !encouragementRetriedCacheRef.current) {
          encouragementRetriedCacheRef.current = true;
          loadedEncouragementScriptRef.current = null;
          void invalidatePrayerAudioCache(encouragementScript, 'Charon').then(() => {
            if (!controller.signal.aborted) {
              void handleToggleEncouragementAudio(true);
            }
          });
          return;
        }
        loadedEncouragementScriptRef.current = null;
        setEncouragementAudioStatus('idle');
        setEncouragementAudioError({
          message: 'Não foi possível reproduzir o áudio agora. Tente novamente.',
          retryable: true,
        });
      };

      audio.src = result.url;
      audio.load();
      loadedEncouragementScriptRef.current = encouragementScript;
      try {
        await audio.play();
        setEncouragementAudioStatus('playing');
      } catch (playErr: unknown) {
        if ((playErr as { name?: string })?.name === 'NotAllowedError') {
          setEncouragementAudioStatus('ready');
          setEncouragementAudioError({
            message: 'Áudio pronto! Toque no botão abaixo para iniciar.',
            retryable: true,
          });
          return;
        }
        throw playErr;
      }
    } catch (err: unknown) {
      if ((err as { name?: string })?.name === 'AbortError') return;
      loadedEncouragementScriptRef.current = null;
      setEncouragementAudioStatus('idle');
      setEncouragementAudioError({
        message: getFriendlyAudioErrorMessage(
          err,
          'Não foi possível preparar o áudio. Tente novamente.'
        ),
        retryable: isRetryableAudioError(err),
      });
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
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-24 md:pb-12 animate-fade-in">
      {/* Subtle Sunrise Brand Banner on Mobile */}
      <div className="md:hidden flex items-center justify-between gap-2 pb-3 mb-4 border-b border-[#E7DFCE]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#22402C] to-[#172C1E] border border-[#C59B52]/40 flex items-center justify-center shrink-0 shadow-2xs">
            <DoveEmblem className="w-4 h-4" color="#E8CFA1" />
          </div>
          <div className="min-w-0">
            <p className="font-serif text-[17px] font-semibold text-[#2E261E] leading-none truncate">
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
      <header className="flex items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3.5 min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('myjourney')}
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden border-2 border-[#E8CFA1] shadow-[0_4px_14px_rgba(34,64,44,0.1)] shrink-0 active:scale-95 transition-transform"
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
            <p className="hidden md:block text-xs font-medium text-[#8E6928]">
              Encontrando a Paz com Deus · Fé, oração e esperança
            </p>
            <h1 className="font-serif text-[28px] sm:text-[34px] font-semibold text-[#2E261E] leading-tight truncate">
              Olá, {firstName}!
            </h1>
            <p className="text-xs sm:text-sm text-[#6B655D] truncate">
              Que a paz de Deus guarde seu coração e seus pensamentos hoje.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowNotifications((v) => !v)}
            aria-label="Lembretes de Fé"
            className="relative w-11 h-11 rounded-full bg-white border border-[#E6DFD1] flex items-center justify-center text-[#22402C] hover:bg-[#F4EFE4] transition-all shadow-[0_2px_10px_rgba(34,64,44,0.05)] active:scale-95"
          >
            <Bell className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Discreet Reminders Panel */}
      {showNotifications && (
        <div className="mb-6 rounded-3xl bg-white border border-[#E5DEC9] p-4 sm:p-5 shadow-[0_10px_28px_rgba(34,64,44,0.08)] animate-fade-in">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-serif text-xl font-semibold text-[#2E261E]">Lembretes de Fé</h2>
            <button
              type="button"
              onClick={() => setShowNotifications(false)}
              aria-label="Fechar lembretes"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#6B655D] hover:bg-[#F4EFE4]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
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
              className="w-full text-left p-3.5 rounded-2xl bg-[#FAF8F4] hover:bg-[#F4EFE4] border border-[#EAE4D9] transition-colors flex items-center justify-between gap-2"
            >
              <div>
                <p className="font-semibold text-[#2E261E]">Leitura de hoje disponível</p>
                <p className="text-xs text-[#6B655D] mt-0.5 truncate">
                  {nextUnreadDay.title}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#22402C] shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => {
                setShowNotifications(false);
                onNavigate('myjourney');
              }}
              className="w-full text-left p-3.5 rounded-2xl bg-[#FAF8F4] hover:bg-[#F4EFE4] border border-[#EAE4D9] transition-colors flex items-center justify-between gap-2"
            >
              <div>
                <p className="font-semibold text-[#2E261E]">Configurar lembrete diário</p>
                <p className="text-xs text-[#6B655D] mt-0.5">
                  Escolha o horário em Minha Jornada
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#22402C] shrink-0" />
            </button>
          </div>
        </div>
      )}

      {/* Main Responsive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-start">
        {/* Left / Primary Column */}
        <div className="lg:col-span-7 space-y-5">
          {/* Dominant Hero Devotional Card */}
          <section aria-label="Devocional do Dia">
            <div className="relative rounded-3xl overflow-hidden border border-[#C59B52]/40 shadow-[0_12px_34px_rgba(34,64,44,0.16)] min-h-[256px] sm:min-h-[280px] flex items-end">
              <ResilientImage
                src={nextUnreadDay.imageUrl || ASSETS.morningHorizon}
                alt={nextUnreadDay.title}
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#16271C]/95 via-[#1E3325]/72 to-[#6B4F23]/30"
              />
              <div
                aria-hidden="true"
                className="absolute inset-3 rounded-[20px] border border-[#E8CFA1]/25 pointer-events-none"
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
                className="absolute top-4 right-4 z-10 w-11 h-11 rounded-full bg-black/35 hover:bg-black/55 backdrop-blur-xs border border-white/20 text-white flex items-center justify-center transition-all active:scale-90"
              >
                <Heart
                  className={`w-5 h-5 transition-transform duration-200 ${
                    isMsgFav ? 'fill-[#E8CFA1] text-[#E8CFA1] scale-110' : ''
                  }`}
                />
              </button>

              <div className="relative z-10 w-full p-5 sm:p-7">
                <p className="text-xs font-medium text-[#E8CFA1] tracking-wide flex flex-wrap items-center gap-1.5">
                  <Sun className="w-3.5 h-3.5 text-[#E8CFA1]" />
                  <span>Devocional de Hoje</span>
                  <span aria-hidden="true">·</span>
                  <span>Dia {currentDayNumber} de 21</span>
                </p>

                <h2 className="font-serif text-[26px] sm:text-[32px] font-semibold text-white mt-1.5 leading-tight max-w-xl">
                  {nextUnreadDay.title}
                </h2>

                {nextUnreadDay.bibleRef && (
                  <p className="text-xs font-medium text-[#EADBC2] mt-1.5">
                    {nextUnreadDay.bibleRef}
                  </p>
                )}

                <p className="text-sm text-white/90 mt-2.5 leading-relaxed line-clamp-2 max-w-xl">
                  {nextUnreadDay.message[0]}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenReading ? onOpenReading(nextUnreadDay.id) : onNavigate('journey')
                    }
                    className="inline-flex items-center gap-2 rounded-full bg-[#FAF8F4] hover:bg-white text-[#22402C] px-5 py-2.5 text-xs sm:text-sm font-semibold transition-all min-h-[44px] whitespace-nowrap shadow-md active:scale-[0.98]"
                  >
                    <span>Ler reflexão completa</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onOpenPrayer
                        ? onOpenPrayer(`ebook-prayer-${currentDayNumber}`)
                        : onNavigate('prayers')
                    }
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/16 hover:bg-white/26 backdrop-blur-xs border border-white/25 px-4 py-2.5 text-xs sm:text-sm font-medium text-white transition-all min-h-[44px] whitespace-nowrap active:scale-[0.98]"
                  >
                    <span>Ler oração</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleShareMessage}
                    aria-label="Compartilhar mensagem"
                    className="w-11 h-11 rounded-full bg-white/16 hover:bg-white/26 backdrop-blur-xs border border-white/25 text-white flex items-center justify-center transition-all active:scale-95"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Featured Audio Player */}
          <AudioPlayerBar
            textToRead={fullTextToRead}
            audioId={fullDayAudioId}
            title={nextUnreadDay.title}
          />

          {/* Mensagem diária de ânimo */}
          <section
            aria-label="Mensagem diária de ânimo"
            className="rounded-3xl bg-gradient-to-br from-[#FFFDF9] via-[#FAF5EA] to-[#F4EAD5] border border-[#E5D6B5] p-5 sm:p-6 shadow-[0_6px_22px_rgba(142,105,40,0.08)] space-y-4"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#22402C] text-[#E8CFA1] flex items-center justify-center shrink-0 shadow-2xs">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#2E261E] leading-tight">
                    Mensagem diária de ânimo
                  </h2>
                  <p className="text-xs text-[#6B655D]">
                    Ligada ao Dia {currentDayNumber} · Frase para guardar no coração
                  </p>
                </div>
              </div>
            </div>

            {/* Golden highlighted Frase para guardar no coração */}
            <div className="rounded-2xl bg-gradient-to-br from-[#22402C] to-[#193020] border border-[#D6AF66]/70 p-4 sm:p-5 text-center shadow-sm">
              <p className="inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#E8CFA1] tracking-wide mb-1.5">
                <DiscreteCrossIcon className="w-3 h-3 text-[#E8CFA1]" />
                <span>Frase para guardar no coração · E-book</span>
              </p>
              <p className="font-serif italic text-lg sm:text-xl text-[#FAF8F4] leading-relaxed">
                {nextUnreadDay.heartQuote}
              </p>
            </div>

            <div className="space-y-1.5 px-1">
              <p className="text-[11px] font-semibold text-[#6B4F23]">
                Palavra breve de encorajamento · Orientação do aplicativo
              </p>
              <p className="text-sm sm:text-[15px] text-[#2E261E] leading-relaxed">
                {dailyEncouragement}
              </p>
            </div>

            {encouragementAudioStatus === 'loading' && (
              <p className="text-[11.5px] text-[#6B4F23] bg-[#FDF9F0] border border-[#EADBC2] rounded-2xl px-3.5 py-2 leading-relaxed">
                Preparando áudio... Na primeira vez pode levar até 1 minuto; depois fica salvo neste aparelho.
              </p>
            )}

            {encouragementAudioError && (
              <div
                role="alert"
                className={`rounded-2xl border px-3.5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2 ${
                  encouragementAudioStatus === 'ready' || !encouragementAudioError.retryable
                    ? 'bg-[#F4EFE4] border-[#D8C79F] text-[#22402C]'
                    : 'bg-[#FDF2F2] border-[#F2D0CD] text-[#9E352B]'
                }`}
              >
                <span className="leading-relaxed">{encouragementAudioError.message}</span>
                {encouragementAudioError.retryable && (
                  <button
                    type="button"
                    onClick={() => void handleToggleEncouragementAudio(false)}
                    className="inline-flex items-center gap-1 font-semibold underline shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>
                      {encouragementAudioStatus === 'ready' ? 'Tocar agora' : 'Tentar novamente'}
                    </span>
                  </button>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
              <button
                type="button"
                disabled={encouragementAudioStatus === 'loading'}
                onClick={() => void handleToggleEncouragementAudio(false)}
                className={`min-h-[44px] px-4 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-all active:scale-[0.98] ${
                  encouragementAudioStatus === 'playing'
                    ? 'bg-[#22402C] text-white shadow-sm'
                    : 'bg-white border border-[#D8C79F] hover:bg-[#F7F1E2] text-[#22402C]'
                }`}
              >
                {encouragementAudioStatus === 'loading' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Preparando áudio...</span>
                  </>
                ) : encouragementAudioStatus === 'playing' ? (
                  <>
                    <Pause className="w-4 h-4 fill-white" />
                    <span>Pausar áudio</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-[#22402C]" />
                    <span>
                      {encouragementAudioStatus === 'paused'
                        ? 'Continuar mensagem'
                        : encouragementAudioStatus === 'ready'
                        ? 'Tocar agora'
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
                className="min-h-[44px] px-4 rounded-full border border-[#D8D0C3] bg-white hover:bg-[#F4EFE4] text-[#2E261E] text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-all active:scale-[0.98]"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Compartilhar ânimo</span>
              </button>
            </div>
          </section>

          {/* Clear Quick Access Shortcuts: Leitura, Orações, Favoritos */}
          <section aria-label="Atalhos rápidos">
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('journey')}
                className="flex flex-col sm:flex-row items-center sm:items-center gap-2 sm:gap-3 rounded-2xl bg-white border border-[#E6DFD1] p-3.5 sm:p-4 hover:border-[#C59B52] hover:shadow-[0_6px_18px_rgba(34,64,44,0.08)] transition-all text-center sm:text-left active:scale-[0.98]"
              >
                <div className="w-11 h-11 rounded-xl bg-[#E7EFE8] text-[#22402C] flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#2E261E]">Leitura</p>
                  <p className="text-[11px] text-[#6B655D] truncate">E-book 21 dias</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('prayers')}
                className="flex flex-col sm:flex-row items-center sm:items-center gap-2 sm:gap-3 rounded-2xl bg-white border border-[#E6DFD1] p-3.5 sm:p-4 hover:border-[#C59B52] hover:shadow-[0_6px_18px_rgba(34,64,44,0.08)] transition-all text-center sm:text-left active:scale-[0.98]"
              >
                <div className="w-11 h-11 rounded-xl bg-[#F4EAD5] text-[#6B4F23] flex items-center justify-center shrink-0">
                  <PrayingHandsIcon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#2E261E]">Orações</p>
                  <p className="text-[11px] text-[#6B655D] truncate">Dia e situações</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('favorites')}
                className="flex flex-col sm:flex-row items-center sm:items-center gap-2 sm:gap-3 rounded-2xl bg-white border border-[#E6DFD1] p-3.5 sm:p-4 hover:border-[#C59B52] hover:shadow-[0_6px_18px_rgba(34,64,44,0.08)] transition-all text-center sm:text-left active:scale-[0.98]"
              >
                <div className="w-11 h-11 rounded-xl bg-[#F6E9E4] text-[#8E3F2E] flex items-center justify-center shrink-0">
                  <Heart className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#2E261E]">Favoritos</p>
                  <p className="text-[11px] text-[#6B655D] tabular-nums truncate">
                    {favorites.length} {favorites.length === 1 ? 'salvo' : 'salvos'}
                  </p>
                </div>
              </button>
            </div>
          </section>
        </div>

        {/* Right Column: Rewarding Journey Progress + Exercício de hoje + Subtle Reminder/Install */}
        <div className="lg:col-span-5 space-y-5">
          {/* Rewarding 21-Day Progress Card */}
          <section aria-label="Progresso da Jornada">
            <div className="rounded-3xl bg-white border border-[#E5DEC9] p-6 shadow-[0_6px_22px_rgba(34,64,44,0.06)] space-y-4">
              <div className="flex items-center gap-4">
                <ProgressRing completed={completedDays.length} total={21} size={84} />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[#8E6928]">
                    <Sprout className="w-3.5 h-3.5" />
                    <span>Minha Jornada</span>
                  </div>
                  <h2 className="font-serif text-2xl font-semibold text-[#2E261E] leading-tight">
                    {completedDays.length} de 21 dias
                  </h2>
                  <p className="text-xs text-[#6B655D] leading-relaxed">
                    {getJourneyEncouragement(completedDays.length)}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="h-2.5 w-full rounded-full bg-[#EFE9DC] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#22402C] via-[#3A6447] to-[#C59B52] transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-[#6B655D]">
                  <span className="truncate pr-2">
                    Próximo: <strong className="text-[#2E261E]">{nextUnreadDay.title}</strong>
                  </span>
                  <span className="font-semibold text-[#22402C] tabular-nums shrink-0">
                    {progressPercent}%
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onOpenReading ? onOpenReading(nextUnreadDay.id) : onNavigate('journey')
                }
                className="w-full h-12 rounded-full bg-[#22402C] hover:bg-[#193020] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all shadow-[0_6px_16px_rgba(34,64,44,0.18)] active:scale-[0.98]"
              >
                <span>Continuar leitura</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </section>

          {/* Exercício de hoje — orientação do aplicativo */}
          <section aria-label="Exercício prático de hoje">
            <div
              className={`rounded-3xl border p-6 transition-all space-y-3.5 ${
                isExerciseDoneToday
                  ? 'bg-gradient-to-br from-[#F3F7F2] to-[#FAF7EE] border-[#B6CBB6] shadow-[0_6px_20px_rgba(34,64,44,0.08)]'
                  : 'bg-[#FDF9F0] border-[#E5D7B8] shadow-[0_4px_16px_rgba(142,105,40,0.06)]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold text-[#6B4F23]">
                    Exercício de hoje · Orientação do aplicativo
                  </p>
                  <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#2E261E] mt-1 leading-snug">
                    {dailyExercise.title}
                  </h2>
                  <p className="text-[11px] text-[#6B655D] mt-0.5">
                    Dia {currentDayNumber} · Não altera o exercício original da autora
                  </p>
                </div>
                {isExerciseDoneToday && (
                  <span
                    aria-label="Concluído hoje"
                    className="w-9 h-9 rounded-full bg-[#C59B52] text-white flex items-center justify-center shrink-0 shadow-xs animate-check-pop"
                  >
                    <Award className="w-4 h-4" />
                  </span>
                )}
              </div>

              <p className="text-sm text-[#2E261E] leading-relaxed">
                {dailyExercise.instruction}
              </p>

              {isExerciseDoneToday && (
                <p className="text-xs font-medium text-[#22402C] bg-white/80 border border-[#C6DAC7] rounded-2xl px-3.5 py-2 animate-fade-in">
                  Excelente passo! Que essa prática traga leveza e serenidade ao seu dia.
                </p>
              )}

              <button
                type="button"
                onClick={() => onToggleExercise(currentDayNumber)}
                className={`w-full h-12 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] ${
                  isExerciseDoneToday
                    ? 'bg-[#22402C] text-white shadow-sm animate-check-pop'
                    : 'bg-white border border-[#D4C5A3] text-[#22402C] hover:bg-[#F4EFE4]'
                }`}
              >
                <Check className="w-4 h-4" />
                <span>
                  {isExerciseDoneToday
                    ? 'Feito hoje · Salvo neste aparelho'
                    : 'Marcar como feito hoje'}
                </span>
              </button>
            </div>
          </section>

          {/* Subtle reminder & install prompt (never competes with devotional) */}
          <section
            aria-label="Preferências rápidas"
            className="rounded-3xl bg-[#FAF8F4] border border-[#E6DFD1] p-5 flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#2E261E]">Lembretes e instalação</p>
              <p className="text-xs text-[#6B655D] mt-0.5 leading-relaxed">
                Ative avisos diários ou adicione o app à tela inicial do celular.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('myjourney')}
              className="shrink-0 min-h-[40px] px-4 rounded-full border border-[#D8D0C3] bg-white hover:bg-[#F4EFE4] text-xs font-semibold text-[#22402C] transition-colors"
            >
              Ajustar
            </button>
          </section>
        </div>
      </div>
    </div>
  );
};
