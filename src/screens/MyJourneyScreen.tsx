import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  BookOpen,
  Check,
  ChevronRight,
  Download,
  LogOut,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { DiscreteCrossIcon } from '../components/BrandIcons';
import { ProgressRing } from '../components/ProgressRing';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { ResilientImage } from '../components/ResilientImage';
import { ASSETS } from '../data/content';
import { ALL_EBOOK_ITEMS, EBOOK_JOURNEY_1_ITEMS } from '../data/ebookContent';
import { storageService } from '../services/storageService';
import type { ScreenId, UserProfile } from '../types/app';

interface MyJourneyScreenProps {
  user: UserProfile;
  completedDays: number[];
  onToggleDay?: (dayNumber: number) => void;
  onNavigate?: (screen: ScreenId) => void;
  onOpenReading?: (itemId: string) => void;
  onUpdateProfile?: (updated: UserProfile) => Promise<void>;
  onSignOut: () => void;
  onBack?: () => void;
}

function getInitialReminderActive(): boolean {
  if (typeof window === 'undefined') return false;
  const stored = window.localStorage.getItem('paz_com_deus_reminders') === 'true';
  if (!stored) return false;
  if ('Notification' in window) {
    return Notification.permission === 'granted';
  }
  return false;
}

export const MyJourneyScreen: React.FC<MyJourneyScreenProps> = ({
  user,
  completedDays,
  onNavigate,
  onOpenReading,
  onSignOut,
  onBack,
}) => {
  const [remindersActive, setRemindersActive] = useState<boolean>(() =>
    getInitialReminderActive()
  );
  const [reminderTime, setReminderTime] = useState(() => {
    if (typeof window === 'undefined') return '07:00';
    return window.localStorage.getItem('paz_com_deus_reminder_time') || '07:00';
  });
  const [reminderSaved, setReminderSaved] = useState(false);
  const [reminderError, setReminderError] = useState<string | null>(null);
  const [requestingPerm, setRequestingPerm] = useState(false);
  const [showEraseModal, setShowEraseModal] = useState(false);
  const [erasing, setErasing] = useState(false);

  const completedCount = completedDays.length;
  const progressPercent = Math.round((completedCount / 21) * 100);

  const nextUnreadDay =
    ALL_EBOOK_ITEMS.find(
      (item) => item.type === 'day' && item.dayNumber && !completedDays.includes(item.dayNumber)
    ) || EBOOK_JOURNEY_1_ITEMS[0];

  const handleToggleReminders = async (checked: boolean) => {
    setReminderError(null);
    setReminderSaved(false);

    if (!checked) {
      setRemindersActive(false);
      window.localStorage.setItem('paz_com_deus_reminders', 'false');
      return;
    }

    if (typeof window === 'undefined' || typeof window.Notification === 'undefined') {
      setRemindersActive(false);
      window.localStorage.setItem('paz_com_deus_reminders', 'false');
      setReminderError(
        'Este navegador não suporta notificações diretas. Para receber avisos, instale o aplicativo na tela inicial do celular.'
      );
      return;
    }

    if (Notification.permission === 'granted') {
      setRemindersActive(true);
      window.localStorage.setItem('paz_com_deus_reminders', 'true');
      window.localStorage.setItem('paz_com_deus_reminder_time', reminderTime);
      return;
    }

    if (Notification.permission === 'denied') {
      setRemindersActive(false);
      window.localStorage.setItem('paz_com_deus_reminders', 'false');
      setReminderError(
        'As notificações estão bloqueadas nas configurações do navegador. Libere a permissão para este site e tente novamente.'
      );
      return;
    }

    setRequestingPerm(true);
    try {
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        setRemindersActive(true);
        window.localStorage.setItem('paz_com_deus_reminders', 'true');
        window.localStorage.setItem('paz_com_deus_reminder_time', reminderTime);
      } else {
        setRemindersActive(false);
        window.localStorage.setItem('paz_com_deus_reminders', 'false');
        setReminderError(
          'Permissão não concedida. O lembrete permanece desligado até que você autorize as notificações.'
        );
      }
    } catch {
      setRemindersActive(false);
      window.localStorage.setItem('paz_com_deus_reminders', 'false');
      setReminderError('Não foi possível solicitar permissão de notificação neste aparelho.');
    } finally {
      setRequestingPerm(false);
    }
  };

  const handleSaveReminders = () => {
    setReminderError(null);
    if (remindersActive) {
      if ('Notification' in window && Notification.permission !== 'granted') {
        void handleToggleReminders(true);
        return;
      }
      window.localStorage.setItem('paz_com_deus_reminders', 'true');
    } else {
      window.localStorage.setItem('paz_com_deus_reminders', 'false');
    }
    window.localStorage.setItem('paz_com_deus_reminder_time', reminderTime);
    setReminderSaved(true);
    setTimeout(() => setReminderSaved(false), 2200);
  };

  const handleContinueReading = () => {
    if (onOpenReading) {
      onOpenReading(nextUnreadDay.id);
    } else {
      window.localStorage.setItem('paz_com_deus_last_reading_id', nextUnreadDay.id);
      onNavigate?.('journey');
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-28 md:pb-12 animate-fade-in space-y-6">
      <header className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => (onBack ? onBack() : onNavigate?.('home'))}
          aria-label="Voltar"
          className="w-11 h-11 rounded-full flex items-center justify-center text-[#2E261E] hover:bg-[#EFECE4] transition-colors active:scale-95"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <h1 className="font-serif text-[28px] font-semibold text-[#2E261E] leading-none">
            Minha Jornada
          </h1>
          <p className="text-[11px] text-[#6B655D] mt-1">
            Encontrando a Paz com Deus
          </p>
        </div>
        <div className="w-11" />
      </header>

      {/* Rewarding Hero Progress Card */}
      <section className="rounded-3xl bg-gradient-to-br from-[#22402C] via-[#1C3625] to-[#15281B] border border-[#C59B52]/40 text-white p-6 sm:p-8 shadow-[0_12px_32px_rgba(34,64,44,0.18)] relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-20 overflow-hidden pointer-events-none">
          <ResilientImage
            src={ASSETS.challengeMountain}
            alt="Jornada de 21 dias"
            className="w-full h-full object-cover"
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-3 rounded-[20px] border border-[#E8CFA1]/20 pointer-events-none"
        />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-6">
          <ProgressRing
            completed={completedCount}
            total={21}
            size={104}
            strokeWidth={8}
            darkSurface
          />

          <div className="flex-1 space-y-3.5 min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#E8CFA1]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Seu Progresso Espiritual · {progressPercent}% concluído</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl font-semibold leading-tight">
              {completedCount} de 21 dias concluídos
            </h2>

            <div className="space-y-1.5">
              <div className="h-2.5 w-full rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#E8CFA1] to-[#C59B52] transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <p className="text-xs sm:text-sm text-white/85">
                {completedCount === 21
                  ? '100% concluído! Que a paz de Deus permaneça em seu coração.'
                  : `Próximo passo: ${nextUnreadDay.title}`}
              </p>
            </div>

            <button
              type="button"
              onClick={handleContinueReading}
              className="w-full sm:w-auto px-6 h-12 rounded-full bg-[#FAF8F4] text-[#22402C] hover:bg-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-all shadow-md active:scale-[0.98]"
            >
              <BookOpen className="w-4 h-4" />
              <span>Continuar de onde parei</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Two-Column Utility Cards on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* Daily Reminders Section */}
        <section className="rounded-3xl bg-white border border-[#E6DFD1] p-6 shadow-[0_4px_18px_rgba(34,64,44,0.04)] space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#F4EFE4] text-[#22402C] flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-semibold text-[#2E261E]">
                Lembretes Diários de Fé
              </h3>
              <p className="text-xs text-[#6B655D]">
                {remindersActive
                  ? `Ativado para todos os dias às ${reminderTime}`
                  : 'Desligado — ative quando desejar receber avisos'}
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-1">
            <label className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-[#FAF8F4] border border-[#E6DFD1] cursor-pointer min-h-[54px]">
              <span className="text-sm font-medium text-[#2E261E]">
                Ativar lembretes no horário escolhido
              </span>
              <input
                type="checkbox"
                checked={remindersActive}
                disabled={requestingPerm}
                onChange={(e) => void handleToggleReminders(e.target.checked)}
                className="w-5 h-5 rounded border-[#C8C0B2] text-[#22402C] accent-[#22402C]"
              />
            </label>

            {reminderError && (
              <p
                role="alert"
                className="text-xs text-[#6B4F23] bg-[#FDF6E8] border border-[#EADBC2] rounded-2xl px-3.5 py-2.5 leading-relaxed"
              >
                {reminderError}
              </p>
            )}

            {remindersActive && (
              <div>
                <label
                  htmlFor="reminder-time-input"
                  className="block text-xs font-semibold text-[#2E261E] mb-1.5"
                >
                  Horário do lembrete
                </label>
                <input
                  id="reminder-time-input"
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] border border-[#E2DDD2] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
                />
              </div>
            )}

            <button
              type="button"
              onClick={handleSaveReminders}
              className="w-full h-11 rounded-full bg-[#22402C] hover:bg-[#193020] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
            >
              {reminderSaved ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Preferências salvas</span>
                </>
              ) : (
                <span>Salvar preferências de lembrete</span>
              )}
            </button>
          </div>
        </section>

        {/* PWA Install Instructions */}
        <section className="rounded-3xl bg-[#FAF8F4] border border-[#E5DEC9] p-6 shadow-[0_4px_18px_rgba(34,64,44,0.04)] space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#22402C]/10 text-[#22402C] flex items-center justify-center shrink-0">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-semibold text-[#2E261E]">
                Instalar o Aplicativo
              </h3>
              <p className="text-xs text-[#6B655D]">
                Acesse direto da tela inicial do seu celular, online ou offline
              </p>
            </div>
          </div>

          <PWAInstallButton />

          <div className="text-xs text-[#6B655D] space-y-2 bg-white rounded-2xl p-4 border border-[#EAE4D9] leading-relaxed">
            <p className="font-semibold text-[#2E261E]">Instruções para iPhone (Safari):</p>
            <p>
              Toque no ícone de Compartilhar (quadrado com seta para cima) na barra inferior e selecione{' '}
              <strong>&quot;Adicionar à Tela de Início&quot;</strong>.
            </p>
            <p className="font-semibold text-[#2E261E] pt-1.5">
              Instruções para Android (Chrome):
            </p>
            <p>
              Toque no menu de três pontos no canto superior direito e selecione{' '}
              <strong>&quot;Instalar aplicativo&quot;</strong> ou{' '}
              <strong>&quot;Adicionar à tela inicial&quot;</strong>.
            </p>
          </div>
        </section>
      </div>

      {/* Account & Data Management */}
      <section className="rounded-3xl bg-white border border-[#E6DFD1] p-6 shadow-[0_4px_18px_rgba(34,64,44,0.04)] space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#F4EFE4] text-[#22402C] flex items-center justify-center shrink-0">
            <User className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="font-serif text-xl font-semibold text-[#2E261E]">Minha Conta</h3>
            <p className="text-xs text-[#6B655D] truncate">
              {user.name} · {user.email}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={onSignOut}
            className="w-full h-11 rounded-full border border-[#D8D0C3] bg-white hover:bg-[#FAF8F4] text-[#2E261E] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors active:scale-[0.98]"
          >
            <LogOut className="w-4 h-4" />
            <span>Sair da conta</span>
          </button>

          <button
            type="button"
            onClick={() => setShowEraseModal(true)}
            className="w-full h-11 rounded-full border border-red-200 bg-[#FDF2F2] hover:bg-red-100 text-[#9E352B] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors active:scale-[0.98]"
          >
            <Trash2 className="w-4 h-4" />
            <span>Apagar dados deste aparelho</span>
          </button>
        </div>
      </section>

      {showEraseModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="erase-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4 animate-fade-in"
        >
          <div className="w-full max-w-md rounded-3xl bg-[#FAF8F4] border border-[#EAE4D9] p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#FDF2F2] border border-[#F2D0CD] text-[#9E352B] flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <h2
                  id="erase-modal-title"
                  className="font-serif text-2xl font-semibold text-[#2E261E] leading-tight"
                >
                  Apagar dados deste aparelho?
                </h2>
              </div>
              <button
                type="button"
                disabled={erasing}
                onClick={() => setShowEraseModal(false)}
                aria-label="Fechar confirmação"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#6B655D] hover:bg-[#EFECE4] shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-[#6B655D] leading-relaxed">
              Esta ação removerá sua conta local, o progresso dos 21 dias, exercícios marcados, favoritos, preferências de lembrete e o cache de áudio deste dispositivo. O aplicativo voltará para a tela inicial de liberação de acesso.
            </p>

            <div className="flex flex-col-reverse sm:flex-row items-center gap-2.5 pt-2">
              <button
                type="button"
                disabled={erasing}
                onClick={() => setShowEraseModal(false)}
                className="w-full sm:flex-1 h-11 rounded-full border border-[#D8D0C3] bg-white hover:bg-[#F4EFE4] text-[#2E261E] text-sm font-semibold transition-colors disabled:opacity-60"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={erasing}
                onClick={() => {
                  setErasing(true);
                  storageService.clearAllLocalData();
                  setShowEraseModal(false);
                  onSignOut();
                }}
                className="w-full sm:flex-1 h-11 rounded-full bg-[#9E352B] hover:bg-[#822A21] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-sm disabled:opacity-60"
              >
                <Trash2 className="w-4 h-4" />
                <span>{erasing ? 'Apagando...' : 'Apagar tudo'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
      <footer className="pt-2 pb-1 text-center">
        <p className="inline-flex items-center justify-center gap-1.5 text-[11px] text-[#7D756B]">
          <DiscreteCrossIcon className="w-3 h-3 text-[#C59B52]" />
          <span>Versão 16/12/2026 — áudio móvel</span>
        </p>
      </footer>
    </div>
  );
};
