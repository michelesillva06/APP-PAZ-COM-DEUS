export type VoiceId = 'Kore' | 'Zephyr' | 'Charon';

export interface VoiceOption {
  id: VoiceId;
  label: string;
  description: string;
}

export const VOICE_OPTIONS: VoiceOption[] = [
  { id: 'Kore', label: 'Clara', description: 'Serena' },
  { id: 'Zephyr', label: 'Sofia', description: 'Acolhedora' },
  { id: 'Charon', label: 'Lucas', description: 'Calma' },
];

const clientAudioCache = new Map<string, string>();
const MAX_CLIENT_AUDIO_CACHE = 30;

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
  voiceName: VoiceId = 'Kore',
  signal?: AbortSignal
): Promise<string> {
  const normalizedText = text.trim();
  const cacheKey = `${voiceName}::${normalizedText}`;
  const cachedUrl = clientAudioCache.get(cacheKey);
  if (cachedUrl) {
    return cachedUrl;
  }

  const response = await fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: normalizedText,
      voiceName,
    }),
    signal,
  });

  const payload = (await response.json().catch(() => ({}))) as {
    audioBase64?: string;
    mimeType?: string;
    error?: string;
  };

  if (!response.ok || !payload.audioBase64) {
    throw new Error(payload.error || 'Não foi possível carregar o áudio desta oração.');
  }

  const objectUrl = base64ToWavObjectUrl(payload.audioBase64, payload.mimeType || 'audio/wav');

  if (clientAudioCache.size >= MAX_CLIENT_AUDIO_CACHE) {
    const oldest = clientAudioCache.entries().next().value;
    if (oldest) {
      URL.revokeObjectURL(oldest[1]);
      clientAudioCache.delete(oldest[0]);
    }
  }
  clientAudioCache.set(cacheKey, objectUrl);

  return objectUrl;
}

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
