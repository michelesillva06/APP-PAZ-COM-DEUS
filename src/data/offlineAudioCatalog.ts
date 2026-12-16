import { SITUATIONAL_PRAYERS } from './appCompanionContent';
import { ALL_EBOOK_ITEMS } from './ebookContent';
import { RECORDED_AUDIO_ASSETS, type RecordedAudioAsset } from './offlineAudioManifest';

export interface OfflineAudioCatalogItem {
  audioId: string;
  category: 'day' | 'ebook-prayer' | 'situational-prayer';
  label: string;
  fileName: string;
  publicUrl: string;
  priority: number;
  text: string;
}

const SITUATIONAL_ID_TO_AUDIO_ID: Record<string, { audioId: string; fileName: string; priority: number }> = {
  'sit-dividas': { audioId: 'situacao-dividas', fileName: 'situacao-dividas.mp3', priority: 3 },
  'sit-contas-fim-mes': {
    audioId: 'situacao-contas-apertadas',
    fileName: 'situacao-contas-apertadas.mp3',
    priority: 4,
  },
  'sit-crise-financeira': {
    audioId: 'situacao-crise-financeira',
    fileName: 'situacao-crise-financeira.mp3',
    priority: 5,
  },
  'sit-medo-futuro': {
    audioId: 'situacao-medo-do-futuro',
    fileName: 'situacao-medo-do-futuro.mp3',
    priority: 6,
  },
  'sit-conflitos-familia': {
    audioId: 'situacao-conflitos-em-casa',
    fileName: 'situacao-conflitos-em-casa.mp3',
    priority: 7,
  },
  'sit-perda-paz': {
    audioId: 'situacao-perda-da-paz',
    fileName: 'situacao-perda-da-paz.mp3',
    priority: 48,
  },
  'sit-cansaco-desistir': {
    audioId: 'situacao-cansaco-e-desanimo',
    fileName: 'situacao-cansaco-e-desanimo.mp3',
    priority: 49,
  },
  'sit-gratidao-melhora': {
    audioId: 'situacao-gratidao',
    fileName: 'situacao-gratidao.mp3',
    priority: 50,
  },
};

export function normalizeSpeechText(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

export function buildEbookDaySpeechText(dayNumber: number): string {
  const day = ALL_EBOOK_ITEMS.find((i) => i.type === 'day' && i.dayNumber === dayNumber);
  if (!day) return '';
  return normalizeSpeechText(
    [
      day.title,
      day.bibleRef || '',
      ...day.message,
      ...day.reflection,
      ...day.prayer,
      ...day.practice,
      day.heartQuote,
    ].join('. ')
  );
}

export function getDayAudioId(dayNumber: number): string {
  return `dia-${String(dayNumber).padStart(2, '0')}`;
}

export function getEbookPrayerAudioId(dayNumber: number): string {
  return `oracao-dia-${String(dayNumber).padStart(2, '0')}`;
}

export function getPrayerAudioId(prayerId: string): string | undefined {
  if (prayerId.startsWith('ebook-prayer-')) {
    const num = parseInt(prayerId.replace('ebook-prayer-', ''), 10);
    if (Number.isFinite(num) && num >= 1 && num <= 21) {
      return getEbookPrayerAudioId(num);
    }
  }
  return SITUATIONAL_ID_TO_AUDIO_ID[prayerId]?.audioId;
}

export function buildAllOfflineAudioCatalog(): OfflineAudioCatalogItem[] {
  const items: OfflineAudioCatalogItem[] = [];
  const days = ALL_EBOOK_ITEMS.filter((i) => i.type === 'day' && typeof i.dayNumber === 'number').sort(
    (a, b) => (a.dayNumber || 0) - (b.dayNumber || 0)
  );

  // Priority 1 & 2: Dia 1 completo e Oração do Dia 1
  const day1 = days.find((d) => d.dayNumber === 1);
  if (day1) {
    items.push({
      audioId: 'dia-01',
      category: 'day',
      label: day1.title,
      fileName: 'dia-01.mp3',
      publicUrl: '/audio/dia-01.mp3',
      priority: 1,
      text: normalizeSpeechText(
        [
          day1.title,
          day1.bibleRef || '',
          ...day1.message,
          ...day1.reflection,
          ...day1.prayer,
          ...day1.practice,
          day1.heartQuote,
        ].join('. ')
      ),
    });

    const pTitle1 = `Dia 1 — ${day1.title.replace(/^DIA \d+ —\s*/, '')}`;
    items.push({
      audioId: 'oracao-dia-01',
      category: 'ebook-prayer',
      label: `Oração · ${pTitle1}`,
      fileName: 'oracao-dia-01.mp3',
      publicUrl: '/audio/oracao-dia-01.mp3',
      priority: 2,
      text: normalizeSpeechText([pTitle1, ...day1.prayer].join('. ')),
    });
  }

  // Priority 3..7: Orações por situação prioritárias para venda
  for (const sit of SITUATIONAL_PRAYERS) {
    const meta = SITUATIONAL_ID_TO_AUDIO_ID[sit.id];
    if (!meta || meta.priority > 10) continue;
    items.push({
      audioId: meta.audioId,
      category: 'situational-prayer',
      label: sit.title,
      fileName: meta.fileName,
      publicUrl: `/audio/${meta.fileName}`,
      priority: meta.priority,
      text: normalizeSpeechText(
        [sit.title, ...sit.prayer, `Passo prático: ${sit.practicalStep}`].join('. ')
      ),
    });
  }

  // Priority 8..47: Demais dias (2..21) e orações em ordem (Dia 2, Oração Dia 2, Dia 3...)
  let seqPriority = 8;
  for (const day of days) {
    const n = day.dayNumber || 0;
    if (n <= 1) continue;
    const pad = String(n).padStart(2, '0');
    items.push({
      audioId: `dia-${pad}`,
      category: 'day',
      label: day.title,
      fileName: `dia-${pad}.mp3`,
      publicUrl: `/audio/dia-${pad}.mp3`,
      priority: seqPriority++,
      text: normalizeSpeechText(
        [
          day.title,
          day.bibleRef || '',
          ...day.message,
          ...day.reflection,
          ...day.prayer,
          ...day.practice,
          day.heartQuote,
        ].join('. ')
      ),
    });

    const pTitle = `Dia ${n} — ${day.title.replace(/^DIA \d+ —\s*/, '')}`;
    items.push({
      audioId: `oracao-dia-${pad}`,
      category: 'ebook-prayer',
      label: `Oração · ${pTitle}`,
      fileName: `oracao-dia-${pad}.mp3`,
      publicUrl: `/audio/oracao-dia-${pad}.mp3`,
      priority: seqPriority++,
      text: normalizeSpeechText([pTitle, ...day.prayer].join('. ')),
    });
  }

  // Priority 48..50: Orações por situação restantes
  for (const sit of SITUATIONAL_PRAYERS) {
    const meta = SITUATIONAL_ID_TO_AUDIO_ID[sit.id];
    if (!meta || meta.priority <= 10) continue;
    items.push({
      audioId: meta.audioId,
      category: 'situational-prayer',
      label: sit.title,
      fileName: meta.fileName,
      publicUrl: `/audio/${meta.fileName}`,
      priority: meta.priority,
      text: normalizeSpeechText(
        [sit.title, ...sit.prayer, `Passo prático: ${sit.practicalStep}`].join('. ')
      ),
    });
  }

  return items.sort((a, b) => a.priority - b.priority);
}

const CATALOG_ITEMS = buildAllOfflineAudioCatalog();
const TEXT_TO_AUDIO_ID = new Map<string, string>(
  CATALOG_ITEMS.map((item) => [item.text, item.audioId])
);

export function resolveRecordedAudioAsset(
  text: string,
  explicitAudioId?: string
): RecordedAudioAsset | null {
  if (explicitAudioId && RECORDED_AUDIO_ASSETS[explicitAudioId]) {
    return RECORDED_AUDIO_ASSETS[explicitAudioId];
  }
  const normalized = normalizeSpeechText(text);
  const matchedId = TEXT_TO_AUDIO_ID.get(normalized);
  if (matchedId && RECORDED_AUDIO_ASSETS[matchedId]) {
    return RECORDED_AUDIO_ASSETS[matchedId];
  }
  return null;
}

export function getPriorityPrefetchAudioUrls(maxCount = 2): string[] {
  return CATALOG_ITEMS.map((item) => RECORDED_AUDIO_ASSETS[item.audioId]?.publicUrl)
    .filter((url): url is string => Boolean(url))
    .slice(0, maxCount);
}
