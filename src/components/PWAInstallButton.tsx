import React, { useState } from 'react';
import { CheckCircle2, Download, ExternalLink, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const [installing, setInstalling] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    if (compact) return null;
    return (
      <div className="flex items-center gap-2 text-xs text-[#22402C] font-medium">
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        <span>Aplicativo instalado neste dispositivo</span>
      </div>
    );
  }

  const handleClick = async () => {
    if (isInstallable) {
      setInstalling(true);
      try {
        await install();
      } finally {
        setInstalling(false);
      }
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        disabled={installing}
        className={
          compact
            ? 'inline-flex items-center gap-1.5 rounded-full bg-[#22402C] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#1A3322] transition-colors whitespace-nowrap shrink-0 min-h-[36px] shadow-xs disabled:opacity-60'
            : 'w-full flex items-center justify-center gap-2 rounded-full bg-[#22402C] px-5 py-3 text-sm font-medium text-white hover:bg-[#1A3322] transition-colors min-h-[44px] shadow-xs disabled:opacity-60'
        }
      >
        {isInstallable ? (
          <Download className="w-4 h-4 shrink-0" />
        ) : (
          <Smartphone className="w-4 h-4 shrink-0" />
        )}
        <span>
          {installing
            ? 'Instalando...'
            : isInstallable
              ? 'Instalar aplicativo'
              : 'Instalar App'}
        </span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[#FAF8F4] border border-[#EAE4D9] p-6 shadow-xl text-left">
            <h3 className="font-serif text-2xl font-semibold text-[#2E261E]">
              Instalar Encontrando a Paz com Deus
            </h3>

            {isInIframe ? (
              <>
                <p className="mt-2 text-sm text-[#6B655D] leading-relaxed">
                  Dentro da janela de pré-visualização, o navegador bloqueia o botão automático de instalação. Abra o aplicativo em uma aba própria para habilitar a instalação direta em 1 clique:
                </p>
                <a
                  href={typeof window !== 'undefined' ? window.location.href : '/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setShowGuide(false)}
                  className="mt-4 w-full rounded-full bg-[#22402C] py-3 px-4 text-sm font-medium text-white hover:bg-[#1A3322] transition-colors min-h-[44px] flex items-center justify-center gap-2"
                >
                  <ExternalLink className="w-4 h-4 shrink-0" />
                  <span>Abrir em nova aba para instalar</span>
                </a>
              </>
            ) : isIOS ? (
              <>
                <p className="mt-2 text-sm text-[#6B655D] leading-relaxed">
                  No iPhone e iPad (Safari), toque no ícone de compartilhar abaixo e depois em <strong>Adicionar à Tela de Início</strong>.
                </p>
              </>
            ) : (
              <p className="mt-2 text-sm text-[#6B655D] leading-relaxed">
                Seu navegador ainda está preparando o instalador automático. Aguarde alguns segundos ou recarregue a página para liberar o botão direto de instalação.
              </p>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-3 w-full rounded-full border border-[#D8D0C3] bg-white py-2.5 text-sm font-medium text-[#2E261E] hover:bg-[#F4EFE4] transition-colors min-h-[44px]"
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </>
  );
};
