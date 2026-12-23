export type CourseColor = 'green' | 'blue' | 'purple' | 'amber' | 'red' | 'cyan'

export interface Course {
  id: string
  name: string
  code: string
  color: CourseColor
  progress: number        // 0-100
  thumb: string           
  pendingTasks: number
}

export type TaskStatus = 'done' | 'progress' | 'pending' | 'overdue' | 'review'
export type TaskPriority = 'high' | 'medium' | 'low'

export interface Task {
  id: string
  name: string
  subject: string
  status: TaskStatus
  priority: TaskPriority
  due: string
}

export interface TodoItem {
  id: string
  text: string
  done: boolean
}

export type ReminderUrgency = 'urgent' | 'soon' | 'normal'

export interface Reminder {
  id: string
  title: string
  /** Texto libre heredado ("Vie 17 Abr · 09:00"); se muestra si no hay dueAt. */
  date: string
  urgency: ReminderUrgency
  /** Fecha y hora local "YYYY-MM-DDTHH:mm". */
  dueAt?: string
}

export interface CalendarEvent {
  id: string
  title: string
  date: string         // formato "YYYY-MM-DD"
  color: string        // 'green' | 'blue' | 'red' | 'amber' | 'purple'
  description?: string
}

export type AssignmentStatus = 'todo' | 'progress' | 'review' | 'done'

export interface Assignment {
  id: string
  name: string
  subject: string
  due: string
  status: AssignmentStatus
}

export interface GoalItem {
  id:       string
  label:    string
  progress: number
  color:    string
  target?:  number   // valor objetivo (ej: 100 horas, nota 6.0)
  unit?:    string   // ej: '%', 'hrs', 'pts'
}


export type AccentColor =
  | 'lime' | 'emerald' | 'teal' | 'cyan' | 'sky'
  | 'blue' | 'indigo' | 'purple' | 'pink' | 'rose'
  | 'orange' | 'amber'

export type BaseTheme = 'dark' | 'midnight' | 'warm' | 'slate'

export interface TimetableSlot {
  id: string
  start: string   // ← era "time", cámbialo a "start"
  end: string
  Mon: string
  Tue: string
  Wed: string
  Thu: string
  Fri: string
  Sat: string
}

// ── Time Tracker ──────────────────────────────────────────────────────
export interface TimeEntry {
  id:       string
  subject:  string
  date:     string    // 'YYYY-MM-DD'
  duration: number    // segundos
  note:     string
}

// ── Grade Tracker ─────────────────────────────────────────────────────
export interface GradeItem {
  id:       string
  name:     string
  score:    number
  maxScore: number
  weight:   number   // porcentaje 0-100
}

export interface SubjectGrades {
  id:           string
  subject:      string
  items:        GradeItem[]
  passingGrade: number   // 4.0 por defecto (escala chilena)
  maxGrade:     number   // 7.0 por defecto
}

export type Page =
  | 'hoy'
  | 'overview'
  | 'courses'
  | 'tasks'
  | 'calendar'
  | 'academic'
  | 'flashcards'
  | 'recursos'
  | 'study-groups'
  | 'roadmap'
  | 'portfolio'
  | 'habit-tracker'
  | 'workout'
  | 'suenio'
  | 'presupuesto'
  | 'diario'
  | 'gratitud'

// ── Flashcards ────────────────────────────────────────────────────────
export interface FlashCard {
  id:    string
  front: string
  back:  string
  known: boolean
  // Repetición espaciada (opcionales: tarjetas antiguas no los tienen)
  dueDate?:      string   // 'YYYY-MM-DD'; sin fecha = tarjeta nueva
  intervalDays?: number
  ease?:         number   // factor SM-2, 1.3 – 2.5+
  reps?:         number   // repasos correctos seguidos
}

export interface FlashDeck {
  id:      string
  name:    string
  subject: string
  color:   string
  cards:   FlashCard[]
}

// ── Recursos ──────────────────────────────────────────────────────────
export type ResourceType = 'video' | 'article' | 'book' | 'doc' | 'tool' | 'other'

export interface Resource {
  id:       string
  title:    string
  url:      string
  type:     ResourceType
  subject:  string
  notes:    string
  starred:  boolean
  addedAt:  string   // 'YYYY-MM-DD'
}

// ── Study Groups ──────────────────────────────────────────────────────
export interface StudySession {
  id:       string
  date:     string
  duration: number   // minutos
  notes:    string
}

export interface StudyGroup {
  id:          string
  name:        string
  subject:     string
  color:       string
  members:     string[]
  sessions:    StudySession[]
  description: string
  nextSession: string   // 'YYYY-MM-DD' o ''
}

// ── Roadmap ───────────────────────────────────────────────────────────
export type MilestoneStatus   = 'todo' | 'in-progress' | 'done'
export type MilestoneCategory = 'academic' | 'personal' | 'career' | 'project'

export interface Milestone {
  id:          string
  title:       string
  description: string
  category:    MilestoneCategory
  status:      MilestoneStatus
  dueDate:     string
  order:       number
}

export interface RoadmapGoal {
  id:         string
  title:      string
  category:   MilestoneCategory
  color:      string
  milestones: Milestone[]
}

// ── Portfolio ─────────────────────────────────────────────────────────
export type SkillLevel    = 'beginner' | 'intermediate' | 'advanced' | 'expert'
export type SkillCategory = 'frontend' | 'backend' | 'devops' | 'database' | 'tools' | 'other'
export type ProjectStatus = 'active' | 'completed' | 'paused'

export interface Skill {
  id:       string
  name:     string
  level:    SkillLevel
  category: SkillCategory
}

export interface PortfolioProject {
  id:          string
  name:        string
  description: string
  techStack:   string[]
  githubUrl:   string
  demoUrl:     string
  featured:    boolean
  status:      ProjectStatus
  year:        string
}

export interface Education {
  id:          string
  institution: string
  degree:      string
  field:       string
  startYear:   string
  endYear:     string
  current:     boolean
}

export interface PortfolioProfile {
  name:        string
  title:       string
  bio:         string
  location:    string
  email:       string
  github:      string
  linkedin:    string
  photoUrl:    string
}

// ── Personal Life ─────────────────────────────────────────────────────────────
export type HabitFrequency = 'daily' | 'weekly'

export interface Habit {
  id:             string
  name:           string
  icon:           string
  color:          string
  frequency:      HabitFrequency
  completedDates: string[]
}

export type WorkoutType = 'cardio' | 'fuerza' | 'flexibilidad' | 'deportes' | 'otro'

export interface WorkoutSet {
  reps?:     number
  weight?:   number
  duration?: number
}

export interface WorkoutExercise {
  id:   string
  name: string
  sets: WorkoutSet[]
}

export interface WorkoutSession {
  id:        string
  date:      string
  type:      WorkoutType
  duration:  number
  exercises: WorkoutExercise[]
  notes:     string
}

export type SleepQuality = 1 | 2 | 3 | 4 | 5

export interface SleepEntry {
  id:       string
  date:     string
  bedtime:  string
  wakeTime: string
  quality:  SleepQuality
  notes:    string
}

export type TransactionType     = 'ingreso' | 'gasto'
export type TransactionCategory = 'comida' | 'transporte' | 'entretenimiento' | 'salud' | 'educacion' | 'vivienda' | 'otro'

export interface Transaction {
  id:          string
  date:        string
  type:        TransactionType
  category:    TransactionCategory
  amount:      number
  description: string
}

export type Mood = 'amazing' | 'bien' | 'ok' | 'mal' | 'terrible'

export interface DiaryEntry {
  id:      string
  date:    string
  title:   string
  content: string
  mood:    Mood
  tags:    string[]
}

export interface GratitudeEntry {
  id:         string
  date:       string
  items:      string[]
  reflection: string
}