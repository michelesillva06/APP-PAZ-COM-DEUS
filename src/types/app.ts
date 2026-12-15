export type ScreenId =
  | 'splash'
  | 'login'
  | 'register'
  | 'home'
  | 'prayers'
  | 'bible'
  | 'devotional'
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
  preferredVoice?: 'Kore' | 'Charon' | 'Zephyr';
  lastScreen?: ScreenId;
  createdAt: string;
}

export interface UserAccessStatus {
  hasAccess: boolean;
  source: 'pending' | 'activation_code' | 'admin_approval';
  grantedAt?: string | null;
}

export interface ReadingHistoryItem {
  id: string;
  itemId: string;
  itemType: 'devotional' | 'prayer' | 'study' | 'chapter';
  title: string;
  subtitle?: string;
  readAt: string;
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

export type FavoriteType = 'prayer' | 'study' | 'verse' | 'devotional' | 'message';

export interface FavoriteItem {
  id: string;
  type: FavoriteType;
  title: string;
  subtitle: string;
  savedAt: string;
  verseRef?: string;
  fullText?: string;
  imageUrl?: string;
}

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  mood: 'Gratidão' | 'Paz' | 'Esperança' | 'Clamor';
  verseRef?: string;
  createdAt: string;
}


