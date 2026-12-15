import {
  INITIAL_CHAT_MESSAGES,
  INITIAL_FAVORITES,
  INITIAL_JOURNAL,
  ASSETS,
} from '../data/content';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { ChatMessage, FavoriteItem, JournalEntry, UserProfile } from '../types/app';

const STORAGE_KEYS = {
  user: 'paz_com_deus_user_v1',
  favorites: 'paz_com_deus_favorites_v1',
  journal: 'paz_com_deus_journal_v1',
  completedDays: 'paz_com_deus_journey_days_v1',
  chat: 'paz_com_deus_chat_v1',
};

export const DEFAULT_DEMO_USER: UserProfile = {
  id: 'demo-maria',
  name: 'Maria',
  email: 'maria@pazcomdeus.app',
  avatarUrl: ASSETS.avatarMaria,
  spiritualGoal: 'Fortalecer minha fé e criar o hábito diário da oração',
  dailyReminderTime: '07:30',
  createdAt: new Date().toISOString(),
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export const storageService = {
  isCloudEnabled(): boolean {
    return isSupabaseConfigured;
  },

  getUser(): UserProfile | null {
    const user = readJson<UserProfile | null>(STORAGE_KEYS.user, null);
    if (user && user.avatarUrl.includes('user_avatar_maria_1797272791028')) {
      const updated = { ...user, avatarUrl: ASSETS.avatarMaria };
      writeJson(STORAGE_KEYS.user, updated);
      return updated;
    }
    return user;
  },

  async signIn(email: string, password: string): Promise<UserProfile> {
    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message);
      const authUser = data.user;
      const profile: UserProfile = {
        id: authUser.id,
        name: (authUser.user_metadata?.full_name as string) || email.split('@')[0] || 'Maria',
        email: authUser.email || email,
        avatarUrl: ASSETS.avatarMaria,
        spiritualGoal: 'Fortalecer minha fé e criar o hábito diário da oração',
        dailyReminderTime: '07:30',
        createdAt: authUser.created_at,
      };
      writeJson(STORAGE_KEYS.user, profile);
      return profile;
    }

    const existing = this.getUser();
    if (existing && existing.email.toLowerCase() === email.toLowerCase()) {
      return existing;
    }

    const derivedName =
      email.trim().toLowerCase() === DEFAULT_DEMO_USER.email
        ? 'Maria'
        : (email.split('@')[0] || 'Maria').replace(/^\w/, (c) => c.toUpperCase());

    const profile: UserProfile = {
      ...DEFAULT_DEMO_USER,
      id: `local-${Date.now()}`,
      name: derivedName,
      email: email.trim() || DEFAULT_DEMO_USER.email,
    };
    writeJson(STORAGE_KEYS.user, profile);
    return profile;
  },

  async signInDemo(): Promise<UserProfile> {
    writeJson(STORAGE_KEYS.user, DEFAULT_DEMO_USER);
    return DEFAULT_DEMO_USER;
  },

  async register(input: {
    name: string;
    email: string;
    password: string;
    spiritualGoal: string;
  }): Promise<UserProfile> {
    if (supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: input.email,
        password: input.password,
        options: {
          data: {
            full_name: input.name,
            spiritual_goal: input.spiritualGoal,
          },
        },
      });
      if (error) throw new Error(error.message);
      const userId = data.user?.id || `sb-${Date.now()}`;
      await supabase.from('profiles').upsert({
        id: userId,
        full_name: input.name,
        email: input.email,
        spiritual_goal: input.spiritualGoal,
      });
      const profile: UserProfile = {
        id: userId,
        name: input.name,
        email: input.email,
        avatarUrl: ASSETS.avatarMaria,
        spiritualGoal: input.spiritualGoal,
        dailyReminderTime: '07:30',
        createdAt: new Date().toISOString(),
      };
      writeJson(STORAGE_KEYS.user, profile);
      return profile;
    }

    const profile: UserProfile = {
      id: `local-${Date.now()}`,
      name: input.name.trim(),
      email: input.email.trim(),
      avatarUrl: ASSETS.avatarMaria,
      spiritualGoal: input.spiritualGoal,
      dailyReminderTime: '07:30',
      createdAt: new Date().toISOString(),
    };
    writeJson(STORAGE_KEYS.user, profile);
    return profile;
  },

  async updateProfile(profile: UserProfile): Promise<UserProfile> {
    writeJson(STORAGE_KEYS.user, profile);
    if (supabase) {
      await supabase.from('profiles').upsert({
        id: profile.id,
        full_name: profile.name,
        email: profile.email,
        spiritual_goal: profile.spiritualGoal,
        daily_reminder_time: profile.dailyReminderTime,
        updated_at: new Date().toISOString(),
      });
    }
    return profile;
  },

  async signOut(): Promise<void> {
    localStorage.removeItem(STORAGE_KEYS.user);
    if (supabase) {
      await supabase.auth.signOut();
    }
  },

  getFavorites(): FavoriteItem[] {
    return readJson<FavoriteItem[]>(STORAGE_KEYS.favorites, INITIAL_FAVORITES);
  },

  saveFavorites(items: FavoriteItem[]): void {
    writeJson(STORAGE_KEYS.favorites, items);
  },

  getJournalEntries(): JournalEntry[] {
    return readJson<JournalEntry[]>(STORAGE_KEYS.journal, INITIAL_JOURNAL);
  },

  saveJournalEntries(entries: JournalEntry[]): void {
    writeJson(STORAGE_KEYS.journal, entries);
  },

  getCompletedDays(): number[] {
    // Starts at Day 7 of 21 (days 1..6 completed) matching the reference screen
    return readJson<number[]>(STORAGE_KEYS.completedDays, [1, 2, 3, 4, 5, 6]);
  },

  saveCompletedDays(days: number[]): void {
    writeJson(STORAGE_KEYS.completedDays, days);
  },

  getChatMessages(): ChatMessage[] {
    return readJson<ChatMessage[]>(STORAGE_KEYS.chat, INITIAL_CHAT_MESSAGES);
  },

  saveChatMessages(messages: ChatMessage[]): void {
    writeJson(STORAGE_KEYS.chat, messages);
  },
};
