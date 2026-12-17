import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Sparkles,
  User,
  UserPlus,
} from 'lucide-react';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { ResilientImage } from '../components/ResilientImage';
import { ASSETS } from '../data/content';
import { storageService } from '../services/storageService';
import type { ScreenId, UserAccessStatus, UserProfile } from '../types/app';

export type AuthViewMode = 'splash' | 'login' | 'register' | 'reset-password';

interface AuthScreensProps {
  mode: AuthViewMode;
  hasLocalAccount: boolean;
  onNavigate: (screen: ScreenId) => void;
  onAuthenticated: (user: UserProfile, access: UserAccessStatus) => void;
  onPasswordUpdated?: () => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DoveWithOliveBranch: React.FC<{ className?: string }> = ({
  className = 'h-[clamp(48px,8.5dvh,78px)] w-auto',
}) => (
  <svg
    viewBox="0 0 116 74"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    {/* Olive branch held in beak */}
    <path
      d="M74 28C82 23 92 17 104 10.5"
      stroke="#2D4222"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    <path d="M81 24C80 18.5 82 14.5 86.5 13.5C86.5 18 84 22 81 24Z" fill="#4E6B3D" stroke="#EAF2DC" strokeOpacity="0.45" strokeWidth="0.6" />
    <path d="M88 20C89 14.5 92.5 11.5 96.5 10.5C95.5 15.5 92.5 19 88 20Z" fill="#3E5730" stroke="#EAF2DC" strokeOpacity="0.45" strokeWidth="0.6" />
    <path d="M86 22C91 22 95.5 23.2 97.5 27.5C92.5 27.5 88 25 86 22Z" fill="#527240" stroke="#EAF2DC" strokeOpacity="0.45" strokeWidth="0.6" />
    <path d="M96 15C97 9.5 100.5 6.5 104.5 6.5C103.5 11 100.5 14 96 15Z" fill="#5B7D47" stroke="#EAF2DC" strokeOpacity="0.45" strokeWidth="0.6" />
    <path d="M94 17C99 17 103.5 18.2 106.5 21.5C101.5 21.5 97 19 94 17Z" fill="#3D562E" stroke="#EAF2DC" strokeOpacity="0.45" strokeWidth="0.6" />

    {/* Back wing */}
    <path
      d="M44 33C38 19 30 9 19 5C23 16 28 26 36 35L44 33Z"
      fill="#F7F0DF"
      fillOpacity="0.96"
    />

    {/* Tail feathers */}
    <path d="M27 45C18 47 10 52 5 59C13 58 22 55 30 50L27 45Z" fill="#F8F1E2" />
    <path d="M28 47C19 52 13 57 9 63C17 61 25 57 33 51L28 47Z" fill="#FFFFFF" />

    {/* Dove body & head */}
    <path
      d="M25 46C31 37 42 33 54 32C59 31 61 26 65 24C69 22 73 24 75 27C77 28 79 28 80 29C78 31 75 31 73 32C71 39 65 47 55 51C45 55 34 54 25 46Z"
      fill="#FFFFFF"
    />

    {/* Front sweeping wing */}
    <path
      d="M49 36C45 20 38 10 27 4C29 14 33 25 38 35C35 28 32 19 28 11C35 17 41 26 44 38L49 36Z"
      fill="#FFFFFF"
    />
    <path d="M52 36C51 22 46 12 38 6C41 16 44 27 46 38L52 36Z" fill="#FFFDF8" />

    {/* Beak & eye */}
    <path d="M74 27.5L80.5 28.5L74.5 30.5Z" fill="#E3BE7B" />
    <circle cx="70.5" cy="27.2" r="1.2" fill="#3B2514" />
  </svg>
);

const BottomOrganicWaves: React.FC = () => (
  <svg
    viewBox="0 0 430 110"
    preserveAspectRatio="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className="w-full h-full block"
  >
    {/* Deep forest wave backdrop */}
    <path
      d="M0 44C78 14 162 28 242 54C316 78 378 66 430 34V110H0V44Z"
      fill="#183322"
      fillOpacity="0.92"
    />
    {/* Mid sage-green wave */}
    <path
      d="M0 64C92 88 186 24 294 46C348 57 394 74 430 62V110H0V64Z"
      fill="#264B32"
      fillOpacity="0.72"
    />
    {/* Foreground translucent green ribbon */}
    <path
      d="M0 78C108 50 198 92 312 72C362 63 398 54 430 66V110H0V78Z"
      fill="#2F593D"
      fillOpacity="0.58"
    />
    {/* Subtle warm gold accent ribbon */}
    <path
      d="M0 76C88 48 178 96 292 68C354 53 396 42 430 52"
      stroke="#D3AE64"
      strokeOpacity="0.62"
      strokeWidth="1.6"
      fill="none"
    />
    <path
      d="M0 84C102 64 202 36 312 72C366 90 402 86 430 74"
      stroke="#C59B52"
      strokeOpacity="0.42"
      strokeWidth="1.2"
      fill="none"
    />
  </svg>
);

export const AuthScreens: React.FC<AuthScreensProps> = ({
  hasLocalAccount,
  onAuthenticated,
}) => {
  const [viewMode, setViewMode] = useState<'splash' | 'login' | 'register'>('splash');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [keepSignedIn, setKeepSignedIn] = useState(() => storageService.getKeepSignedIn());
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Forgot / local password reset
  const [forgotMode, setForgotMode] = useState(false);

  // Post-signup welcome + reminder invitation step
  const [pendingAuth, setPendingAuth] = useState<{
    user: UserProfile;
    access: UserAccessStatus;
  } | null>(null);
  const [reminderTime, setReminderTime] = useState('07:00');
  const [reminderNotice, setReminderNotice] = useState<string | null>(null);
  const [requestingNotification, setRequestingNotification] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [duplicateEmailNotice, setDuplicateEmailNotice] = useState(false);

  const resetFeedback = () => {
    setError(null);
    setDuplicateEmailNotice(false);
  };

  const goToSplash = () => {
    setViewMode('splash');
    setForgotMode(false);
    setPassword('');
    setConfirmPassword('');
    resetFeedback();
  };

  const goToRegister = () => {
    setViewMode('register');
    setForgotMode(false);
    setPassword('');
    setConfirmPassword('');
    resetFeedback();
  };

  const goToLogin = (openForgot = false) => {
    setViewMode('login');
    setForgotMode(openForgot);
    setPassword('');
    setConfirmPassword('');
    resetFeedback();
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetFeedback();
    if (!EMAIL_REGEX.test(email.trim())) {
      setError('Informe um e-mail válido.');
      return;
    }
    if (!password) {
      setError('Informe sua senha para entrar.');
      return;
    }
    setLoading(true);
    try {
      const { user, access } = await storageService.signIn(email, password, keepSignedIn);
      onAuthenticated(user, access);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Não foi possível entrar.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetFeedback();
    if (name.trim().length < 2) {
      setError('Informe seu nome para continuar.');
      return;
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      setError('Informe um e-mail válido (o mesmo usado na compra).');
      return;
    }
    if (password.length < 6) {
      setError('Crie uma senha com pelo menos 6 caracteres.');
      return;
    }
    if (password !== confirmPassword) {
      setError('As senhas digitadas não coincidem.');
      return;
    }

    setLoading(true);
    try {
      const result = await storageService.register({
        name: name.trim(),
        email: email.trim(),
        password,
        spiritualGoal: 'Encontrando a Paz com Deus — Jornada de 21 dias',
      });

      if (result.user) {
        // Ensure reminders default to OFF until user explicitly activates & grants permission
        window.localStorage.setItem('paz_com_deus_reminders', 'false');
        setPendingAuth({ user: result.user, access: result.access });
      }
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === 'EMAIL_ALREADY_EXISTS') {
        setDuplicateEmailNotice(true);
        setError(
          'Este e-mail já tem acesso neste aparelho. Entre com sua senha ou toque em “Esqueci minha senha” para redefinir.'
        );
      } else {
        setError(err instanceof Error ? err.message : 'Não foi possível liberar seu acesso.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetFeedback();
    if (!EMAIL_REGEX.test(email.trim())) {
      setError('Informe o e-mail válido cadastrado neste aparelho.');
      return;
    }
    if (password.length < 6) {
      setError('A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }
    if (password !== confirmPassword) {
      setError('As senhas digitadas não coincidem.');
      return;
    }
    setLoading(true);
    try {
      const { user, access } = await storageService.resetLocalPassword(email.trim(), password);
      onAuthenticated(user, access);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Não foi possível redefinir a senha.');
    } finally {
      setLoading(false);
    }
  };

  const handleActivateReminder = async () => {
    if (!pendingAuth) return;
    setReminderNotice(null);

    if (typeof window === 'undefined' || typeof window.Notification === 'undefined') {
      window.localStorage.setItem('paz_com_deus_reminders', 'false');
      setReminderNotice(
        'Este navegador não permite notificações automáticas. Você pode acompanhar sua leitura normalmente ou instalar o aplicativo no celular.'
      );
      return;
    }

    if (Notification.permission === 'denied') {
      window.localStorage.setItem('paz_com_deus_reminders', 'false');
      setReminderNotice(
        'As notificações estão bloqueadas nas configurações do navegador. Se quiser ativar depois, libere a permissão nas configurações do aparelho e acesse Minha Jornada.'
      );
      return;
    }

    setRequestingNotification(true);
    try {
      const perm =
        Notification.permission === 'granted'
          ? 'granted'
          : await Notification.requestPermission();

      if (perm === 'granted') {
        window.localStorage.setItem('paz_com_deus_reminders', 'true');
        window.localStorage.setItem('paz_com_deus_reminder_time', reminderTime || '07:00');
        onAuthenticated(pendingAuth.user, pendingAuth.access);
      } else {
        window.localStorage.setItem('paz_com_deus_reminders', 'false');
        setReminderNotice(
          'Permissão de notificação não concedida. O lembrete continuará desligado, mas você pode ativá-lo quando quiser em Minha Jornada.'
        );
      }
    } catch {
      window.localStorage.setItem('paz_com_deus_reminders', 'false');
      setReminderNotice(
        'Não foi possível solicitar permissão neste navegador. Você pode continuar e ajustar depois em Minha Jornada.'
      );
    } finally {
      setRequestingNotification(false);
    }
  };

  const handleSkipReminder = () => {
    if (!pendingAuth) return;
    window.localStorage.setItem('paz_com_deus_reminders', 'false');
    onAuthenticated(pendingAuth.user, pendingAuth.access);
  };

  // Initial full-screen welcome screen matching the reference aesthetic, zero-scroll in 100dvh
  if (viewMode === 'splash' && !pendingAuth) {
    return (
      <div className="relative h-[100dvh] max-h-[100dvh] w-full overflow-hidden bg-[#172D1F] flex flex-col justify-between select-none">
        {/* Full-bleed sunrise over green mountains with cross on the left */}
        <div aria-hidden="true" className="absolute inset-0">
          <ResilientImage
            src={ASSETS.splashBg}
            alt="Cruz de madeira nas montanhas verdes ao amanhecer dourado"
            fallbackGradientClass="from-[#7A6238] via-[#4D5D3C] to-[#172D1F]"
            className="w-full h-full object-cover object-[50%_54%]"
          />
          {/* Warm golden-amber upper sky glaze so luminous white dove & cream title shine clearly */}
          <div className="absolute inset-x-0 top-0 h-[48%] bg-gradient-to-b from-[#45351D]/62 via-[#775B30]/34 to-transparent" />
          {/* Protective dark-forest scrim at the bottom for crisp buttons & white verse */}
          <div className="absolute inset-x-0 bottom-0 h-[50%] bg-gradient-to-t from-[#122419] via-[#173020]/78 via-48% to-transparent" />
        </div>

        {/* Bottom layered green and gold organic waves */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[clamp(56px,11dvh,102px)] z-[5]"
        >
          <BottomOrganicWaves />
        </div>

        {/* Discreet top-right Install button without breaking 100dvh spacing */}
        <div className="relative z-20 w-full max-w-md mx-auto px-4 pt-[max(0.65rem,env(safe-area-inset-top))] flex justify-end shrink-0">
          <PWAInstallButton variant="splash" />
        </div>

        {/* Main centered mobile-first column sized with dvh/clamp so nothing ever clips */}
        <div className="relative z-10 flex-1 min-h-0 w-full max-w-md mx-auto px-6 flex flex-col justify-between pt-[clamp(0.15rem,1.2dvh,0.9rem)] pb-[max(0.85rem,calc(env(safe-area-inset-bottom)+0.75rem))] [@media(min-height:760px)]:pb-9">
          {/* Upper Hero: Prominent glowing white dove with olive branch + "Paz com Deus" + subtitle */}
          <header className="flex flex-col items-center text-center animate-fade-in">
            <div className="relative flex items-center justify-center mb-[clamp(0.15rem,0.8dvh,0.4rem)]">
              <div
                aria-hidden="true"
                className="absolute inset-0 scale-125 rounded-full bg-[#FBE2A4]/32 blur-xl pointer-events-none"
              />
              <DoveWithOliveBranch className="relative h-[clamp(46px,8.5dvh,78px)] w-auto drop-shadow-[0_4px_14px_rgba(32,20,6,0.45)]" />
            </div>

            <h1 className="font-serif italic text-[#FFFDF7] [text-shadow:0_2px_14px_rgba(36,22,8,0.62),0_0_28px_rgba(220,170,82,0.52)]">
              <span className="inline-flex items-baseline justify-center">
                <span className="text-[clamp(3.15rem,min(19.5vw,9.4dvh),5.35rem)] font-semibold leading-[0.83] tracking-[-0.02em]">
                  Paz
                </span>
                <span className="text-[clamp(1.55rem,min(9.5vw,4.5dvh),2.55rem)] font-medium leading-none ml-1.5 -translate-y-[0.26em] text-[#FFF8E8]">
                  com
                </span>
              </span>
              <span className="block text-[clamp(3.25rem,min(20vw,9.6dvh),5.5rem)] font-semibold leading-[0.85] tracking-[-0.02em] mt-0.5">
                Deus
              </span>
            </h1>

            <p className="mt-[clamp(0.35rem,1.4dvh,0.9rem)] text-[clamp(0.85rem,2.1dvh,1.02rem)] font-medium leading-[1.32] text-[#FBF5E6] max-w-[265px] [text-shadow:0_1px_10px_rgba(20,14,5,0.72)]">
              Fé, oração e esperança
              <span className="block">todos os dias.</span>
            </p>
          </header>

          {/* Open scenic middle space revealing the wooden cross & rising sun */}
          <div className="flex-1 min-h-[16px]" />

          {/* Lower Action Area: Entrar + Criar minha conta + Salmos 37:5 */}
          <footer className="w-full max-w-[330px] mx-auto flex flex-col items-center shrink-0">
            <button
              type="button"
              onClick={() => goToLogin(false)}
              className="w-full h-[clamp(44px,6.3dvh,52px)] px-6 rounded-full bg-gradient-to-b from-[#2A5338] to-[#1A3724] hover:from-[#305E40] hover:to-[#1E402A] active:scale-[0.99] text-white font-semibold text-[clamp(0.94rem,2.2dvh,1rem)] tracking-[0.01em] border border-[#D4B06A]/45 shadow-[0_10px_24px_rgba(10,22,14,0.48)] transition-all"
            >
              Entrar
            </button>

            <button
              type="button"
              onClick={goToRegister}
              className="mt-[clamp(0.45rem,1.4dvh,0.8rem)] w-full h-[clamp(44px,6.3dvh,52px)] px-6 rounded-full bg-[#14291B]/45 hover:bg-[#1A3523]/65 active:scale-[0.99] text-white font-semibold text-[clamp(0.92rem,2.15dvh,0.98rem)] border border-white/75 shadow-[0_6px_18px_rgba(10,22,14,0.32)] backdrop-blur-xs transition-all"
            >
              Criar minha conta
            </button>

            <blockquote className="mt-[clamp(0.5rem,1.8dvh,1.25rem)] text-center text-white/95 font-serif italic text-[clamp(0.84rem,2.05dvh,1rem)] leading-snug max-w-[295px] [text-shadow:0_1px_10px_rgba(0,0,0,0.58)]">
              “Entrega o teu caminho ao Senhor, confia nEle, e o mais Ele fará.”
              <footer className="not-italic font-sans font-medium text-[clamp(0.72rem,1.65dvh,0.8125rem)] text-white/88 mt-0.5">
                (Salmos 37:5)
              </footer>
            </blockquote>
          </footer>
        </div>
      </div>
    );
  }

  // Cohesive interactive sub-views (Entrar, Criar minha conta, Redefinir senha, Lembrete pós-cadastro)
  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden overflow-y-auto bg-[#172D1F] flex items-center justify-center px-4 py-6 sm:py-10">
      {/* Cohesive sunrise-over-mountains atmospheric backdrop */}
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none">
        <ResilientImage
          src={ASSETS.splashBg}
          alt="Montanhas verdes ao amanhecer"
          fallbackGradientClass="from-[#2E4C37] via-[#1F3827] to-[#122217]"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#1A3122]/75 via-[#172C1E]/82 to-[#112016]/94 backdrop-blur-[2px]" />
      </div>

      <div className="relative z-10 w-full max-w-md bg-[#FAF8F4]/98 rounded-3xl border border-[#E5DEC9] p-6 sm:p-8 shadow-[0_22px_56px_rgba(10,22,14,0.48)] animate-fade-in">
        {!pendingAuth && (
          <div className="mb-4 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={goToSplash}
              className="inline-flex items-center gap-1.5 min-h-[40px] -ml-1.5 px-2.5 rounded-full text-xs font-semibold text-[#22402C] hover:bg-[#EFECE3] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Voltar</span>
            </button>
            <span className="font-serif italic text-base font-semibold text-[#38200D]">
              Paz com Deus
            </span>
          </div>
        )}

        {pendingAuth ? (
          <div className="space-y-6 animate-fade-in">
            <div className="rounded-2xl bg-[#E8F0E8] border border-[#C6DAC7] p-5 flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-[#22402C] shrink-0 mt-0.5" />
              <div>
                <h1 className="font-serif text-2xl font-semibold text-[#22402C] leading-snug">
                  Acesso liberado. Bem-vinda à sua jornada de 21 dias.
                </h1>
                <p className="text-xs text-[#2E261E] mt-1.5 leading-relaxed">
                  Seu devocional <strong>Encontrando a Paz com Deus</strong> já está pronto para você.
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[#EAE4D9] p-5 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#22402C]/10 text-[#22402C] flex items-center justify-center shrink-0">
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-serif text-lg font-semibold text-[#2E261E]">
                    Deseja receber um lembrete diário?
                  </h2>
                  <p className="text-xs text-[#6B655D] mt-1 leading-relaxed">
                    Podemos enviar um aviso gentil todos os dias para você reservar seu momento com Deus. Sugerimos às 07:00, ou escolha o melhor horário para sua rotina.
                  </p>
                </div>
              </div>

              <div>
                <label
                  htmlFor="onboarding-reminder-time"
                  className="block text-xs font-semibold text-[#2E261E] mb-1.5"
                >
                  Horário sugerido
                </label>
                <input
                  id="onboarding-reminder-time"
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] border border-[#E2DDD2] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
                />
              </div>

              {reminderNotice && (
                <p className="text-xs text-[#6B4F23] bg-[#FDF6E8] border border-[#EADBC2] rounded-xl px-3 py-2.5 leading-relaxed">
                  {reminderNotice}
                </p>
              )}

              <div className="space-y-2.5 pt-1">
                {!reminderNotice ? (
                  <button
                    type="button"
                    disabled={requestingNotification}
                    onClick={handleActivateReminder}
                    className="w-full h-12 rounded-full bg-[#22402C] hover:bg-[#193020] text-white font-medium text-sm transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-4 h-4 text-[#E8CFA1]" />
                    <span>
                      {requestingNotification ? 'Solicitando permissão...' : 'Ativar lembrete agora'}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSkipReminder}
                    className="w-full h-12 rounded-full bg-[#22402C] hover:bg-[#193020] text-white font-medium text-sm transition-colors"
                  >
                    Entrar no aplicativo
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleSkipReminder}
                  className="w-full h-11 rounded-full border border-[#D8D0C3] bg-white hover:bg-[#F4EFE4] text-[#2E261E] text-sm font-medium transition-colors"
                >
                  Deixar para depois
                </button>
              </div>
            </div>
          </div>
        ) : viewMode === 'login' && forgotMode ? (
          <>
            <h1 className="font-serif text-3xl font-semibold text-[#2E261E]">
              Redefinir senha
            </h1>
            <p className="text-sm text-[#6B655D] mt-1 leading-relaxed">
              Informe o e-mail cadastrado neste aparelho e crie uma nova senha para entrar imediatamente.
            </p>

            <form onSubmit={handleResetPasswordSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="forgot-email" className="block text-xs font-semibold text-[#2E261E] mb-1.5">
                  E-mail cadastrado
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#6B655D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="forgot-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seu@email.com"
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border border-[#E2DDD2] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="forgot-new-password" className="block text-xs font-semibold text-[#2E261E] mb-1.5">
                  Nova senha
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#6B655D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="forgot-new-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="w-full h-11 pl-10 pr-11 rounded-xl bg-white border border-[#E2DDD2] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-[#6B655D]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="forgot-confirm-password" className="block text-xs font-semibold text-[#2E261E] mb-1.5">
                  Confirmar nova senha
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#6B655D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="forgot-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repita a nova senha"
                    className="w-full h-11 pl-10 pr-11 rounded-xl bg-white border border-[#E2DDD2] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((v) => !v)}
                    aria-label={showConfirmPassword ? 'Ocultar confirmação' : 'Mostrar confirmação'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-[#6B655D]"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="text-xs text-[#9E352B] bg-[#FDF2F2] border border-[#F2D0CD] rounded-xl px-3.5 py-2.5 space-y-2"
                >
                  <p>{error}</p>
                  <button
                    type="button"
                    onClick={goToRegister}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#22402C] underline"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Criar meu acesso agora</span>
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-full bg-[#22402C] hover:bg-[#193020] text-white font-medium text-sm transition-colors disabled:opacity-60"
              >
                {loading ? 'Salvando...' : 'Salvar nova senha e entrar'}
              </button>

              <button
                type="button"
                onClick={() => goToLogin(false)}
                className="w-full h-11 rounded-full border border-[#D8D0C3] bg-white hover:bg-[#F4EFE4] text-[#2E261E] text-sm font-medium transition-colors"
              >
                Voltar para entrar
              </button>
            </form>
          </>
        ) : viewMode === 'login' ? (
          <>
            <h1 className="font-serif text-3xl font-semibold text-[#2E261E]">
              Bem-vinda de volta
            </h1>
            <p className="text-sm text-[#6B655D] mt-1 leading-relaxed">
              Use o mesmo e-mail da compra. Se é sua primeira vez neste aparelho, toque em Criar meu acesso.
            </p>

            <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-xs font-semibold text-[#2E261E] mb-1.5">
                  E-mail da compra
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#6B655D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seu@email.com"
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border border-[#E2DDD2] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-semibold text-[#2E261E] mb-1.5">
                  Senha
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#6B655D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-11 pl-10 pr-11 rounded-xl bg-white border border-[#E2DDD2] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-[#6B655D] hover:text-[#2E261E]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 text-xs">
                <label className="inline-flex items-center gap-2 text-[#2E261E] cursor-pointer select-none min-h-[36px]">
                  <input
                    type="checkbox"
                    checked={keepSignedIn}
                    onChange={(e) => setKeepSignedIn(e.target.checked)}
                    className="w-4 h-4 rounded border-[#C8C0B2] text-[#22402C] accent-[#22402C]"
                  />
                  <span>Manter conectada</span>
                </label>
                <button
                  type="button"
                  onClick={() => goToLogin(true)}
                  className="font-medium text-[#22402C] hover:underline py-1.5"
                >
                  Esqueci minha senha
                </button>
              </div>

              {error && (
                <p
                  role="alert"
                  className="text-xs text-[#9E352B] bg-[#FDF2F2] border border-[#F2D0CD] rounded-xl px-3.5 py-2.5 leading-relaxed"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-full bg-[#22402C] hover:bg-[#193020] text-white font-semibold text-sm transition-colors disabled:opacity-60"
              >
                {loading ? 'Entrando...' : 'Entrar'}
              </button>
            </form>

            <div className="mt-4 pt-4 border-t border-[#EAE4D9]">
              <button
                type="button"
                onClick={goToRegister}
                className="w-full min-h-[50px] px-4 py-3 rounded-full border-2 border-[#22402C] bg-white hover:bg-[#F3EFE6] text-[#22402C] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors shadow-2xs"
              >
                <UserPlus className="w-4 h-4 shrink-0" />
                <span>Primeira vez aqui? Criar meu acesso</span>
              </button>
            </div>
          </>
        ) : (
          <>
            <h1 className="font-serif text-3xl font-semibold text-[#2E261E]">
              Parabéns pela sua compra!
            </h1>
            <p className="text-sm text-[#2E261E] font-medium mt-1.5">
              Seu acesso ao aplicativo Encontrando a Paz com Deus acabou de ser liberado.
            </p>
            <p className="text-xs text-[#6B655D] mt-1 leading-relaxed">
              Para começar sua jornada neste aparelho, informe seu nome, o mesmo e-mail usado na compra, crie sua senha e toque em “Liberar meu acesso”.
            </p>

            <form onSubmit={handleRegisterSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="reg-name" className="block text-xs font-semibold text-[#2E261E] mb-1.5">
                  Nome
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#6B655D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="reg-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Seu nome"
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border border-[#E2DDD2] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-email" className="block text-xs font-semibold text-[#2E261E] mb-1.5">
                  E-mail da compra
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#6B655D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="reg-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seu@email.com"
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border border-[#E2DDD2] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-password" className="block text-xs font-semibold text-[#2E261E] mb-1.5">
                  Criar senha
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#6B655D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="w-full h-11 pl-10 pr-11 rounded-xl bg-white border border-[#E2DDD2] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-[#6B655D]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="reg-confirm-password" className="block text-xs font-semibold text-[#2E261E] mb-1.5">
                  Confirmar senha
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#6B655D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="reg-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repita sua senha"
                    className="w-full h-11 pl-10 pr-11 rounded-xl bg-white border border-[#E2DDD2] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((v) => !v)}
                    aria-label={showConfirmPassword ? 'Ocultar confirmação de senha' : 'Mostrar confirmação de senha'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-[#6B655D]"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className={`rounded-2xl px-4 py-3 text-xs space-y-3 leading-relaxed ${
                    duplicateEmailNotice
                      ? 'bg-[#FDF6E8] border border-[#E5D7B8] text-[#5B421C]'
                      : 'bg-[#FDF2F2] border border-[#F2D0CD] text-[#9E352B]'
                  }`}
                >
                  <p className="font-medium">{error}</p>
                  {duplicateEmailNotice && (
                    <div className="flex flex-col sm:flex-row gap-2">
                      <button
                        type="button"
                        onClick={() => goToLogin(false)}
                        className="flex-1 h-10 px-3 rounded-full bg-[#22402C] hover:bg-[#193020] text-white font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                        <span>Ir para entrada</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => goToLogin(true)}
                        className="flex-1 h-10 px-3 rounded-full border border-[#C7B48A] bg-white hover:bg-[#FAF8F4] text-[#2E261E] font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                        <span>Esqueci minha senha</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-full bg-[#22402C] hover:bg-[#193020] text-white font-semibold text-sm transition-colors disabled:opacity-60"
              >
                {loading ? 'Liberando...' : 'Liberar meu acesso'}
              </button>
            </form>

            {hasLocalAccount && (
              <div className="mt-4 pt-4 border-t border-[#EAE4D9]">
                <button
                  type="button"
                  onClick={() => goToLogin(false)}
                  className="w-full h-11 rounded-full border border-[#D8D0C3] bg-white hover:bg-[#F4EFE4] text-[#2E261E] font-medium text-sm transition-colors"
                >
                  Já tenho acesso · Ir para entrada
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
