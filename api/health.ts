import { APP_VERSION, isTtsConfigured } from './_lib/ttsCore.js';

export async function GET(): Promise<Response> {
  return Response.json(
    {
      ok: true,
      service: 'encontrando-a-paz-com-deus',
      runtime: 'vercel',
      ttsConfigured: isTtsConfigured(),
      mp3Supported: true,
      version: APP_VERSION,
    },
    {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    }
  );
}
