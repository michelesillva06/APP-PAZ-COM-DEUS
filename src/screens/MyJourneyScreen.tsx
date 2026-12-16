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
import { PWAInstallButton } from '../components/PWAInstallButton';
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
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-28 md:pb-12 animate-fade-in space-y-6">
      <header className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => (onBack ? onBack() : onNavigate?.('home'))}
          aria-label="Voltar"
          className="w-11 h-11 rounded-full flex items-center justify-center text-[#2E261E] hover:bg-[#EFECE4]"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-serif text-[26px] font-semibold text-[#2E261E]">Minha Jornada</h1>
        <div className="w-11" />
      </header>

      {/* Hero Progress Card */}
      <section className="rounded-3xl bg-[#22402C] text-white p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-15 overflow-hidden pointer-events-none">
          <img src={ASSETS.challengeMountain} alt="" className="w-full h-full object-cover" />
        </div>
        <div className="relative z-10 space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-xs font-medium text-[#E8CFA1]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Seu Progresso Espiritual</span>
          </div>
          <h2 className="font-serif text-3xl font-semibold">
            {completedCount} de 21 dias concluídos
          </h2>
          <div className="space-y-1.5">
            <div className="h-2.5 w-full rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#D6AF66] transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="text-xs text-white/80">
              {completedCount === 21
                ? '100% concluído! Que a paz de Deus permaneça em seu coração.'
                : `${progressPercent}% concluído · Próximo dia: ${nextUnreadDay.title}`}
            </p>
          </div>

          <button
            type="button"
            onClick={handleContinueReading}
            className="w-full sm:w-auto px-6 h-12 rounded-full bg-white text-[#22402C] hover:bg-[#F4EFE4] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors shadow-md"
          >
            <BookOpen className="w-4 h-4" />
            <span>Continuar de onde parei</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Daily Reminders Section */}
      <section className="rounded-3xl bg-white border border-[#EAE4D9] p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#F4EFE4] text-[#22402C] flex items-center justify-center">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-serif text-xl font-semibold text-[#2E261E]">Lembretes Diários de Fé</h3>
            <p className="text-xs text-[#6B655D]">
              {remindersActive
                ? `Ativado para todos os dias às ${reminderTime}`
                : 'Desligado — ative quando desejar receber avisos'}
            </p>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <label className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#FAF8F4] border border-[#E2DDD2] cursor-pointer">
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
              className="text-xs text-[#6B4F23] bg-[#FDF6E8] border border-[#EADBC2] rounded-xl px-3.5 py-2.5 leading-relaxed"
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
            className="w-full h-11 rounded-full bg-[#22402C] hover:bg-[#193020] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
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
      <section className="rounded-3xl bg-[#FAF8F4] border border-[#E5DEC9] p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#22402C]/10 text-[#22402C] flex items-center justify-center">
            <Download className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-serif text-xl font-semibold text-[#2E261E]">Instalar o Aplicativo</h3>
            <p className="text-xs text-[#6B655D]">Acesse direto da tela inicial do seu celular, online ou offline</p>
          </div>
        </div>

        <PWAInstallButton />

        <div className="text-xs text-[#6B655D] space-y-2 bg-white rounded-2xl p-4 border border-[#EAE4D9]">
          <p className="font-semibold text-[#2E261E]">Instruções para iPhone (Safari):</p>
          <p>Toque no ícone de Compartilhar (quadrado com seta para cima) na barra inferior e selecione <strong>"Adicionar à Tela de Início"</strong>.</p>
          <p className="font-semibold text-[#2E261E] pt-2">Instruções para Android (Chrome):</p>
          <p>Toque no menu de três pontos no canto superior direito e selecione <strong>"Instalar aplicativo"</strong> ou <strong>"Adicionar à tela inicial"</strong>.</p>
        </div>
      </section>

      {/* Account & Data Management */}
      <section className="rounded-3xl bg-white border border-[#EAE4D9] p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#F4EFE4] text-[#22402C] flex items-center justify-center">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-serif text-xl font-semibold text-[#2E261E]">Minha Conta</h3>
            <p className="text-xs text-[#6B655D]">{user.name} · {user.email}</p>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <button
            type="button"
            onClick={onSignOut}
            className="w-full h-11 rounded-full border border-[#D8D0C3] bg-white hover:bg-[#FDF2F2] text-[#9E352B] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sair da conta</span>
          </button>

          <button
            type="button"
            onClick={() => setShowEraseModal(true)}
            className="w-full h-11 rounded-full border border-red-300 bg-red-50 hover:bg-red-100 text-red-700 text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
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
    </div>
  );
};
