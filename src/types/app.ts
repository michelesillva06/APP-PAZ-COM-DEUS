export type ScreenId =
  | 'splash'
  | 'login'
  | 'register'
  | 'home'
  | 'prayers'
  | 'bible'
  | 'devotional'
  | 'assistant'
  | 'journey'
  | 'favorites'
  | 'journal'
  | 'profile';

export type BottomTabId = 'home' | 'favorites' | 'journal' | 'profile';

export type PrayerCategory = 'Todas' | 'Família' | 'Saúde' | 'Trabalho' | 'Paz' | 'Gratidão';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  spiritualGoal: string;
  dailyReminderTime: string;
  createdAt: string;
}

export interface PrayerItem {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<PrayerCategory, 'Todas'>;
  duration: string;
  verseRef: string;
  verseText: string;
  body: string[];
  imageUrl?: string;
  themeGradient: string;
}

export interface BibleStudy {
  id: string;
  title: string;
  subtitle: string;
  duration: string;
  verseRef: string;
  verseText: string;
  sections: Array<{ heading: string; content: string }>;
  application: string;
  imageUrl?: string;
  themeGradient: string;
}

export interface BibleChapter {
  id: string;
  book: string;
  chapter: number;
  title: string;
  verses: Array<{ number: number; text: string }>;
}

export interface DailyDevotional {
  id: string;
  dateLabel: string;
  title: string;
  subtitle: string;
  leadParagraph: string;
  paragraphs: string[];
  verseRef: string;
  verseText: string;
  reflectionQuestions: string[];
  closingPrayer: string;
  imageUrl: string;
}

export interface JourneyDay {
  day: number;
  title: string;
  theme: string;
  verseRef: string;
  verseText: string;
  practice: string;
  prayer: string;
}

export interface AudioMeditation {
  id: string;
  title: string;
  subtitle: string;
  durationLabel: string;
  script: string;
  verseRef: string;
}

export type FavoriteType = 'prayer' | 'study' | 'verse' | 'devotional';

export interface FavoriteItem {
  id: string;
  type: FavoriteType;
  title: string;
  subtitle: string;
  savedAt: string;
}

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  mood: 'Gratidão' | 'Paz' | 'Esperança' | 'Clamor';
  verseRef?: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  showPrayerAction?: boolean;
}
