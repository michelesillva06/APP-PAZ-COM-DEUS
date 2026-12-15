import { ASSETS } from './content';
import { MONTH_01 } from './months/m01';
import { MONTH_02 } from './months/m02';
import { MONTH_03 } from './months/m03';
import { MONTH_04 } from './months/m04';
import { MONTH_05 } from './months/m05';
import { MONTH_06 } from './months/m06';
import { MONTH_07 } from './months/m07';
import { MONTH_08 } from './months/m08';
import { MONTH_09 } from './months/m09';
import { MONTH_10 } from './months/m10';
import { MONTH_11 } from './months/m11';
import { MONTH_12 } from './months/m12';
import type {
  AudioMeditation,
  BibleStudy,
  DailyDevotional,
  PrayerItem,
} from '../types/app';
import type { DailyContextPack, RawDailyEntry } from '../types/daily';

const ALL_MONTHS: RawDailyEntry[][] = [
  MONTH_01,
  MONTH_02,
  MONTH_03,
  MONTH_04,
  MONTH_05,
  MONTH_06,
  MONTH_07,
  MONTH_08,
  MONTH_09,
  MONTH_10,
  MONTH_11,
  MONTH_12,
];

const HERO_GALLERY = [
  ASSETS.dailyBible,
  ASSETS.morningHorizon,
  ASSETS.devotionalSprout,
  ASSETS.challengeMountain,
];

const PT_MONTH_NAMES = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];

export function getDayOfYear(date: Date = new Date()): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff =
    date.getTime() -
    start.getTime() +
    (start.getTimezoneOffset() - date.getTimezoneOffset()) * 60 * 1000;
  return Math.max(1, Math.min(366, Math.floor(diff / (1000 * 60 * 60 * 24))));
}

export function getDailyEntryForDate(date: Date = new Date()): {
  pack: DailyContextPack;
  homeMessage: {
    id: string;
    kicker: string;
    dateLabel: string;
    title: string;
    verseText: string;
    verseRef: string;
    imageUrl: string;
    theme: string;
  };
  devotional: DailyDevotional;
  dailyPrayer: PrayerItem;
  featuredVerse: {
    id: string;
    text: string;
    reference: string;
    theme: string;
    imageUrl: string;
    contextualMessages: Array<{ ref: string; text: string }>;
  };
  dailyStudy: BibleStudy;
  dailyAudio: AudioMeditation;
} {
  const monthIdx = date.getMonth(); // 0..11
  const dayOfMonth = date.getDate(); // 1..31
  const monthEntries = ALL_MONTHS[monthIdx] || MONTH_12;
  const raw =
    monthEntries.find((e) => e.day === dayOfMonth) ||
    monthEntries[monthEntries.length - 1];

  const dayOfYear = getDayOfYear(date);
  const dateLabel = `${dayOfMonth} de ${PT_MONTH_NAMES[monthIdx]}`;

  // Rotate curated photography smoothly while matching the classic Home hero look
  const heroImage =
    monthIdx === 11 && dayOfMonth === 14
      ? ASSETS.dailyBible
      : HERO_GALLERY[dayOfYear % HERO_GALLERY.length];
  const devotionalImage =
    monthIdx === 11 && dayOfMonth === 14
      ? ASSETS.devotionalSprout
      : HERO_GALLERY[(dayOfYear + 2) % HERO_GALLERY.length];
  const bibleImage =
    monthIdx === 11 && dayOfMonth === 14
      ? ASSETS.morningHorizon
      : HERO_GALLERY[(dayOfYear + 1) % HERO_GALLERY.length];

  const pack: DailyContextPack = {
    dayOfYear,
    month: monthIdx + 1,
    dayOfMonth,
    dateLabel,
    theme: raw.theme,
    homeTitle: raw.homeTitle,
    subtitle: raw.subtitle,
    verseRef: raw.verseRef,
    verseText: raw.verseText,
    extraVerses: raw.extraVerses,
    reflection: raw.reflection,
    reflectionQuestions: [
      raw.question,
      `Como você pode aplicar "${raw.theme}" na sua casa ou rotina hoje?`,
    ],
    prayer: raw.prayer,
    application: raw.application,
    heroImage,
    devotionalImage,
    bibleImage,
  };

  const dayKey = `${String(monthIdx + 1).padStart(2, '0')}-${String(dayOfMonth).padStart(2, '0')}`;

  const homeMessage = {
    id: `msg-${dayKey}`,
    kicker: `Mensagem do Dia · ${dateLabel}`,
    dateLabel,
    title: raw.homeTitle,
    verseText: raw.verseText,
    verseRef: raw.verseRef,
    imageUrl: heroImage,
    theme: raw.theme,
  };

  const devotional: DailyDevotional = {
    id: `devotional-${dayKey}`,
    dateLabel: `${dateLabel} · ${raw.theme}`,
    title: raw.theme,
    subtitle: raw.subtitle,
    leadParagraph: raw.reflection[0],
    paragraphs: [raw.reflection[1], raw.reflection[2]],
    verseRef: raw.verseRef,
    verseText: raw.verseText,
    reflectionQuestions: pack.reflectionQuestions,
    closingPrayer: raw.prayer.join(' '),
    imageUrl: devotionalImage,
  };

  const dailyPrayer: PrayerItem = {
    id: `prayer-daily-${dayKey}`,
    title: `Oração do Dia · ${raw.theme}`,
    subtitle: `${dateLabel} — No contexto da Palavra de hoje`,
    category: 'Paz',
    duration: '3 min',
    verseRef: raw.verseRef,
    verseText: raw.verseText,
    body: [raw.prayer[0], raw.prayer[1], `Passo de fé hoje: ${raw.application}`],
    imageUrl: heroImage,
    themeGradient: 'from-[#3B5242] via-[#283B2E] to-[#18241C]',
  };

  const featuredVerse = {
    id: `verse-${dayKey}`,
    text: raw.verseText,
    reference: raw.verseRef,
    theme: raw.theme,
    imageUrl: bibleImage,
    contextualMessages: raw.extraVerses,
  };

  const dailyStudy: BibleStudy = {
    id: `study-daily-${dayKey}`,
    title: `Estudo de Hoje: ${raw.theme}`,
    subtitle: `${dateLabel} · ${raw.verseRef}`,
    duration: '4 min de leitura',
    verseRef: raw.verseRef,
    verseText: raw.verseText,
    imageUrl: heroImage,
    themeGradient: 'from-[#564336] via-[#3A2E25] to-[#231B16]',
    sections: [
      {
        heading: '1. Compreendendo a Palavra de hoje',
        content: `${raw.reflection[0]} ${raw.reflection[1]}`,
      },
      {
        heading: '2. Conexão com outras passagens bíblicas',
        content: raw.extraVerses
          .map((v) => `${v.ref}: ${v.text}`)
          .join(' '),
      },
    ],
    application: raw.application,
  };

  const dailyAudio: AudioMeditation = {
    id: `audio-daily-${dayKey}`,
    title: `Oração do Dia: ${raw.theme}`,
    subtitle: `${dateLabel} · Meditação no contexto de hoje`,
    durationLabel: '02:45',
    verseRef: raw.verseRef,
    script: `${raw.homeTitle}. ${raw.verseText} ${raw.reflection[0]} ${raw.prayer[0]} ${raw.prayer[1]}`,
  };

  return {
    pack,
    homeMessage,
    devotional,
    dailyPrayer,
    featuredVerse,
    dailyStudy,
    dailyAudio,
  };
}
