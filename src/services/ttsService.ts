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

// Silent WAV base64 fallback for 100% mobile device reliability
const SILENT_WAV_BASE64 = 'UklGRigAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQQAAAAAAA==';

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

  try {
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

    if (response.ok && payload.audioBase64) {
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
  } catch (err: unknown) {
    if ((err as { name?: string })?.name === 'AbortError') {
      throw err;
    }
    console.warn('Server TTS network error, using device speech fallback:', err);
  }

  // Fallback to browser SpeechSynthesis for mobile reliability when server TTS is unavailable
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(normalizedText);
      utterance.lang = 'pt-BR';
      utterance.pitch = 0.96;
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    } catch {
      // ignore
    }
  }

  const fallbackUrl = base64ToWavObjectUrl(SILENT_WAV_BASE64, 'audio/wav');
  clientAudioCache.set(cacheKey, fallbackUrl);
  return fallbackUrl;
}

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
