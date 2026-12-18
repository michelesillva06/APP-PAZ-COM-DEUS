import { useCallback, useEffect, useState } from 'react';
import { Loader2, WifiOff } from 'lucide-react';
import { BottomNav, DesktopSidebar } from './components/Navigation';
import { ShareModal } from './components/ShareModal';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { supabase } from './lib/supabase';
import { AuthScreens } from './screens/AuthScreens';
import { HomeScreen } from './screens/HomeScreen';
import { JourneyScreen } from './screens/JourneyScreen';
import { MyJourneyScreen } from './screens/MyJourneyScreen';
import { FavoritesScreen } from './screens/PersonalScreens';
import { PrayersScreen } from './screens/PrayersScreen';
import { storageService } from './services/storageService';
import type {
  FavoriteItem,
  FavoriteType,
  ReadingHistoryItem,
  ScreenId,
  UserAccessStatus,
  UserProfile,
} from './types/app';
import type { SharePayload } from './utils/shareCardGenerator';

const APP_SCREENS = new Set<ScreenId>([
  'home',
  'prayers',
  'journey',
  'myjourney',
  'favorites',
]);

export default function App() {
  const [booting, setBooting] = useState(true);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [hasLocalAccount, setHasLocalAccount] = useState<boolean>(() =>
    storageService.hasLocalAccount()
  );
  const [accessStatus, setAccessStatus] = useState<UserAccessStatus>({
    hasAccess: false,
    source: 'pending',
  });
  const [screen, setScreen] = useState<ScreenId>('home');
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [completedDays, setCompletedDays] = useState<number[]>([]);
  const [completedExercises, setCompletedExercises] = useState<Record<number, string>>({});
  const [readingHistory, setReadingHistory] = useState<ReadingHistoryItem[]>([]);
  const [sharePayload, setSharePayload] = useState<SharePayload | null>(null);

  const [pendingReadingId, setPendingReadingId] = useState<string | null>(null);
  const [journeyResetKey, setJourneyResetKey] = useState(0);
  const [pendingPrayerId, setPendingPrayerId] = useState<string | null>(null);

  const isOnline = useOnlineStatus();
  const todayDateStamp = new Date().toLocaleDateString('en-CA');

  const hydrateUserData = useCallback(async (userId: string) => {
    const cloud = await storageService.loadUserCloudData(userId);
    setFavorites(cloud.favorites);
    setCompletedDays(cloud.completedDays);
    setCompletedExercises(storageService.loadCompletedExercisesLocal(userId));
    setReadingHistory(cloud.readingHistory);
    setScreen(APP_SCREENS.has(cloud.lastScreen) ? cloud.lastScreen : 'home');
  }, []);

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      try {
        setHasLocalAccount(storageService.hasLocalAccount());
        const { user: restoredUser } = await storageService.restoreSession();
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
      if (event === 'SIGNED_OUT' || !session) {
        setHasLocalAccount(storageService.hasLocalAccount());
        setUser(null);
        setAccessStatus({ hasAccess: false, source: 'pending' });
        setFavorites([]);
        setCompletedDays([]);
        setReadingHistory([]);
        setScreen('login');
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [hydrateUserData]);

  // Lightweight daily notification trigger when reminders are explicitly active & permitted
  useEffect(() => {
    if (!user || typeof window === 'undefined' || !('Notification' in window)) return;
    const checkReminder = () => {
      const enabled = window.localStorage.getItem('paz_com_deus_reminders') === 'true';
      if (!enabled || Notification.permission !== 'granted') return;
      const targetTime = window.localStorage.getItem('paz_com_deus_reminder_time') || '07:00';
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const todayStamp = now.toISOString().slice(0, 10);
      const lastFired = window.localStorage.getItem('paz_com_deus_last_notified_day');
      if (hhmm === targetTime && lastFired !== todayStamp) {
        window.localStorage.setItem('paz_com_deus_last_notified_day', todayStamp);
        try {
          new Notification('Encontrando a Paz com Deus · Momento Devocional', {
            body: 'Seu devocional de hoje em Encontrando a Paz com Deus está esperando por você.',
            icon: '/pwa-192x192.png',
          });
        } catch {
          // ignore notification error
        }
      }
    };
    const timer = window.setInterval(checkReminder, 30_000);
    return () => window.clearInterval(timer);
  }, [user]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [screen]);

  const handleNavigateApp = useCallback(
    (nextScreen: ScreenId) => {

      if (nextScreen === 'journey') { setPendingReadingId(null); setJourneyResetKey((k) => k + 1); } setScreen(nextScreen);
      if (user && accessStatus.hasAccess && APP_SCREENS.has(nextScreen)) {
        storageService.saveLastScreen(user.id, nextScreen);
      }
    },
    [user, accessStatus.hasAccess]
  );

  const handleOpenReading = useCallback(
    (itemId: string) => {
      setPendingReadingId(itemId);
      setScreen('journey'); window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [handleNavigateApp]
  );

  const handleOpenPrayer = useCallback(
    (prayerId: string) => {
      setPendingPrayerId(prayerId);
      handleNavigateApp('prayers');
    },
    [handleNavigateApp]
  );

  const handleAuthenticated = async (loggedUser: UserProfile) => {
    setHasLocalAccount(storageService.hasLocalAccount());
    setUser(loggedUser);
    setAccessStatus({ hasAccess: true, source: 'activation_code' });
    setScreen('home');
    await hydrateUserData(loggedUser.id);
  };

  const handleSignOut = async () => {
    await storageService.signOut();
    const accountExists = storageService.hasLocalAccount();
    setHasLocalAccount(accountExists);
    setUser(null);
    setAccessStatus({ hasAccess: false, source: 'pending' });
    setFavorites([]);
    setCompletedDays([]);
    setCompletedExercises({});
    setReadingHistory([]);
    setSharePayload(null);
    setPendingReadingId(null);
    setPendingPrayerId(null);
    setScreen(accountExists ? 'login' : 'register');
  };

  const handleToggleFavorite = (item: Omit<FavoriteItem, 'savedAt'>) => {
    if (!user) return;
    const exists = favorites.some((f) => f.id === item.id && f.type === item.type);
    const savedLabel = new Date().toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
    });
    const newFav: FavoriteItem = { ...item, savedAt: savedLabel };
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

  const handleToggleExercise = (dayNumber: number) => {
    if (!user) return;
    setCompletedExercises((prev) => {
      const next = { ...prev };
      if (next[dayNumber] === todayDateStamp) {
        delete next[dayNumber];
      } else {
        next[dayNumber] = todayDateStamp;
      }
      storageService.saveCompletedExercisesLocal(user.id, next);
      return next;
    });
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

  if (booting) {
    return (
      <div className="min-h-screen w-full bg-[#F7F4EE] flex flex-col items-center justify-center gap-3 text-[#22402C] px-4 text-center">
        <Loader2 className="w-7 h-7 animate-spin" />
        <p className="font-serif text-2xl font-semibold text-[#2E261E]">Encontrando a Paz com Deus</p>
        <p className="text-xs text-[#6B655D]">Fé, oração e esperança</p>
      </div>
    );
  }

  if (!user) {
    const authMode: 'login' | 'register' = hasLocalAccount ? 'login' : 'register';
    return (
      <AuthScreens
        mode={authMode}
        hasLocalAccount={hasLocalAccount}
        onNavigate={setScreen}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  const activeAppScreen: ScreenId = APP_SCREENS.has(screen) ? screen : 'home';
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
            <span>Modo offline ativo — suas orações e leituras salvas continuam disponíveis.</span>
          </div>
        )}

        {activeAppScreen === 'home' && (
          <HomeScreen
            user={user}
            completedDays={completedDays}
            completedExercises={completedExercises}
            todayDateStamp={todayDateStamp}
            onToggleExercise={handleToggleExercise}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onShare={setSharePayload}
            onNavigate={handleNavigateApp}
            onOpenReading={handleOpenReading}
            onOpenPrayer={handleOpenPrayer}
          />
        )}

        {activeAppScreen === 'prayers' && (
          <PrayersScreen
            onBack={() => handleNavigateApp('home')}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onShare={setSharePayload}
            onRecordReading={handleRecordReading}
            initialPrayerId={pendingPrayerId}
            onClearInitialPrayer={() => setPendingPrayerId(null)}
          />
        )}

        {activeAppScreen === 'journey' && (
          <JourneyScreen key={journeyResetKey}
            completedDays={completedDays}
            onToggleDay={handleToggleJourneyDay}
            completedExercises={completedExercises}
            todayDateStamp={todayDateStamp}
            onToggleExercise={handleToggleExercise}
            onBack={() => handleNavigateApp('home')}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onShare={setSharePayload}
            onRecordReading={handleRecordReading}
            initialReadingId={pendingReadingId}
            onClearInitialReading={() => setPendingReadingId(null)}
          />
        )}

        {activeAppScreen === 'myjourney' && (
          <MyJourneyScreen
            user={user}
            completedDays={completedDays}
            onNavigate={handleNavigateApp}
            onOpenReading={handleOpenReading}
            onUpdateProfile={handleUpdateProfile}
            onSignOut={handleSignOut}
            onBack={() => handleNavigateApp('home')}
          />
        )}

        {activeAppScreen === 'favorites' && (
          <FavoritesScreen
            favorites={favorites}
            onRemoveFavorite={handleRemoveFavorite}
            onShare={setSharePayload}
            onNavigate={handleNavigateApp}
            onOpenReading={handleOpenReading}
            onOpenPrayer={handleOpenPrayer}
          />
        )}
      </main>

      <BottomNav activeScreen={activeAppScreen} onNavigate={handleNavigateApp} />
      <ShareModal payload={sharePayload} onClose={() => setSharePayload(null)} />
    </div>
  );
}
