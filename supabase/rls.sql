-- Student Life OS — Row Level Security
-- Ejecutar en Supabase → SQL Editor. Es idempotente: se puede correr varias veces.
-- Garantiza que cada usuario solo lea y escriba sus propias filas, aunque
-- alguien use la anon key (que es pública) desde fuera de la app.
--
-- Verificar después con:
--   select tablename, rowsecurity from pg_tables where schemaname = 'public';

-- courses
alter table public.courses enable row level security;
drop policy if exists "own rows" on public.courses;
create policy "own rows" on public.courses
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create index if not exists courses_user_id_idx on public.courses (user_id);

-- tasks
alter table public.tasks enable row level security;
drop policy if exists "own rows" on public.tasks;
create policy "own rows" on public.tasks
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create index if not exists tasks_user_id_idx on public.tasks (user_id);

-- reminders
alter table public.reminders enable row level security;
drop policy if exists "own rows" on public.reminders;
create policy "own rows" on public.reminders
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create index if not exists reminders_user_id_idx on public.reminders (user_id);

-- timetable_slots
alter table public.timetable_slots enable row level security;
drop policy if exists "own rows" on public.timetable_slots;
create policy "own rows" on public.timetable_slots
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create index if not exists timetable_slots_user_id_idx on public.timetable_slots (user_id);

-- flash_decks
alter table public.flash_decks enable row level security;
drop policy if exists "own rows" on public.flash_decks;
create policy "own rows" on public.flash_decks
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create index if not exists flash_decks_user_id_idx on public.flash_decks (user_id);

-- flash_cards
alter table public.flash_cards enable row level security;
drop policy if exists "own rows" on public.flash_cards;
create policy "own rows" on public.flash_cards
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create index if not exists flash_cards_user_id_idx on public.flash_cards (user_id);

-- roadmap_goals
alter table public.roadmap_goals enable row level security;
drop policy if exists "own rows" on public.roadmap_goals;
create policy "own rows" on public.roadmap_goals
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create index if not exists roadmap_goals_user_id_idx on public.roadmap_goals (user_id);

-- milestones
alter table public.milestones enable row level security;
drop policy if exists "own rows" on public.milestones;
create policy "own rows" on public.milestones
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create index if not exists milestones_user_id_idx on public.milestones (user_id);

-- portfolio_profile
alter table public.portfolio_profile enable row level security;
drop policy if exists "own rows" on public.portfolio_profile;
create policy "own rows" on public.portfolio_profile
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create index if not exists portfolio_profile_user_id_idx on public.portfolio_profile (user_id);

-- skills
alter table public.skills enable row level security;
drop policy if exists "own rows" on public.skills;
create policy "own rows" on public.skills
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create index if not exists skills_user_id_idx on public.skills (user_id);

-- portfolio_projects
alter table public.portfolio_projects enable row level security;
drop policy if exists "own rows" on public.portfolio_projects;
create policy "own rows" on public.portfolio_projects
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create index if not exists portfolio_projects_user_id_idx on public.portfolio_projects (user_id);

-- education
alter table public.education enable row level security;
drop policy if exists "own rows" on public.education;
create policy "own rows" on public.education
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create index if not exists education_user_id_idx on public.education (user_id);

-- study_groups
alter table public.study_groups enable row level security;
drop policy if exists "own rows" on public.study_groups;
create policy "own rows" on public.study_groups
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create index if not exists study_groups_user_id_idx on public.study_groups (user_id);

-- habits
alter table public.habits enable row level security;
drop policy if exists "own rows" on public.habits;
create policy "own rows" on public.habits
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create index if not exists habits_user_id_idx on public.habits (user_id);

-- workout_sessions
alter table public.workout_sessions enable row level security;
drop policy if exists "own rows" on public.workout_sessions;
create policy "own rows" on public.workout_sessions
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create index if not exists workout_sessions_user_id_idx on public.workout_sessions (user_id);

-- sleep_entries
alter table public.sleep_entries enable row level security;
drop policy if exists "own rows" on public.sleep_entries;
create policy "own rows" on public.sleep_entries
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create index if not exists sleep_entries_user_id_idx on public.sleep_entries (user_id);

-- transactions
alter table public.transactions enable row level security;
drop policy if exists "own rows" on public.transactions;
create policy "own rows" on public.transactions
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create index if not exists transactions_user_id_idx on public.transactions (user_id);

-- diary_entries
alter table public.diary_entries enable row level security;
drop policy if exists "own rows" on public.diary_entries;
create policy "own rows" on public.diary_entries
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create index if not exists diary_entries_user_id_idx on public.diary_entries (user_id);

-- gratitude_entries
alter table public.gratitude_entries enable row level security;
drop policy if exists "own rows" on public.gratitude_entries;
create policy "own rows" on public.gratitude_entries
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create index if not exists gratitude_entries_user_id_idx on public.gratitude_entries (user_id);
