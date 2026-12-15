-- Paz com Deus — Schema SQL para Supabase (PostgreSQL + Row Level Security)
-- Execute este script no SQL Editor do seu projeto Supabase.

create extension if not exists "uuid-ossp";

-- 1. Perfis de usuários
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  avatar_url text,
  spiritual_goal text default 'Fortalecer minha vida de oração',
  daily_reminder_time text default '07:30',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);

-- 2. Favoritos (orações, estudos, versículos, devocionais)
create table if not exists public.favorites (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null,
  item_type text not null check (item_type in ('prayer', 'study', 'verse', 'devotional')),
  title text not null,
  subtitle text,
  created_at timestamptz not null default now(),
  unique(user_id, item_id, item_type)
);

alter table public.favorites enable row level security;

create policy "Users manage own favorites"
  on public.favorites for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 3. Diário espiritual
create table if not exists public.journal_entries (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  content text not null,
  mood text default 'Gratidão',
  verse_ref text,
  created_at timestamptz not null default now()
);

alter table public.journal_entries enable row level security;

create policy "Users manage own journal entries"
  on public.journal_entries for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 4. Progresso da Jornada Espiritual de 21 Dias
create table if not exists public.challenge_progress (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  day_number integer not null check (day_number between 1 and 21),
  completed boolean not null default true,
  reflection_note text,
  completed_at timestamptz not null default now(),
  unique(user_id, day_number)
);

alter table public.challenge_progress enable row level security;

create policy "Users manage own challenge progress"
  on public.challenge_progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 5. Histórico do Assistente Cristão (Converse com a Palavra)
create table if not exists public.chat_messages (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

alter table public.chat_messages enable row level security;

create policy "Users manage own chat messages"
  on public.chat_messages for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
