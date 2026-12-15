import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

const SYSTEM_INSTRUCTION = `Você é o assistente cristão acolhedor do aplicativo "Paz com Deus", chamado para conversar com a Palavra de Deus.
Seu papel é oferecer acolhimento espiritual, conforto, sabedoria bíblica e oração com ternura, respeito e clareza, sempre em português do Brasil.

Diretrizes:
1. Responda sempre com empatia cristã, esperança e fidelidade às Escrituras Sagradas.
2. Cite de 1 a 2 versículos bíblicos pertinentes (com livro, capítulo e versículo) entre aspas quando fizer sentido para o momento da pessoa.
3. Mantenha as respostas acolhedoras, humanas e organizadas em 2 a 3 parágrafos curtos, fáceis de ler no celular.
4. Ao final de conversas de aconselhamento, quando apropriado, pergunte gentilmente se a pessoa gostaria de fazer uma oração junta ("Você pode orar comigo?" ou "Gostaria que eu escrevesse uma oração por isso agora?").
5. Se o pedido for explicitamente uma oração, escreva uma oração sincera, serena e direta a Deus em primeira pessoa do plural ou singular, terminando com "Em nome de Jesus, amém."
6. Não dê diagnósticos médicos ou jurídicos; se alguém expressar sofrimento extremo ou risco de vida, acolha com amor e oriente também a buscar ajuda humana profissional (como o CVV 188 no Brasil) além do apoio espiritual.`;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// speechMetadata and speechConfig require v1beta on @google/genai >= 3.0.0.
const INITIAL_API_KEY = process.env.GEMINI_API_KEY;
const ttsAi: GoogleGenAI | null =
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

const ALLOWED_TTS_VOICES = new Set(['Kore', 'Zephyr', 'Charon', 'Puck', 'Fenrir']);
const ttsCache = new Map<string, string>();
const MAX_TTS_CACHE_ITEMS = 40;

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'paz-com-deus' });
  });

  app.post('/api/chat', async (req, res) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: 'A chave GEMINI_API_KEY não está configurada no ambiente do servidor.',
        });
        return;
      }

      const body = req.body as {
        messages?: Array<{ role: string; text: string }>;
        mode?: 'chat' | 'prayer';
        context?: string;
      };

      const rawMessages = Array.isArray(body?.messages) ? body.messages : [];
      if (rawMessages.length === 0) {
        res.status(400).json({ error: 'Envie uma mensagem para iniciar a conversa.' });
        return;
      }

      const trimmedMessages = rawMessages.slice(-16).map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(m.text ?? '').slice(0, 2000) }],
      }));

      if (body.mode === 'prayer') {
        trimmedMessages.push({
          role: 'user',
          parts: [
            {
              text: 'Por favor, faça agora uma oração acolhedora, profunda e serena baseada na nossa conversa acima.',
            },
          ],
        });
      }

      const extraContext = body.context
        ? `\n\nContexto atual do usuário no aplicativo: ${String(body.context).slice(0, 500)}`
        : '';

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: trimmedMessages,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION + extraContext,
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'Não foi possível gerar uma resposta neste momento.' });
        return;
      }

      res.json({ reply });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro interno ao consultar o assistente.';
      console.error('Gemini API error:', message);
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/tts', async (req, res) => {
    try {
      if (!ttsAi) {
        res.status(503).json({
          error: 'A chave GEMINI_API_KEY não está configurada no servidor para gerar áudio.',
        });
        return;
      }

      const body = req.body as {
        text?: string;
        voiceName?: string;
        style?: string;
      };

      const text = typeof body?.text === 'string' ? body.text.trim() : '';
      if (!text) {
        res.status(400).json({ error: 'Informe o texto da oração para narração.' });
        return;
      }
      if (text.length > 4500) {
        res.status(400).json({ error: 'Texto muito longo para narração em um único áudio.' });
        return;
      }

      const requestedVoice = typeof body?.voiceName === 'string' ? body.voiceName.trim() : 'Kore';
      const voiceName = ALLOWED_TTS_VOICES.has(requestedVoice) ? requestedVoice : 'Kore';
      const style =
        typeof body?.style === 'string' && body.style.trim()
          ? body.style.trim().slice(0, 240)
          : 'Warm, calm, soothing, compassionate Brazilian Portuguese voice speaking a Christian prayer with gentle, natural human pacing and sincere reverence';

      const cacheKey = `${voiceName}::${style}::${text}`;
      const cached = ttsCache.get(cacheKey);
      if (cached) {
        res.json({ audioBase64: cached, mimeType: 'audio/wav' });
        return;
      }

      const response = await ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text,
                speechMetadata: {
                  style,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        res.status(502).json({
          error: 'Não foi possível gerar o áudio da oração neste momento.',
        });
        return;
      }

      if (ttsCache.size >= MAX_TTS_CACHE_ITEMS) {
        const oldestKey = ttsCache.keys().next().value;
        if (oldestKey) ttsCache.delete(oldestKey);
      }
      ttsCache.set(cacheKey, base64Audio);

      res.json({ audioBase64: base64Audio, mimeType: 'audio/wav' });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Erro interno ao sintetizar voz da oração.';
      console.error('Gemini TTS error:', message);
      res.status(500).json({ error: message });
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
