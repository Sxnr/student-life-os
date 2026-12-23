import { useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAppStore } from '../store/useAppStore'
import {
  DEFAULT_COURSES, DEFAULT_TASKS, DEFAULT_REMINDERS, DEFAULT_TIMETABLE,
  DEFAULT_TODOS, DEFAULT_GOALS, DEFAULT_EVENTS,
} from '../data/defaults'

// Los datos demo tienen IDs fijos ('t1', 'cs401'…). Como el id es la PK en
// Supabase, subirlos haría chocar a cualquier segundo usuario: se excluyen.
const DEMO_IDS = new Set(
  [
    DEFAULT_COURSES, DEFAULT_TASKS, DEFAULT_REMINDERS, DEFAULT_TIMETABLE,
    DEFAULT_TODOS, DEFAULT_GOALS, DEFAULT_EVENTS,
  ]
    .flat()
    .map(item => item.id),
)
export function withoutDemo<T extends { id: string }>(items: T[]): T[] {
  return items.filter(item => !DEMO_IDS.has(item.id))
}

// Verifica si el usuario tiene CUALQUIER dato real en Supabase
async function userHasDataInDB(uid: string): Promise<boolean> {
  const { count } = await supabase
    .from('tasks')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', uid)
  return (count ?? 0) > 0
}

async function migrateLocalToSupabase(uid: string) {
  const hasData = await userHasDataInDB(uid)
  if (hasData) return // Ya tiene datos reales, no migrar

  const state = useAppStore.getState()
  const store = {
    ...state,
    courses:   withoutDemo(state.courses),
    tasks:     withoutDemo(state.tasks),
    reminders: withoutDemo(state.reminders),
    timetable: withoutDemo(state.timetable),
  }
  type Op = PromiseLike<{ error: { message: string } | null }>
  const ops: Op[] = []
  // Filas que dependen de otra tabla (FK): se suben después de sus padres
  const childOps: (() => Op)[] = []

  if (store.courses.length)
    ops.push(supabase.from('courses').insert(
      store.courses.map(c => ({
        id: c.id, name: c.name, code: c.code, color: c.color,
        progress: c.progress, thumb: c.thumb,
        pending_tasks: c.pendingTasks, user_id: uid,
      }))
    ))

  if (store.tasks.length)
    ops.push(supabase.from('tasks').insert(
      store.tasks.map(t => ({ ...t, user_id: uid }))
    ))

  if (store.reminders.length)
    ops.push(supabase.from('reminders').insert(
      store.reminders.map(({ dueAt, ...r }) => ({ ...r, due_at: dueAt ?? null, user_id: uid }))
    ))

  if (store.timetable.length)
    ops.push(supabase.from('timetable_slots').insert(
      store.timetable.map(s => ({
        id: s.id, start: s.start, end: s.end,
        mon: s.Mon, tue: s.Tue, wed: s.Wed,
        thu: s.Thu, fri: s.Fri, sat: s.Sat, user_id: uid,
      }))
    ))

  if (store.flashDecks.length) {
    ops.push(supabase.from('flash_decks').insert(
      store.flashDecks.map(d => ({
        id: d.id, name: d.name, subject: d.subject, color: d.color, user_id: uid,
      }))
    ))
    const allCards = store.flashDecks.flatMap(d =>
      d.cards.map(c => ({
        id: c.id, front: c.front, back: c.back, known: c.known,
        due_date: c.dueDate ?? null, interval_days: c.intervalDays ?? 0,
        ease: c.ease ?? 2.5, reps: c.reps ?? 0,
        deck_id: d.id, user_id: uid,
      }))
    )
    if (allCards.length)
      childOps.push(() => supabase.from('flash_cards').insert(allCards))
  }

  if (store.roadmapGoals.length) {
    ops.push(supabase.from('roadmap_goals').insert(
      store.roadmapGoals.map(g => ({
        id: g.id, title: g.title, category: g.category, color: g.color, user_id: uid,
      }))
    ))
    const allMilestones = store.roadmapGoals.flatMap(g =>
      g.milestones.map(m => ({
        id: m.id, title: m.title, description: m.description,
        category: m.category, status: m.status,
        due_date: m.dueDate, order: m.order,
        goal_id: g.id, user_id: uid,
      }))
    )
    if (allMilestones.length)
      childOps.push(() => supabase.from('milestones').insert(allMilestones))
  }

  if (store.skills.length)
    ops.push(supabase.from('skills').insert(
      store.skills.map(s => ({ ...s, user_id: uid }))
    ))

  if (store.portfolioProjects.length)
    ops.push(supabase.from('portfolio_projects').insert(
      store.portfolioProjects.map(p => ({
        id: p.id, name: p.name, description: p.description,
        tech_stack: p.techStack, github_url: p.githubUrl,
        demo_url: p.demoUrl, featured: p.featured,
        status: p.status, year: p.year, user_id: uid,
      }))
    ))

  if (store.education.length)
    ops.push(supabase.from('education').insert(
      store.education.map(e => ({
        id: e.id, institution: e.institution, degree: e.degree,
        field: e.field, start_year: e.startYear,
        end_year: e.endYear, current: e.current, user_id: uid,
      }))
    ))

  if (store.studyGroups.length)
    ops.push(supabase.from('study_groups').insert(
      store.studyGroups.map(g => ({
        id: g.id, name: g.name, subject: g.subject,
        description: g.description, members: g.members,
        next_session: g.nextSession, color: g.color,
        sessions: g.sessions, user_id: uid,
      }))
    ))

  if (store.habits.length)
    ops.push(supabase.from('habits').insert(
      store.habits.map(h => ({ ...h, user_id: uid }))
    ))

  if (store.workouts.length)
    ops.push(supabase.from('workout_sessions').insert(
      store.workouts.map(w => ({ ...w, user_id: uid }))
    ))

  if (store.sleepEntries.length)
    ops.push(supabase.from('sleep_entries').insert(
      store.sleepEntries.map(s => ({
        id: s.id, date: s.date, bedtime: s.bedtime,
        wake_time: s.wakeTime, quality: s.quality,
        notes: s.notes, user_id: uid,
      }))
    ))

  if (store.transactions.length)
    ops.push(supabase.from('transactions').insert(
      store.transactions.map(t => ({ ...t, user_id: uid }))
    ))

  if (store.diaryEntries.length)
    ops.push(supabase.from('diary_entries').insert(
      store.diaryEntries.map(e => ({ ...e, user_id: uid }))
    ))

  if (store.gratitudeEntries.length)
    ops.push(supabase.from('gratitude_entries').insert(
      store.gratitudeEntries.map(e => ({ ...e, user_id: uid }))
    ))

  const results = await Promise.all(ops)
  results.push(...(await Promise.all(childOps.map(op => op()))))
  results
    .filter(r => r.error)
    .forEach(r => console.error('[sync] migración:', r.error?.message))
}

async function tableIsEmpty(table: string, uid: string): Promise<boolean> {
  const { count, error } = await supabase
    .from(table)
    .select('*', { count: 'exact', head: true })
    .eq('user_id', uid)
  return !error && (count ?? 0) === 0
}

// Módulos que antes eran solo locales: se suben tabla por tabla, solo si la
// tabla remota está vacía (así no se duplican al entrar desde otro equipo).
async function migrateLocalOnlyModules(uid: string) {
  const s = useAppStore.getState()
  const tables: [string, object[]][] = [
    ['todos', withoutDemo(s.todos)],
    ['goals', withoutDemo(s.goals)],
    ['calendar_events', withoutDemo(s.events)],
    ['time_entries', s.timeEntries],
    ['subject_grades', s.subjectGrades.map(g => ({
      id: g.id, subject: g.subject, items: g.items,
      passing_grade: g.passingGrade, max_grade: g.maxGrade,
    }))],
    ['resources', s.resources.map(({ addedAt, ...r }) => ({ ...r, added_at: addedAt }))],
  ]
  await Promise.all(tables.map(async ([table, rows]) => {
    if (!rows.length || !(await tableIsEmpty(table, uid))) return
    const { error } = await supabase
      .from(table)
      .insert(rows.map(r => ({ ...r, user_id: uid })))
    if (error) console.error(`[sync] migración ${table}:`, error.message)
  }))

  const { data: settings } = await supabase
    .from('user_settings').select('user_id').eq('user_id', uid).maybeSingle()
  if (!settings) {
    const { error } = await supabase.from('user_settings').insert({
      user_id: uid,
      wheel_labels: s.wheelLabels, wheel_values: s.wheelValues,
      accent_color: s.accentColor, base_theme: s.baseTheme,
    })
    if (error) console.error('[sync] migración user_settings:', error.message)
  }
}

export function useSync() {
  const setUserId  = useAppStore(s => s.setUserId)
  const initFromDB = useAppStore(s => s.initFromDB)

  useEffect(() => {
    // Carga inicial de sesión existente
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUserId(session.user.id)
        initFromDB()
      }
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          setUserId(session.user.id)
          // Intentar migrar en cualquier SIGNED_IN — la función decide si hay que hacerlo
          if (event === 'SIGNED_IN') {
            await migrateLocalToSupabase(session.user.id)
            await migrateLocalOnlyModules(session.user.id)
          }
          initFromDB()
        } else {
          setUserId(null)
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [setUserId, initFromDB])
}