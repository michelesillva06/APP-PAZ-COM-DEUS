import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, FileText, Image as ImageIcon, Loader2, Share2, X } from 'lucide-react';
import {
  dataUrlToPngFile,
  formatShareText,
  renderShareCardDataUrl,
  type SharePayload,
} from '../utils/shareCardGenerator';

interface ShareModalProps {
  payload: SharePayload | null;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({ payload, onClose }) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [rendering, setRendering] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [sharedImageMsg, setSharedImageMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!payload) {
      setImageUrl(null);
      setCopiedText(false);
      setSharedImageMsg(null);
      return;
    }

    let cancelled = false;
    setRendering(true);
    setCopiedText(false);
    setSharedImageMsg(null);

    renderShareCardDataUrl(payload)
      .then((url) => {
        if (!cancelled) setImageUrl(url);
      })
      .catch(() => {
        if (!cancelled) setImageUrl(null);
      })
      .finally(() => {
        if (!cancelled) setRendering(false);
      });

    return () => {
      cancelled = true;
    };
  }, [payload]);

  if (!payload) return null;

  const formattedText = formatShareText(payload);

  const handleShareText = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: payload.title,
          text: formattedText,
        });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    await navigator.clipboard?.writeText(formattedText);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2400);
  };

  const handleCopyTextOnly = async () => {
    await navigator.clipboard?.writeText(formattedText);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2400);
  };

  const handleDownloadImage = () => {
    if (!imageUrl) return;
    const slug = payload.title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `paz-com-deus-${slug || 'mensagem'}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setSharedImageMsg('Imagem salva no dispositivo!');
    setTimeout(() => setSharedImageMsg(null), 2600);
  };

  const handleShareImage = async () => {
    if (!imageUrl) return;
    try {
      const file = await dataUrlToPngFile(imageUrl, 'paz-com-deus.png');
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: payload.title,
          text: payload.verseText ? `${payload.verseText} (${payload.verseRef || ''})` : payload.title,
          files: [file],
        });
        return;
      }
    } catch {
      // fall back to download
    }
    handleDownloadImage();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/55 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-t-3xl md:rounded-3xl bg-[#FAF8F4] border border-[#EAE4D9] p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="w-10 h-1.5 bg-[#D8D0C3] rounded-full mx-auto mb-3 md:hidden" />
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#2E261E] leading-tight">
              Compartilhar
            </h2>
            <p className="text-xs text-[#6B655D]">Escolha enviar em texto ou imagem pronta</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar compartilhamento"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#6B655D] hover:bg-[#EFECE4]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Ready-to-share Card Preview */}
        <div className="rounded-2xl overflow-hidden border border-[#E5DEC9] bg-[#22402C] aspect-[4/5] max-h-[340px] mx-auto flex items-center justify-center shadow-md mb-4">
          {rendering ? (
            <div className="flex flex-col items-center gap-2 text-white/85">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span className="text-xs">Preparando imagem pronta...</span>
            </div>
          ) : imageUrl ? (
            <img
              src={imageUrl}
              alt="Cartão pronto para compartilhar"
              className="w-full h-full object-contain"
            />
          ) : (
            <p className="text-xs text-white/80 px-4 text-center">
              Não foi possível gerar a prévia da imagem.
            </p>
          )}
        </div>

        {sharedImageMsg && (
          <div className="mb-3 rounded-xl bg-[#E8F0E8] border border-[#C6DAC7] px-3 py-2 text-xs text-[#22402C] font-medium text-center">
            {sharedImageMsg}
          </div>
        )}

        {/* Two Share Modes: Image & Text */}
        <div className="space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              disabled={!imageUrl || rendering}
              onClick={() => void handleShareImage()}
              className="h-11 rounded-full bg-[#22402C] hover:bg-[#193020] disabled:opacity-60 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
            >
              <ImageIcon className="w-4 h-4" />
              <span>Enviar Imagem</span>
            </button>
            <button
              type="button"
              disabled={!imageUrl || rendering}
              onClick={handleDownloadImage}
              className="h-11 rounded-full border border-[#22402C]/30 bg-white hover:bg-[#F4EFE4] disabled:opacity-60 text-[#22402C] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Baixar Imagem</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => void handleShareText()}
              className="h-11 rounded-full border border-[#D8D0C3] bg-[#F4EFE4] hover:bg-[#EAE2D2] text-[#2E261E] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span>Compartilhar Texto</span>
            </button>
            <button
              type="button"
              onClick={() => void handleCopyTextOnly()}
              className="h-11 rounded-full border border-[#D8D0C3] bg-white hover:bg-[#F4EFE4] text-[#2E261E] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
            >
              {copiedText ? (
                <>
                  <Check className="w-4 h-4 text-[#22402C]" />
                  <span>Texto copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copiar Texto</span>
                </>
              )}
            </button>
          </div>
        </div>

        <details className="mt-3 rounded-xl bg-white border border-[#EAE4D9] p-3">
          <summary className="text-xs font-medium text-[#6B655D] cursor-pointer flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5" />
            <span>Ver texto completo que será compartilhado</span>
          </summary>
          <p className="mt-2 text-xs text-[#2E261E] whitespace-pre-line leading-relaxed">
            {formattedText}
          </p>
        </details>
      </div>
    </div>
  );
};
