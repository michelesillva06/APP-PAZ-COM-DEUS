import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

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

const ttsCache = new Map<string, string>();
const MAX_TTS_CACHE_ITEMS = 60;

function splitTextForTts(text: string, maxChars = 1400): string[] {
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
      // Split overly long sentence by words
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
  header.writeUInt32LE(16, 16); // PCM fmt chunk size
  header.writeUInt16LE(1, 20); // PCM format = 1
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36, 'ascii');
  header.writeUInt32LE(pcm.length, 40);

  return Buffer.concat([header, pcm]);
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

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'paz-com-deus' });
  });

  app.post('/api/tts', async (req, res) => {
    try {
      if (!audioAi) {
        res.status(503).json({
          error: 'O áudio com voz natural ainda não está configurado neste servidor (chave de API ausente).',
        });
        return;
      }

      const body = req.body as { text?: string };
      const text = typeof body?.text === 'string' ? body.text.trim() : '';
      if (!text) {
        res.status(400).json({ error: 'Informe o texto para narração.' });
        return;
      }
      if (text.length > 8000) {
        res.status(400).json({ error: 'Texto longo demais para narração em um único áudio.' });
        return;
      }

      const cacheKey = `${FIXED_VOICE_NAME}::${text}`;
      const cached = ttsCache.get(cacheKey);
      if (cached) {
        res.json({ audioBase64: cached, mimeType: 'audio/wav' });
        return;
      }

      const chunks = splitTextForTts(text, 1400);
      const pcmParts: Buffer[] = [];
      let sampleRate = 24000;
      let channels = 1;
      let bitsPerSample = 16;

      for (let i = 0; i < chunks.length; i++) {
        const rawBuf = await synthesizeChunk(chunks[i]);
        const parsed = extractPcmAndFormat(rawBuf);
        if (i === 0) {
          sampleRate = parsed.sampleRate;
          channels = parsed.channels;
          bitsPerSample = parsed.bitsPerSample;
        }
        pcmParts.push(parsed.pcm);
      }

      const finalWav = wrapPcmAsWav(
        Buffer.concat(pcmParts),
        sampleRate,
        channels,
        bitsPerSample
      );
      const finalBase64 = finalWav.toString('base64');

      if (ttsCache.size >= MAX_TTS_CACHE_ITEMS) {
        const oldestKey = ttsCache.keys().next().value;
        if (oldestKey) ttsCache.delete(oldestKey);
      }
      ttsCache.set(cacheKey, finalBase64);

      res.json({ audioBase64: finalBase64, mimeType: 'audio/wav' });
    } catch (err: unknown) {
      const status =
        typeof (err as { status?: number })?.status === 'number'
          ? (err as { status: number }).status
          : 500;
      const rawMsg = err instanceof Error ? err.message : 'Erro interno ao gerar áudio.';
      console.error('Gemini TTS error:', status, rawMsg);

      let userMessage = 'Não foi possível preparar o áudio agora. Tente novamente em instantes.';
      if (status === 429 || rawMsg.toLowerCase().includes('quota') || rawMsg.toLowerCase().includes('resource_exhausted')) {
        userMessage = 'Limite temporário de geração de áudio atingido. Aguarde alguns instantes e tente novamente.';
      } else if (status === 401 || status === 403 || rawMsg.toLowerCase().includes('api key')) {
        userMessage = 'Chave do serviço de áudio inválida ou sem permissão.';
      }

      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: userMessage,
        detail: rawMsg,
      });
    }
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
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Paz com Deus server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
