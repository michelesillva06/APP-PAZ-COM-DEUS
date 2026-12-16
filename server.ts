import 'dotenv/config';
import { execFileSync, spawn } from 'child_process';
import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import http from 'http';
import { createRequire } from 'module';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

// Cloud Run injects process.env.PORT (e.g. 8080); AI Studio preview uses 3000.
const PORT = Number(process.env.PORT) || 3000;
const APP_VERSION = '2026-12-16-mobile-audio';

const INITIAL_API_KEY = process.env.GEMINI_API_KEY;
const audioAi: GoogleGenAI | null =
  INITIAL_API_KEY && INITIAL_API_KEY !== 'MY_GEMINI_API_KEY'
    ? new GoogleGenAI({
        apiKey: INITIAL_API_KEY,
        apiVersion: 'v1beta',
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      })
    : null;

const FIXED_VOICE_NAME = 'Charon';
const FIXED_VOICE_STYLE =
  'Warm, calm, soothing, reverent Brazilian Portuguese adult male voice (35 to 40 years old), speaking naturally in pt-BR with gentle pacing and spiritual depth';

interface CachedAudioEntry {
  buffer: Buffer;
  mimeType: 'audio/mpeg' | 'audio/wav';
  format: 'mp3' | 'wav';
}

const ttsCache = new Map<string, CachedAudioEntry>();
const inFlightTts = new Map<string, Promise<CachedAudioEntry>>();
const MAX_TTS_CACHE_ITEMS = 80;
const DISK_CACHE_DIR = path.join(os.tmpdir(), 'paz-com-deus-tts-cache');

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
    // ignore disk read issues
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
    // ignore disk write issues
  }
}

function detectFfmpegBinary(): string | null {
  const candidates: string[] = [];
  try {
    const staticPath = require('ffmpeg-static') as string | null;
    if (staticPath && fs.existsSync(staticPath)) {
      candidates.push(staticPath);
    }
  } catch {
    // ignore if ffmpeg-static is unavailable
  }
  candidates.push('ffmpeg');

  for (const bin of candidates) {
    try {
      execFileSync(bin, ['-version'], { stdio: 'ignore', timeout: 3000 });
      return bin;
    } catch {
      // try next candidate
    }
  }
  return null;
}

const FFMPEG_BIN = detectFfmpegBinary();
const MP3_SUPPORTED = Boolean(FFMPEG_BIN);

function splitTextForTts(text: string, maxChars = 2400): string[] {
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

function extractPcmAndFormat(buf: Buffer): {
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

function wrapPcmAsWav(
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

function encodePcmToMp3(
  pcm: Buffer,
  sampleRate: number,
  channels: number
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    if (!FFMPEG_BIN) {
      reject(new Error('ffmpeg indisponível'));
      return;
    }

    const proc = spawn(FFMPEG_BIN, [
      '-hide_banner',
      '-loglevel',
      'error',
      '-f',
      's16le',
      '-ar',
      String(sampleRate),
      '-ac',
      String(channels),
      '-i',
      'pipe:0',
      '-codec:a',
      'libmp3lame',
      '-b:a',
      '64k',
      '-ar',
      '24000',
      '-ac',
      '1',
      '-f',
      'mp3',
      'pipe:1',
    ]);

    const outChunks: Buffer[] = [];
    const errChunks: Buffer[] = [];

    proc.stdout.on('data', (chunk: Buffer) => outChunks.push(chunk));
    proc.stderr.on('data', (chunk: Buffer) => errChunks.push(chunk));
    proc.on('error', (err) => reject(err));
    proc.on('close', (code) => {
      if (code === 0 && outChunks.length > 0) {
        resolve(Buffer.concat(outChunks));
      } else {
        const stderrText = Buffer.concat(errChunks).toString('utf8').trim();
        reject(new Error(stderrText || `ffmpeg exited with code ${code}`));
      }
    });

    proc.stdin.end(pcm);
  });
}

async function synthesizeChunk(text: string): Promise<Buffer> {
  if (!audioAi) {
    throw new Error('Serviço de voz não configurado no servidor (chave ausente).');
  }

  const interaction = await audioAi.interactions.create({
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

async function generateAudioForText(text: string): Promise<CachedAudioEntry> {
  const chunks = splitTextForTts(text, 2400);
  const results = new Array<ReturnType<typeof extractPcmAndFormat>>(chunks.length);

  // Synthesize up to 3 chunks concurrently while preserving exact playback order
  const concurrency = Math.min(3, chunks.length);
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

  if (MP3_SUPPORTED) {
    try {
      const mp3Buffer = await encodePcmToMp3(
        combinedPcm,
        first.sampleRate,
        first.channels
      );
      return {
        buffer: mp3Buffer,
        mimeType: 'audio/mpeg',
        format: 'mp3',
      };
    } catch (encodeErr) {
      console.warn('MP3 conversion failed, falling back to WAV:', encodeErr);
    }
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

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      service: 'encontrando-a-paz-com-deus',
      ttsConfigured: Boolean(audioAi),
      mp3Supported: MP3_SUPPORTED,
      version: APP_VERSION,
    });
  });

  app.post('/api/tts', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      if (!audioAi) {
        res.status(503).json({
          error:
            'O áudio com voz natural ainda não está configurado neste servidor (chave de API ausente).',
        });
        return;
      }

      const body = req.body as {
        text?: string;
        responseMode?: 'binary' | 'json';
      };
      const text = typeof body?.text === 'string' ? body.text.replace(/\s+/g, ' ').trim() : '';
      if (!text) {
        res.status(400).json({ error: 'Informe o texto para narração.' });
        return;
      }
      if (text.length > 8000) {
        res.status(400).json({ error: 'Texto longo demais para narração em um único áudio.' });
        return;
      }

      const wantsBinary =
        body?.responseMode === 'binary' ||
        Boolean(req.headers.accept && req.headers.accept.includes('audio/'));

      const cacheKey = `${FIXED_VOICE_NAME}::${text}`;
      let entry = ttsCache.get(cacheKey);

      if (!entry) {
        const diskHit = readDiskCache(cacheKey);
        if (diskHit) {
          ttsCache.set(cacheKey, diskHit);
          entry = diskHit;
        }
      }

      if (!entry) {
        let pending = inFlightTts.get(cacheKey);
        if (!pending) {
          pending = generateAudioForText(text).then((generated) => {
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
          entry = await pending;
        } finally {
          if (inFlightTts.get(cacheKey) === pending) {
            inFlightTts.delete(cacheKey);
          }
        }
      }

      if (wantsBinary) {
        res.setHeader('Content-Type', entry.mimeType);
        res.setHeader('Content-Length', String(entry.buffer.length));
        res.setHeader('X-Audio-Format', entry.format);
        res.send(entry.buffer);
        return;
      }

      res.json({
        audioBase64: entry.buffer.toString('base64'),
        mimeType: entry.mimeType,
        format: entry.format,
        bytes: entry.buffer.length,
      });
    } catch (err: unknown) {
      const rawStatus =
        typeof (err as { status?: number })?.status === 'number'
          ? (err as { status: number }).status
          : 500;
      const rawMsg = err instanceof Error ? err.message : 'Erro interno ao gerar áudio.';
      const lower = rawMsg.toLowerCase();

      const isRateLimit =
        rawStatus === 429 ||
        lower.includes('429') ||
        lower.includes('rate limit') ||
        lower.includes('quota') ||
        lower.includes('resource_exhausted');

      const httpStatus = isRateLimit
        ? 429
        : rawStatus >= 400 && rawStatus < 600
        ? rawStatus
        : 500;

      if (isRateLimit) {
        console.warn('Gemini TTS rate limit (429):', rawMsg);
      } else {
        console.error('Gemini TTS error:', httpStatus, rawMsg);
      }

      let userMessage = 'Não foi possível preparar o áudio agora. Tente novamente em instantes.';
      if (isRateLimit) {
        userMessage =
          'O limite diário gratuito de geração de novos áudios foi atingido neste momento. Áudios já salvos neste aparelho continuam tocando normalmente; para ampliar o limite, selecione uma chave com faturamento em Settings > Secrets ou aguarde a renovação da cota.';
      } else if (httpStatus === 401 || httpStatus === 403 || lower.includes('api key')) {
        userMessage = 'Chave do serviço de áudio inválida ou sem permissão.';
      }

      res.status(httpStatus).json({
        error: userMessage,
        detail: rawMsg,
      });
    }
  });

  // Never let unmatched /api/* requests fall back to SPA HTML
  app.use('/api', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.status(404).json({ error: 'Rota da API não encontrada neste servidor.' });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    app.get('/@vite/client', (_req, res) => {
      res.type('application/javascript').send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url) {
  return url;
}
export class ErrorOverlay extends HTMLElement {
  constructor(err) {
    super();
    console.error('[vite]', err);
  }
}
if (typeof customElements !== 'undefined' && !customElements.get('vite-error-overlay')) {
  customElements.define('vite-error-overlay', ErrorOverlay);
}
`);
    });

    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        maxAge: '1h',
        setHeaders: (res, filePath) => {
          if (
            filePath.endsWith('index.html') ||
            filePath.endsWith('sw.js') ||
            filePath.endsWith('manifest.webmanifest')
          ) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(
      `Encontrando a Paz com Deus server listening on http://0.0.0.0:${PORT} (mp3=${MP3_SUPPORTED})`
    );
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
