-- Paz com Deus — Schema SQL para Supabase (PostgreSQL + Row Level Security)
-- Execute este script no SQL Editor do seu projeto Supabase.
-- Seguro para reexecução (idempotente).

create extension if not exists "uuid-ossp";

-- 1. Perfis e preferências pessoais
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  avatar_url text default '',
  spiritual_goal text default 'Fortalecer minha fé e criar o hábito diário da oração',
  daily_reminder_time text default '07:30',
  preferred_voice text default 'Kore',
  last_screen text default 'home',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles add column if not exists preferred_voice text default 'Kore';
alter table public.profiles add column if not exists last_screen text default 'home';
alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- 2. Controle de Acesso Vitalício (Kiwify / Código Único / Aprovação Administrativa)
-- Usuários autenticados podem apenas consultar o próprio status (SELECT).
-- Nenhuma política de INSERT/UPDATE é concedida ao cliente para impedir auto-liberação.
create table if not exists public.user_access (
  user_id uuid primary key references auth.users(id) on delete cascade,
  has_access boolean not null default false,
  access_source text not null default 'pending' check (access_source in ('pending', 'activation_code', 'admin_approval')),
  granted_at timestamptz,
  notes text,
  updated_at timestamptz not null default now()
);

alter table public.user_access enable row level security;

drop policy if exists "Users can view own access status" on public.user_access;
create policy "Users can view own access status"
  on public.user_access for select
  using (auth.uid() = user_id);

-- 3. Códigos únicos de ativação (gerenciados pelo administrador / SQL Editor)
-- RLS ativo sem políticas públicas: clientes nunca conseguem listar ou ler códigos.
create table if not exists public.activation_codes (
  id uuid primary key default uuid_generate_v4(),
  code text not null unique,
  label text,
  is_used boolean not null default false,
  used_by uuid references auth.users(id) on delete set null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.activation_codes enable row level security;

-- 4. Criação automática de perfil e registro de acesso pendente ao cadastrar usuário
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, spiritual_goal)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(coalesce(new.email, 'Visitante'), '@', 1)),
    coalesce(new.email, ''),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'spiritual_goal'), ''), 'Fortalecer minha fé e criar o hábito diário da oração')
  )
  on conflict (id) do nothing;

  insert into public.user_access (user_id, has_access, access_source)
  values (new.id, false, 'pending')
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 5. Função segura para resgatar código único de ativação (RPC)
create or replace function public.redeem_activation_code(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_clean_code text := upper(trim(coalesce(p_code, '')));
  v_code_id uuid;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'error', 'É necessário estar autenticado.');
  end if;

  if length(v_clean_code) < 4 then
    return jsonb_build_object('ok', false, 'error', 'Informe um código de ativação válido.');
  end if;

  update public.activation_codes
  set is_used = true,
      used_by = v_uid,
      used_at = now()
  where upper(trim(code)) = v_clean_code
    and is_used = false
  returning id into v_code_id;

  if v_code_id is null then
    return jsonb_build_object('ok', false, 'error', 'Código inválido ou já utilizado.');
  end if;

  insert into public.user_access (user_id, has_access, access_source, granted_at, updated_at)
  values (v_uid, true, 'activation_code', now(), now())
  on conflict (user_id) do update
    set has_access = true,
        access_source = 'activation_code',
        granted_at = coalesce(public.user_access.granted_at, now()),
        updated_at = now();

  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.redeem_activation_code(text) from public;
grant execute on function public.redeem_activation_code(text) to authenticated;

-- 6. Favoritos (mensagens, devocionais, orações, versículos, estudos)
create table if not exists public.favorites (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null,
  item_type text not null,
  title text not null,
  subtitle text,
  verse_ref text,
  full_text text,
  image_url text,
  created_at timestamptz not null default now(),
  unique(user_id, item_id, item_type)
);

alter table public.favorites add column if not exists verse_ref text;
alter table public.favorites add column if not exists full_text text;
alter table public.favorites add column if not exists image_url text;
alter table public.favorites drop constraint if exists favorites_item_type_check;
alter table public.favorites add constraint favorites_item_type_check
  check (item_type in ('prayer', 'study', 'verse', 'devotional', 'message'));

alter table public.favorites enable row level security;

drop policy if exists "Users manage own favorites" on public.favorites;
create policy "Users manage own favorites"
  on public.favorites for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 7. Histórico de leitura (devocionais, orações, capítulos, estudos)
create table if not exists public.reading_history (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null,
  item_type text not null check (item_type in ('devotional', 'prayer', 'study', 'chapter')),
  title text not null,
  subtitle text,
  read_at timestamptz not null default now(),
  unique(user_id, item_id, item_type)
);

alter table public.reading_history enable row level security;

drop policy if exists "Users manage own reading history" on public.reading_history;
create policy "Users manage own reading history"
  on public.reading_history for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 8. Diário espiritual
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

drop policy if exists "Users manage own journal entries" on public.journal_entries;
create policy "Users manage own journal entries"
  on public.journal_entries for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 9. Progresso da Jornada Espiritual de 21 Dias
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

drop policy if exists "Users manage own challenge progress" on public.challenge_progress;
create policy "Users manage own challenge progress"
  on public.challenge_progress for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
