import { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2, WifiOff } from 'lucide-react';
import { AudioPlayerSheet } from './components/AudioPlayerSheet';
import { BottomNav, DesktopSidebar } from './components/Navigation';
import { ShareModal } from './components/ShareModal';
import { getDailyEntryForDate } from './data/dailyYearContent';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { supabase } from './lib/supabase';
import { AuthScreens } from './screens/AuthScreens';
import { BibleScreen } from './screens/BibleScreen';
import { DevotionalScreen } from './screens/DevotionalScreen';
import { HomeScreen } from './screens/HomeScreen';
import { JourneyScreen } from './screens/JourneyScreen';
import {
  FavoritesScreen,
  JournalScreen,
  ProfileScreen,
} from './screens/PersonalScreens';
import { PrayersScreen } from './screens/PrayersScreen';
import { storageService } from './services/storageService';
import type { VoiceId } from './services/ttsService';
import type {
  FavoriteItem,
  FavoriteType,
  JournalEntry,
  ReadingHistoryItem,
  ScreenId,
  UserAccessStatus,
  UserProfile,
} from './types/app';
import type { SharePayload } from './utils/shareCardGenerator';

const APP_SCREENS = new Set<ScreenId>([
  'home',
  'prayers',
  'bible',
  'devotional',
  'journey',
  'favorites',
  'journal',
  'profile',
]);

export default function App() {
  const [booting, setBooting] = useState(true);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [accessStatus, setAccessStatus] = useState<UserAccessStatus>({
    hasAccess: false,
    source: 'pending',
  });
  const [screen, setScreen] = useState<ScreenId>('splash');
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [completedDays, setCompletedDays] = useState<number[]>([]);
  const [readingHistory, setReadingHistory] = useState<ReadingHistoryItem[]>([]);
  const [audioOpen, setAudioOpen] = useState(false);
  const [sharePayload, setSharePayload] = useState<SharePayload | null>(null);
  const [todayKey, setTodayKey] = useState(() => new Date().toDateString());

  const isOnline = useOnlineStatus();

  const hydrateUserData = useCallback(async (userId: string) => {
    const cloud = await storageService.loadUserCloudData(userId);
    setFavorites(cloud.favorites);
    setJournalEntries(cloud.journalEntries);
    setCompletedDays(cloud.completedDays);
    setReadingHistory(cloud.readingHistory);
    setScreen(APP_SCREENS.has(cloud.lastScreen) ? cloud.lastScreen : 'home');
  }, []);

  // Restore existing Supabase session (if Keep Signed In was active)
  useEffect(() => {
    let mounted = true;
    const init = async () => {
      try {
        const hash = typeof window !== 'undefined' ? window.location.hash : '';
        if (hash.includes('type=recovery')) {
          if (mounted) setRecoveryMode(true);
        }

        const { user: restoredUser, access } = await storageService.restoreSession();
        if (!mounted) return;

        if (restoredUser) {
          setUser(restoredUser);
          setAccessStatus({ hasAccess: true, source: 'activation_code' });
          await hydrateUserData(restoredUser.id);
        }
      } finally {
        if (mounted) setBooting(false);
      }
    };

    void init();

    if (!supabase) {
      return () => {
        mounted = false;
      };
    }

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      if (event === 'PASSWORD_RECOVERY') {
        setRecoveryMode(true);
      } else if (event === 'SIGNED_OUT' || !session) {
        setUser(null);
        setAccessStatus({ hasAccess: false, source: 'pending' });
        setFavorites([]);
        setJournalEntries([]);
        setCompletedDays([]);
        setReadingHistory([]);
        setRecoveryMode(false);
        setScreen('splash');
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [hydrateUserData]);

  // Refresh daily content automatically on date rollover
  useEffect(() => {
    const refreshDay = () => {
      const current = new Date().toDateString();
      setTodayKey((prev) => (prev === current ? prev : current));
    };
    const interval = window.setInterval(refreshDay, 60_000);
    window.addEventListener('visibilitychange', refreshDay);
    window.addEventListener('focus', refreshDay);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('visibilitychange', refreshDay);
      window.removeEventListener('focus', refreshDay);
    };
  }, []);

  const dailyEntry = useMemo(() => {
    void todayKey;
    return getDailyEntryForDate(new Date());
  }, [todayKey]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [screen]);

  const handleNavigateApp = useCallback(
    (nextScreen: ScreenId) => {
      setScreen(nextScreen);
      if (user && accessStatus.hasAccess && APP_SCREENS.has(nextScreen)) {
        storageService.saveLastScreen(user.id, nextScreen);
      }
    },
    [user, accessStatus.hasAccess]
  );

  const handleAuthenticated = async (
    loggedUser: UserProfile,
    access: UserAccessStatus
  ) => {
    setUser(loggedUser);
    setAccessStatus({ hasAccess: true, source: 'activation_code' });
    setScreen('home');
    await hydrateUserData(loggedUser.id);
  };

  const handleAccessGranted = async () => {
    if (!user) return;
    const latestAccess = await storageService.getAccessStatus(user.id);
    setAccessStatus(latestAccess);
    if (latestAccess.hasAccess) {
      await hydrateUserData(user.id);
    }
  };

  const handlePasswordUpdated = async () => {
    setRecoveryMode(false);
    const { user: restoredUser, access } = await storageService.restoreSession();
    if (restoredUser) {
      setUser(restoredUser);
      setAccessStatus(access);
      if (access.hasAccess) {
        await hydrateUserData(restoredUser.id);
      }
    } else {
      setScreen('login');
    }
  };

  const handleSignOut = async () => {
    await storageService.signOut();
    setUser(null);
    setAccessStatus({ hasAccess: false, source: 'pending' });
    setFavorites([]);
    setJournalEntries([]);
    setCompletedDays([]);
    setReadingHistory([]);
    setSharePayload(null);
    setAudioOpen(false);
    setRecoveryMode(false);
    setScreen('splash');
  };

  const handleToggleFavorite = (item: Omit<FavoriteItem, 'savedAt'>) => {
    if (!user) return;
    const exists = favorites.some((f) => f.id === item.id && f.type === item.type);
    const newFav: FavoriteItem = { ...item, savedAt: dailyEntry.pack.dateLabel };
    const next = exists
      ? favorites.filter((f) => !(f.id === item.id && f.type === item.type))
      : [newFav, ...favorites];

    setFavorites(next);
    storageService.saveFavoritesLocal(user.id, next);

    if (exists) {
      void storageService.removeFavoriteCloud(user.id, item.id, item.type);
    } else {
      void storageService.addFavoriteCloud(user.id, newFav);
    }
  };

  const handleRemoveFavorite = (id: string, type: FavoriteType) => {
    if (!user) return;
    const next = favorites.filter((f) => !(f.id === id && f.type === type));
    setFavorites(next);
    storageService.saveFavoritesLocal(user.id, next);
    void storageService.removeFavoriteCloud(user.id, id, type);
  };

  const handleAddJournal = async (entry: Omit<JournalEntry, 'id' | 'createdAt'>) => {
    if (!user) return;
    const tempEntry: JournalEntry = {
      ...entry,
      id: `journal-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const optimistic = [tempEntry, ...journalEntries];
    setJournalEntries(optimistic);
    storageService.saveJournalLocal(user.id, optimistic);

    const saved = await storageService.addJournalCloud(user.id, tempEntry);
    if (saved.id !== tempEntry.id) {
      setJournalEntries((prev) => {
        const synced = prev.map((e) => (e.id === tempEntry.id ? saved : e));
        storageService.saveJournalLocal(user.id, synced);
        return synced;
      });
    }
  };

  const handleDeleteJournal = (id: string) => {
    if (!user) return;
    const next = journalEntries.filter((e) => e.id !== id);
    setJournalEntries(next);
    storageService.saveJournalLocal(user.id, next);
    void storageService.deleteJournalCloud(user.id, id);
  };

  const handleToggleJourneyDay = (dayNumber: number) => {
    if (!user) return;
    const wasCompleted = completedDays.includes(dayNumber);
    const next = wasCompleted
      ? completedDays.filter((d) => d !== dayNumber)
      : [...completedDays, dayNumber].sort((a, b) => a - b);

    setCompletedDays(next);
    storageService.saveCompletedDaysLocal(user.id, next);
    void storageService.toggleCompletedDayCloud(user.id, dayNumber, !wasCompleted);
  };

  const handleRecordReading = useCallback(
    (item: Omit<ReadingHistoryItem, 'id' | 'readAt'>) => {
      if (!user || !accessStatus.hasAccess) return;
      const entry: ReadingHistoryItem = {
        ...item,
        id: `${item.itemType}-${item.itemId}`,
        readAt: new Date().toISOString(),
      };
      setReadingHistory((prev) => {
        const filtered = prev.filter(
          (r) => !(r.itemId === item.itemId && r.itemType === item.itemType)
        );
        const next = [entry, ...filtered].slice(0, 40);
        storageService.saveReadingHistoryLocal(user.id, next);
        return next;
      });
      void storageService.recordReadingCloud(user.id, item);
    },
    [user, accessStatus.hasAccess]
  );

  const handleUpdateProfile = async (updated: UserProfile) => {
    const saved = await storageService.updateProfile(updated);
    setUser(saved);
  };

  const handleVoiceChange = (voice: VoiceId) => {
    if (!user) return;
    setUser((prev) => (prev ? { ...prev, preferredVoice: voice } : prev));
    storageService.savePreferredVoice(user.id, voice);
  };

  if (booting) {
    return (
      <div className="min-h-screen w-full bg-[#F7F4EE] flex flex-col items-center justify-center gap-3 text-[#22402C]">
        <Loader2 className="w-7 h-7 animate-spin" />
        <p className="font-serif text-xl text-[#2E261E]">Paz com Deus</p>
      </div>
    );
  }

  if (recoveryMode) {
    return (
      <AuthScreens
        mode="reset-password"
        onNavigate={setScreen}
        onAuthenticated={handleAuthenticated}
        onPasswordUpdated={handlePasswordUpdated}
      />
    );
  }

  if (!user) {
    const authMode: 'splash' | 'login' | 'register' =
      screen === 'login' || screen === 'register' ? screen : 'splash';

    return (
      <AuthScreens
        mode={authMode}
        onNavigate={setScreen}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  const activeAppScreen: ScreenId = APP_SCREENS.has(screen) ? screen : 'home';
  const preferredVoice: VoiceId = user.preferredVoice || 'Kore';
  void readingHistory;

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#2E261E] flex">
      <DesktopSidebar
        activeScreen={activeAppScreen}
        onNavigate={handleNavigateApp}
        user={user}
        completedCount={completedDays.length}
      />

      <main className="flex-1 min-w-0">
        {!isOnline && (
          <div className="bg-[#C59B52] text-[#1E1912] px-4 py-1.5 text-xs font-medium flex items-center justify-center gap-2">
            <WifiOff className="w-3.5 h-3.5" />
            <span>Modo offline ativo — suas orações e devocionais salvos continuam disponíveis.</span>
          </div>
        )}

        {activeAppScreen === 'home' && (
          <HomeScreen
            user={user}
            completedDays={completedDays}
            dailyEntry={dailyEntry}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onShare={setSharePayload}
            onNavigate={handleNavigateApp}
            onOpenAudio={() => setAudioOpen(true)}
          />
        )}

        {activeAppScreen === 'prayers' && (
          <PrayersScreen
            dailyPrayer={dailyEntry.dailyPrayer}
            onBack={() => handleNavigateApp('home')}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onShare={setSharePayload}
            onRecordReading={handleRecordReading}
            preferredVoice={preferredVoice}
            onVoiceChange={handleVoiceChange}
          />
        )}

        {activeAppScreen === 'bible' && (
          <BibleScreen
            featuredVerse={dailyEntry.featuredVerse}
            dailyStudy={dailyEntry.dailyStudy}
            dateLabel={dailyEntry.pack.dateLabel}
            onBack={() => handleNavigateApp('home')}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onShare={setSharePayload}
            onRecordReading={handleRecordReading}
          />
        )}

        {activeAppScreen === 'devotional' && (
          <DevotionalScreen
            devotional={dailyEntry.devotional}
            onBack={() => handleNavigateApp('home')}
            onNavigate={handleNavigateApp}
            onOpenAudio={() => setAudioOpen(true)}
            onShare={setSharePayload}
            onRecordReading={handleRecordReading}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
          />
        )}

        {activeAppScreen === 'journey' && (
          <JourneyScreen
            completedDays={completedDays}
            onToggleDay={handleToggleJourneyDay}
            onBack={() => handleNavigateApp('home')}
          />
        )}

        {activeAppScreen === 'favorites' && (
          <FavoritesScreen
            favorites={favorites}
            onRemoveFavorite={handleRemoveFavorite}
            onShare={setSharePayload}
            onNavigate={handleNavigateApp}
          />
        )}

        {activeAppScreen === 'journal' && (
          <JournalScreen
            entries={journalEntries}
            onAddEntry={handleAddJournal}
            onDeleteEntry={handleDeleteJournal}
            onBack={() => handleNavigateApp('home')}
          />
        )}

        {activeAppScreen === 'profile' && (
          <ProfileScreen
            user={user}
            completedDays={completedDays}
            favoritesCount={favorites.length}
            journalCount={journalEntries.length}
            onUpdateProfile={handleUpdateProfile}
            onSignOut={handleSignOut}
            onBack={() => handleNavigateApp('home')}
          />
        )}
      </main>

      <BottomNav activeScreen={activeAppScreen} onNavigate={handleNavigateApp} />
      <AudioPlayerSheet
        open={audioOpen}
        onClose={() => setAudioOpen(false)}
        dailyAudio={dailyEntry.dailyAudio}
        preferredVoice={preferredVoice}
        onVoiceChange={handleVoiceChange}
      />
      <ShareModal payload={sharePayload} onClose={() => setSharePayload(null)} />
    </div>
  );
}
