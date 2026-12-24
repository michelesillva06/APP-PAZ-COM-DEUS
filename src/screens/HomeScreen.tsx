import React, { useEffect, useRef, useState } from 'react';
import {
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
import { DoveEmblem, PrayingHandsIcon } from '../components/BrandIcons';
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
  const completedCount = new Set(
    completedDays.filter((d) => Number.isInteger(d) && d >= 1 && d <= 21)
  ).size;
  const progressPercent = Math.round((completedCount / 21) * 100);
  const barWidthPercent = Math.min(100, Math.max(0, (completedCount / 21) * 100));
  const barMarkerLeft =
    completedCount <= 0 ? 0 : Math.min(97, Math.max(3, barWidthPercent));

  const dailyEncouragement =
    DAILY_ENCOURAGEMENT_BY_DAY[currentDayNumber] || DAILY_ENCOURAGEMENT_BY_DAY[1];
  const dailyExercise =
    DAILY_PRACTICAL_EXERCISES[currentDayNumber] || DAILY_PRACTICAL_EXERCISES[1];
  const isExerciseDoneToday = completedExercises[currentDayNumber] === todayDateStamp;

  const isMsgFav = favorites.some((f) => f.id === 'salmo-46-10' && f.type === 'devotional');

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
      title: 'Paz com Deus',
      verseText: '“Aquietai-vos e sabei que eu sou Deus.”',
      verseRef: 'Salmo 46:10',
      bodyText: nextUnreadDay.message[0],
      imageUrl: ASSETS.homeDoveSunrise,
    });
  };

  return (
    <div className="w-full max-w-md sm:max-w-xl md:max-w-2xl mx-auto px-4 sm:px-6 pt-3.5 sm:pt-5 pb-8 overflow-x-hidden animate-fade-in">
      {/* 1) Topo: "Encontrando a Paz com Deus" + Sino / Avatar (+ Instalar aplicativo responsivo) */}
      <header className="mb-4 sm:mb-5 space-y-2.5">
        <div className="flex items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2.5 sm:gap-3 text-left min-w-0 group active:scale-[0.99] transition-transform"
          >
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-[#FBF4E2] to-[#EFE1BE] border-2 border-[#C59B52] flex items-center justify-center shrink-0 shadow-[0_4px_12px_rgba(142,105,40,0.16)]">
              <DoveEmblem className="w-7 h-7" color="#22402C" branchColor="#C59B52" />
            </div>
            <div className="min-w-0">
              <h1 className="leading-none">
                <span className="block text-[12px] sm:text-[13.5px] font-medium text-[#2E4E37] tracking-tight truncate">
                  Encontrando a
                </span>
                <span className="block font-serif text-[25px] sm:text-[31px] font-bold text-[#1D4229] leading-[1.06] whitespace-nowrap group-hover:text-[#15311E] transition-colors">
                  Paz com Deus
                </span>
              </h1>
            </div>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex">
              <PWAInstallButton variant="compact" />
            </div>
            <button
              type="button"
              onClick={() => setShowNotifications((v) => !v)}
              aria-label="Lembretes de Fé"
              className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white border border-[#E6DFD1] flex items-center justify-center text-[#22402C] hover:bg-[#F4EFE4] transition-all shadow-[0_2px_10px_rgba(34,64,44,0.06)] active:scale-95"
            >
              <Bell className="w-[18px] h-[18px] sm:w-5 sm:h-5" />
              <span
                aria-hidden="true"
                className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-[#C59B52] ring-2 ring-white"
              />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('myjourney')}
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full overflow-hidden border-2 border-[#E8CFA1] shadow-[0_3px_12px_rgba(34,64,44,0.12)] shrink-0 active:scale-95 transition-transform"
              aria-label="Abrir Minha Jornada"
            >
              <UserAvatar
                name={user.name}
                avatarUrl={user.avatarUrl}
                sizeClass="w-full h-full"
                textClass="text-sm sm:text-base"
              />
            </button>
          </div>
        </div>

        <div className="flex sm:hidden justify-end">
          <PWAInstallButton variant="compact" />
        </div>
      </header>

      {/* Discreet Reminders Panel */}
      {showNotifications && (
        <div className="mb-4 rounded-3xl bg-white border border-[#E5DEC9] p-4 sm:p-5 shadow-[0_10px_28px_rgba(34,64,44,0.08)] animate-fade-in">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#2E261E]">
              Lembretes de Fé
            </h2>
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
              <div className="min-w-0">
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
              <div className="min-w-0">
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

      <div className="space-y-4">
        {/* 2) Imagem grande arredondada (montanhas verdes + pomba branca, sem cruz) + 3) Cartão "Mensagem do Dia" */}
        <section aria-label="Mensagem do Dia">
          <div className="relative rounded-[28px] overflow-hidden border border-[#DFD5BE] shadow-[0_14px_34px_rgba(30,66,41,0.16)] min-h-[290px] sm:min-h-[340px] flex items-end bg-[#1F3F29]">
            <ResilientImage
              src={ASSETS.homeDoveSunrise}
              alt="Montanhas verdes ao amanhecer com uma pomba branca voando"
              className="absolute inset-0 w-full h-full object-cover object-[62%_38%]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#102917]/95 via-[#183822]/60 via-55% to-transparent"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#0F2616]/75 via-[#0F2616]/25 to-transparent"
            />

            {/* Discreet Favorite & Share actions */}
            <div className="absolute top-3.5 left-3.5 z-10 flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onToggleFavorite({
                    id: 'salmo-46-10',
                    type: 'devotional',
                    title: 'Paz com Deus',
                    subtitle: 'Salmo 46:10',
                    verseRef: 'Salmo 46:10',
                    fullText: '“Aquietai-vos e sabei que eu sou Deus.”',
                    imageUrl: ASSETS.homeDoveSunrise,
                  })
                }
                aria-label={isMsgFav ? 'Remover dos favoritos' : 'Favoritar mensagem do dia'}
                className="w-10 h-10 rounded-full bg-black/28 hover:bg-black/48 backdrop-blur-xs border border-white/25 text-white flex items-center justify-center transition-all active:scale-90"
              >
                <Heart
                  className={`w-[18px] h-[18px] transition-transform duration-200 ${
                    isMsgFav ? 'fill-[#E8CFA1] text-[#E8CFA1] scale-110' : ''
                  }`}
                />
              </button>
              <button
                type="button"
                onClick={handleShareMessage}
                aria-label="Compartilhar mensagem do dia"
                className="w-10 h-10 rounded-full bg-black/28 hover:bg-black/48 backdrop-blur-xs border border-white/25 text-white flex items-center justify-center transition-all active:scale-90"
              >
                <Share2 className="w-[17px] h-[17px]" />
              </button>
            </div>

            <div className="relative z-10 w-full px-5 sm:px-7 pt-24 pb-6 sm:pb-7 space-y-2.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold tracking-[0.09em] uppercase text-[#4B3816] bg-[#FAF0D2]/95 px-3 py-1 rounded-full shadow-sm">
                <Sun className="w-3.5 h-3.5 text-[#C59B52] shrink-0" />
                <span>Mensagem do Dia</span>
              </span>

              <h2 className="font-serif text-[38px] sm:text-[48px] font-bold text-white leading-[1.04] tracking-tight [text-shadow:0_2px_16px_rgba(0,0,0,0.4)]">
                Paz com Deus
              </h2>

              <p className="text-[16.5px] sm:text-[19px] text-white/95 font-medium leading-snug max-w-md [text-shadow:0_1px_8px_rgba(0,0,0,0.45)]">
                Aquietai-vos e sabei que eu sou Deus.
              </p>

              <div className="flex items-center gap-3 pt-0.5">
                <p className="font-serif italic text-[15px] sm:text-[16.5px] text-[#FAF3E3]/92">
                  Salmo 46:10
                </p>
                <span aria-hidden="true" className="h-px w-14 bg-[#E8CFA1]/55 rounded-full" />
              </div>
            </div>
          </div>
        </section>

        {/* 4) Botão verde grande e largo "Ouvir" (áudio real existente) */}
        <section aria-label="Ouvir mensagem do dia">
          <AudioPlayerBar
            variant="hero"
            textToRead={fullTextToRead}
            audioId={fullDayAudioId}
            title={nextUnreadDay.title}
            subtitle={`Mensagem de hoje · Dia ${currentDayNumber}`}
          />
        </section>

        {/* 5) Dois cartões lado a lado: "Leitura do Dia 1" e "Oração" */}
        <section aria-label="Acesso rápido do dia" className="grid grid-cols-2 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() =>
              onOpenReading ? onOpenReading('day-1') : onNavigate('journey')
            }
            className="flex flex-col justify-between gap-3 rounded-[24px] bg-white border border-[#EAE3D5] p-4 sm:p-5 text-left shadow-[0_6px_20px_rgba(34,64,44,0.05)] hover:border-[#C59B52] hover:shadow-[0_8px_24px_rgba(34,64,44,0.09)] transition-all active:scale-[0.98] min-h-[124px]"
          >
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#E7EFE8] text-[#1E432A] flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={1.9} />
              </div>
              <div className="min-w-0">
                <p className="text-[11.5px] sm:text-[13px] font-medium text-[#4E5A4F] leading-tight">
                  Leitura do
                </p>
                <p className="font-serif text-[25px] sm:text-[30px] font-bold text-[#1E432A] leading-[1.02]">
                  Dia 1
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-1.5 pt-0.5">
              <span className="text-[12.5px] sm:text-[14px] font-medium text-[#4A443C] truncate">
                Confiança em Deus
              </span>
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-[#8E6928] shrink-0" />
            </div>
          </button>

          <button
            type="button"
            onClick={() =>
              onOpenPrayer ? onOpenPrayer('ebook-prayer-1') : onNavigate('prayers')
            }
            className="flex flex-col justify-between gap-3 rounded-[24px] bg-white border border-[#EAE3D5] p-4 sm:p-5 text-left shadow-[0_6px_20px_rgba(34,64,44,0.05)] hover:border-[#C59B52] hover:shadow-[0_8px_24px_rgba(34,64,44,0.09)] transition-all active:scale-[0.98] min-h-[124px]"
          >
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#F4EAD5] text-[#1E432A] flex items-center justify-center shrink-0">
                <PrayingHandsIcon className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={1.9} />
              </div>
              <div className="min-w-0">
                <p className="font-serif text-[25px] sm:text-[30px] font-bold text-[#1E432A] leading-[1.02]">
                  Oração
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-1.5 pt-0.5">
              <span className="text-[12.5px] sm:text-[14px] font-medium text-[#4A443C] truncate">
                Momento de fé
              </span>
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-[#8E6928] shrink-0" />
            </div>
          </button>
        </section>

        {/* 6) Cartão "Minha Jornada" com progresso real dinâmico (0 de 21 para novos usuários) */}
        <section aria-label="Minha Jornada">
          <button
            type="button"
            onClick={() => onNavigate('myjourney')}
            className="w-full text-left rounded-[26px] bg-white border border-[#EAE3D5] p-5 sm:p-6 shadow-[0_6px_22px_rgba(34,64,44,0.06)] hover:border-[#C59B52] hover:shadow-[0_8px_24px_rgba(34,64,44,0.09)] transition-all active:scale-[0.99] space-y-4"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#2B5939] to-[#193822] text-white flex items-center justify-center shrink-0 shadow-[0_4px_12px_rgba(34,64,44,0.2)]">
                  <Sprout className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-serif text-[23px] sm:text-[27px] font-bold text-[#1E432A] leading-tight">
                    Minha Jornada
                  </h2>
                  <p className="text-[12.5px] sm:text-sm text-[#5F5B53] truncate">
                    {completedCount === 0
                      ? 'Comece sua caminhada na fé'
                      : 'Continue crescendo na fé'}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <p className="text-[15px] sm:text-[17px] font-bold text-[#2E261E] tabular-nums">
                  {completedCount} de 21 dias
                </p>
                <p className="text-[12px] sm:text-[13px] font-semibold text-[#8E6928] tabular-nums">
                  {progressPercent}%
                </p>
              </div>
            </div>

            <div className="relative py-1">
              <div className="h-3 w-full rounded-full bg-[#ECE6DA] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#2E623E] via-[#224B30] to-[#C59B52] transition-all duration-500"
                  style={{ width: `${barWidthPercent}%` }}
                />
              </div>
              {completedCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-[#FFF7DF] border-[3px] border-[#C59B52] shadow-[0_0_10px_rgba(197,155,82,0.8)] transition-all duration-500 pointer-events-none"
                  style={{ left: `${barMarkerLeft}%` }}
                />
              )}
            </div>

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="text-[12.5px] sm:text-[13.5px] text-[#5F5B53] truncate">
                {getJourneyEncouragement(completedCount)}
              </span>
              <span className="inline-flex items-center gap-0.5 text-[13.5px] sm:text-[14.5px] font-bold text-[#1E432A] shrink-0">
                <span>Ver tudo</span>
                <ChevronRight className="w-4 h-4" />
              </span>
            </div>
          </button>
        </section>

        {/* Mensagem diária de ânimo (preserved feature below the main mockup layout) */}
        <section
          aria-label="Mensagem diária de ânimo"
          className="rounded-[26px] bg-gradient-to-br from-[#FFFDF9] via-[#FAF5EA] to-[#F4EAD5] border border-[#E5D6B5] p-5 sm:p-6 shadow-[0_6px_22px_rgba(142,105,40,0.08)] space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#22402C] text-[#E8CFA1] flex items-center justify-center shrink-0 shadow-2xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-serif text-[22px] sm:text-[26px] font-semibold text-[#2E261E] leading-tight">
                Palavra de ânimo para hoje
              </h2>
              <p className="text-xs sm:text-[13px] text-[#6B655D]">
                Dia {currentDayNumber} · Orientação do aplicativo
              </p>
            </div>
          </div>

          <p className="text-[15px] sm:text-base text-[#2E261E] leading-relaxed">
            {dailyEncouragement}
          </p>

          {encouragementAudioStatus === 'loading' && (
            <p className="text-xs text-[#6B4F23] bg-[#FDF9F0] border border-[#EADBC2] rounded-2xl px-3.5 py-2.5 leading-relaxed">
              Preparando áudio... Na primeira vez pode levar até 1 minuto; depois fica salvo neste aparelho.
            </p>
          )}

          {encouragementAudioError && (
            <div
              role="alert"
              className={`rounded-2xl border px-3.5 py-2.5 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-2 ${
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
              className={`min-h-[48px] px-5 rounded-full text-sm font-semibold inline-flex items-center gap-2 transition-all active:scale-[0.98] ${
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
              className="min-h-[48px] px-4 rounded-full border border-[#D8D0C3] bg-white hover:bg-[#F4EFE4] text-[#2E261E] text-sm font-medium inline-flex items-center gap-1.5 transition-all active:scale-[0.98]"
            >
              <Share2 className="w-4 h-4" />
              <span>Compartilhar</span>
            </button>
          </div>
        </section>

        {/* Exercício de hoje — orientação do aplicativo (preserved feature) */}
        <section aria-label="Exercício prático de hoje">
          <div
            className={`rounded-[26px] border p-5 sm:p-6 transition-all space-y-3.5 ${
              isExerciseDoneToday
                ? 'bg-gradient-to-br from-[#F3F7F2] to-[#FAF7EE] border-[#B6CBB6] shadow-[0_6px_20px_rgba(34,64,44,0.08)]'
                : 'bg-[#FDF9F0] border-[#E5D7B8] shadow-[0_4px_16px_rgba(142,105,40,0.06)]'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#6B4F23]">
                  Exercício de hoje · Orientação do aplicativo
                </p>
                <h2 className="font-serif text-[22px] sm:text-[26px] font-semibold text-[#2E261E] mt-1 leading-snug">
                  {dailyExercise.title}
                </h2>
                <p className="text-xs text-[#6B655D] mt-0.5">
                  Dia {currentDayNumber} · Não altera o exercício original da autora
                </p>
              </div>
              {isExerciseDoneToday && (
                <span
                  aria-label="Concluído hoje"
                  className="w-10 h-10 rounded-full bg-[#C59B52] text-white flex items-center justify-center shrink-0 shadow-xs animate-check-pop"
                >
                  <Award className="w-5 h-5" />
                </span>
              )}
            </div>

            <p className="text-[15px] sm:text-base text-[#2E261E] leading-relaxed">
              {dailyExercise.instruction}
            </p>

            {isExerciseDoneToday && (
              <p className="text-sm font-medium text-[#22402C] bg-white/80 border border-[#C6DAC7] rounded-2xl px-4 py-2.5 animate-fade-in">
                Excelente passo! Que essa prática traga leveza e serenidade ao seu dia.
              </p>
            )}

            <button
              type="button"
              onClick={() => onToggleExercise(currentDayNumber)}
              className={`w-full h-12 sm:h-[52px] rounded-full text-[15px] font-semibold inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] ${
                isExerciseDoneToday
                  ? 'bg-[#22402C] text-white shadow-sm animate-check-pop'
                  : 'bg-white border border-[#D4C5A3] text-[#22402C] hover:bg-[#F4EFE4]'
              }`}
            >
              <Check className="w-5 h-5" />
              <span>
                {isExerciseDoneToday
                  ? 'Feito hoje · Salvo neste aparelho'
                  : 'Marcar como feito hoje'}
              </span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
