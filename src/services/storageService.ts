import {
  getKeepSignedInPreference,
  isSupabaseConfigured,
  setKeepSignedInPreference,
  supabase,
} from '../lib/supabase';
import type {
  FavoriteItem,
  FavoriteType,
  JournalEntry,
  ReadingHistoryItem,
  ScreenId,
  UserAccessStatus,
  UserProfile,
} from '../types/app';
import { clearAudioCache } from './ttsService';

const CACHE_PREFIX = 'paz_com_deus_cache_v3';
const LOCAL_USER_KEY = 'paz_com_deus_local_user_v3';
const LOCAL_AUTH_CRED_KEY = 'paz_com_deus_local_auth_v3';

const VALID_APP_SCREENS = new Set<ScreenId>([
  'home',
  'prayers',
  'devotional',
  'journey',
  'myjourney',
  'favorites',
]);

function cacheKey(userId: string, name: string): string {
  return `${CACHE_PREFIX}:${userId}:${name}`;
}

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + salt);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

function generateSalt(): string {
  const array = new Uint8Array(16);
  window.crypto.getRandomValues(array);
  return Array.from(array, (b) => b.toString(16).padStart(2, '0')).join('');
}

function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'E-mail ou senha incorretos.';
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'Este e-mail já possui uma conta cadastrada. Faça login.';
  }
  return message;
}

function normalizeScreen(value: string | null | undefined): ScreenId {
  if (value && VALID_APP_SCREENS.has(value as ScreenId)) {
    return value as ScreenId;
  }
  return 'home';
}

export interface CloudUserData {
  favorites: FavoriteItem[];
  journalEntries: JournalEntry[];
  completedDays: number[];
  readingHistory: ReadingHistoryItem[];
  lastScreen: ScreenId;
}

export const storageService = {
  isCloudEnabled(): boolean {
    return isSupabaseConfigured;
  },

  getKeepSignedIn(): boolean {
    return getKeepSignedInPreference();
  },

  setKeepSignedIn(keep: boolean): void {
    setKeepSignedInPreference(keep);
  },

  async restoreSession(): Promise<{
    user: UserProfile | null;
    access: UserAccessStatus;
  }> {
    if (supabase) {
      const { data, error } = await supabase.auth.getSession();
      if (!error && data.session?.user) {
        const authUser = data.session.user;
        const [profile, access] = await Promise.all([
          this.fetchOrInitProfile(authUser.id, authUser.email || '', authUser.user_metadata),
          this.getAccessStatus(authUser.id),
        ]);
        return { user: profile, access };
      }
    }

    // Local authentication fallback (no pre-logged account)
    try {
      const raw =
        window.localStorage.getItem(LOCAL_USER_KEY) ??
        window.sessionStorage.getItem(LOCAL_USER_KEY);
      if (!raw) {
        return { user: null, access: { hasAccess: false, source: 'pending' } };
      }
      const user = JSON.parse(raw) as UserProfile;
      return { user, access: { hasAccess: true, source: 'activation_code' } };
    } catch {
      return { user: null, access: { hasAccess: false, source: 'pending' } };
    }
  },

  async fetchOrInitProfile(
    userId: string,
    email: string,
    metadata?: Record<string, unknown>
  ): Promise<UserProfile> {
    const cached = readJson<UserProfile | null>(cacheKey(userId, 'profile'), null);
    if (!supabase) {
      return (
        cached || {
          id: userId,
          name: (metadata?.full_name as string) || email.split('@')[0] || 'Amiga',
          email,
          avatarUrl: '',
          spiritualGoal: 'Fortalecer minha fé e criar o hábito diário da oração',
          dailyReminderTime: '07:30',
          preferredVoice: 'Kore',
          lastScreen: 'home',
          createdAt: new Date().toISOString(),
        }
      );
    }

    const { data } = await supabase
      .from('profiles')
      .select('id, full_name, email, avatar_url, spiritual_goal, daily_reminder_time, preferred_voice, last_screen, created_at')
      .eq('id', userId)
      .maybeSingle();

    if (data) {
      const profile: UserProfile = {
        id: data.id,
        name: data.full_name || email.split('@')[0] || 'Amiga',
        email: data.email || email,
        avatarUrl: data.avatar_url || '',
        spiritualGoal: data.spiritual_goal || 'Fortalecer minha fé e criar o hábito diário da oração',
        dailyReminderTime: data.daily_reminder_time || '07:30',
        preferredVoice: (data.preferred_voice as UserProfile['preferredVoice']) || 'Kore',
        lastScreen: normalizeScreen(data.last_screen),
        createdAt: data.created_at || new Date().toISOString(),
      };
      writeJson(cacheKey(userId, 'profile'), profile);
      return profile;
    }

    const fallbackName = (metadata?.full_name as string) || email.split('@')[0] || 'Amiga';
    const profile: UserProfile = {
      id: userId,
      name: fallbackName,
      email,
      avatarUrl: '',
      spiritualGoal: 'Fortalecer minha fé e criar o hábito diário da oração',
      dailyReminderTime: '07:30',
      preferredVoice: 'Kore',
      lastScreen: 'home',
      createdAt: new Date().toISOString(),
    };
    writeJson(cacheKey(userId, 'profile'), profile);
    return profile;
  },

  async getAccessStatus(_userId: string): Promise<UserAccessStatus> {
    return { hasAccess: true, source: 'activation_code' };
  },

  async redeemActivationCode(_code: string): Promise<{ ok: boolean; error?: string }> {
    return { ok: true };
  },

  async signIn(
    email: string,
    password: string,
    keepSignedIn: boolean
  ): Promise<{ user: UserProfile; access: UserAccessStatus }> {
    setKeepSignedInPreference(keepSignedIn);

    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw new Error(translateAuthError(error.message));
      const authUser = data.user;
      const [profile, access] = await Promise.all([
        this.fetchOrInitProfile(authUser.id, authUser.email || email, authUser.user_metadata),
        this.getAccessStatus(authUser.id),
      ]);
      return { user: profile, access };
    }

    // Local authentication check using salted hash
    const cleanedEmail = email.trim().toLowerCase();
    const credRaw = window.localStorage.getItem(`${LOCAL_AUTH_CRED_KEY}:${cleanedEmail}`);
    if (!credRaw) {
      throw new Error(
        'E-mail ainda não cadastrado neste aparelho. Se é sua primeira vez aqui, toque em “Criar meu acesso”.'
      );
    }

    const { salt, passwordHash } = JSON.parse(credRaw) as { salt: string; passwordHash: string };
    const computedHash = await hashPassword(password, salt);
    if (computedHash !== passwordHash) {
      throw new Error(
        'Senha incorreta para este e-mail. Tente novamente ou toque em “Esqueci minha senha”.'
      );
    }

    const profileRaw = window.localStorage.getItem(`${LOCAL_USER_KEY}:${cleanedEmail}`);
    if (!profileRaw) {
      throw new Error('Perfil de usuário não encontrado neste aparelho.');
    }

    const profile = JSON.parse(profileRaw) as UserProfile;
    const serialized = JSON.stringify(profile);
    if (keepSignedIn) {
      window.sessionStorage.removeItem(LOCAL_USER_KEY);
      window.localStorage.setItem(LOCAL_USER_KEY, serialized);
    } else {
      window.localStorage.removeItem(LOCAL_USER_KEY);
      window.sessionStorage.setItem(LOCAL_USER_KEY, serialized);
    }

    return { user: profile, access: { hasAccess: true, source: 'activation_code' } };
  },

  async register(input: {
    name: string;
    email: string;
    password: string;
    spiritualGoal: string;
  }): Promise<{
    user: UserProfile | null;
    access: UserAccessStatus;
    needsEmailConfirmation: boolean;
  }> {
    setKeepSignedInPreference(true);

    if (supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: input.email.trim(),
        password: input.password,
        options: {
          data: {
            full_name: input.name.trim(),
            spiritual_goal: input.spiritualGoal,
          },
        },
      });
      if (error) throw new Error(translateAuthError(error.message));

      if (data.session && data.user) {
        const [profile, access] = await Promise.all([
          this.fetchOrInitProfile(data.user.id, data.user.email || input.email.trim(), data.user.user_metadata),
          this.getAccessStatus(data.user.id),
        ]);
        return { user: profile, access, needsEmailConfirmation: false };
      }
    }

    // Local registration with secure salted hash (never storing plain text password)
    const cleanedEmail = input.email.trim().toLowerCase();
    const existingCred = window.localStorage.getItem(`${LOCAL_AUTH_CRED_KEY}:${cleanedEmail}`);
    if (existingCred) {
      const duplicateErr = new Error(
        'Este e-mail já tem acesso neste aparelho. Entre com sua senha ou toque em “Esqueci minha senha” para redefinir.'
      ) as Error & { code?: string };
      duplicateErr.code = 'EMAIL_ALREADY_EXISTS';
      throw duplicateErr;
    }

    const salt = generateSalt();
    const passwordHash = await hashPassword(input.password, salt);

    window.localStorage.setItem(
      `${LOCAL_AUTH_CRED_KEY}:${cleanedEmail}`,
      JSON.stringify({ salt, passwordHash })
    );

    const profile: UserProfile = {
      id: `local-${cleanedEmail}`,
      name: input.name.trim(),
      email: cleanedEmail,
      avatarUrl: '',
      spiritualGoal: input.spiritualGoal,
      dailyReminderTime: '07:00',
      preferredVoice: 'Charon',
      lastScreen: 'home',
      createdAt: new Date().toISOString(),
    };

    window.sessionStorage.removeItem(LOCAL_USER_KEY);
    window.localStorage.setItem(`${LOCAL_USER_KEY}:${cleanedEmail}`, JSON.stringify(profile));
    window.localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(profile));

    return {
      user: profile,
      access: { hasAccess: true, source: 'activation_code' },
      needsEmailConfirmation: false,
    };
  },

  hasLocalAccount(): boolean {
    if (typeof window === 'undefined') return false;
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(`${LOCAL_AUTH_CRED_KEY}:`)) {
        return true;
      }
    }
    return false;
  },

  async resetLocalPassword(
    email: string,
    newPassword: string
  ): Promise<{ user: UserProfile; access: UserAccessStatus }> {
    if (typeof window === 'undefined') {
      throw new Error('Armazenamento local indisponível.');
    }
    const cleanedEmail = email.trim().toLowerCase();
    const credKey = `${LOCAL_AUTH_CRED_KEY}:${cleanedEmail}`;
    const credRaw = window.localStorage.getItem(credKey);
    if (!credRaw) {
      throw new Error(
        'E-mail não encontrado neste aparelho. Se é sua primeira vez aqui, toque em “Criar meu acesso”.'
      );
    }
    const salt = generateSalt();
    const passwordHash = await hashPassword(newPassword, salt);
    window.localStorage.setItem(credKey, JSON.stringify({ salt, passwordHash }));

    const profileRaw = window.localStorage.getItem(`${LOCAL_USER_KEY}:${cleanedEmail}`);
    const profile: UserProfile = profileRaw
      ? (JSON.parse(profileRaw) as UserProfile)
      : {
          id: `local-${cleanedEmail}`,
          name: cleanedEmail.split('@')[0] || 'Amiga',
          email: cleanedEmail,
          avatarUrl: '',
          spiritualGoal: 'Encontrando a Paz com Deus — Jornada de 21 dias',
          dailyReminderTime: '07:00',
          preferredVoice: 'Charon',
          lastScreen: 'home',
          createdAt: new Date().toISOString(),
        };

    const serialized = JSON.stringify(profile);
    window.localStorage.setItem(`${LOCAL_USER_KEY}:${cleanedEmail}`, serialized);
    if (getKeepSignedInPreference()) {
      window.sessionStorage.removeItem(LOCAL_USER_KEY);
      window.localStorage.setItem(LOCAL_USER_KEY, serialized);
    } else {
      window.localStorage.removeItem(LOCAL_USER_KEY);
      window.sessionStorage.setItem(LOCAL_USER_KEY, serialized);
    }

    return { user: profile, access: { hasAccess: true, source: 'activation_code' } };
  },

  async sendPasswordReset(_email: string): Promise<void> {
    throw new Error('Use a opção de redefinição de senha diretamente neste aparelho.');
  },

  async updatePassword(_newPassword: string): Promise<void> {
    throw new Error('Atualização de senha indisponível neste modo.');
  },

  async signOut(): Promise<void> {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(LOCAL_USER_KEY);
      window.sessionStorage.removeItem(LOCAL_USER_KEY);
    }
    if (supabase) {
      await supabase.auth.signOut();
    }
  },

  clearAllLocalData(): void {
    clearAudioCache();
    if (typeof window === 'undefined') return;
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.includes('paz_com_deus')) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => window.localStorage.removeItem(k));
    window.sessionStorage.clear();
  },

  async loadUserCloudData(userId: string): Promise<CloudUserData> {
    const cachedFavs = readJson<FavoriteItem[]>(cacheKey(userId, 'favorites'), []);
    const cachedJournal = readJson<JournalEntry[]>(cacheKey(userId, 'journal'), []);
    const cachedDays = readJson<number[]>(cacheKey(userId, 'days'), []);
    const cachedHistory = readJson<ReadingHistoryItem[]>(cacheKey(userId, 'history'), []);
    const cachedScreen = normalizeScreen(readJson<string>(cacheKey(userId, 'lastScreen'), 'home'));

    return {
      favorites: cachedFavs,
      journalEntries: cachedJournal,
      completedDays: cachedDays,
      readingHistory: cachedHistory,
      lastScreen: cachedScreen,
    };
  },

  async updateProfile(profile: UserProfile): Promise<UserProfile> {
    writeJson(cacheKey(profile.id, 'profile'), profile);
    writeJson(LOCAL_USER_KEY, profile);
    return profile;
  },

  saveLastScreen(userId: string, screen: ScreenId): void {
    if (!VALID_APP_SCREENS.has(screen)) return;
    writeJson(cacheKey(userId, 'lastScreen'), screen);
  },

  saveFavoritesLocal(userId: string, items: FavoriteItem[]): void {
    writeJson(cacheKey(userId, 'favorites'), items);
  },

  async addFavoriteCloud(_userId: string, _item: FavoriteItem): Promise<void> {},
  async removeFavoriteCloud(_userId: string, _itemId: string, _itemType: FavoriteType): Promise<void> {},

  saveJournalLocal(userId: string, entries: JournalEntry[]): void {
    writeJson(cacheKey(userId, 'journal'), entries);
  },

  async addJournalCloud(_userId: string, entry: JournalEntry): Promise<JournalEntry> { return entry; },
  async deleteJournalCloud(_userId: string, _id: string): Promise<void> {},

  saveCompletedDaysLocal(userId: string, days: number[]): void {
    writeJson(cacheKey(userId, 'days'), days);
  },

  async toggleCompletedDayCloud(_userId: string, _dayNumber: number, _completed: boolean): Promise<void> {},

  saveReadingHistoryLocal(userId: string, history: ReadingHistoryItem[]): void {
    writeJson(cacheKey(userId, 'history'), history);
  },

  loadCompletedExercisesLocal(userId: string): Record<number, string> {
    return readJson<Record<number, string>>(cacheKey(userId, 'exercises'), {});
  },

  saveCompletedExercisesLocal(userId: string, map: Record<number, string>): void {
    writeJson(cacheKey(userId, 'exercises'), map);
  },

  async recordReadingCloud(_userId: string, _item: Omit<ReadingHistoryItem, 'id' | 'readAt'>): Promise<void> {},

  savePreferredVoice(_userId: string, _voice: 'Kore' | 'Charon' | 'Zephyr'): void {},
};
