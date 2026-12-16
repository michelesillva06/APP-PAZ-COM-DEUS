export type VoiceId = 'Charon' | 'Kore' | 'Zephyr';

export interface VoiceOption {
  id: VoiceId;
  label: string;
  description: string;
}

export const VOICE_OPTIONS: VoiceOption[] = [
  { id: 'Charon', label: 'Voz Natural', description: 'Masculina, calma e reverente' },
];

export const SILENT_UNLOCK_WAV_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQQAAAAAAA==';

const clientAudioCache = new Map<string, string>();
const MAX_CLIENT_CACHE = 30;

function base64ToWavObjectUrl(base64: string, mimeType = 'audio/wav'): string {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  return URL.createObjectURL(blob);
}

export async function getPrayerAudioUrl(
  text: string,
  _voiceName: VoiceId = 'Charon',
  signal?: AbortSignal
): Promise<string> {
  const normalizedText = text.replace(/\s+/g, ' ').trim();
  if (!normalizedText) {
    throw new Error('Não há texto disponível para narrar.');
  }

  const cacheKey = `Charon::${normalizedText}`;
  const cachedUrl = clientAudioCache.get(cacheKey);
  if (cachedUrl) {
    return cachedUrl;
  }

  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  const timeoutController = new AbortController();
  const timeoutId = window.setTimeout(() => timeoutController.abort(), 55000);

  const onExternalAbort = () => timeoutController.abort();
  signal?.addEventListener('abort', onExternalAbort, { once: true });

  try {
    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: normalizedText }),
      signal: timeoutController.signal,
    });

    const payload = (await response.json().catch(() => ({}))) as {
      audioBase64?: string;
      mimeType?: string;
      error?: string;
    };

    if (!response.ok) {
      throw new Error(
        payload.error || 'Não foi possível preparar o áudio agora. Tente novamente.'
      );
    }

    if (!payload.audioBase64) {
      throw new Error('O áudio não retornou conteúdo válido. Tente novamente.');
    }

    const wavUrl = base64ToWavObjectUrl(
      payload.audioBase64,
      payload.mimeType || 'audio/wav'
    );

    if (clientAudioCache.size >= MAX_CLIENT_CACHE) {
      const oldestKey = clientAudioCache.keys().next().value;
      if (oldestKey) {
        const oldestUrl = clientAudioCache.get(oldestKey);
        if (oldestUrl) URL.revokeObjectURL(oldestUrl);
        clientAudioCache.delete(oldestKey);
      }
    }
    clientAudioCache.set(cacheKey, wavUrl);
    return wavUrl;
  } catch (err: unknown) {
    if (signal?.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }
    if ((err as { name?: string })?.name === 'AbortError') {
      throw new Error('O preparo do áudio demorou mais que o esperado. Tente novamente.');
    }
    if (err instanceof Error) {
      throw err;
    }
    throw new Error('Não foi possível carregar o áudio. Verifique sua conexão e tente novamente.');
  } finally {
    window.clearTimeout(timeoutId);
    signal?.removeEventListener('abort', onExternalAbort);
  }
}

export function clearAudioCache(): void {
  for (const url of clientAudioCache.values()) {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // ignore revoke error
    }
  }
  clientAudioCache.clear();
}

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
