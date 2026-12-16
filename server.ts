import 'dotenv/config';
import { execFileSync, spawn } from 'child_process';
import express from 'express';
import fs from 'fs';
import http from 'http';
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  APP_VERSION,
  getOrGenerateTtsAudio,
  isTtsConfigured,
  mapTtsErrorToHttp,
} from './api/_lib/ttsCore';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

// Cloud Run injects process.env.PORT (e.g. 8080); AI Studio preview uses 3000.
const PORT = Number(process.env.PORT) || 3000;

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

function encodePcmWithFfmpeg(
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

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      service: 'encontrando-a-paz-com-deus',
      runtime: 'express',
      ttsConfigured: isTtsConfigured(),
      mp3Supported: true,
      version: APP_VERSION,
    });
  });

  app.post('/api/tts', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      if (!isTtsConfigured()) {
        res.status(503).json({
          error:
            'O áudio ainda não foi ativado neste link. Continue lendo normalmente por aqui.',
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

      const entry = await getOrGenerateTtsAudio(text, {
        mp3Encoder: FFMPEG_BIN ? encodePcmWithFfmpeg : null,
      });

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
      const mapped = mapTtsErrorToHttp(err);
      res.status(mapped.status).json({
        error: mapped.message,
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
      `Encontrando a Paz com Deus server listening on http://0.0.0.0:${PORT} (mp3=${FFMPEG_BIN ? 'ffmpeg' : 'lamejs'})`
    );
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
