import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { AudioPlayerSheet } from './components/AudioPlayerSheet';
import { BottomNav, DesktopSidebar } from './components/Navigation';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { AssistantScreen } from './screens/AssistantScreen';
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
import type {
  ChatMessage,
  FavoriteItem,
  FavoriteType,
  JournalEntry,
  ScreenId,
  UserProfile,
} from './types/app';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(() => storageService.getUser());
  const [screen, setScreen] = useState<ScreenId>(() =>
    storageService.getUser() ? 'home' : 'splash'
  );
  const [favorites, setFavorites] = useState<FavoriteItem[]>(() =>
    storageService.getFavorites()
  );
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(() =>
    storageService.getJournalEntries()
  );
  const [completedDays, setCompletedDays] = useState<number[]>(() =>
    storageService.getCompletedDays()
  );
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() =>
    storageService.getChatMessages()
  );
  const [audioOpen, setAudioOpen] = useState(false);

  const isOnline = useOnlineStatus();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [screen]);

  const handleAuthenticated = (loggedUser: UserProfile) => {
    setUser(loggedUser);
    setScreen('home');
  };

  const handleSignOut = async () => {
    await storageService.signOut();
    setUser(null);
    setScreen('splash');
  };

  const handleToggleFavorite = (item: Omit<FavoriteItem, 'savedAt'>) => {
    setFavorites((prev) => {
      const exists = prev.some((f) => f.id === item.id && f.type === item.type);
      const next = exists
        ? prev.filter((f) => !(f.id === item.id && f.type === item.type))
        : [{ ...item, savedAt: 'Hoje' }, ...prev];
      storageService.saveFavorites(next);
      return next;
    });
  };

  const handleRemoveFavorite = (id: string, type: FavoriteType) => {
    setFavorites((prev) => {
      const next = prev.filter((f) => !(f.id === id && f.type === type));
      storageService.saveFavorites(next);
      return next;
    });
  };

  const handleAddJournal = (entry: Omit<JournalEntry, 'id' | 'createdAt'>) => {
    const newEntry: JournalEntry = {
      ...entry,
      id: `journal-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setJournalEntries((prev) => {
      const next = [newEntry, ...prev];
      storageService.saveJournalEntries(next);
      return next;
    });
  };

  const handleDeleteJournal = (id: string) => {
    setJournalEntries((prev) => {
      const next = prev.filter((e) => e.id !== id);
      storageService.saveJournalEntries(next);
      return next;
    });
  };

  const handleToggleJourneyDay = (dayNumber: number) => {
    setCompletedDays((prev) => {
      const next = prev.includes(dayNumber)
        ? prev.filter((d) => d !== dayNumber)
        : [...prev, dayNumber].sort((a, b) => a - b);
      storageService.saveCompletedDays(next);
      return next;
    });
  };

  const handleSaveChat = (msgs: ChatMessage[]) => {
    setChatMessages(msgs);
    storageService.saveChatMessages(msgs);
  };

  const handleUpdateProfile = async (updated: UserProfile) => {
    const saved = await storageService.updateProfile(updated);
    setUser(saved);
  };

  if (!user || screen === 'splash' || screen === 'login' || screen === 'register') {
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

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#2E261E] flex">
      <DesktopSidebar
        activeScreen={screen}
        onNavigate={setScreen}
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

        {screen === 'home' && (
          <HomeScreen
            user={user}
            completedDays={completedDays}
            onNavigate={setScreen}
            onOpenAudio={() => setAudioOpen(true)}
          />
        )}

        {screen === 'prayers' && (
          <PrayersScreen
            onBack={() => setScreen('home')}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
          />
        )}

        {screen === 'bible' && (
          <BibleScreen
            onBack={() => setScreen('home')}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
          />
        )}

        {screen === 'devotional' && (
          <DevotionalScreen
            onBack={() => setScreen('home')}
            onNavigate={setScreen}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
          />
        )}

        {screen === 'assistant' && (
          <AssistantScreen
            user={user}
            messages={chatMessages}
            onSaveMessages={handleSaveChat}
            onBack={() => setScreen('home')}
          />
        )}

        {screen === 'journey' && (
          <JourneyScreen
            completedDays={completedDays}
            onToggleDay={handleToggleJourneyDay}
            onBack={() => setScreen('home')}
          />
        )}

        {screen === 'favorites' && (
          <FavoritesScreen
            favorites={favorites}
            onRemoveFavorite={handleRemoveFavorite}
            onNavigate={setScreen}
          />
        )}

        {screen === 'journal' && (
          <JournalScreen
            entries={journalEntries}
            onAddEntry={handleAddJournal}
            onDeleteEntry={handleDeleteJournal}
            onBack={() => setScreen('home')}
          />
        )}

        {screen === 'profile' && (
          <ProfileScreen
            user={user}
            completedDays={completedDays}
            favoritesCount={favorites.length}
            journalCount={journalEntries.length}
            onUpdateProfile={handleUpdateProfile}
            onSignOut={handleSignOut}
            onBack={() => setScreen('home')}
          />
        )}
      </main>

      <BottomNav activeScreen={screen} onNavigate={setScreen} />
      <AudioPlayerSheet open={audioOpen} onClose={() => setAudioOpen(false)} />
    </div>
  );
}
