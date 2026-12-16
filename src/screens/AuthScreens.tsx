import React, { useEffect, useState } from 'react';
import {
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
import { DiscreteCrossIcon, DoveEmblem } from '../components/BrandIcons';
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

export const AuthScreens: React.FC<AuthScreensProps> = ({
  mode,
  hasLocalAccount,
  onAuthenticated,
}) => {
  const [viewMode, setViewMode] = useState<'login' | 'register'>(() => {
    if (mode === 'register' || !hasLocalAccount) return 'register';
    return 'login';
  });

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

  useEffect(() => {
    if (!hasLocalAccount) {
      setViewMode('register');
      setForgotMode(false);
    } else if (mode === 'login') {
      setViewMode('login');
    }
  }, [mode, hasLocalAccount]);

  const resetFeedback = () => {
    setError(null);
    setDuplicateEmailNotice(false);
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

  return (
    <div className="min-h-screen w-full bg-[#F7F4EE] grid grid-cols-1 lg:grid-cols-2">
      {/* Visual Side Panel (Desktop) / Compact Header Banner (Mobile) */}
      <div className="relative h-56 lg:h-auto lg:min-h-screen overflow-hidden bg-[#22402C]">
        <ResilientImage
          src={ASSETS.splashBg}
          alt="Cruz nas montanhas ao amanhecer"
          className="w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#15251A]/94 via-[#1E3325]/65 to-[#8E6928]/25"
        />

        <div className="absolute bottom-6 left-6 right-6 lg:bottom-12 lg:left-12 lg:right-12 text-white">
          <div className="flex items-center gap-2.5 mb-2">
            <DoveEmblem className="w-8 h-8 shrink-0" color="#E8CFA1" />
            <span className="font-serif italic text-2xl sm:text-3xl lg:text-4xl font-semibold leading-tight">
              Encontrando a Paz com Deus
            </span>
          </div>
          <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#E8CFA1] font-medium mb-2">
            <DiscreteCrossIcon className="w-3.5 h-3.5 text-[#E8CFA1]" />
            <span>Fé, oração e esperança</span>
          </p>
          <p className="text-sm lg:text-base text-white/90 max-w-md leading-relaxed">
            “Porque eu bem sei os planos que tenho para vós, diz o Senhor, planos de paz e não de mal.”
            <span className="block text-xs text-white/75 mt-1">Jeremias 29:11</span>
          </p>
        </div>
      </div>

      {/* Form Panel */}
      <div className="flex items-center justify-center px-5 py-8 sm:px-10 lg:px-16 bg-gradient-to-b from-[#FBF8F1] to-[#F4EFE4]">
        <div className="w-full max-w-md bg-white rounded-3xl border border-[#E5DEC9] p-6 sm:p-8 shadow-[0_12px_36px_rgba(34,64,44,0.08)]">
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

              <div className="rounded-2xl bg-[#FAF8F4] border border-[#EAE4D9] p-5 space-y-4">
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
                    className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#E2DDD2] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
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
                      className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#FAF8F4] border border-[#E2DDD2] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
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
                      className="w-full h-11 pl-10 pr-11 rounded-xl bg-[#FAF8F4] border border-[#E2DDD2] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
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
                      className="w-full h-11 pl-10 pr-11 rounded-xl bg-[#FAF8F4] border border-[#E2DDD2] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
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
                      className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#FAF8F4] border border-[#E2DDD2] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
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
                      className="w-full h-11 pl-10 pr-11 rounded-xl bg-[#FAF8F4] border border-[#E2DDD2] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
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
                  <p role="alert" className="text-xs text-[#9E352B] bg-[#FDF2F2] border border-[#F2D0CD] rounded-xl px-3.5 py-2.5 leading-relaxed">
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

              <div className="mt-4 pt-4 border-t border-[#EFEAE0]">
                <button
                  type="button"
                  onClick={goToRegister}
                  className="w-full min-h-[50px] px-4 py-3 rounded-full border-2 border-[#22402C] bg-[#FAF8F4] hover:bg-[#EFECE4] text-[#22402C] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors shadow-2xs"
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
                      className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#FAF8F4] border border-[#E2DDD2] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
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
                      className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#FAF8F4] border border-[#E2DDD2] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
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
                      className="w-full h-11 pl-10 pr-11 rounded-xl bg-[#FAF8F4] border border-[#E2DDD2] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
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
                      className="w-full h-11 pl-10 pr-11 rounded-xl bg-[#FAF8F4] border border-[#E2DDD2] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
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
                <div className="mt-4 pt-4 border-t border-[#EFEAE0]">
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
    </div>
  );
};
