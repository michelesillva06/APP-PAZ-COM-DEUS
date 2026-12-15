import React, { useState } from 'react';
import { Download, CheckCircle2, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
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

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={
          compact
            ? 'inline-flex items-center gap-1.5 rounded-full bg-[#22402C] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1A3322] transition-colors whitespace-nowrap shrink-0 min-h-[36px]'
            : 'w-full flex items-center justify-center gap-2 rounded-full bg-[#22402C] px-5 py-3 text-sm font-medium text-white hover:bg-[#1A3322] transition-colors min-h-[44px]'
        }
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>Instalar aplicativo</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className={
          compact
            ? 'inline-flex items-center gap-1.5 rounded-full border border-[#22402C]/25 bg-white px-3 py-1.5 text-xs font-medium text-[#22402C] hover:bg-[#F4EFE4] transition-colors whitespace-nowrap shrink-0 min-h-[36px]'
            : 'w-full flex items-center justify-center gap-2 rounded-full border border-[#22402C]/25 bg-white px-5 py-3 text-sm font-medium text-[#22402C] hover:bg-[#F4EFE4] transition-colors min-h-[44px]'
        }
      >
        <Smartphone className="w-4 h-4 shrink-0" />
        <span>{isIOS ? 'Instalar no iPhone / iPad' : 'Instalar como App (PWA)'}</span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[#FAF8F4] border border-[#EAE4D9] p-6 shadow-xl">
            <h3 className="font-serif text-2xl font-semibold text-[#2E261E]">
              Instalar Paz com Deus
            </h3>
            <p className="mt-2 text-sm text-[#6B655D] leading-relaxed">
              {isIOS
                ? 'No Safari do seu iPhone ou iPad:'
                : 'Para adicionar à tela inicial do seu aparelho:'}
            </p>
            <ol className="mt-3 space-y-2 text-sm text-[#2E261E]">
              {isIOS ? (
                <>
                  <li>1. Toque no botão <strong>Compartilhar</strong> na barra do Safari.</li>
                  <li>2. Role para baixo e toque em <strong>Adicionar à Tela de Início</strong>.</li>
                  <li>3. Confirme tocando em <strong>Adicionar</strong>.</li>
                </>
              ) : (
                <>
                  <li>1. Abra o menu do navegador (três pontos no canto superior).</li>
                  <li>2. Selecione <strong>Instalar aplicativo</strong> ou <strong>Adicionar à tela inicial</strong>.</li>
                  <li>3. Acesse seus devocionais e orações mesmo offline.</li>
                </>
              )}
            </ol>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full rounded-full bg-[#22402C] py-2.5 text-sm font-medium text-white hover:bg-[#1A3322] transition-colors min-h-[44px]"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </>
  );
};
