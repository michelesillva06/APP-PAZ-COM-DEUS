export interface RawDailyEntry {
  day: number; // 1..31 within the month
  theme: string;
  homeTitle: string;
  subtitle: string;
  verseRef: string;
  verseText: string;
  extraVerses: Array<{ ref: string; text: string }>;
  reflection: [string, string, string];
  question: string;
  prayer: [string, string];
  application: string;
}

export interface DailyContextPack {
  dayOfYear: number; // 1..366
  month: number; // 1..12
  dayOfMonth: number; // 1..31
  dateLabel: string;
  theme: string;
  homeTitle: string;
  subtitle: string;
  verseRef: string;
  verseText: string;
  extraVerses: Array<{ ref: string; text: string }>;
  reflection: [string, string, string];
  reflectionQuestions: [string, string];
  prayer: [string, string];
  application: string;
  heroImage: string;
  devotionalImage: string;
  bibleImage: string;
}
