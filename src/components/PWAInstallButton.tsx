import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { PortalSheet } from './PortalSheet';

interface PWAInstallButtonProps {
  compact?: boolean;
  variant?: 'default' | 'compact' | 'splash';
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  variant,
  className = '',
}) => {
  const resolvedVariant = variant ?? (compact ? 'compact' : 'default');
  const {
    isInstallable,
    isInstalled,
    isIOS,
    isInIframe,
    install,
    requestAutoInstallWhenReady,
    cancelAutoInstall,
  } = usePWAInstall();

  const [installing, setInstalling] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [justDismissedNative, setJustDismissedNative] = useState(false);

  // Close guide automatically if app finishes installing
  useEffect(() => {
    if (isInstalled && showGuide) {
      setShowGuide(false);
    }
  }, [isInstalled, showGuide]);

  if (isInstalled) {
    if (resolvedVariant === 'compact' || resolvedVariant === 'splash') {
      return null;
    }
    return (
      <div className="inline-flex items-center gap-2 rounded-full bg-[#E8F0E8] border border-[#C6DAC7] px-4 py-2 text-xs text-[#22402C] font-semibold">
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        <span>Aplicativo instalado</span>
      </div>
    );
  }

  const handleCloseGuide = () => {
    cancelAutoInstall();
    setShowGuide(false);
  };

  const handleClick = async () => {
    setJustDismissedNative(false);

    if (isInstallable) {
      setInstalling(true);
      try {
        const outcome = await install();
        if (outcome === 'dismissed') {
          setJustDismissedNative(true);
          setShowGuide(true);
        }
      } finally {
        setInstalling(false);
      }
      return;
    }

    if (!isIOS && !isInIframe) {
      void requestAutoInstallWhenReady();
    }
    setShowGuide(true);
  };

  const buttonClasses =
    resolvedVariant === 'splash'
      ? `inline-flex items-center gap-1.5 rounded-full bg-[#162F1F]/80 hover:bg-[#1D3E29] active:scale-[0.98] border border-[#D4B06A]/60 px-3.5 py-1.5 text-xs font-semibold text-[#FFFDF7] backdrop-blur-xs shadow-[0_4px_14px_rgba(10,22,14,0.35)] transition-all whitespace-nowrap shrink-0 min-h-[36px] disabled:opacity-60 ${className}`
      : resolvedVariant === 'compact'
        ? `inline-flex items-center gap-1.5 rounded-full bg-[#22402C] hover:bg-[#193020] active:scale-[0.98] px-3.5 py-1.5 text-xs font-semibold text-white border border-[#C59B52]/35 transition-all whitespace-nowrap shrink-0 min-h-[38px] shadow-xs disabled:opacity-60 ${className}`
        : `w-full flex items-center justify-center gap-2 rounded-full bg-[#22402C] hover:bg-[#193020] active:scale-[0.99] px-5 py-3 text-sm font-semibold text-white border border-[#C59B52]/35 transition-all min-h-[48px] shadow-sm disabled:opacity-60 ${className}`;

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        disabled={installing}
        className={buttonClasses}
      >
        {isInstallable || resolvedVariant !== 'default' ? (
          <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 text-[#E8CFA1]" />
        ) : (
          <Smartphone className="w-4 h-4 shrink-0 text-[#E8CFA1]" />
        )}
        <span>{installing ? 'Instalando...' : 'Instalar aplicativo'}</span>
      </button>

      <PortalSheet
        open={showGuide}
        onClose={handleCloseGuide}
        variant="dialog"
        maxWidthClass="sm:max-w-md"
        ariaLabelledBy="pwa-install-title"
      >
        <div className="w-full p-6 text-left overflow-y-auto overscroll-contain space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 id="pwa-install-title" className="font-serif text-2xl font-semibold text-[#2E261E] leading-snug">
                {isIOS ? 'Instalar no iPhone (Safari)' : 'Instalar Encontrando a Paz com Deus'}
              </h3>
              <p className="text-xs text-[#6B655D] mt-0.5">
                Tenha o ícone do aplicativo na tela inicial do seu celular
              </p>
            </div>
            <button
              type="button"
              onClick={handleCloseGuide}
              aria-label="Fechar instruções"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#6B655D] hover:bg-[#F4EFE4] shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {isInIframe ? (
            <div className="space-y-3">
              <p className="text-sm text-[#2E261E] leading-relaxed">
                Dentro da janela de pré-visualização, o navegador bloqueia a instalação direta. Abra o aplicativo em uma aba própria para instalar em um toque:
              </p>
              <a
                href={typeof window !== 'undefined' ? window.location.href : '/'}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleCloseGuide}
                className="w-full rounded-full bg-[#22402C] py-3 px-4 text-sm font-semibold text-white hover:bg-[#193020] transition-colors min-h-[48px] flex items-center justify-center gap-2 shadow-sm"
              >
                <ExternalLink className="w-4 h-4 shrink-0" />
                <span>Abrir em nova aba para instalar</span>
              </a>
            </div>
          ) : isIOS ? (
            <div className="space-y-3">
              <p className="text-xs text-[#6B655D] leading-relaxed">
                No iPhone e iPad, a Apple permite adicionar à tela inicial em 3 toques rápidos pelo Safari:
              </p>

              <ol className="space-y-2.5">
                <li className="flex items-center gap-3.5 rounded-2xl bg-[#FAF8F4] border border-[#E6DFD1] p-3.5">
                  <div className="w-11 h-11 rounded-xl bg-[#22402C] text-[#E8CFA1] flex items-center justify-center shrink-0">
                    <Share className="w-5 h-5" />
                  </div>
                  <div className="text-sm text-[#2E261E] leading-snug">
                    <span className="font-semibold block">1. Toque em Compartilhar</span>
                    <span className="text-xs text-[#6B655D]">
                      Ícone do quadrado com seta para cima na barra do Safari
                    </span>
                  </div>
                </li>

                <li className="flex items-center gap-3.5 rounded-2xl bg-[#FAF8F4] border border-[#E6DFD1] p-3.5">
                  <div className="w-11 h-11 rounded-xl bg-[#22402C] text-[#E8CFA1] flex items-center justify-center shrink-0">
                    <PlusSquare className="w-5 h-5" />
                  </div>
                  <div className="text-sm text-[#2E261E] leading-snug">
                    <span className="font-semibold block">2. Adicionar à Tela de Início</span>
                    <span className="text-xs text-[#6B655D]">
                      Role as opções e toque em “Adicionar à Tela de Início”
                    </span>
                  </div>
                </li>

                <li className="flex items-center gap-3.5 rounded-2xl bg-[#FAF8F4] border border-[#E6DFD1] p-3.5">
                  <div className="w-11 h-11 rounded-xl bg-[#22402C] text-[#E8CFA1] flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div className="text-sm text-[#2E261E] leading-snug">
                    <span className="font-semibold block">3. Confirme em “Adicionar”</span>
                    <span className="text-xs text-[#6B655D]">
                      Toque em “Adicionar” no canto superior direito para finalizar
                    </span>
                  </div>
                </li>
              </ol>
            </div>
          ) : isInstallable ? (
            <div className="space-y-3">
              <p className="text-sm text-[#22402C] bg-[#E8F0E8] border border-[#C6DAC7] rounded-2xl p-4 leading-relaxed font-medium">
                {justDismissedNative
                  ? 'Quando quiser concluir, toque no botão abaixo para abrir a janela de instalação novamente.'
                  : 'O instalador do seu aparelho acabou de ficar pronto! Toque abaixo para instalar agora.'}
              </p>
              <button
                type="button"
                onClick={() => void handleClick()}
                className="w-full rounded-full bg-[#22402C] hover:bg-[#193020] text-white py-3 px-5 text-sm font-semibold min-h-[48px] flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <Download className="w-4 h-4 text-[#E8CFA1]" />
                <span>Instalar agora</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-[#2E261E] leading-relaxed">
                O navegador ainda está liberando o atalho automático. Aguarde alguns segundos usando o aplicativo e toque em <strong>Instalar aplicativo</strong> novamente — se preferir instalar já no Chrome:
              </p>
              <div className="flex items-center gap-3.5 rounded-2xl bg-[#FAF8F4] border border-[#E6DFD1] p-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#22402C] text-[#E8CFA1] flex items-center justify-center shrink-0">
                  <MoreVertical className="w-5 h-5" />
                </div>
                <p className="text-xs sm:text-sm text-[#2E261E] leading-snug">
                  Toque no menu <strong>⋮</strong> no canto superior direito do navegador e escolha <strong>“Instalar aplicativo”</strong>.
                </p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleCloseGuide}
            className="w-full rounded-full border border-[#D8D0C3] bg-white py-2.5 text-sm font-medium text-[#2E261E] hover:bg-[#F4EFE4] transition-colors min-h-[44px]"
          >
            Fechar
          </button>
        </div>
      </PortalSheet>
    </>
  );
};
