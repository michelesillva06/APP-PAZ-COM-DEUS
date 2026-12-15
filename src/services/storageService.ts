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

const CACHE_PREFIX = 'paz_com_deus_cache_v2';
const PREVIEW_USER_KEY = 'paz_com_deus_preview_user_v2';

const VALID_APP_SCREENS = new Set<ScreenId>([
  'home',
  'prayers',
  'bible',
  'devotional',
  'journey',
  'favorites',
  'journal',
  'profile',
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
    // ignore storage quota errors
  }
}

function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'E-mail ou senha incorretos.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Confirme seu e-mail pelo link enviado antes de entrar.';
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'Este e-mail já possui uma conta cadastrada.';
  }
  if (lower.includes('password should be at least')) {
    return 'A senha deve ter pelo menos 6 caracteres.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Muitas tentativas em sequência. Aguarde um instante e tente novamente.';
  }
  return message;
}

function normalizeScreen(value: string | null | undefined): ScreenId {
  if (value && VALID_APP_SCREENS.has(value as ScreenId)) {
    return value as ScreenId;
  }
  return 'home';
}

function clearUserScopedCache(): void {
  if (typeof window === 'undefined') return;
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && (k.startsWith(CACHE_PREFIX) || k === PREVIEW_USER_KEY || k.startsWith('paz_com_deus_'))) {
        if (k !== 'paz_com_deus_keep_signed_in_v1') {
          keysToRemove.push(k);
        }
      }
    }
    keysToRemove.forEach((k) => window.localStorage.removeItem(k));
    window.sessionStorage.removeItem(PREVIEW_USER_KEY);
  } catch {
    // ignore
  }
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
      if (error || !data.session?.user) {
        return { user: null, access: { hasAccess: false, source: 'pending' } };
      }
      const authUser = data.session.user;
      const [profile, access] = await Promise.all([
        this.fetchOrInitProfile(authUser.id, authUser.email || '', authUser.user_metadata),
        this.getAccessStatus(authUser.id),
      ]);
      return { user: profile, access };
    }

    // Preview mode fallback when Supabase env vars are not configured yet
    // Never grants lifetime access from localStorage.
    try {
      const raw =
        window.localStorage.getItem(PREVIEW_USER_KEY) ??
        window.sessionStorage.getItem(PREVIEW_USER_KEY);
      if (!raw) {
        return { user: null, access: { hasAccess: false, source: 'pending' } };
      }
      const user = JSON.parse(raw) as UserProfile;
      return { user, access: { hasAccess: false, source: 'pending' } };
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
          name: (metadata?.full_name as string) || email.split('@')[0] || 'Visitante',
          email,
          avatarUrl: '',
          spiritualGoal:
            (metadata?.spiritual_goal as string) ||
            'Fortalecer minha fé e criar o hábito diário da oração',
          dailyReminderTime: '07:30',
          preferredVoice: 'Kore',
          lastScreen: 'home',
          createdAt: new Date().toISOString(),
        }
      );
    }

    const { data } = await supabase
      .from('profiles')
      .select(
        'id, full_name, email, avatar_url, spiritual_goal, daily_reminder_time, preferred_voice, last_screen, created_at'
      )
      .eq('id', userId)
      .maybeSingle();

    if (data) {
      const profile: UserProfile = {
        id: data.id,
        name: data.full_name || email.split('@')[0] || 'Visitante',
        email: data.email || email,
        avatarUrl: data.avatar_url || '',
        spiritualGoal:
          data.spiritual_goal || 'Fortalecer minha fé e criar o hábito diário da oração',
        dailyReminderTime: data.daily_reminder_time || '07:30',
        preferredVoice: (data.preferred_voice as UserProfile['preferredVoice']) || 'Kore',
        lastScreen: normalizeScreen(data.last_screen),
        createdAt: data.created_at || new Date().toISOString(),
      };
      writeJson(cacheKey(userId, 'profile'), profile);
      return profile;
    }

    const fallbackName =
      (metadata?.full_name as string) || email.split('@')[0] || 'Visitante';
    const fallbackGoal =
      (metadata?.spiritual_goal as string) ||
      'Fortalecer minha fé e criar o hábito diário da oração';

    await supabase.from('profiles').upsert({
      id: userId,
      full_name: fallbackName,
      email,
      spiritual_goal: fallbackGoal,
    });

    const profile: UserProfile = {
      id: userId,
      name: fallbackName,
      email,
      avatarUrl: '',
      spiritualGoal: fallbackGoal,
      dailyReminderTime: '07:30',
      preferredVoice: 'Kore',
      lastScreen: 'home',
      createdAt: new Date().toISOString(),
    };
    writeJson(cacheKey(userId, 'profile'), profile);
    return profile;
  },

  async getAccessStatus(userId: string): Promise<UserAccessStatus> {
    if (!supabase) {
      return { hasAccess: false, source: 'pending' };
    }
    const { data, error } = await supabase
      .from('user_access')
      .select('has_access, access_source, granted_at')
      .eq('user_id', userId)
      .maybeSingle();

    if (error || !data) {
      return { hasAccess: false, source: 'pending' };
    }

    return {
      hasAccess: Boolean(data.has_access),
      source: (data.access_source as UserAccessStatus['source']) || 'pending',
      grantedAt: data.granted_at,
    };
  },

  async redeemActivationCode(code: string): Promise<{ ok: boolean; error?: string }> {
    const clean = code.trim();
    if (!clean) {
      return { ok: false, error: 'Digite seu código de ativação.' };
    }
    if (!supabase) {
      return {
        ok: false,
        error:
          'Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY para validar códigos no servidor.',
      };
    }

    const { data, error } = await supabase.rpc('redeem_activation_code', {
      p_code: clean,
    });

    if (error) {
      return { ok: false, error: translateAuthError(error.message) };
    }

    const result = data as { ok?: boolean; error?: string } | null;
    if (result?.ok) {
      return { ok: true };
    }
    return { ok: false, error: result?.error || 'Código inválido ou já utilizado.' };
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

    // Local preview fallback (without storing password)
    const cleanedEmail = email.trim();
    const localPart = cleanedEmail.split('@')[0] || 'Visitante';
    const derivedName = localPart
      .replace(/[._-]+/g, ' ')
      .trim()
      .replace(/\b\w/g, (c) => c.toUpperCase());

    const profile: UserProfile = {
      id: `preview-${cleanedEmail.toLowerCase()}`,
      name: derivedName || 'Visitante',
      email: cleanedEmail,
      avatarUrl: '',
      spiritualGoal: 'Fortalecer minha fé e criar o hábito diário da oração',
      dailyReminderTime: '07:30',
      preferredVoice: 'Kore',
      lastScreen: 'home',
      createdAt: new Date().toISOString(),
    };
    const serialized = JSON.stringify(profile);
    if (keepSignedIn) {
      window.localStorage.setItem(PREVIEW_USER_KEY, serialized);
    } else {
      window.sessionStorage.setItem(PREVIEW_USER_KEY, serialized);
    }
    return { user: profile, access: { hasAccess: false, source: 'pending' } };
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
          emailRedirectTo:
            typeof window !== 'undefined' ? window.location.origin : undefined,
          data: {
            full_name: input.name.trim(),
            spiritual_goal: input.spiritualGoal,
          },
        },
      });
      if (error) throw new Error(translateAuthError(error.message));

      if (!data.session || !data.user) {
        return {
          user: null,
          access: { hasAccess: false, source: 'pending' },
          needsEmailConfirmation: true,
        };
      }

      const [profile, access] = await Promise.all([
        this.fetchOrInitProfile(
          data.user.id,
          data.user.email || input.email.trim(),
          data.user.user_metadata
        ),
        this.getAccessStatus(data.user.id),
      ]);

      return {
        user: profile,
        access,
        needsEmailConfirmation: false,
      };
    }

    const profile: UserProfile = {
      id: `preview-${input.email.trim().toLowerCase()}`,
      name: input.name.trim(),
      email: input.email.trim(),
      avatarUrl: '',
      spiritualGoal: input.spiritualGoal,
      dailyReminderTime: '07:30',
      preferredVoice: 'Kore',
      lastScreen: 'home',
      createdAt: new Date().toISOString(),
    };
    window.localStorage.setItem(PREVIEW_USER_KEY, JSON.stringify(profile));
    return {
      user: profile,
      access: { hasAccess: false, source: 'pending' },
      needsEmailConfirmation: false,
    };
  },

  async sendPasswordReset(email: string): Promise<void> {
    if (!supabase) {
      throw new Error(
        'Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY para enviar recuperação de senha por e-mail.'
      );
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: typeof window !== 'undefined' ? window.location.origin : undefined,
    });
    if (error) throw new Error(translateAuthError(error.message));
  },

  async updatePassword(newPassword: string): Promise<void> {
    if (!supabase) {
      throw new Error('Supabase não configurado neste ambiente.');
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw new Error(translateAuthError(error.message));
  },

  async signOut(): Promise<void> {
    clearUserScopedCache();
    if (supabase) {
      await supabase.auth.signOut();
    }
  },

  async loadUserCloudData(userId: string): Promise<CloudUserData> {
    const cachedFavs = readJson<FavoriteItem[]>(cacheKey(userId, 'favorites'), []);
    const cachedJournal = readJson<JournalEntry[]>(cacheKey(userId, 'journal'), []);
    const cachedDays = readJson<number[]>(cacheKey(userId, 'days'), []);
    const cachedHistory = readJson<ReadingHistoryItem[]>(cacheKey(userId, 'history'), []);
    const cachedScreen = normalizeScreen(
      readJson<string>(cacheKey(userId, 'lastScreen'), 'home')
    );

    if (!supabase) {
      return {
        favorites: cachedFavs,
        journalEntries: cachedJournal,
        completedDays: cachedDays,
        readingHistory: cachedHistory,
        lastScreen: cachedScreen,
      };
    }

    const [favRes, journalRes, daysRes, historyRes, profileRes] = await Promise.all([
      supabase
        .from('favorites')
        .select('item_id, item_type, title, subtitle, verse_ref, full_text, image_url, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false }),
      supabase
        .from('journal_entries')
        .select('id, title, content, mood, verse_ref, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false }),
      supabase
        .from('challenge_progress')
        .select('day_number, completed')
        .eq('user_id', userId)
        .eq('completed', true),
      supabase
        .from('reading_history')
        .select('id, item_id, item_type, title, subtitle, read_at')
        .eq('user_id', userId)
        .order('read_at', { ascending: false })
        .limit(40),
      supabase
        .from('profiles')
        .select('last_screen')
        .eq('id', userId)
        .maybeSingle(),
    ]);

    const favorites: FavoriteItem[] = favRes.data
      ? favRes.data.map((row) => ({
          id: row.item_id,
          type: row.item_type as FavoriteType,
          title: row.title,
          subtitle: row.subtitle || '',
          verseRef: row.verse_ref || undefined,
          fullText: row.full_text || undefined,
          imageUrl: row.image_url || undefined,
          savedAt: new Date(row.created_at).toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: 'short',
          }),
        }))
      : cachedFavs;

    const journalEntries: JournalEntry[] = journalRes.data
      ? journalRes.data.map((row) => ({
          id: row.id,
          title: row.title,
          content: row.content,
          mood: (row.mood as JournalEntry['mood']) || 'Gratidão',
          verseRef: row.verse_ref || undefined,
          createdAt: row.created_at,
        }))
      : cachedJournal;

    const completedDays: number[] = daysRes.data
      ? daysRes.data.map((row) => row.day_number).sort((a, b) => a - b)
      : cachedDays;

    const readingHistory: ReadingHistoryItem[] = historyRes.data
      ? historyRes.data.map((row) => ({
          id: row.id,
          itemId: row.item_id,
          itemType: row.item_type as ReadingHistoryItem['itemType'],
          title: row.title,
          subtitle: row.subtitle || undefined,
          readAt: row.read_at,
        }))
      : cachedHistory;

    const lastScreen = normalizeScreen(profileRes.data?.last_screen || cachedScreen);

    writeJson(cacheKey(userId, 'favorites'), favorites);
    writeJson(cacheKey(userId, 'journal'), journalEntries);
    writeJson(cacheKey(userId, 'days'), completedDays);
    writeJson(cacheKey(userId, 'history'), readingHistory);
    writeJson(cacheKey(userId, 'lastScreen'), lastScreen);

    return {
      favorites,
      journalEntries,
      completedDays,
      readingHistory,
      lastScreen,
    };
  },

  async updateProfile(profile: UserProfile): Promise<UserProfile> {
    writeJson(cacheKey(profile.id, 'profile'), profile);
    if (supabase) {
      await supabase.from('profiles').upsert({
        id: profile.id,
        full_name: profile.name,
        email: profile.email,
        avatar_url: profile.avatarUrl || '',
        spiritual_goal: profile.spiritualGoal,
        daily_reminder_time: profile.dailyReminderTime,
        preferred_voice: profile.preferredVoice || 'Kore',
        last_screen: profile.lastScreen || 'home',
        updated_at: new Date().toISOString(),
      });
    }
    return profile;
  },

  saveLastScreen(userId: string, screen: ScreenId): void {
    if (!VALID_APP_SCREENS.has(screen)) return;
    writeJson(cacheKey(userId, 'lastScreen'), screen);
    if (supabase) {
      void supabase
        .from('profiles')
        .update({ last_screen: screen, updated_at: new Date().toISOString() })
        .eq('id', userId);
    }
  },

  savePreferredVoice(userId: string, voice: 'Kore' | 'Charon' | 'Zephyr'): void {
    const cached = readJson<UserProfile | null>(cacheKey(userId, 'profile'), null);
    if (cached) {
      writeJson(cacheKey(userId, 'profile'), { ...cached, preferredVoice: voice });
    }
    if (supabase) {
      void supabase
        .from('profiles')
        .update({ preferred_voice: voice, updated_at: new Date().toISOString() })
        .eq('id', userId);
    }
  },

  saveFavoritesLocal(userId: string, items: FavoriteItem[]): void {
    writeJson(cacheKey(userId, 'favorites'), items);
  },

  async addFavoriteCloud(userId: string, item: FavoriteItem): Promise<void> {
    if (!supabase) return;
    await supabase.from('favorites').upsert(
      {
        user_id: userId,
        item_id: item.id,
        item_type: item.type,
        title: item.title,
        subtitle: item.subtitle,
        verse_ref: item.verseRef || null,
        full_text: item.fullText || null,
        image_url: item.imageUrl || null,
      },
      { onConflict: 'user_id,item_id,item_type' }
    );
  },

  async removeFavoriteCloud(userId: string, itemId: string, itemType: FavoriteType): Promise<void> {
    if (!supabase) return;
    await supabase
      .from('favorites')
      .delete()
      .eq('user_id', userId)
      .eq('item_id', itemId)
      .eq('item_type', itemType);
  },

  saveJournalLocal(userId: string, entries: JournalEntry[]): void {
    writeJson(cacheKey(userId, 'journal'), entries);
  },

  async addJournalCloud(userId: string, entry: JournalEntry): Promise<JournalEntry> {
    if (!supabase) return entry;
    const { data } = await supabase
      .from('journal_entries')
      .insert({
        user_id: userId,
        title: entry.title,
        content: entry.content,
        mood: entry.mood,
        verse_ref: entry.verseRef || null,
        created_at: entry.createdAt,
      })
      .select('id, created_at')
      .single();

    if (data?.id) {
      return { ...entry, id: data.id, createdAt: data.created_at || entry.createdAt };
    }
    return entry;
  },

  async deleteJournalCloud(userId: string, id: string): Promise<void> {
    if (!supabase) return;
    await supabase.from('journal_entries').delete().eq('user_id', userId).eq('id', id);
  },

  saveCompletedDaysLocal(userId: string, days: number[]): void {
    writeJson(cacheKey(userId, 'days'), days);
  },

  async toggleCompletedDayCloud(
    userId: string,
    dayNumber: number,
    completed: boolean
  ): Promise<void> {
    if (!supabase) return;
    if (completed) {
      await supabase.from('challenge_progress').upsert(
        {
          user_id: userId,
          day_number: dayNumber,
          completed: true,
          completed_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,day_number' }
      );
    } else {
      await supabase
        .from('challenge_progress')
        .delete()
        .eq('user_id', userId)
        .eq('day_number', dayNumber);
    }
  },

  saveReadingHistoryLocal(userId: string, history: ReadingHistoryItem[]): void {
    writeJson(cacheKey(userId, 'history'), history);
  },

  async recordReadingCloud(
    userId: string,
    item: Omit<ReadingHistoryItem, 'id' | 'readAt'>
  ): Promise<void> {
    if (!supabase) return;
    await supabase.from('reading_history').upsert(
      {
        user_id: userId,
        item_id: item.itemId,
        item_type: item.itemType,
        title: item.title,
        subtitle: item.subtitle || null,
        read_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,item_id,item_type' }
    );
  },
};
