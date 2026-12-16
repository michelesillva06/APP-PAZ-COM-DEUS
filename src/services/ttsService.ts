import {
  getPriorityPrefetchAudioUrls,
  resolveRecordedAudioAsset,
} from '../data/offlineAudioCatalog';

export type VoiceId = 'Charon' | 'Kore' | 'Zephyr';
export type PlaybackRate = 0.75 | 1 | 1.25 | 1.5;
export type TtsErrorKind = 'no-server' | 'rate-limit' | 'network' | 'config' | 'playback' | 'empty';

export class TtsError extends Error {
  readonly kind: TtsErrorKind;
  readonly retryable: boolean;

  constructor(kind: TtsErrorKind, retryable: boolean, message: string) {
    super(message);
    this.name = 'TtsError';
    this.kind = kind;
    this.retryable = retryable;
  }
}

export const AUDIO_UNAVAILABLE_LINK_MESSAGE =
  'O áudio ainda não está ativo neste link. Abra o link novo do aplicativo que será enviado após a publicação, ou continue lendo normalmente por aqui.';

function sanitizeAudioErrorText(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.replace(/\s+/g, ' ').trim();
  if (!trimmed) return fallback;
  const lower = trimmed.toLowerCase();
  if (
    lower.includes('[object object]') ||
    trimmed.startsWith('{') ||
    trimmed.startsWith('[') ||
    trimmed.startsWith('<') ||
    lower.includes('function_invocation') ||
    lower.includes('a server error') ||
    lower.includes('internal server error') ||
    lower.includes('gemini_api_key') ||
    lower.includes('syntaxerror') ||
    lower.includes('referenceerror') ||
    lower.includes('typeerror') ||
    lower.includes('econnrefused')
  ) {
    return fallback;
  }
  return trimmed;
}

function extractServerErrorMessage(payload: unknown): string {
  if (!payload) return '';
  if (typeof payload === 'string') {
    return sanitizeAudioErrorText(payload, '');
  }
  if (typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    if (typeof obj.error === 'string') {
      return sanitizeAudioErrorText(obj.error, '');
    }
    if (obj.error && typeof obj.error === 'object') {
      const nested = obj.error as Record<string, unknown>;
      const nestedMsg =
        (typeof nested.message === 'string' && nested.message) ||
        (typeof nested.error === 'string' && nested.error) ||
        '';
      const cleaned = sanitizeAudioErrorText(nestedMsg, '');
      if (cleaned) return cleaned;
    }
    if (typeof obj.message === 'string') {
      return sanitizeAudioErrorText(obj.message, '');
    }
  }
  return '';
}

export function getFriendlyAudioErrorMessage(
  err: unknown,
  fallback = 'Não foi possível preparar o áudio agora. Tente novamente.'
): string {
  if (err instanceof TtsError) {
    return sanitizeAudioErrorText(err.message, fallback);
  }
  if (err instanceof Error) {
    return sanitizeAudioErrorText(err.message, fallback);
  }
  if (typeof err === 'string') {
    return sanitizeAudioErrorText(err, fallback);
  }
  if (err && typeof err === 'object') {
    const extracted = extractServerErrorMessage(err);
    if (extracted) return extracted;
  }
  return fallback;
}

export function isRetryableAudioError(err: unknown): boolean {
  if (err instanceof TtsError) {
    return err.retryable;
  }
  return true;
}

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

const DB_NAME = 'paz_com_deus_audio_db';
const DB_VERSION = 1;
const STORE_NAME = 'audioClips';
const MAX_CLIENT_MEMORY_CACHE = 30;
const MAX_INDEXEDDB_CACHE = 50;
const REQUEST_TIMEOUT_MS = 95_000;
const POSITION_STORAGE_PREFIX = 'paz_com_deus_audio_pos_';
const RATE_STORAGE_KEY = 'paz_com_deus_audio_rate';

interface StoredAudioRecord {
  id: string;
  blob: Blob;
  mimeType: string;
  createdAt: number;
}

export interface AudioFetchResult {
  url: string;
  fromCache: boolean;
  mimeType: string;
}

const clientAudioCache = new Map<string, { url: string; mimeType: string }>();
let sharedAudioContext: AudioContext | null = null;
let cachedMp3Support: boolean | null = null;

function fnv1aHash(str: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch ^ (i & 0xff);
    h2 = Math.imul(h2, 0x01000193);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

async function computeCacheKey(normalizedText: string, voiceName: VoiceId): Promise<string> {
  const raw = `v2::${voiceName}::${normalizedText}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    try {
      const encoded = new TextEncoder().encode(raw);
      const digest = await crypto.subtle.digest('SHA-256', encoded);
      const hex = Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
      return `v2_${voiceName}_${hex.slice(0, 32)}`;
    } catch {
      // fall through to deterministic hash
    }
  }
  return `v2_${voiceName}_${fnv1aHash(raw)}`;
}

function openAudioDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex('createdAt', 'createdAt', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function readBlobFromIdb(key: string): Promise<StoredAudioRecord | null> {
  const db = await openAudioDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => {
        const rec = req.result as StoredAudioRecord | undefined;
        db.close();
        if (
          rec &&
          rec.blob instanceof Blob &&
          rec.blob.size > 128 &&
          (rec.blob.type.startsWith('audio/') || rec.mimeType?.startsWith('audio/'))
        ) {
          resolve(rec);
        } else {
          if (rec) {
            void deleteBlobFromIdb(key);
          }
          resolve(null);
        }
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    } catch {
      try {
        db.close();
      } catch {
        // ignore
      }
      resolve(null);
    }
  });
}

async function writeBlobToIdb(key: string, blob: Blob, mimeType: string): Promise<void> {
  const db = await openAudioDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put({
        id: key,
        blob,
        mimeType,
        createdAt: Date.now(),
      } satisfies StoredAudioRecord);

      // Keep cache bounded on mobile devices
      const countReq = store.count();
      countReq.onsuccess = () => {
        const total = countReq.result;
        if (total > MAX_INDEXEDDB_CACHE) {
          const idx = store.index('createdAt');
          let toDelete = total - MAX_INDEXEDDB_CACHE;
          const cursorReq = idx.openCursor();
          cursorReq.onsuccess = () => {
            const cursor = cursorReq.result;
            if (cursor && toDelete > 0) {
              cursor.delete();
              toDelete--;
              cursor.continue();
            }
          };
        }
      };

      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
      tx.onabort = () => {
        db.close();
        resolve();
      };
    } catch {
      try {
        db.close();
      } catch {
        // ignore
      }
      resolve();
    }
  });
}

async function deleteBlobFromIdb(key: string): Promise<void> {
  const db = await openAudioDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(key);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      try {
        db.close();
      } catch {
        // ignore
      }
      resolve();
    }
  });
}

function base64ToBlob(base64: string, mimeType = 'audio/mpeg'): Blob {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

function registerMemoryUrl(key: string, blob: Blob, mimeType: string): string {
  const existing = clientAudioCache.get(key);
  if (existing) {
    return existing.url;
  }

  const normalizedBlob =
    blob.type && blob.type.startsWith('audio/')
      ? blob
      : new Blob([blob], { type: mimeType || 'audio/mpeg' });
  const url = URL.createObjectURL(normalizedBlob);

  if (clientAudioCache.size >= MAX_CLIENT_MEMORY_CACHE) {
    const oldestKey = clientAudioCache.keys().next().value;
    if (oldestKey) {
      const oldest = clientAudioCache.get(oldestKey);
      if (oldest) {
        try {
          URL.revokeObjectURL(oldest.url);
        } catch {
          // ignore
        }
      }
      clientAudioCache.delete(oldestKey);
    }
  }

  clientAudioCache.set(key, { url, mimeType: normalizedBlob.type || mimeType });
  return url;
}

export function prepareAudioElementForMobile(audio: HTMLAudioElement): void {
  audio.preload = 'metadata';
  (audio as HTMLAudioElement & { playsInline?: boolean }).playsInline = true;
  audio.setAttribute('playsinline', 'true');
  audio.setAttribute('webkit-playsinline', 'true');
}

export function unlockMobileAudio(audio: HTMLAudioElement): void {
  prepareAudioElementForMobile(audio);

  // Unlock Web Audio context synchronously within the user tap (helps iOS Safari & Android)
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      if (!sharedAudioContext) {
        sharedAudioContext = new AudioCtx();
      }
      if (sharedAudioContext.state === 'suspended') {
        void sharedAudioContext.resume().catch(() => {});
      }
      const buffer = sharedAudioContext.createBuffer(1, 1, 22050);
      const source = sharedAudioContext.createBufferSource();
      source.buffer = buffer;
      source.connect(sharedAudioContext.destination);
      source.start(0);
    }
  } catch {
    // ignore Web Audio unlock errors
  }

  // Unlock the HTMLAudioElement synchronously within user tap
  try {
    audio.src = SILENT_UNLOCK_WAV_URI;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      void playPromise.catch(() => {});
    }
  } catch {
    // ignore HTMLAudioElement unlock errors
  }
}

export async function serverSupportsMp3(): Promise<boolean> {
  if (cachedMp3Support !== null) return cachedMp3Support;
  try {
    const res = await fetch('/api/health', { cache: 'no-store' });
    if (!res.ok) return true;
    const data = (await res.json().catch(() => null)) as { mp3Supported?: boolean } | null;
    if (typeof data?.mp3Supported === 'boolean') {
      cachedMp3Support = data.mp3Supported;
      return data.mp3Supported;
    }
  } catch {
    // ignore
  }
  return true;
}

export function splitTextIntoSpeechSegments(text: string, maxChars = 650): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned || cleaned.length <= maxChars) return cleaned ? [cleaned] : [];

  const sentences = cleaned.split(/(?<=[.!?…;:])\s+/);
  const chunks: string[] = [];
  let current = '';

  for (const sentence of sentences) {
    if (!sentence) continue;
    if (sentence.length > maxChars) {
      if (current) {
        chunks.push(current.trim());
        current = '';
      }
      const words = sentence.split(/\s+/);
      let part = '';
      for (const w of words) {
        if ((part + ' ' + w).trim().length > maxChars) {
          if (part) chunks.push(part.trim());
          part = w;
        } else {
          part = part ? `${part} ${w}` : w;
        }
      }
      if (part) current = part;
      continue;
    }

    if ((current + ' ' + sentence).trim().length > maxChars) {
      if (current) chunks.push(current.trim());
      current = sentence;
    } else {
      current = current ? `${current} ${sentence}` : sentence;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

async function fetchTtsBlobFromServer(
  normalizedText: string,
  signal?: AbortSignal
): Promise<{ blob: Blob; mimeType: string }> {
  const maxAttempts = 2;
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    if (signal?.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }

    const timeoutController = new AbortController();
    const timeoutId = window.setTimeout(() => timeoutController.abort(), REQUEST_TIMEOUT_MS);
    const onExternalAbort = () => timeoutController.abort();
    signal?.addEventListener('abort', onExternalAbort, { once: true });

    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'audio/mpeg, audio/wav, application/json',
        },
        body: JSON.stringify({
          text: normalizedText,
          responseMode: 'binary',
        }),
        signal: timeoutController.signal,
      });

      const contentType = (response.headers.get('content-type') || '').toLowerCase();

      if (!response.ok) {
        let serverMsg = '';
        if (contentType.includes('application/json')) {
          const errPayload = await response.json().catch(() => null);
          serverMsg = extractServerErrorMessage(errPayload);
        }

        if (
          response.status === 404 ||
          response.status === 405 ||
          response.status === 501 ||
          contentType.includes('text/html')
        ) {
          throw new TtsError('no-server', false, AUDIO_UNAVAILABLE_LINK_MESSAGE);
        }

        if (response.status === 429) {
          throw new TtsError(
            'rate-limit',
            true,
            serverMsg ||
              'O limite diário gratuito de geração de novos áudios foi atingido neste momento. Áudios já salvos neste aparelho continuam tocando normalmente; tente novamente mais tarde.'
          );
        }

        if (response.status === 503 || response.status === 401 || response.status === 403) {
          throw new TtsError('config', false, AUDIO_UNAVAILABLE_LINK_MESSAGE);
        }

        // Retry once on transient 5xx errors
        if (response.status >= 500 && attempt < maxAttempts) {
          lastError = new TtsError(
            'network',
            true,
            serverMsg || 'O servidor de áudio está ocupado. Tentando novamente...'
          );
          await new Promise((r) => window.setTimeout(r, 1200));
          continue;
        }

        throw new TtsError(
          'network',
          true,
          serverMsg || 'Não foi possível preparar o áudio agora. Tente novamente.'
        );
      }

      if (contentType.startsWith('audio/')) {
        const blob = await response.blob();
        if (blob.size < 128) {
          throw new TtsError('playback', true, 'O áudio recebido veio vazio. Tente novamente.');
        }
        return { blob, mimeType: contentType.split(';')[0] || 'audio/mpeg' };
      }

      if (contentType.includes('application/json')) {
        const payload = (await response.json().catch(() => null)) as {
          audioBase64?: unknown;
          mimeType?: unknown;
          error?: unknown;
        } | null;
        if (!payload || typeof payload.audioBase64 !== 'string' || !payload.audioBase64) {
          const payloadMsg = extractServerErrorMessage(payload);
          throw new TtsError(
            'playback',
            true,
            payloadMsg || 'O áudio não retornou conteúdo válido. Tente novamente.'
          );
        }
        const mimeType =
          typeof payload.mimeType === 'string' && payload.mimeType.startsWith('audio/')
            ? payload.mimeType
            : 'audio/mpeg';
        const blob = base64ToBlob(payload.audioBase64, mimeType);
        return { blob, mimeType };
      }

      // Unexpected HTML or non-audio response (e.g., static hosting SPA fallback)
      throw new TtsError('no-server', false, AUDIO_UNAVAILABLE_LINK_MESSAGE);
    } catch (err: unknown) {
      if (signal?.aborted) {
        throw new DOMException('Aborted', 'AbortError');
      }
      if (err instanceof TtsError) {
        throw err;
      }

      const isTimeout = (err as { name?: string })?.name === 'AbortError';
      const msg = err instanceof Error ? err.message : '';
      const isNetworkFailure =
        err instanceof TypeError ||
        msg.toLowerCase().includes('failed to fetch') ||
        msg.toLowerCase().includes('network') ||
        msg.toLowerCase().includes('load failed');

      if ((isTimeout || isNetworkFailure) && attempt < maxAttempts) {
        lastError = new TtsError(
          'network',
          true,
          isTimeout
            ? 'O preparo do áudio demorou mais que o esperado. Tentando novamente...'
            : 'Falha momentânea na conexão. Tentando novamente...'
        );
        await new Promise((r) => window.setTimeout(r, 1200));
        continue;
      }

      if (isTimeout) {
        throw new TtsError(
          'network',
          true,
          'O preparo do áudio demorou mais que o esperado no celular. Toque em "Tentar novamente".'
        );
      }
      if (isNetworkFailure) {
        throw new TtsError(
          'network',
          true,
          'Sem conexão estável com o servidor de áudio. Verifique sua internet e toque em "Tentar novamente".'
        );
      }
      if (err instanceof TtsError) {
        throw err;
      }
      throw new TtsError(
        'network',
        true,
        getFriendlyAudioErrorMessage(err, 'Não foi possível carregar o áudio. Tente novamente.')
      );
    } finally {
      window.clearTimeout(timeoutId);
      signal?.removeEventListener('abort', onExternalAbort);
    }
  }

  throw (
    lastError ||
    new TtsError('network', true, 'Não foi possível carregar o áudio. Tente novamente.')
  );
}

const OFFLINE_AUDIO_CACHE_NAME = 'paz-offline-audio-mp3';

async function fetchRecordedAssetBlob(
  publicUrl: string,
  signal?: AbortSignal
): Promise<{ blob: Blob; mimeType: string; fromCache: boolean } | null> {
  if (typeof window === 'undefined') return null;

  // 1. Check browser Cache Storage first (works completely offline)
  if ('caches' in window) {
    try {
      const cache = await caches.open(OFFLINE_AUDIO_CACHE_NAME);
      const cachedRes = await cache.match(publicUrl);
      if (cachedRes && cachedRes.ok) {
        const ct = (cachedRes.headers.get('content-type') || '').toLowerCase();
        if (!ct.includes('text/html')) {
          const blob = await cachedRes.blob();
          if (blob.size > 512) {
            return {
              blob,
              mimeType: ct.split(';')[0] || 'audio/mpeg',
              fromCache: true,
            };
          }
        }
      }
    } catch {
      // ignore Cache Storage read errors
    }
  }

  // 2. Fetch static recorded MP3 and persist in Cache Storage for offline use
  try {
    const response = await fetch(publicUrl, { signal });
    if (!response.ok) return null;
    const ct = (response.headers.get('content-type') || '').toLowerCase();
    if (ct.includes('text/html')) return null;

    const resForCache = response.clone();
    const blob = await response.blob();
    if (blob.size <= 512) return null;

    if ('caches' in window) {
      void caches
        .open(OFFLINE_AUDIO_CACHE_NAME)
        .then((cache) => cache.put(publicUrl, resForCache))
        .catch(() => {});
    }

    return {
      blob,
      mimeType: ct.split(';')[0] || 'audio/mpeg',
      fromCache: false,
    };
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') {
      throw err;
    }
    return null;
  }
}

let priorityPrefetchStarted = false;

export function prefetchPriorityOfflineAudios(): void {
  if (priorityPrefetchStarted || typeof window === 'undefined') return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
  const urls = getPriorityPrefetchAudioUrls(2);
  if (urls.length === 0) return;

  priorityPrefetchStarted = true;
  const run = async () => {
    for (const url of urls) {
      try {
        if ('caches' in window) {
          const cache = await caches.open(OFFLINE_AUDIO_CACHE_NAME);
          const already = await cache.match(url);
          if (already) continue;
        }
        await fetchRecordedAssetBlob(url);
      } catch {
        // ignore background prefetch failures
      }
    }
  };

  if ('requestIdleCallback' in window) {
    (window as Window & { requestIdleCallback: (cb: () => void) => void }).requestIdleCallback(
      () => {
        void run();
      }
    );
  } else {
    globalThis.setTimeout(() => {
      void run();
    }, 2200);
  }
}

export async function getPrayerAudioResult(
  text: string,
  voiceName: VoiceId = 'Charon',
  signal?: AbortSignal,
  options?: { forceRefresh?: boolean; audioId?: string }
): Promise<AudioFetchResult> {
  const normalizedText = text.replace(/\s+/g, ' ').trim();
  if (!normalizedText) {
    throw new Error('Não há texto disponível para narrar.');
  }

  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  const cacheKey = await computeCacheKey(normalizedText, voiceName);

  if (options?.forceRefresh) {
    await invalidatePrayerAudioCache(normalizedText, voiceName);
  } else {
    const memoryHit = clientAudioCache.get(cacheKey);
    if (memoryHit) {
      return { url: memoryHit.url, fromCache: true, mimeType: memoryHit.mimeType };
    }

    // Check pre-recorded static MP3 first (instant, zero API quota, offline-ready)
    const recordedAsset = resolveRecordedAudioAsset(normalizedText, options?.audioId);
    if (recordedAsset) {
      const staticHit = await fetchRecordedAssetBlob(recordedAsset.publicUrl, signal);
      if (signal?.aborted) {
        throw new DOMException('Aborted', 'AbortError');
      }
      if (staticHit) {
        const url = registerMemoryUrl(cacheKey, staticHit.blob, staticHit.mimeType);
        return { url, fromCache: true, mimeType: staticHit.mimeType };
      }
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        throw new TtsError(
          'network',
          true,
          'Este áudio ainda não foi salvo neste aparelho. Conecte-se à internet uma vez para baixá-lo.'
        );
      }
    }

    const idbHit = await readBlobFromIdb(cacheKey);
    if (idbHit) {
      const url = registerMemoryUrl(cacheKey, idbHit.blob, idbHit.mimeType);
      return { url, fromCache: true, mimeType: idbHit.mimeType };
    }
  }

  const { blob, mimeType } = await fetchTtsBlobFromServer(normalizedText, signal);
  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  // Persist in IndexedDB in background/best-effort so future plays work fast & offline
  void writeBlobToIdb(cacheKey, blob, mimeType);
  const url = registerMemoryUrl(cacheKey, blob, mimeType);
  return { url, fromCache: false, mimeType };
}

export async function getPrayerAudioUrl(
  text: string,
  voiceName: VoiceId = 'Charon',
  signal?: AbortSignal,
  options?: { forceRefresh?: boolean; audioId?: string }
): Promise<string> {
  const res = await getPrayerAudioResult(text, voiceName, signal, options);
  return res.url;
}

export async function invalidatePrayerAudioCache(
  text: string,
  voiceName: VoiceId = 'Charon'
): Promise<void> {
  const normalizedText = text.replace(/\s+/g, ' ').trim();
  if (!normalizedText) return;
  const cacheKey = await computeCacheKey(normalizedText, voiceName);

  const mem = clientAudioCache.get(cacheKey);
  if (mem) {
    try {
      URL.revokeObjectURL(mem.url);
    } catch {
      // ignore
    }
    clientAudioCache.delete(cacheKey);
  }
  await deleteBlobFromIdb(cacheKey);
}

export function clearAudioCache(): void {
  for (const entry of clientAudioCache.values()) {
    try {
      URL.revokeObjectURL(entry.url);
    } catch {
      // ignore revoke error
    }
  }
  clientAudioCache.clear();

  if (typeof window !== 'undefined') {
    try {
      const toRemove: string[] = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k && (k.startsWith(POSITION_STORAGE_PREFIX) || k === RATE_STORAGE_KEY)) {
          toRemove.push(k);
        }
      }
      for (const k of toRemove) {
        window.localStorage.removeItem(k);
      }
    } catch {
      // ignore storage errors
    }
  }

  if (typeof window !== 'undefined' && 'caches' in window) {
    void caches.delete(OFFLINE_AUDIO_CACHE_NAME).catch(() => {});
  }

  void openAudioDb().then((db) => {
    if (!db) return;
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => db.close();
      tx.onerror = () => db.close();
    } catch {
      try {
        db.close();
      } catch {
        // ignore
      }
    }
  });
}

export function saveAudioPosition(text: string, seconds: number): void {
  if (typeof window === 'undefined') return;
  const normalizedText = text.replace(/\s+/g, ' ').trim();
  if (!normalizedText) return;
  const key = `${POSITION_STORAGE_PREFIX}${fnv1aHash(normalizedText)}`;
  try {
    if (!Number.isFinite(seconds) || seconds < 2) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, String(Math.floor(seconds * 10) / 10));
    }
  } catch {
    // ignore quota errors
  }
}

export function loadAudioPosition(text: string): number {
  if (typeof window === 'undefined') return 0;
  const normalizedText = text.replace(/\s+/g, ' ').trim();
  if (!normalizedText) return 0;
  const key = `${POSITION_STORAGE_PREFIX}${fnv1aHash(normalizedText)}`;
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? parseFloat(raw) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function clearAudioPosition(text: string): void {
  if (typeof window === 'undefined') return;
  const normalizedText = text.replace(/\s+/g, ' ').trim();
  if (!normalizedText) return;
  try {
    window.localStorage.removeItem(`${POSITION_STORAGE_PREFIX}${fnv1aHash(normalizedText)}`);
  } catch {
    // ignore
  }
}

export function saveAudioRate(rate: PlaybackRate): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(RATE_STORAGE_KEY, String(rate));
  } catch {
    // ignore
  }
}

export function loadAudioRate(): PlaybackRate {
  if (typeof window === 'undefined') return 1;
  try {
    const raw = window.localStorage.getItem(RATE_STORAGE_KEY);
    if (raw === '0.75') return 0.75;
    if (raw === '1.25') return 1.25;
    if (raw === '1.5') return 1.5;
  } catch {
    // ignore
  }
  return 1;
}

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
