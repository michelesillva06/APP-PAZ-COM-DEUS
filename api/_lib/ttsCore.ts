import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

export const APP_VERSION = '2026-12-16-mobile-audio';
export const FIXED_VOICE_NAME = 'Charon';
export const FIXED_VOICE_STYLE =
  'Warm, calm, soothing, reverent Brazilian Portuguese adult male voice (35 to 40 years old), speaking naturally in pt-BR with gentle pacing and spiritual depth';

export const AUDIO_UNAVAILABLE_LINK_MESSAGE =
  'O áudio ainda não está ativo neste link. Abra o link novo do aplicativo que será enviado após a publicação, ou continue lendo normalmente por aqui.';

export interface CachedAudioEntry {
  buffer: Buffer;
  mimeType: 'audio/mpeg' | 'audio/wav';
  format: 'mp3' | 'wav';
}

export type PcmToMp3Encoder = (
  pcm: Buffer,
  sampleRate: number,
  channels: number
) => Promise<Buffer>;

export class TtsMissingConfigError extends Error {
  constructor() {
    super('MISSING_GEMINI_API_KEY');
    this.name = 'TtsMissingConfigError';
  }
}

const ttsCache = new Map<string, CachedAudioEntry>();
const inFlightTts = new Map<string, Promise<CachedAudioEntry>>();
const MAX_TTS_CACHE_ITEMS = 80;
const DISK_CACHE_DIR = path.join(os.tmpdir(), 'paz-com-deus-tts-cache');

let cachedAiClient: { apiKey: string; client: GoogleGenAI } | null = null;

export function getGeminiApiKey(): string | null {
  const raw = process.env.GEMINI_API_KEY?.trim();
  if (!raw || raw === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return raw;
}

export function isTtsConfigured(): boolean {
  return Boolean(getGeminiApiKey());
}

function getAiClient(): GoogleGenAI {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new TtsMissingConfigError();
  }
  if (!cachedAiClient || cachedAiClient.apiKey !== apiKey) {
    cachedAiClient = {
      apiKey,
      client: new GoogleGenAI({
        apiKey,
        apiVersion: 'v1beta',
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      }),
    };
  }
  return cachedAiClient.client;
}

function getDiskCachePaths(cacheKey: string): { mp3: string; wav: string } {
  const hash = crypto.createHash('sha256').update(cacheKey).digest('hex').slice(0, 32);
  return {
    mp3: path.join(DISK_CACHE_DIR, `${hash}.mp3`),
    wav: path.join(DISK_CACHE_DIR, `${hash}.wav`),
  };
}

function readDiskCache(cacheKey: string): CachedAudioEntry | null {
  try {
    const paths = getDiskCachePaths(cacheKey);
    if (fs.existsSync(paths.mp3)) {
      const buffer = fs.readFileSync(paths.mp3);
      if (buffer.length > 128) {
        return { buffer, mimeType: 'audio/mpeg', format: 'mp3' };
      }
    }
    if (fs.existsSync(paths.wav)) {
      const buffer = fs.readFileSync(paths.wav);
      if (buffer.length > 128) {
        return { buffer, mimeType: 'audio/wav', format: 'wav' };
      }
    }
  } catch {
    // ignore disk read issues in serverless /tmp
  }
  return null;
}

function writeDiskCache(cacheKey: string, entry: CachedAudioEntry): void {
  try {
    fs.mkdirSync(DISK_CACHE_DIR, { recursive: true });
    const paths = getDiskCachePaths(cacheKey);
    const targetPath = entry.format === 'mp3' ? paths.mp3 : paths.wav;
    fs.writeFileSync(targetPath, entry.buffer);
  } catch {
    // ignore disk write issues in serverless /tmp
  }
}

export function splitTextForTts(text: string, maxChars = 2400): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxChars) return [cleaned];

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

export function extractPcmAndFormat(buf: Buffer): {
  pcm: Buffer;
  sampleRate: number;
  channels: number;
  bitsPerSample: number;
} {
  const isRiff =
    buf.length >= 44 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WAVE';

  if (!isRiff) {
    return { pcm: buf, sampleRate: 24000, channels: 1, bitsPerSample: 16 };
  }

  let sampleRate = 24000;
  let channels = 1;
  let bitsPerSample = 16;
  let offset = 12;

  while (offset + 8 <= buf.length) {
    const chunkId = buf.subarray(offset, offset + 4).toString('ascii');
    const chunkSize = buf.readUInt32LE(offset + 4);
    const dataStart = offset + 8;

    if (chunkId === 'fmt ' && dataStart + 16 <= buf.length) {
      channels = buf.readUInt16LE(dataStart + 2);
      sampleRate = buf.readUInt32LE(dataStart + 4);
      bitsPerSample = buf.readUInt16LE(dataStart + 14);
    } else if (chunkId === 'data') {
      const safeEnd = Math.min(buf.length, dataStart + chunkSize);
      return {
        pcm: buf.subarray(dataStart, safeEnd),
        sampleRate,
        channels,
        bitsPerSample,
      };
    }

    offset = dataStart + chunkSize + (chunkSize % 2);
  }

  return { pcm: buf.subarray(44), sampleRate, channels, bitsPerSample };
}

export function wrapPcmAsWav(
  pcm: Buffer,
  sampleRate = 24000,
  channels = 1,
  bitsPerSample = 16
): Buffer {
  const blockAlign = (channels * bitsPerSample) / 8;
  const byteRate = sampleRate * blockAlign;
  const header = Buffer.alloc(44);

  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write('WAVE', 8, 'ascii');
  header.write('fmt ', 12, 'ascii');
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36, 'ascii');
  header.writeUInt32LE(pcm.length, 40);

  return Buffer.concat([header, pcm]);
}

type Mp3EncoderCtor = new (
  channels: number,
  sampleRate: number,
  kbps: number
) => {
  encodeBuffer(left: Int16Array, right?: Int16Array): Int8Array;
  flush(): Int8Array;
};

async function getMp3EncoderCtor(): Promise<Mp3EncoderCtor> {
  try {
    const mod = (await import('@breezystack/lamejs')) as unknown as {
      Mp3Encoder?: Mp3EncoderCtor;
      default?: { Mp3Encoder?: Mp3EncoderCtor };
    };
    if (typeof mod?.Mp3Encoder === 'function') {
      return mod.Mp3Encoder;
    }
    if (typeof mod?.default?.Mp3Encoder === 'function') {
      return mod.default.Mp3Encoder;
    }
  } catch {
    // fall through to global fallback
  }
  const globalCtor = (globalThis as { lamejs?: { Mp3Encoder?: Mp3EncoderCtor } }).lamejs
    ?.Mp3Encoder;
  if (typeof globalCtor === 'function') {
    return globalCtor;
  }
  throw new Error('Mp3Encoder indisponível neste ambiente.');
}

export async function encodePcmToMp3PureJs(
  pcm: Buffer,
  sampleRate = 24000,
  channels = 1
): Promise<Buffer> {
  const EncoderCtor = await getMp3EncoderCtor();
  const safeChannels = channels === 2 ? 2 : 1;
  const totalSamples = Math.floor(pcm.length / 2);

  if (totalSamples <= 0) {
    throw new Error('Buffer PCM vazio para conversão em MP3.');
  }

  const encoder = new EncoderCtor(safeChannels, sampleRate, 64);
  const blockSize = 1152;
  const mp3Parts: Buffer[] = [];

  if (safeChannels === 1) {
    const samples = new Int16Array(totalSamples);
    for (let i = 0; i < totalSamples; i++) {
      samples[i] = pcm.readInt16LE(i * 2);
    }

    for (let i = 0; i < samples.length; i += blockSize) {
      const chunk = samples.subarray(i, i + blockSize);
      const encoded = encoder.encodeBuffer(chunk);
      if (encoded.length > 0) {
        mp3Parts.push(Buffer.from(encoded.buffer, encoded.byteOffset, encoded.byteLength));
      }
    }
  } else {
    const samplesPerChannel = Math.floor(totalSamples / 2);
    const left = new Int16Array(samplesPerChannel);
    const right = new Int16Array(samplesPerChannel);
    for (let i = 0; i < samplesPerChannel; i++) {
      left[i] = pcm.readInt16LE(i * 4);
      right[i] = pcm.readInt16LE(i * 4 + 2);
    }

    for (let i = 0; i < samplesPerChannel; i += blockSize) {
      const leftChunk = left.subarray(i, i + blockSize);
      const rightChunk = right.subarray(i, i + blockSize);
      const encoded = encoder.encodeBuffer(leftChunk, rightChunk);
      if (encoded.length > 0) {
        mp3Parts.push(Buffer.from(encoded.buffer, encoded.byteOffset, encoded.byteLength));
      }
    }
  }

  const flushed = encoder.flush();
  if (flushed.length > 0) {
    mp3Parts.push(Buffer.from(flushed.buffer, flushed.byteOffset, flushed.byteLength));
  }

  const result = Buffer.concat(mp3Parts);
  if (result.length <= 128) {
    throw new Error('Falha ao gerar MP3 válido.');
  }
  return result;
}

async function synthesizeChunk(text: string): Promise<Buffer> {
  const ai = getAiClient();
  const interaction = await ai.interactions.create({
    model: 'gemini-3.8-flash-lite-tts',
    input: [
      {
        type: 'text',
        text,
        annotations: [
          {
            type: 'speech_metadata',
            style: FIXED_VOICE_STYLE,
          },
        ],
      },
    ],
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: [
        {
          language: 'pt-BR',
          voice: FIXED_VOICE_NAME,
        },
      ],
    },
    store: false,
  });

  const base64Audio = interaction.output_audio?.data;
  if (!base64Audio) {
    throw new Error('O serviço não retornou dados de áudio.');
  }

  return Buffer.from(base64Audio, 'base64');
}

async function generateAudioForText(
  text: string,
  preferredMp3Encoder?: PcmToMp3Encoder | null
): Promise<CachedAudioEntry> {
  const chunks = splitTextForTts(text, 2400);
  const results = new Array<ReturnType<typeof extractPcmAndFormat>>(chunks.length);

  const concurrency = Math.min(2, chunks.length);
  let nextIndex = 0;

  const worker = async () => {
    while (nextIndex < chunks.length) {
      const currentIdx = nextIndex++;
      const rawBuf = await synthesizeChunk(chunks[currentIdx]);
      results[currentIdx] = extractPcmAndFormat(rawBuf);
    }
  };

  await Promise.all(Array.from({ length: concurrency }, () => worker()));

  const first = results[0] || {
    pcm: Buffer.alloc(0),
    sampleRate: 24000,
    channels: 1,
    bitsPerSample: 16,
  };
  const combinedPcm = Buffer.concat(results.map((r) => r.pcm));

  if (preferredMp3Encoder) {
    try {
      const mp3Buffer = await preferredMp3Encoder(
        combinedPcm,
        first.sampleRate,
        first.channels
      );
      return {
        buffer: mp3Buffer,
        mimeType: 'audio/mpeg',
        format: 'mp3',
      };
    } catch (err) {
      console.warn('Preferred MP3 encoder failed, trying pure-JS MP3:', err);
    }
  }

  try {
    const mp3Buffer = await encodePcmToMp3PureJs(
      combinedPcm,
      first.sampleRate,
      first.channels
    );
    return {
      buffer: mp3Buffer,
      mimeType: 'audio/mpeg',
      format: 'mp3',
    };
  } catch (err) {
    console.warn('Pure-JS MP3 conversion failed, falling back to WAV:', err);
  }

  const wavBuffer = wrapPcmAsWav(
    combinedPcm,
    first.sampleRate,
    first.channels,
    first.bitsPerSample
  );
  return {
    buffer: wavBuffer,
    mimeType: 'audio/wav',
    format: 'wav',
  };
}

export async function getOrGenerateTtsAudio(
  rawText: string,
  options?: { mp3Encoder?: PcmToMp3Encoder | null }
): Promise<CachedAudioEntry> {
  if (!isTtsConfigured()) {
    throw new TtsMissingConfigError();
  }

  const text = rawText.replace(/\s+/g, ' ').trim();
  const cacheKey = `${FIXED_VOICE_NAME}::${text}`;

  const memoryHit = ttsCache.get(cacheKey);
  if (memoryHit) {
    return memoryHit;
  }

  const diskHit = readDiskCache(cacheKey);
  if (diskHit) {
    ttsCache.set(cacheKey, diskHit);
    return diskHit;
  }

  let pending = inFlightTts.get(cacheKey);
  if (!pending) {
    pending = generateAudioForText(text, options?.mp3Encoder).then((generated) => {
      if (ttsCache.size >= MAX_TTS_CACHE_ITEMS) {
        const oldestKey = ttsCache.keys().next().value;
        if (oldestKey) ttsCache.delete(oldestKey);
      }
      ttsCache.set(cacheKey, generated);
      writeDiskCache(cacheKey, generated);
      return generated;
    });
    inFlightTts.set(cacheKey, pending);
  }

  try {
    return await pending;
  } finally {
    if (inFlightTts.get(cacheKey) === pending) {
      inFlightTts.delete(cacheKey);
    }
  }
}

export function mapTtsErrorToHttp(err: unknown): {
  status: number;
  message: string;
} {
  if (err instanceof TtsMissingConfigError) {
    return {
      status: 503,
      message: AUDIO_UNAVAILABLE_LINK_MESSAGE,
    };
  }

  const rawStatus =
    typeof (err as { status?: number })?.status === 'number'
      ? (err as { status: number }).status
      : 500;
  const rawMsg = err instanceof Error ? err.message : 'Erro interno ao gerar áudio.';
  const lower = rawMsg.toLowerCase();

  if (lower.includes('missing_gemini_api_key')) {
    return {
      status: 503,
      message: AUDIO_UNAVAILABLE_LINK_MESSAGE,
    };
  }

  const isRateLimit =
    rawStatus === 429 ||
    lower.includes('429') ||
    lower.includes('rate limit') ||
    lower.includes('quota') ||
    lower.includes('resource_exhausted');

  if (isRateLimit) {
    console.warn('Gemini TTS rate limit (429):', rawMsg);
    return {
      status: 429,
      message:
        'O limite diário gratuito de geração de novos áudios foi atingido neste momento. Áudios já salvos neste aparelho continuam tocando normalmente; tente novamente mais tarde.',
    };
  }

  if (rawStatus === 401 || rawStatus === 403 || lower.includes('api key')) {
    console.error('Gemini TTS auth/permission error:', rawStatus);
    return {
      status: 503,
      message: AUDIO_UNAVAILABLE_LINK_MESSAGE,
    };
  }

  console.error('Gemini TTS error:', rawStatus, rawMsg);
  return {
    status: rawStatus >= 500 && rawStatus < 600 ? rawStatus : 500,
    message: 'Não foi possível preparar o áudio agora. Tente novamente em instantes.',
  };
}
