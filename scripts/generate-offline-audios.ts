import 'dotenv/config';
import { execFileSync, spawn } from 'child_process';
import fs from 'fs';
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';
import { getOrGenerateTtsAudio, isTtsConfigured } from '../api/_lib/ttsCore';
import { buildAllOfflineAudioCatalog } from '../src/data/offlineAudioCatalog';
import type { RecordedAudioAsset } from '../src/data/offlineAudioManifest';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_AUDIO_DIR = path.join(ROOT_DIR, 'public', 'audio');
const MANIFEST_PATH = path.join(ROOT_DIR, 'src', 'data', 'offlineAudioManifest.ts');
const require = createRequire(import.meta.url);

function detectFfmpegBinary(): string | null {
  try {
    const staticPath = require('ffmpeg-static') as string | null;
    if (staticPath && fs.existsSync(staticPath)) {
      execFileSync(staticPath, ['-version'], { stdio: 'ignore', timeout: 3000 });
      return staticPath;
    }
  } catch {
    // ignore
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
      reject(new Error('ffmpeg unavailable'));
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
    const out: Buffer[] = [];
    const err: Buffer[] = [];
    proc.stdout.on('data', (c: Buffer) => out.push(c));
    proc.stderr.on('data', (c: Buffer) => err.push(c));
    proc.on('error', reject);
    proc.on('close', (code) => {
      if (code === 0 && out.length > 0) resolve(Buffer.concat(out));
      else reject(new Error(Buffer.concat(err).toString('utf8') || `code ${code}`));
    });
    proc.stdin.end(pcm);
  });
}

// MPEG Audio frame inspector (verifies MP3 integrity & computes accurate duration)
const MPEG1_BITRATES = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0];
const MPEG2_BITRATES = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0];
const SAMPLE_RATES: Record<number, number[]> = {
  3: [44100, 48000, 32000, 0], // MPEG 1
  2: [22050, 24000, 16000, 0], // MPEG 2
  0: [11025, 12000, 8000, 0],  // MPEG 2.5
};

function inspectMp3Buffer(buf: Buffer): { valid: boolean; frames: number; durationSeconds: number } {
  if (buf.length < 2500) {
    return { valid: false, frames: 0, durationSeconds: 0 };
  }

  let offset = 0;
  // Skip ID3v2 header if present
  if (buf.subarray(0, 3).toString('ascii') === 'ID3' && buf.length >= 10) {
    const tagSize =
      ((buf[6] & 0x7f) << 21) |
      ((buf[7] & 0x7f) << 14) |
      ((buf[8] & 0x7f) << 7) |
      (buf[9] & 0x7f);
    offset = 10 + tagSize;
  }

  let frames = 0;
  let totalDuration = 0;

  while (offset + 4 <= buf.length) {
    if (buf[offset] !== 0xff || (buf[offset + 1] & 0xe0) !== 0xe0) {
      offset++;
      continue;
    }

    const b1 = buf[offset + 1];
    const b2 = buf[offset + 2];
    const versionBits = (b1 >> 3) & 0x03;
    const layerBits = (b1 >> 1) & 0x03;
    const bitrateIdx = (b2 >> 4) & 0x0f;
    const srIdx = (b2 >> 2) & 0x03;
    const padding = (b2 >> 1) & 0x01;

    if (versionBits === 1 || layerBits !== 1 || bitrateIdx === 0 || bitrateIdx === 15 || srIdx === 3) {
      offset++;
      continue;
    }

    const sampleRates = SAMPLE_RATES[versionBits];
    const sampleRate = sampleRates ? sampleRates[srIdx] : 0;
    const bitrate =
      versionBits === 3 ? MPEG1_BITRATES[bitrateIdx] * 1000 : MPEG2_BITRATES[bitrateIdx] * 1000;

    if (!sampleRate || !bitrate) {
      offset++;
      continue;
    }

    const samplesPerFrame = versionBits === 3 ? 1152 : 576;
    const frameSize = Math.floor(((samplesPerFrame / 8) * bitrate) / sampleRate) + padding;
    if (frameSize < 4 || offset + frameSize > buf.length) {
      break;
    }

    frames++;
    totalDuration += samplesPerFrame / sampleRate;
    offset += frameSize;
  }

  return {
    valid: frames >= 10 && totalDuration >= 2.5,
    frames,
    durationSeconds: Math.round(totalDuration * 10) / 10,
  };
}

function writeManifestFromDisk(catalog: ReturnType<typeof buildAllOfflineAudioCatalog>) {
  const entries: Record<string, RecordedAudioAsset> = {};

  for (const item of catalog) {
    const filePath = path.join(PUBLIC_AUDIO_DIR, item.fileName);
    if (!fs.existsSync(filePath)) continue;
    const buf = fs.readFileSync(filePath);
    const info = inspectMp3Buffer(buf);
    if (!info.valid) continue;

    entries[item.audioId] = {
      audioId: item.audioId,
      fileName: item.fileName,
      publicUrl: item.publicUrl,
      bytes: buf.length,
      durationSeconds: info.durationSeconds,
    };
  }

  const fileContent = `export interface RecordedAudioAsset {
  audioId: string;
  fileName: string;
  publicUrl: string;
  bytes: number;
  durationSeconds: number;
}

/**
 * Mapa gerado automaticamente a partir dos arquivos MP3 reais presentes em public/audio/.
 * Itens ausentes deste mapa usam a rota /api/tts como reserva quando houver conexão.
 */
export const RECORDED_AUDIO_ASSETS: Record<string, RecordedAudioAsset> = ${JSON.stringify(
    entries,
    null,
    2
  )};
`;

  fs.writeFileSync(MANIFEST_PATH, fileContent, 'utf8');
  return entries;
}

function isQuotaOrRateLimitError(err: unknown): boolean {
  const status = (err as { status?: number })?.status;
  const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
  return (
    status === 429 ||
    msg.includes('429') ||
    msg.includes('rate limit') ||
    msg.includes('quota') ||
    msg.includes('resource_exhausted')
  );
}

async function main() {
  fs.mkdirSync(PUBLIC_AUDIO_DIR, { recursive: true });
  const catalog = buildAllOfflineAudioCatalog();
  const maxNewFlag = process.argv.find((arg) => arg.startsWith('--max='));
  const maxNew = maxNewFlag ? Math.max(0, parseInt(maxNewFlag.split('=')[1], 10)) : 12;

  const missing: typeof catalog = [];
  for (const item of catalog) {
    const targetPath = path.join(PUBLIC_AUDIO_DIR, item.fileName);
    if (fs.existsSync(targetPath)) {
      const buf = fs.readFileSync(targetPath);
      const check = inspectMp3Buffer(buf);
      if (check.valid) {
        continue;
      }
      console.warn(`Existing file invalid/short (${item.fileName}), queuing regeneration.`);
    }
    missing.push(item);
  }

  console.log(`Catalog total: ${catalog.length} | Already valid on disk: ${catalog.length - missing.length} | Remaining: ${missing.length}`);

  let generatedCount = 0;
  let quotaHit = false;

  if (missing.length > 0 && maxNew > 0) {
    if (!isTtsConfigured()) {
      console.error('GEMINI_API_KEY not configured in environment. Skipping generation.');
    } else {
      for (const item of missing) {
        if (generatedCount >= maxNew) {
          console.log(`Reached batch limit (${maxNew}). Stopping safely.`);
          break;
        }
        console.log(`[${item.priority}/50] Generating ${item.fileName} (${item.text.length} chars)...`);
        try {
          const entry = await getOrGenerateTtsAudio(item.text, {
            mp3Encoder: FFMPEG_BIN ? encodePcmWithFfmpeg : null,
          });
          if (entry.format !== 'mp3') {
            throw new Error(`Expected mp3, got ${entry.format}`);
          }
          const check = inspectMp3Buffer(entry.buffer);
          if (!check.valid) {
            throw new Error(
              `Generated MP3 failed validation (bytes=${entry.buffer.length}, frames=${check.frames}, dur=${check.durationSeconds}s)`
            );
          }
          const targetPath = path.join(PUBLIC_AUDIO_DIR, item.fileName);
          fs.writeFileSync(targetPath, entry.buffer);
          generatedCount++;
          console.log(
            `  OK -> ${item.fileName} (${Math.round(entry.buffer.length / 1024)} KB, ${check.durationSeconds}s, ${check.frames} frames)`
          );
          // Small respectful pause between requests
          await new Promise((r) => setTimeout(r, 800));
        } catch (err) {
          if (isQuotaOrRateLimitError(err)) {
            console.warn(`Quota/Rate limit (429) reached while generating ${item.fileName}. Stopping cleanly.`);
            quotaHit = true;
            break;
          }
          console.error(`Error generating ${item.fileName}:`, err instanceof Error ? err.message : err);
          break;
        }
      }
    }
  }

  const readyEntries = writeManifestFromDisk(catalog);
  const readyIds = new Set(Object.keys(readyEntries));
  const readyList = catalog.filter((i) => readyIds.has(i.audioId));
  const remainingList = catalog.filter((i) => !readyIds.has(i.audioId));

  console.log('\n=== SUMMARY ===');
  console.log(`Newly generated this run: ${generatedCount}${quotaHit ? ' (stopped cleanly on 429 quota)' : ''}`);
  console.log(`Total ready offline MP3s: ${readyList.length} / ${catalog.length}`);
  console.log('Ready files:', readyList.map((i) => `${i.fileName} (${readyEntries[i.audioId].durationSeconds}s, ${Math.round(readyEntries[i.audioId].bytes / 1024)}KB)`).join(', ') || 'none');
  console.log(`Remaining files (${remainingList.length}):`, remainingList.map((i) => i.fileName).join(', ') || 'none');
  console.log(`Estimated days remaining at ~10/day: ${Math.ceil(remainingList.length / 10)}`);
}

main().catch((err) => {
  console.error('Fatal script error:', err);
  process.exit(1);
});
