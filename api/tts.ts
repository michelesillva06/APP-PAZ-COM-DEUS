import {
  AUDIO_UNAVAILABLE_LINK_MESSAGE,
  getOrGenerateTtsAudio,
  isTtsConfigured,
  mapTtsErrorToHttp,
} from './_lib/ttsCore.js';

export async function GET(): Promise<Response> {
  return Response.json(
    { error: 'Método não permitido. Use POST /api/tts.' },
    {
      status: 405,
      headers: {
        Allow: 'POST',
        'Cache-Control': 'no-store',
      },
    }
  );
}

export async function POST(request: Request): Promise<Response> {
  try {
    if (!isTtsConfigured()) {
      return Response.json(
        { error: AUDIO_UNAVAILABLE_LINK_MESSAGE },
        {
          status: 503,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    let body: { text?: unknown; responseMode?: unknown } = {};
    try {
      body = (await request.json()) as { text?: unknown; responseMode?: unknown };
    } catch {
      return Response.json(
        { error: 'Pedido de áudio inválido. Tente novamente.' },
        {
          status: 400,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    const text =
      typeof body?.text === 'string' ? body.text.replace(/\s+/g, ' ').trim() : '';

    if (!text) {
      return Response.json(
        { error: 'Informe o texto para narração.' },
        {
          status: 400,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    if (text.length > 8000) {
      return Response.json(
        { error: 'Texto longo demais para narração em um único áudio.' },
        {
          status: 400,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    const acceptHeader = request.headers.get('accept') || '';
    const wantsBinary =
      body?.responseMode === 'binary' || acceptHeader.includes('audio/');

    const entry = await getOrGenerateTtsAudio(text);

    if (wantsBinary) {
      return new Response(new Uint8Array(entry.buffer), {
        status: 200,
        headers: {
          'Content-Type': entry.mimeType,
          'Content-Length': String(entry.buffer.length),
          'X-Audio-Format': entry.format,
          'Cache-Control': 'no-store',
        },
      });
    }

    return Response.json(
      {
        audioBase64: entry.buffer.toString('base64'),
        mimeType: entry.mimeType,
        format: entry.format,
        bytes: entry.buffer.length,
      },
      {
        status: 200,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  } catch (err: unknown) {
    const mapped = mapTtsErrorToHttp(err);
    return Response.json(
      { error: mapped.message },
      {
        status: mapped.status,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }
}
