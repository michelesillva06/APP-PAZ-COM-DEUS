import { ASSETS } from '../data/content';

export interface SharePayload {
  kicker: string;
  title: string;
  bodyText?: string;
  verseText?: string;
  verseRef?: string;
  imageUrl?: string;
}

export function formatShareText(payload: SharePayload): string {
  const parts: string[] = [];
  if (payload.title) parts.push(`*${payload.title}*`);
  if (payload.verseText) {
    parts.push(
      payload.verseRef
        ? `${payload.verseText}\n(${payload.verseRef})`
        : payload.verseText
    );
  }
  if (payload.bodyText) {
    parts.push(payload.bodyText);
  }
  parts.push('— Encontrando a Paz com Deus · Fé, oração e esperança');
  return parts.join('\n\n');
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = window.setTimeout(() => resolve(null), 3500);
    img.onload = () => {
      window.clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };
    img.src = src;
  });
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.replace(/\s+/g, ' ').trim().split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) {
        lines.push(current);
        if (lines.length >= maxLines) {
          lines[maxLines - 1] = `${lines[maxLines - 1].replace(/[.,;:\s]+$/, '')}...`;
          return lines;
        }
      }
      current = word;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

export async function renderShareCardDataUrl(payload: SharePayload): Promise<string> {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas indisponível neste dispositivo.');
  }

  // Wait briefly for web fonts if available
  if (document.fonts && document.fonts.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise((res) => setTimeout(res, 700)),
    ]);
  }

  // Base fallback gradient
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#2A4A34');
  bgGrad.addColorStop(0.55, '#1F3928');
  bgGrad.addColorStop(1, '#14251B');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Background photograph
  const bgImage = await loadImage(payload.imageUrl || ASSETS.dailyBible);
  if (bgImage) {
    const scale = Math.max(width / bgImage.width, height / bgImage.height);
    const drawW = bgImage.width * scale;
    const drawH = bgImage.height * scale;
    const offsetX = (width - drawW) / 2;
    const offsetY = (height - drawH) / 2;
    ctx.drawImage(bgImage, offsetX, offsetY, drawW, drawH);
  }

  // Atmospheric dark scrim for high legibility
  const scrim = ctx.createLinearGradient(0, 0, 0, height);
  scrim.addColorStop(0, 'rgba(20, 34, 24, 0.72)');
  scrim.addColorStop(0.42, 'rgba(22, 32, 24, 0.62)');
  scrim.addColorStop(1, 'rgba(16, 28, 20, 0.90)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, width, height);

  // Inner golden hairline border
  ctx.strokeStyle = 'rgba(232, 207, 161, 0.42)';
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, width - 96, height - 96);

  // Small cross / dove emblem at top center
  ctx.save();
  ctx.strokeStyle = '#E8CFA1';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(width / 2, 108);
  ctx.lineTo(width / 2, 162);
  ctx.moveTo(width / 2 - 20, 128);
  ctx.lineTo(width / 2 + 20, 128);
  ctx.stroke();
  ctx.restore();

  // Brand + kicker
  ctx.textAlign = 'center';
  ctx.fillStyle = '#E8CFA1';
  ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(payload.kicker.toUpperCase(), width / 2, 214);

  // Title
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 62px "Cormorant Garamond", Georgia, serif';
  const titleLines = wrapLines(ctx, payload.title, width - 190, 2);
  let y = 295;
  for (const line of titleLines) {
    ctx.fillText(line, width / 2, y);
    y += 72;
  }

  // Subtle divider
  y += 14;
  ctx.strokeStyle = 'rgba(232, 207, 161, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 70, y);
  ctx.lineTo(width / 2 + 70, y);
  ctx.stroke();
  y += 76;

  // Verse text (primary focal quote)
  if (payload.verseText) {
    ctx.fillStyle = '#FAF8F4';
    ctx.font = 'italic 600 44px "Cormorant Garamond", Georgia, serif';
    const verseLines = wrapLines(ctx, payload.verseText, width - 180, 6);
    for (const line of verseLines) {
      ctx.fillText(line, width / 2, y);
      y += 58;
    }

    if (payload.verseRef) {
      y += 16;
      ctx.fillStyle = '#E8CFA1';
      ctx.font = '600 28px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(payload.verseRef, width / 2, y);
      y += 56;
    }
  }

  // Optional body excerpt (reflection or prayer excerpt)
  if (payload.bodyText && y < height - 240) {
    y += 18;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.font = '400 28px "Plus Jakarta Sans", system-ui, sans-serif';
    const maxBodyLines = Math.max(2, Math.floor((height - 200 - y) / 42));
    const bodyLines = wrapLines(ctx, payload.bodyText, width - 196, Math.min(5, maxBodyLines));
    for (const line of bodyLines) {
      ctx.fillText(line, width / 2, y);
      y += 42;
    }
  }

  // Footer signature
  ctx.fillStyle = '#E8CFA1';
  ctx.font = 'italic 600 34px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Encontrando a Paz com Deus', width / 2, height - 122);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.font = '500 21px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Fé, oração e esperança', width / 2, height - 84);

  return canvas.toDataURL('image/png');
}

export async function dataUrlToPngFile(dataUrl: string, filename = 'encontrando-a-paz-com-deus.png'): Promise<File> {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  return new File([blob], filename, { type: 'image/png' });
}
