import React, { useState } from 'react';
import { KeyRound, LogOut, RefreshCw, ShieldCheck } from 'lucide-react';
import { DoveEmblem } from '../components/BrandIcons';
import { ASSETS } from '../data/content';
import { storageService } from '../services/storageService';
import type { UserProfile } from '../types/app';

interface AccessActivationScreenProps {
  user: UserProfile;
  onAccessGranted: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

export const AccessActivationScreen: React.FC<AccessActivationScreenProps> = ({
  user,
  onAccessGranted,
  onSignOut,
}) => {
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const cloudReady = storageService.isCloudEnabled();

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (!code.trim()) {
      setError('Digite o código único recebido após sua compra.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await storageService.redeemActivationCode(code);
      if (!res.ok) {
        setError(res.error || 'Não foi possível validar o código.');
        return;
      }
      await onAccessGranted();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao ativar código.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyApproval = async () => {
    setError(null);
    setInfo(null);
    setChecking(true);
    try {
      if (!cloudReady) {
        setInfo(
          'Conecte seu projeto Supabase (VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY) para verificar a liberação administrativa.'
        );
        return;
      }
      const status = await storageService.getAccessStatus(user.id);
      if (status.hasAccess) {
        await onAccessGranted();
      } else {
        setInfo(
          'Seu acesso ainda está aguardando aprovação administrativa ou ativação por código.'
        );
      }
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F4EE] grid grid-cols-1 lg:grid-cols-2">
      <div className="relative h-48 lg:h-auto lg:min-h-screen overflow-hidden bg-[#22402C]">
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
        <div className="absolute bottom-5 left-6 right-6 lg:bottom-12 lg:left-12 lg:right-12 text-white">
          <div className="flex items-center gap-2 mb-2">
            <DoveEmblem className="w-8 h-8" color="#FAF8F4" />
            <span className="font-serif italic text-3xl lg:text-4xl font-semibold">
              Paz com Deus
            </span>
          </div>
          <p className="text-sm lg:text-base text-white/90 max-w-md leading-relaxed">
            Acesso vitalício para sua caminhada diária de fé, oração e esperança.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-8 sm:px-10 lg:px-16">
        <div className="w-full max-w-md bg-white rounded-3xl border border-[#EAE4D9] p-6 sm:p-8 shadow-[0_4px_24px_rgba(34,64,44,0.06)] space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#F4EFE4] text-[#22402C] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B655D] hover:text-[#9E352B] px-3 py-2 rounded-full hover:bg-[#FAF8F4] transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sair da conta</span>
            </button>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#22402C]">
              Ativação necessária
            </p>
            <h1 className="font-serif text-3xl font-semibold text-[#2E261E] mt-1">
              Olá, {user.name.split(' ')[0]}
            </h1>
            <p className="text-sm text-[#6B655D] mt-1.5 leading-relaxed">
              Sua conta (<strong>{user.email}</strong>) foi criada, mas o acesso vitalício ainda precisa ser ativado com seu código de compra da Kiwify ou liberado pela administração.
            </p>
          </div>

          {!cloudReady && (
            <div className="rounded-2xl bg-[#FAF8F4] border border-[#E5DEC9] p-3.5 text-xs text-[#4A433B] leading-relaxed">
              Para validar códigos únicos e aprovações com segurança no servidor, configure as variáveis{' '}
              <code className="font-mono text-[#22402C]">VITE_SUPABASE_URL</code> e{' '}
              <code className="font-mono text-[#22402C]">VITE_SUPABASE_ANON_KEY</code> e execute{' '}
              <code className="font-mono text-[#22402C]">supabase/schema.sql</code>.
            </div>
          )}

          <form onSubmit={handleRedeem} className="space-y-3.5">
            <div>
              <label
                htmlFor="activation-code"
                className="block text-xs font-semibold text-[#2E261E] mb-1.5"
              >
                Código único de ativação
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#6B655D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="activation-code"
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="EX.: PAZ-2026-ABCD"
                  className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#FAF8F4] border border-[#E2DDD2] text-sm text-[#2E261E] uppercase tracking-wider focus:outline-none focus:border-[#22402C]"
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="text-xs text-[#9E352B] bg-[#FDF2F2] border border-[#F2D0CD] rounded-xl px-3 py-2">
                {error}
              </p>
            )}

            {info && (
              <p className="text-xs text-[#22402C] bg-[#F4EFE4] border border-[#E5DEC9] rounded-xl px-3 py-2">
                {info}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-full bg-[#22402C] hover:bg-[#193020] text-white font-medium text-sm transition-colors disabled:opacity-60"
            >
              {submitting ? 'Validando código...' : 'Ativar acesso vitalício'}
            </button>
          </form>

          <button
            type="button"
            disabled={checking}
            onClick={() => void handleVerifyApproval()}
            className="w-full h-11 rounded-full border border-[#D8D0C3] bg-[#FAF8F4] hover:bg-[#F4EFE4] text-[#2E261E] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
            <span>{checking ? 'Verificando...' : 'Já fui liberado — verificar acesso'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
