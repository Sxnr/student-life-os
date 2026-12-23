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

-- ── Actualizar proyectos existentes ─────────────────────────────────────────
-- Si las tablas ya existían (versión anterior de la app), "create table if not exists"
-- no las toca. Esto agrega las columnas que falten. En columnas agregadas así se omite
-- "not null" cuando no hay default, para no fallar en tablas que ya tienen filas.
alter table public.courses add column if not exists user_id uuid default auth.uid() references auth.users(id) on delete cascade;
alter table public.courses add column if not exists name text;
alter table public.courses add column if not exists code text not null default '';
alter table public.courses add column if not exists color text not null default 'green';
alter table public.courses add column if not exists progress integer not null default 0;
alter table public.courses add column if not exists thumb text not null default '';
alter table public.courses add column if not exists pending_tasks integer not null default 0;
alter table public.courses add column if not exists created_at timestamptz not null default now();
alter table public.tasks add column if not exists user_id uuid default auth.uid() references auth.users(id) on delete cascade;
alter table public.tasks add column if not exists name text;
alter table public.tasks add column if not exists subject text not null default '';
alter table public.tasks add column if not exists status text not null default 'pending';
alter table public.tasks add column if not exists priority text not null default 'medium';
alter table public.tasks add column if not exists due text not null default '';
alter table public.tasks add column if not exists created_at timestamptz not null default now();
alter table public.reminders add column if not exists user_id uuid default auth.uid() references auth.users(id) on delete cascade;
alter table public.reminders add column if not exists title text;
alter table public.reminders add column if not exists date text not null default '';
alter table public.reminders add column if not exists urgency text not null default 'normal';
alter table public.reminders add column if not exists due_at text;
alter table public.reminders add column if not exists created_at timestamptz not null default now();
alter table public.timetable_slots add column if not exists user_id uuid default auth.uid() references auth.users(id) on delete cascade;
alter table public.timetable_slots add column if not exists start text;
alter table public.timetable_slots add column if not exists "end" text;
alter table public.timetable_slots add column if not exists mon text not null default '';
alter table public.timetable_slots add column if not exists tue text not null default '';
alter table public.timetable_slots add column if not exists wed text not null default '';
alter table public.timetable_slots add column if not exists thu text not null default '';
alter table public.timetable_slots add column if not exists fri text not null default '';
alter table public.timetable_slots add column if not exists sat text not null default '';
alter table public.calendar_events add column if not exists user_id uuid default auth.uid() references auth.users(id) on delete cascade;
alter table public.calendar_events add column if not exists title text;
alter table public.calendar_events add column if not exists date text;
alter table public.calendar_events add column if not exists color text not null default 'green';
alter table public.calendar_events add column if not exists description text;
alter table public.time_entries add column if not exists user_id uuid default auth.uid() references auth.users(id) on delete cascade;
alter table public.time_entries add column if not exists subject text;
alter table public.time_entries add column if not exists date text;
alter table public.time_entries add column if not exists duration integer;
alter table public.time_entries add column if not exists note text not null default '';
alter table public.subject_grades add column if not exists user_id uuid default auth.uid() references auth.users(id) on delete cascade;
alter table public.subject_grades add column if not exists subject text;
alter table public.subject_grades add column if not exists items jsonb not null default '[]';
alter table public.subject_grades add column if not exists passing_grade numeric not null default 4.0;
alter table public.subject_grades add column if not exists max_grade numeric not null default 7.0;
alter table public.flash_decks add column if not exists user_id uuid default auth.uid() references auth.users(id) on delete cascade;
alter table public.flash_decks add column if not exists name text;
alter table public.flash_decks add column if not exists subject text not null default '';
alter table public.flash_decks add column if not exists color text not null default 'green';
alter table public.flash_cards add column if not exists user_id uuid default auth.uid() references auth.users(id) on delete cascade;
alter table public.flash_cards add column if not exists deck_id text references public.flash_decks(id) on delete cascade;
alter table public.flash_cards add column if not exists front text;
alter table public.flash_cards add column if not exists back text;
alter table public.flash_cards add column if not exists known boolean not null default false;
alter table public.flash_cards add column if not exists due_date text;
alter table public.flash_cards add column if not exists interval_days integer not null default 0;
alter table public.flash_cards add column if not exists ease numeric not null default 2.5;
alter table public.flash_cards add column if not exists reps integer not null default 0;
alter table public.resources add column if not exists user_id uuid default auth.uid() references auth.users(id) on delete cascade;
alter table public.resources add column if not exists title text;
alter table public.resources add column if not exists url text;
alter table public.resources add column if not exists type text not null default 'other';
alter table public.resources add column if not exists subject text not null default '';
alter table public.resources add column if not exists notes text not null default '';
alter table public.resources add column if not exists starred boolean not null default false;
alter table public.resources add column if not exists added_at text not null default to_char(current_date, 'YYYY-MM-DD');
alter table public.study_groups add column if not exists user_id uuid default auth.uid() references auth.users(id) on delete cascade;
alter table public.study_groups add column if not exists name text;
alter table public.study_groups add column if not exists subject text not null default '';
alter table public.study_groups add column if not exists description text not null default '';
alter table public.study_groups add column if not exists members jsonb not null default '[]';
alter table public.study_groups add column if not exists next_session text not null default '';
alter table public.study_groups add column if not exists color text not null default 'green';
alter table public.study_groups add column if not exists sessions jsonb not null default '[]';
alter table public.todos add column if not exists user_id uuid default auth.uid() references auth.users(id) on delete cascade;
alter table public.todos add column if not exists text text;
alter table public.todos add column if not exists done boolean not null default false;
alter table public.todos add column if not exists created_at timestamptz not null default now();
alter table public.goals add column if not exists user_id uuid default auth.uid() references auth.users(id) on delete cascade;
alter table public.goals add column if not exists label text;
alter table public.goals add column if not exists progress numeric not null default 0;
alter table public.goals add column if not exists color text;
alter table public.goals add column if not exists target numeric;
alter table public.goals add column if not exists unit text;
alter table public.roadmap_goals add column if not exists user_id uuid default auth.uid() references auth.users(id) on delete cascade;
alter table public.roadmap_goals add column if not exists title text;
alter table public.roadmap_goals add column if not exists category text not null default 'academic';
alter table public.roadmap_goals add column if not exists color text not null default 'green';
alter table public.milestones add column if not exists user_id uuid default auth.uid() references auth.users(id) on delete cascade;
alter table public.milestones add column if not exists goal_id text references public.roadmap_goals(id) on delete cascade;
alter table public.milestones add column if not exists title text;
alter table public.milestones add column if not exists description text not null default '';
alter table public.milestones add column if not exists category text not null default 'academic';
alter table public.milestones add column if not exists status text not null default 'todo';
alter table public.milestones add column if not exists due_date text not null default '';
alter table public.milestones add column if not exists "order" integer not null default 0;
alter table public.portfolio_profile add column if not exists name text not null default '';
alter table public.portfolio_profile add column if not exists title text not null default '';
alter table public.portfolio_profile add column if not exists bio text not null default '';
alter table public.portfolio_profile add column if not exists location text not null default '';
alter table public.portfolio_profile add column if not exists email text not null default '';
alter table public.portfolio_profile add column if not exists github text not null default '';
alter table public.portfolio_profile add column if not exists linkedin text not null default '';
alter table public.portfolio_profile add column if not exists photo_url text not null default '';
alter table public.skills add column if not exists user_id uuid default auth.uid() references auth.users(id) on delete cascade;
alter table public.skills add column if not exists name text;
alter table public.skills add column if not exists level text not null default 'beginner';
alter table public.skills add column if not exists category text not null default 'other';
alter table public.portfolio_projects add column if not exists user_id uuid default auth.uid() references auth.users(id) on delete cascade;
alter table public.portfolio_projects add column if not exists name text;
alter table public.portfolio_projects add column if not exists description text not null default '';
alter table public.portfolio_projects add column if not exists tech_stack jsonb not null default '[]';
alter table public.portfolio_projects add column if not exists github_url text not null default '';
alter table public.portfolio_projects add column if not exists demo_url text not null default '';
alter table public.portfolio_projects add column if not exists featured boolean not null default false;
alter table public.portfolio_projects add column if not exists status text not null default 'active';
alter table public.portfolio_projects add column if not exists year text not null default '';
alter table public.education add column if not exists user_id uuid default auth.uid() references auth.users(id) on delete cascade;
alter table public.education add column if not exists institution text;
alter table public.education add column if not exists degree text not null default '';
alter table public.education add column if not exists field text not null default '';
alter table public.education add column if not exists start_year text not null default '';
alter table public.education add column if not exists end_year text not null default '';
alter table public.education add column if not exists "current" boolean not null default false;
alter table public.habits add column if not exists user_id uuid default auth.uid() references auth.users(id) on delete cascade;
alter table public.habits add column if not exists name text;
alter table public.habits add column if not exists icon text not null default '';
alter table public.habits add column if not exists color text not null default 'green';
alter table public.habits add column if not exists frequency text not null default 'daily';
alter table public.habits add column if not exists completed_dates jsonb not null default '[]';
alter table public.workout_sessions add column if not exists user_id uuid default auth.uid() references auth.users(id) on delete cascade;
alter table public.workout_sessions add column if not exists date text;
alter table public.workout_sessions add column if not exists type text not null default 'otro';
alter table public.workout_sessions add column if not exists duration integer not null default 0;
alter table public.workout_sessions add column if not exists exercises jsonb not null default '[]';
alter table public.workout_sessions add column if not exists notes text not null default '';
alter table public.sleep_entries add column if not exists user_id uuid default auth.uid() references auth.users(id) on delete cascade;
alter table public.sleep_entries add column if not exists date text;
alter table public.sleep_entries add column if not exists bedtime text not null default '';
alter table public.sleep_entries add column if not exists wake_time text not null default '';
alter table public.sleep_entries add column if not exists quality integer not null default 3;
alter table public.sleep_entries add column if not exists notes text not null default '';
alter table public.transactions add column if not exists user_id uuid default auth.uid() references auth.users(id) on delete cascade;
alter table public.transactions add column if not exists date text;
alter table public.transactions add column if not exists type text;
alter table public.transactions add column if not exists category text not null default 'otro';
alter table public.transactions add column if not exists amount numeric;
alter table public.transactions add column if not exists description text not null default '';
alter table public.diary_entries add column if not exists user_id uuid default auth.uid() references auth.users(id) on delete cascade;
alter table public.diary_entries add column if not exists date text;
alter table public.diary_entries add column if not exists title text not null default '';
alter table public.diary_entries add column if not exists content text not null default '';
alter table public.diary_entries add column if not exists mood text not null default 'ok';
alter table public.diary_entries add column if not exists tags jsonb not null default '[]';
alter table public.gratitude_entries add column if not exists user_id uuid default auth.uid() references auth.users(id) on delete cascade;
alter table public.gratitude_entries add column if not exists date text;
alter table public.gratitude_entries add column if not exists items jsonb not null default '[]';
alter table public.gratitude_entries add column if not exists reflection text not null default '';
alter table public.user_settings add column if not exists wheel_labels jsonb;
alter table public.user_settings add column if not exists wheel_values jsonb;
alter table public.user_settings add column if not exists accent_color text;
alter table public.user_settings add column if not exists base_theme text;
alter table public.user_settings add column if not exists updated_at timestamptz not null default now();

-- ── Seguridad: Row Level Security en todas las tablas ───────────────────────
do $$
declare t text; pol text;
begin
  foreach t in array array[
    'courses','tasks','reminders','timetable_slots','calendar_events','time_entries',
    'subject_grades','flash_decks','flash_cards','resources','study_groups','todos',
    'goals','roadmap_goals','milestones','portfolio_profile','skills','portfolio_projects',
    'education','habits','workout_sessions','sleep_entries','transactions',
    'diary_entries','gratitude_entries','user_settings'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    -- Borra TODAS las políticas previas de la tabla (de versiones anteriores o
    -- creadas a mano): si alguna fuera permisiva, se sumaría a "own rows".
    for pol in select policyname from pg_policies where schemaname = 'public' and tablename = t loop
      execute format('drop policy %I on public.%I', pol, t);
    end loop;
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
