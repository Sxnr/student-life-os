-- ════════════════════════════════════════════════════════════════════════════
-- Student Life OS — esquema completo de Supabase (proyecto nuevo, desde cero)
--
-- Cómo usarlo: Supabase → SQL Editor → New query → pegar todo → Run.
-- Es idempotente: se puede volver a ejecutar sin romper nada.
--
-- Convenciones:
--   • id text: lo genera la app con nanoid().
--   • user_id: dueño de la fila; RLS impide ver o tocar filas de otros.
--   • Fechas como text ('YYYY-MM-DD' o texto libre): la app a veces manda ''.
--   • Listas como jsonb.
-- ════════════════════════════════════════════════════════════════════════════

-- ── Académico ───────────────────────────────────────────────────────────────
create table if not exists public.courses (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  code text not null default '',
  color text not null default 'green',
  progress integer not null default 0,
  thumb text not null default '',
  pending_tasks integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  subject text not null default '',
  status text not null default 'pending',
  priority text not null default 'medium',
  due text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.reminders (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  date text not null default '',
  urgency text not null default 'normal',
  due_at text,                      -- 'YYYY-MM-DDTHH:mm' (hora local)
  created_at timestamptz not null default now()
);
-- Proyectos creados antes de que existiera due_at
alter table public.reminders add column if not exists due_at text;

create table if not exists public.timetable_slots (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  start text not null,
  "end" text not null,
  mon text not null default '',
  tue text not null default '',
  wed text not null default '',
  thu text not null default '',
  fri text not null default '',
  sat text not null default ''
);

create table if not exists public.calendar_events (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  date text not null,
  color text not null default 'green',
  description text
);

create table if not exists public.time_entries (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  subject text not null,
  date text not null,
  duration integer not null,              -- segundos
  note text not null default ''
);

create table if not exists public.subject_grades (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  subject text not null,
  items jsonb not null default '[]',      -- [{id, name, score, maxScore, weight}]
  passing_grade numeric not null default 4.0,
  max_grade numeric not null default 7.0
);

create table if not exists public.flash_decks (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  subject text not null default '',
  color text not null default 'green'
);

create table if not exists public.flash_cards (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  deck_id text not null references public.flash_decks(id) on delete cascade,
  front text not null,
  back text not null,
  known boolean not null default false,
  -- Repetición espaciada
  due_date text,
  interval_days integer not null default 0,
  ease numeric not null default 2.5,
  reps integer not null default 0
);

create table if not exists public.resources (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  url text not null,
  type text not null default 'other',
  subject text not null default '',
  notes text not null default '',
  starred boolean not null default false,
  added_at text not null default to_char(current_date, 'YYYY-MM-DD')
);

create table if not exists public.study_groups (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  subject text not null default '',
  description text not null default '',
  members jsonb not null default '[]',
  next_session text not null default '',
  color text not null default 'green',
  sessions jsonb not null default '[]'    -- [{id, date, duration, notes}]
);

-- ── Metas y carrera ─────────────────────────────────────────────────────────
create table if not exists public.todos (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  text text not null,
  done boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.goals (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  label text not null,
  progress numeric not null default 0,
  color text,
  target numeric,
  unit text
);

create table if not exists public.roadmap_goals (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  category text not null default 'academic',
  color text not null default 'green'
);

create table if not exists public.milestones (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  goal_id text not null references public.roadmap_goals(id) on delete cascade,
  title text not null,
  description text not null default '',
  category text not null default 'academic',
  status text not null default 'todo',
  due_date text not null default '',
  "order" integer not null default 0
);

create table if not exists public.portfolio_profile (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  name text not null default '',
  title text not null default '',
  bio text not null default '',
  location text not null default '',
  email text not null default '',
  github text not null default '',
  linkedin text not null default '',
  photo_url text not null default ''
);

create table if not exists public.skills (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  level text not null default 'beginner',
  category text not null default 'other'
);

create table if not exists public.portfolio_projects (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  description text not null default '',
  tech_stack jsonb not null default '[]',
  github_url text not null default '',
  demo_url text not null default '',
  featured boolean not null default false,
  status text not null default 'active',
  year text not null default ''
);

create table if not exists public.education (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  institution text not null,
  degree text not null default '',
  field text not null default '',
  start_year text not null default '',
  end_year text not null default '',
  "current" boolean not null default false
);

-- ── Vida personal ───────────────────────────────────────────────────────────
create table if not exists public.habits (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  icon text not null default '',
  color text not null default 'green',
  frequency text not null default 'daily',
  completed_dates jsonb not null default '[]'
);

create table if not exists public.workout_sessions (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  date text not null,
  type text not null default 'otro',
  duration integer not null default 0,
  exercises jsonb not null default '[]',
  notes text not null default ''
);

create table if not exists public.sleep_entries (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  date text not null,
  bedtime text not null default '',
  wake_time text not null default '',
  quality integer not null default 3,
  notes text not null default ''
);

create table if not exists public.transactions (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  date text not null,
  type text not null,
  category text not null default 'otro',
  amount numeric not null,
  description text not null default ''
);

create table if not exists public.diary_entries (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  date text not null,
  title text not null default '',
  content text not null default '',
  mood text not null default 'ok',
  tags jsonb not null default '[]'
);

create table if not exists public.gratitude_entries (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  date text not null,
  items jsonb not null default '[]',
  reflection text not null default ''
);

-- ── Preferencias (rueda de la vida, tema) ───────────────────────────────────
create table if not exists public.user_settings (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  wheel_labels jsonb,
  wheel_values jsonb,
  accent_color text,
  base_theme text,
  updated_at timestamptz not null default now()
);

-- ── Seguridad: Row Level Security en todas las tablas ───────────────────────
do $$
declare t text;
begin
  foreach t in array array[
    'courses','tasks','reminders','timetable_slots','calendar_events','time_entries',
    'subject_grades','flash_decks','flash_cards','resources','study_groups','todos',
    'goals','roadmap_goals','milestones','portfolio_profile','skills','portfolio_projects',
    'education','habits','workout_sessions','sleep_entries','transactions',
    'diary_entries','gratitude_entries','user_settings'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "own rows" on public.%I', t);
    execute format(
      'create policy "own rows" on public.%I for all to authenticated
         using ((select auth.uid()) = user_id)
         with check ((select auth.uid()) = user_id)', t);
    execute format('create index if not exists %I on public.%I (user_id)', t || '_user_id_idx', t);
  end loop;
end $$;

create index if not exists flash_cards_deck_id_idx on public.flash_cards (deck_id);
create index if not exists milestones_goal_id_idx on public.milestones (goal_id);

-- Verificación: todas deben mostrar rowsecurity = true
-- select tablename, rowsecurity from pg_tables where schemaname = 'public' order by 1;
