import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { DoveEmblem } from '../components/BrandIcons';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { ASSETS } from '../data/content';
import { storageService } from '../services/storageService';
import type { ScreenId, UserAccessStatus, UserProfile } from '../types/app';

export type AuthViewMode = 'splash' | 'login' | 'register' | 'reset-password';

interface AuthScreensProps {
  mode: AuthViewMode;
  onNavigate: (screen: ScreenId) => void;
  onAuthenticated: (user: UserProfile, access: UserAccessStatus) => void;
  onPasswordUpdated?: () => void;
}

const SPIRITUAL_GOALS = [
  'Fortalecer minha fé e oração',
  'Encontrar paz para a ansiedade',
  'Estudar a Bíblia diariamente',
  'Orar pela minha família',
];

export const AuthScreens: React.FC<AuthScreensProps> = ({
  mode,
  onNavigate,
  onAuthenticated,
  onPasswordUpdated,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [goal, setGoal] = useState(SPIRITUAL_GOALS[0]);
  const [keepSignedIn, setKeepSignedIn] = useState(() => storageService.getKeepSignedIn());
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [resetEmailSent, setResetEmailSent] = useState(false);
  const [signupConfirmationEmail, setSignupConfirmationEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const resetFeedback = () => {
    setError(null);
    setSuccessMsg(null);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetFeedback();
    if (!email.trim() || !password) {
      setError('Preencha seu e-mail e senha para entrar.');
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
    if (!name.trim() || !email.trim()) {
      setError('Informe seu nome e um e-mail válido.');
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
        spiritualGoal: goal,
      });

      if (result.needsEmailConfirmation || !result.user) {
        setSignupConfirmationEmail(email.trim());
        setPassword('');
        setConfirmPassword('');
        return;
      }

      onAuthenticated(result.user, result.access);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Não foi possível concluir o cadastro.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetFeedback();
    if (!email.trim()) {
      setError('Informe o e-mail da sua conta.');
      return;
    }
    setLoading(true);
    try {
      await storageService.sendPasswordReset(email.trim());
      setResetEmailSent(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Não foi possível enviar o e-mail.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetFeedback();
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
      await storageService.updatePassword(password);
      setSuccessMsg('Senha atualizada com sucesso!');
      setPassword('');
      setConfirmPassword('');
      window.setTimeout(() => {
        onPasswordUpdated?.();
      }, 1000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Não foi possível atualizar sua senha.');
    } finally {
      setLoading(false);
    }
  };

  if (mode === 'splash') {
    return (
      <div className="min-h-screen w-full relative flex flex-col justify-between overflow-hidden bg-[#22402C]">
        {/* Full-bleed atmospheric sunrise cross photograph */}
        <img
          src={ASSETS.splashBg}
          alt="Cruz no alto da montanha ao nascer do sol"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[36%] bg-gradient-to-b from-[#F4EDE0]/55 via-[#F4EDE0]/20 to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[40%] bg-gradient-to-t from-[#193221]/88 via-[#203D29]/45 to-transparent"
        />

        <svg
          viewBox="0 0 430 190"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute bottom-0 inset-x-0 w-full h-40 pointer-events-none opacity-90"
        >
          <path
            d="M0 78 C115 24, 240 128, 430 46 L430 190 L0 190 Z"
            fill="#3C5B42"
            fillOpacity="0.48"
          />
          <path
            d="M0 105 C140 156, 290 46, 430 102 L430 190 L0 190 Z"
            fill="#22402C"
            fillOpacity="0.86"
          />
        </svg>

        <div className="absolute top-4 right-4 z-20">
          <PWAInstallButton compact />
        </div>

        {/* Top Logo Lockup */}
        <header className="relative z-10 flex flex-col items-center text-center pt-12 sm:pt-14 px-6">
          <div className="pl-16 mb-0.5">
            <DoveEmblem className="w-12 h-12 drop-shadow-xs" color="#FFFFFF" />
          </div>
          <div className="select-none">
            <div className="flex items-baseline justify-center gap-2">
              <span className="font-serif italic font-semibold text-[64px] sm:text-[74px] text-[#3E2414] tracking-tight leading-none">
                Paz
              </span>
              <span className="font-serif italic font-medium text-[38px] sm:text-[44px] text-[#4C2D19] leading-none">
                com
              </span>
            </div>
            <div className="font-serif italic font-semibold text-[64px] sm:text-[74px] text-[#3E2414] tracking-tight leading-[0.86] mt-0.5">
              Deus
            </div>
          </div>
          <p className="mt-5 pl-14 sm:pl-16 text-[15px] sm:text-base font-medium text-[#2A1E15] max-w-[260px] leading-snug">
            Fé, oração e esperança
            <span className="block">todos os dias.</span>
          </p>
        </header>

        {/* Bottom CTA & Scripture */}
        <main className="relative z-10 w-full max-w-sm mx-auto px-6 pb-8 pt-6 flex flex-col items-center">
          <div className="w-full space-y-3">
            <button
              type="button"
              onClick={() => {
                setForgotMode(false);
                resetFeedback();
                onNavigate('login');
              }}
              className="w-full h-12 rounded-full bg-[#22402C] hover:bg-[#193020] border border-[#456D52]/70 active:scale-[0.99] text-white font-medium text-[15px] shadow-lg shadow-black/25 transition-all flex items-center justify-center"
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => {
                setSignupConfirmationEmail(null);
                resetFeedback();
                onNavigate('register');
              }}
              className="w-full h-12 rounded-full border border-white/80 bg-[#1B3323]/45 hover:bg-[#1B3323]/70 active:scale-[0.99] text-white font-medium text-[15px] backdrop-blur-xs transition-all flex items-center justify-center"
            >
              Criar minha conta
            </button>
          </div>

          <p className="mt-5 text-center text-[13px] text-white/95 leading-relaxed max-w-[300px] font-serif italic">
            “Entrega o teu caminho ao Senhor,
            <span className="block">confia nEle, e o mais Ele fará.”</span>
            <span className="block not-italic font-sans text-[11px] text-white/85 mt-0.5">
              (Salmos 37:5)
            </span>
          </p>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#F7F4EE] grid grid-cols-1 lg:grid-cols-2">
      {/* Visual Side Panel (Desktop) / Compact Header Banner (Mobile) */}
      <div className="relative h-52 lg:h-auto lg:min-h-screen overflow-hidden bg-[#22402C]">
        <img
          src={ASSETS.splashBg}
          alt="Cruz nas montanhas ao amanhecer"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#193020]/90 via-[#193020]/45 to-[#F5EFE4]/40"
        />
        {mode !== 'reset-password' && (
          <button
            type="button"
            onClick={() => {
              if (forgotMode) {
                setForgotMode(false);
                setResetEmailSent(false);
                resetFeedback();
              } else {
                onNavigate('splash');
              }
            }}
            aria-label="Voltar"
            className="absolute top-4 left-4 z-10 w-11 h-11 rounded-full bg-white/85 backdrop-blur-xs text-[#2E261E] flex items-center justify-center shadow-sm hover:bg-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}

        <div className="absolute bottom-5 left-6 right-6 lg:bottom-12 lg:left-12 lg:right-12 text-white">
          <div className="flex items-center gap-2 mb-2">
            <DoveEmblem className="w-8 h-8" color="#FAF8F4" />
            <span className="font-serif italic text-3xl lg:text-4xl font-semibold">
              Paz com Deus
            </span>
          </div>
          <p className="text-sm lg:text-base text-white/90 max-w-md leading-relaxed">
            “Porque eu bem sei os planos que tenho para vós, diz o Senhor, planos de paz e não de mal.”
            <span className="block text-xs text-white/75 mt-1">Jeremias 29:11</span>
          </p>
        </div>
      </div>

      {/* Form Panel */}
      <div className="flex items-center justify-center px-5 py-8 sm:px-10 lg:px-16">
        <div className="w-full max-w-md bg-white rounded-3xl border border-[#EAE4D9] p-6 sm:p-8 shadow-[0_4px_24px_rgba(34,64,44,0.06)]">
          {mode === 'reset-password' ? (
            <>
              <h1 className="font-serif text-3xl font-semibold text-[#2E261E]">
                Criar nova senha
              </h1>
              <p className="text-sm text-[#6B655D] mt-1">
                Defina uma nova senha segura para acessar sua conta Paz com Deus.
              </p>

              <form onSubmit={handleUpdatePasswordSubmit} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="reset-password" className="block text-xs font-semibold text-[#2E261E] mb-1.5">
                    Nova senha
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#6B655D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="reset-password"
                      type={showPassword ? 'text' : 'password'}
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
                  <label htmlFor="reset-confirm" className="block text-xs font-semibold text-[#2E261E] mb-1.5">
                    Confirmar nova senha
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#6B655D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="reset-confirm"
                      type={showConfirmPassword ? 'text' : 'password'}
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
                  <p role="alert" className="text-xs text-[#9E352B] bg-[#FDF2F2] border border-[#F2D0CD] rounded-xl px-3 py-2">
                    {error}
                  </p>
                )}

                {successMsg && (
                  <p className="text-xs text-[#22402C] bg-[#E8F0E8] border border-[#C6DAC7] rounded-xl px-3 py-2">
                    {successMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 rounded-full bg-[#22402C] hover:bg-[#193020] text-white font-medium text-sm transition-colors disabled:opacity-60"
                >
                  {loading ? 'Salvando...' : 'Salvar nova senha'}
                </button>
              </form>
            </>
          ) : mode === 'login' && forgotMode ? (
            <>
              <h1 className="font-serif text-3xl font-semibold text-[#2E261E]">
                Recuperar senha
              </h1>
              <p className="text-sm text-[#6B655D] mt-1">
                Informe seu e-mail cadastrado para receber o link de redefinição.
              </p>

              {resetEmailSent ? (
                <div className="mt-6 space-y-4">
                  <div className="rounded-2xl bg-[#E8F0E8] border border-[#C6DAC7] p-4 flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#22402C] shrink-0 mt-0.5" />
                    <div className="text-sm text-[#22402C]">
                      <p className="font-semibold">E-mail de recuperação enviado!</p>
                      <p className="text-xs mt-1 leading-relaxed">
                        Verifique a caixa de entrada de <strong>{email}</strong> e siga o link para criar uma nova senha.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotMode(false);
                      setResetEmailSent(false);
                      resetFeedback();
                    }}
                    className="w-full h-12 rounded-full bg-[#22402C] hover:bg-[#193020] text-white font-medium text-sm transition-colors"
                  >
                    Voltar para o login
                  </button>
                </div>
              ) : (
                <form onSubmit={handleForgotSubmit} className="mt-6 space-y-4">
                  <div>
                    <label htmlFor="forgot-email" className="block text-xs font-semibold text-[#2E261E] mb-1.5">
                      E-mail
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#6B655D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="forgot-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="seu@email.com"
                        className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#FAF8F4] border border-[#E2DDD2] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
                      />
                    </div>
                  </div>

                  {error && (
                    <p role="alert" className="text-xs text-[#9E352B] bg-[#FDF2F2] border border-[#F2D0CD] rounded-xl px-3 py-2">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 rounded-full bg-[#22402C] hover:bg-[#193020] text-white font-medium text-sm transition-colors disabled:opacity-60"
                  >
                    {loading ? 'Enviando...' : 'Enviar link de recuperação'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setForgotMode(false);
                      resetFeedback();
                    }}
                    className="w-full h-11 rounded-full border border-[#D8D0C3] bg-white hover:bg-[#F4EFE4] text-[#2E261E] text-sm font-medium transition-colors"
                  >
                    Voltar para o login
                  </button>
                </form>
              )}
            </>
          ) : mode === 'login' ? (
            <>
              <h1 className="font-serif text-3xl font-semibold text-[#2E261E]">
                Bem-vindo de volta
              </h1>
              <p className="text-sm text-[#6B655D] mt-1">
                Entre para continuar sua jornada diária de fé e oração.
              </p>

              <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="login-email" className="block text-xs font-semibold text-[#2E261E] mb-1.5">
                    E-mail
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
                    <span>Manter conectado</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotMode(true);
                      setResetEmailSent(false);
                      resetFeedback();
                    }}
                    className="font-medium text-[#22402C] hover:underline py-1.5"
                  >
                    Esqueci minha senha
                  </button>
                </div>

                {error && (
                  <p role="alert" className="text-xs text-[#9E352B] bg-[#FDF2F2] border border-[#F2D0CD] rounded-xl px-3 py-2">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 rounded-full bg-[#22402C] hover:bg-[#193020] text-white font-medium text-sm transition-colors disabled:opacity-60"
                >
                  {loading ? 'Entrando...' : 'Entrar'}
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-[#6B655D]">
                Ainda não tem conta?{' '}
                <button
                  type="button"
                  onClick={() => {
                    resetFeedback();
                    setSignupConfirmationEmail(null);
                    onNavigate('register');
                  }}
                  className="font-semibold text-[#22402C] hover:underline"
                >
                  Criar minha conta
                </button>
              </p>
            </>
          ) : signupConfirmationEmail ? (
            <div className="space-y-5">
              <div className="rounded-2xl bg-[#E8F0E8] border border-[#C6DAC7] p-5 flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-[#22402C] shrink-0 mt-0.5" />
                <div>
                  <h1 className="font-serif text-2xl font-semibold text-[#22402C]">
                    Confirme seu e-mail
                  </h1>
                  <p className="text-sm text-[#2E261E] mt-1.5 leading-relaxed">
                    Enviamos um link de confirmação para{' '}
                    <strong>{signupConfirmationEmail}</strong>. Confirme seu cadastro e depois faça login para continuar.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSignupConfirmationEmail(null);
                  setForgotMode(false);
                  onNavigate('login');
                }}
                className="w-full h-12 rounded-full bg-[#22402C] hover:bg-[#193020] text-white font-medium text-sm transition-colors"
              >
                Ir para o login
              </button>
            </div>
          ) : (
            <>
              <h1 className="font-serif text-3xl font-semibold text-[#2E261E]">
                Criar minha conta
              </h1>
              <p className="text-sm text-[#6B655D] mt-1">
                Comece hoje sua caminhada com devocionais, orações e estudos bíblicos.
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
                      placeholder="Seu nome completo"
                      className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#FAF8F4] border border-[#E2DDD2] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-email" className="block text-xs font-semibold text-[#2E261E] mb-1.5">
                    E-mail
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

                <div>
                  <label htmlFor="reg-goal" className="block text-xs font-semibold text-[#2E261E] mb-1.5">
                    Objetivo espiritual principal
                  </label>
                  <select
                    id="reg-goal"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] border border-[#E2DDD2] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
                  >
                    {SPIRITUAL_GOALS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                {error && (
                  <p role="alert" className="text-xs text-[#9E352B] bg-[#FDF2F2] border border-[#F2D0CD] rounded-xl px-3 py-2">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 rounded-full bg-[#22402C] hover:bg-[#193020] text-white font-medium text-sm transition-colors disabled:opacity-60"
                >
                  {loading ? 'Criando conta...' : 'Criar minha conta'}
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-[#6B655D]">
                Já tem uma conta?{' '}
                <button
                  type="button"
                  onClick={() => {
                    resetFeedback();
                    setForgotMode(false);
                    onNavigate('login');
                  }}
                  className="font-semibold text-[#22402C] hover:underline"
                >
                  Entrar
                </button>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
