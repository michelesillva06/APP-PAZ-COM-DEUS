import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Database,
  Heart,
  LogOut,
  NotebookPen,
  Plus,
  Share2,
  Sparkles,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { PrayingHandsIcon } from '../components/BrandIcons';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { UserAvatar } from '../components/UserAvatar';
import { ASSETS } from '../data/content';
import { storageService } from '../services/storageService';
import type {
  FavoriteItem,
  FavoriteType,
  JournalEntry,
  ScreenId,
  UserProfile,
} from '../types/app';
import type { SharePayload } from '../utils/shareCardGenerator';

/* ---------------- FAVORITOS ---------------- */
interface FavoritesScreenProps {
  favorites: FavoriteItem[];
  onRemoveFavorite: (id: string, type: FavoriteType) => void;
  onShare: (payload: SharePayload) => void;
  onNavigate: (screen: ScreenId) => void;
}

const FAV_FILTERS: Array<{ id: 'all' | FavoriteType; label: string }> = [
  { id: 'all', label: 'Tudo' },
  { id: 'message', label: 'Mensagens' },
  { id: 'devotional', label: 'Devocionais' },
  { id: 'prayer', label: 'Orações' },
  { id: 'verse', label: 'Versículos' },
  { id: 'study', label: 'Estudos' },
];

export const FavoritesScreen: React.FC<FavoritesScreenProps> = ({
  favorites,
  onRemoveFavorite,
  onShare,
  onNavigate,
}) => {
  const [filter, setFilter] = useState<'all' | FavoriteType>('all');
  const [selectedFav, setSelectedFav] = useState<FavoriteItem | null>(null);

  const filtered = useMemo(() => {
    if (filter === 'all') return favorites;
    return favorites.filter((f) => f.type === filter);
  }, [favorites, filter]);

  const iconForType = (type: FavoriteType) => {
    switch (type) {
      case 'prayer':
        return <PrayingHandsIcon className="w-5 h-5" />;
      case 'study':
      case 'verse':
        return <BookOpen className="w-5 h-5" />;
      case 'devotional':
        return <Sun className="w-5 h-5" />;
      case 'message':
        return <Sparkles className="w-5 h-5" />;
    }
  };

  const targetScreen = (type: FavoriteType): ScreenId => {
    if (type === 'prayer') return 'prayers';
    if (type === 'devotional') return 'devotional';
    if (type === 'message') return 'home';
    return 'bible';
  };

  const labelForType = (type: FavoriteType) => {
    if (type === 'prayer') return 'Oração';
    if (type === 'study') return 'Estudo Bíblico';
    if (type === 'verse') return 'Versículo';
    if (type === 'message') return 'Mensagem do Dia';
    return 'Devocional';
  };

  const shareFavoriteItem = (item: FavoriteItem) => {
    onShare({
      kicker: `${labelForType(item.type)} · Favorito`,
      title: item.title,
      verseText: item.type === 'verse' ? item.subtitle : undefined,
      verseRef: item.verseRef,
      bodyText: item.fullText || item.subtitle,
      imageUrl: item.imageUrl || ASSETS.dailyBible,
    });
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-24 md:pb-12">
      <header className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          aria-label="Voltar ao início"
          className="w-11 h-11 rounded-full flex items-center justify-center text-[#2E261E] hover:bg-[#EFECE4]"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-serif text-[26px] font-semibold text-[#2E261E]">Favoritos</h1>
        <span className="text-xs font-medium text-[#6B655D] tabular-nums pr-2">
          {favorites.length} itens
        </span>
      </header>

      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-4">
        {FAV_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors min-h-[38px] ${
              filter === f.id
                ? 'bg-[#22402C] text-white'
                : 'bg-[#FBF9F5] border border-[#E5DFD3] text-[#2E261E] hover:bg-[#F4EFE4]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#EAE4D9] p-8 text-center">
          <Heart className="w-8 h-8 text-[#8C857B] mx-auto mb-2" />
          <p className="font-serif text-xl text-[#2E261E]">Nenhum favorito salvo ainda</p>
          <p className="text-sm text-[#6B655D] mt-1 max-w-sm mx-auto">
            Nada é salvo automaticamente. Toque no coração em qualquer reflexão, oração ou versículo quando quiser guardar aqui.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((item) => (
            <div
              key={`${item.type}-${item.id}`}
              className="rounded-2xl bg-white border border-[#EAE4D9] p-3.5 shadow-[0_2px_10px_rgba(30,45,36,0.04)] flex items-center justify-between gap-2"
            >
              <button
                type="button"
                onClick={() => {
                  if (item.fullText) {
                    setSelectedFav(item);
                  } else {
                    onNavigate(targetScreen(item.type));
                  }
                }}
                className="flex items-center gap-3 min-w-0 flex-1 text-left"
              >
                <div className="w-11 h-11 rounded-xl bg-[#F4EFE4] text-[#22402C] flex items-center justify-center shrink-0">
                  {iconForType(item.type)}
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[#6B655D]">
                    {labelForType(item.type)} · {item.savedAt}
                  </p>
                  <h2 className="text-[15px] font-semibold text-[#2E261E] truncate">
                    {item.title}
                  </h2>
                  <p className="text-xs text-[#6B655D] truncate">{item.subtitle}</p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => shareFavoriteItem(item)}
                aria-label={`Compartilhar ${item.title}`}
                className="w-10 h-10 rounded-full flex items-center justify-center text-[#6B655D] hover:text-[#22402C] hover:bg-[#F4EFE4] shrink-0 transition-colors"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onRemoveFavorite(item.id, item.type)}
                aria-label={`Remover ${item.title} dos favoritos`}
                className="w-10 h-10 rounded-full flex items-center justify-center text-[#22402C] hover:bg-[#F4EFE4] shrink-0 transition-colors"
              >
                <Heart className="w-4 h-4 fill-[#22402C]" />
              </button>
            </div>
          ))}
        </div>
      )}

      {selectedFav && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-t-3xl md:rounded-3xl bg-[#FAF8F4] border border-[#EAE4D9] p-6 shadow-2xl max-h-[86vh] overflow-y-auto">
            <div className="w-10 h-1.5 bg-[#D8D0C3] rounded-full mx-auto mb-4 md:hidden" />
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <p className="text-xs font-semibold text-[#22402C]">
                  {labelForType(selectedFav.type)} · {selectedFav.savedAt}
                </p>
                <h2 className="font-serif text-2xl font-semibold text-[#2E261E] mt-0.5">
                  {selectedFav.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFav(null)}
                aria-label="Fechar leitura do favorito"
                className="w-10 h-10 rounded-full flex items-center justify-center text-[#6B655D] hover:bg-[#EFECE4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-white border border-[#EAE4D9] p-4 sm:p-5 text-sm text-[#2E261E] leading-relaxed whitespace-pre-line">
              {selectedFav.fullText}
            </div>

            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const item = selectedFav;
                  setSelectedFav(null);
                  shareFavoriteItem(item);
                }}
                className="flex-1 h-11 rounded-full bg-[#22402C] hover:bg-[#193020] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Share2 className="w-4 h-4" />
                <span>Compartilhar</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onRemoveFavorite(selectedFav.id, selectedFav.type);
                  setSelectedFav(null);
                }}
                className="h-11 px-5 rounded-full border border-[#D8D0C3] bg-white hover:bg-[#FDF2F2] text-[#9E352B] text-sm font-medium transition-colors"
              >
                Remover
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ---------------- DIÁRIO ESPIRITUAL ---------------- */
interface JournalScreenProps {
  entries: JournalEntry[];
  onAddEntry: (entry: Omit<JournalEntry, 'id' | 'createdAt'>) => void;
  onDeleteEntry: (id: string) => void;
  onBack: () => void;
}

const MOODS: Array<JournalEntry['mood']> = ['Gratidão', 'Paz', 'Esperança', 'Clamor'];

export const JournalScreen: React.FC<JournalScreenProps> = ({
  entries,
  onAddEntry,
  onDeleteEntry,
  onBack,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState<JournalEntry['mood']>('Gratidão');
  const [verseRef, setVerseRef] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    onAddEntry({
      title: title.trim(),
      content: content.trim(),
      mood,
      verseRef: verseRef.trim() || undefined,
    });
    setTitle('');
    setContent('');
    setVerseRef('');
    setShowForm(false);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-24 md:pb-12">
      <header className="flex items-center justify-between mb-5">
        <button
          type="button"
          onClick={onBack}
          aria-label="Voltar"
          className="w-11 h-11 rounded-full flex items-center justify-center text-[#2E261E] hover:bg-[#EFECE4]"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-serif text-[26px] font-semibold text-[#2E261E]">Diário Espiritual</h1>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          aria-label="Nova anotação"
          className="w-11 h-11 rounded-full bg-[#22402C] text-white flex items-center justify-center hover:bg-[#193020] transition-colors"
        >
          <Plus className="w-5 h-5" />
        </button>
      </header>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="mb-6 rounded-3xl bg-white border border-[#EAE4D9] p-5 sm:p-6 shadow-xs space-y-4"
        >
          <h2 className="font-serif text-xl font-semibold text-[#2E261E]">
            Nova reflexão ou pedido de oração
          </h2>

          <div>
            <label htmlFor="j-title" className="block text-xs font-semibold text-[#2E261E] mb-1">
              Título
            </label>
            <input
              id="j-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex.: Agradecimento de hoje"
              required
              className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] border border-[#E2DDD2] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#2E261E] mb-1">
                Sentimento
              </label>
              <div className="flex flex-wrap gap-1.5">
                {MOODS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMood(m)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                      mood === m
                        ? 'bg-[#22402C] text-white'
                        : 'bg-[#F4EFE4] text-[#2E261E]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label htmlFor="j-verse" className="block text-xs font-semibold text-[#2E261E] mb-1">
                Versículo (opcional)
              </label>
              <input
                id="j-verse"
                type="text"
                value={verseRef}
                onChange={(e) => setVerseRef(e.target.value)}
                placeholder="Ex.: Salmos 23:1"
                className="w-full h-10 px-3.5 rounded-xl bg-[#FAF8F4] border border-[#E2DDD2] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="j-content" className="block text-xs font-semibold text-[#2E261E] mb-1">
              Sua anotação
            </label>
            <textarea
              id="j-content"
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Escreva sua oração, gratidão ou aprendizado da Palavra..."
              required
              className="w-full p-3.5 rounded-xl bg-[#FAF8F4] border border-[#E2DDD2] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="h-10 px-5 rounded-full border border-[#D8D0C3] text-sm text-[#2E261E] hover:bg-[#F4EFE4]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="h-10 px-6 rounded-full bg-[#22402C] hover:bg-[#193020] text-white text-sm font-medium"
            >
              Salvar no Diário
            </button>
          </div>
        </form>
      )}

      {entries.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#EAE4D9] p-8 text-center">
          <NotebookPen className="w-8 h-8 text-[#8C857B] mx-auto mb-2" />
          <p className="font-serif text-xl text-[#2E261E]">Seu diário está pronto</p>
          <p className="text-sm text-[#6B655D] mt-1">
            Toque no botão + acima para registrar sua primeira oração ou gratidão.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => (
            <article
              key={entry.id}
              className="rounded-2xl bg-white border border-[#EAE4D9] p-4 sm:p-5 shadow-[0_2px_10px_rgba(30,45,36,0.04)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-[#6B655D]">
                    {entry.mood} ·{' '}
                    {new Date(entry.createdAt).toLocaleDateString('pt-BR', {
                      day: '2-digit',
                      month: 'short',
                    })}
                    {entry.verseRef ? ` · ${entry.verseRef}` : ''}
                  </p>
                  <h2 className="font-serif text-xl font-semibold text-[#2E261E] mt-0.5">
                    {entry.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteEntry(entry.id)}
                  aria-label="Excluir anotação"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[#8C857B] hover:text-[#9E352B] hover:bg-[#FDF2F2] transition-colors shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-[#2E261E]/90 mt-2 leading-relaxed whitespace-pre-line">
                {entry.content}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

/* ---------------- PERFIL DO USUÁRIO ---------------- */
interface ProfileScreenProps {
  user: UserProfile;
  completedDays: number[];
  favoritesCount: number;
  journalCount: number;
  onUpdateProfile: (user: UserProfile) => void;
  onSignOut: () => void;
  onBack: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  user,
  completedDays,
  favoritesCount,
  journalCount,
  onUpdateProfile,
  onSignOut,
  onBack,
}) => {
  const [name, setName] = useState(user.name);
  const [goal, setGoal] = useState(user.spiritualGoal);
  const [reminder, setReminder] = useState(user.dailyReminderTime);
  const [saved, setSaved] = useState(false);

  const cloudReady = storageService.isCloudEnabled();

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...user,
      name: name.trim() || user.name,
      spiritualGoal: goal.trim() || user.spiritualGoal,
      dailyReminderTime: reminder,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-12 space-y-5">
      <header className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          aria-label="Voltar"
          className="w-11 h-11 rounded-full flex items-center justify-center text-[#2E261E] hover:bg-[#EFECE4]"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-serif text-[26px] font-semibold text-[#2E261E]">Meu Perfil</h1>
        <div className="w-11" />
      </header>

      {/* User Hero Card */}
      <section className="rounded-3xl bg-white border border-[#EAE4D9] p-5 sm:p-6 shadow-2xs flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
        <div className="rounded-full border-2 border-[#EAE4D9] shrink-0 overflow-hidden">
          <UserAvatar
            name={user.name}
            avatarUrl={user.avatarUrl}
            sizeClass="w-20 h-20"
            textClass="text-3xl"
          />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="font-serif text-2xl font-semibold text-[#2E261E] truncate">
            {user.name}
          </h2>
          <p className="text-xs sm:text-sm text-[#6B655D] truncate">{user.email}</p>
          <div className="mt-3 grid grid-cols-3 gap-2 pt-3 border-t border-[#F0EBE1]">
            <div>
              <p className="text-lg font-bold text-[#22402C] tabular-nums">
                {completedDays.length}/21
              </p>
              <p className="text-[11px] text-[#6B655D]">Dias na jornada</p>
            </div>
            <div>
              <p className="text-lg font-bold text-[#22402C] tabular-nums">{favoritesCount}</p>
              <p className="text-[11px] text-[#6B655D]">Favoritos</p>
            </div>
            <div>
              <p className="text-lg font-bold text-[#22402C] tabular-nums">{journalCount}</p>
              <p className="text-[11px] text-[#6B655D]">Anotações</p>
            </div>
          </div>
        </div>
      </section>

      {/* Preferences Form */}
      <form
        onSubmit={handleSave}
        className="rounded-3xl bg-white border border-[#EAE4D9] p-5 sm:p-6 shadow-2xs space-y-4"
      >
        <h3 className="font-serif text-xl font-semibold text-[#2E261E]">
          Preferências espirituais
        </h3>

        <div>
          <label htmlFor="p-name" className="block text-xs font-semibold text-[#2E261E] mb-1">
            Nome de exibição
          </label>
          <input
            id="p-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] border border-[#E2DDD2] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="p-goal" className="block text-xs font-semibold text-[#2E261E] mb-1">
              Propósito atual
            </label>
            <input
              id="p-goal"
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] border border-[#E2DDD2] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
            />
          </div>
          <div>
            <label htmlFor="p-time" className="block text-xs font-semibold text-[#2E261E] mb-1">
              Horário do lembrete diário
            </label>
            <input
              id="p-time"
              type="time"
              value={reminder}
              onChange={(e) => setReminder(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] border border-[#E2DDD2] text-sm text-[#2E261E] focus:outline-none focus:border-[#22402C]"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full h-11 rounded-full bg-[#22402C] hover:bg-[#193020] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
        >
          {saved ? (
            <>
              <Check className="w-4 h-4" />
              <span>Preferências salvas</span>
            </>
          ) : (
            <span>Salvar alterações</span>
          )}
        </button>
      </form>

      {/* PWA & Cloud Readiness */}
      <section className="rounded-3xl bg-[#F4EFE4] border border-[#E5DEC9] p-5 space-y-3">
        <h3 className="font-serif text-xl font-semibold text-[#2E261E]">
          Aplicativo e Sincronização
        </h3>
        <PWAInstallButton />
        <div className="flex items-start gap-2.5 pt-2 text-xs text-[#6B655D]">
          <Database className="w-4 h-4 text-[#22402C] shrink-0 mt-0.5" />
          <p>
            {cloudReady
              ? 'Sincronização em nuvem Supabase ativa para sua conta: seu perfil, favoritos, histórico de leitura, jornada e diário ficam salvos em qualquer dispositivo.'
              : 'Modo de visualização local ativo. Conecte VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY para sincronizar seus dados em outros dispositivos.'}
          </p>
        </div>
      </section>

      <button
        type="button"
        onClick={onSignOut}
        className="w-full h-11 rounded-full border border-[#D8D0C3] bg-white hover:bg-[#FDF2F2] hover:border-[#F2D0CD] text-[#9E352B] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
      >
        <LogOut className="w-4 h-4" />
        <span>Sair da conta</span>
      </button>
    </div>
  );
};
