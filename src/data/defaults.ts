import { localISODate } from '../lib/dates'
import type {
  Course, Task, TodoItem, Reminder,
  CalendarEvent, TimetableSlot, GoalItem,
  TimeEntry, SubjectGrades,
} from '../types'
import { toLocalISODate } from '../lib/dates'

export const DEFAULT_COURSES: Course[] = [
  { id: 'cs401',  name: 'Computación Científica', code: 'CS-401',  color: 'green',  progress: 72, thumb: 'https://images.unsplash.com/photo-1555099962-4199c345e5dd?w=320&q=70', pendingTasks: 3 },
  { id: 'alg302', name: 'Algoritmos Avanzados',   code: 'ALG-302', color: 'blue',   progress: 55, thumb: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=320&q=70', pendingTasks: 2 },
  { id: 'db201',  name: 'Base de Datos',          code: 'DB-201',  color: 'purple', progress: 88, thumb: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=320&q=70', pendingTasks: 1 },
  { id: 'net105', name: 'Redes y Protocolos',     code: 'NET-105', color: 'amber',  progress: 40, thumb: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=320&q=70', pendingTasks: 4 },
  { id: 'ml410',  name: 'Machine Learning',       code: 'ML-410',  color: 'cyan',   progress: 30, thumb: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=320&q=70', pendingTasks: 2 },
  { id: 'se301',  name: 'Ing. de Software',       code: 'SE-301',  color: 'red',    progress: 65, thumb: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=320&q=70', pendingTasks: 1 },
]

export const DEFAULT_TASKS: Task[] = [
  { id: 't1', name: 'Informe Algoritmos',      subject: 'Algoritmos Avanzados',   status: 'progress', priority: 'high',   due: '2026-04-14' },
  { id: 't2', name: 'Tarea 3 — Búsqueda',      subject: 'Computación Científica', status: 'pending',  priority: 'medium', due: '2026-04-16' },
  { id: 't3', name: 'Modelo ER base de datos',  subject: 'Base de Datos',          status: 'review',   priority: 'high',   due: '2026-04-12' },
  { id: 't4', name: 'Lab Capa de Transporte',   subject: 'Redes y Protocolos',     status: 'pending',  priority: 'low',    due: '2026-04-18' },
  { id: 't5', name: 'Presentación ML',          subject: 'Machine Learning',       status: 'done',     priority: 'medium', due: '2026-04-09' },
]

export const DEFAULT_TODOS: TodoItem[] = [
  { id: 'td1', text: 'Revisar apuntes de redes',         done: false },
  { id: 'td2', text: 'Entregar formulario de inscripción', done: true  },
  { id: 'td3', text: 'Comprar cuaderno nuevo',            done: false },
]

// Fechas relativas a hoy para que la demo siempre se vea vigente
export const DEFAULT_REMINDERS: Reminder[] = [
  { id: 'r1', title: 'Examen Algoritmos',   date: '', urgency: 'urgent', dueAt: `${localISODate(4)}T09:00` },
  { id: 'r2', title: 'Entrega Informe BD',  date: '', urgency: 'soon',   dueAt: `${localISODate(1)}T23:59` },
  { id: 'r3', title: 'Reunión grupo SE',    date: '', urgency: 'normal', dueAt: `${localISODate(2)}T16:00` },
]

export const DEFAULT_WHEEL_LABELS = [
  'Estudios', 'Salud', 'Social', 'Finanzas',
  'Bienestar', 'Familia', 'Ocio', 'Carrera',
]

export const DEFAULT_WHEEL_VALUES = [7, 6, 5, 4, 7, 8, 5, 6]

export const DEFAULT_GOALS: GoalItem[] = [
  { id: 'g1', label: 'Promedio semestral', progress: 72, color: 'rgba(132,204,22,0.9)',  unit: '%',  target: 100 },
  { id: 'g2', label: 'Tareas completadas', progress: 55, color: 'rgba(96,165,250,0.9)',  unit: '%',  target: 100 },
  { id: 'g3', label: 'Horas de estudio',   progress: 40, color: 'rgba(167,139,250,0.9)', unit: 'hrs', target: 80  },
]

export const DEFAULT_TIMETABLE: TimetableSlot[] = [
  { id: 'ts1', start: '08:00', end: '09:30', Mon: 'Algoritmos',  Tue: '',              Wed: 'Algoritmos',  Thu: '',              Fri: 'Algoritmos',  Sat: '' },
  { id: 'ts2', start: '09:45', end: '11:15', Mon: '',            Tue: 'Base de Datos', Wed: '',            Thu: 'Base de Datos', Fri: '',             Sat: '' },
  { id: 'ts3', start: '11:30', end: '13:00', Mon: 'Redes',       Tue: '',              Wed: 'Redes',       Thu: '',              Fri: 'Redes',        Sat: '' },
  { id: 'ts4', start: '14:00', end: '15:30', Mon: 'Comp. Cient', Tue: 'ML',            Wed: 'Comp. Cient', Thu: 'ML',            Fri: '',             Sat: '' },
  { id: 'ts5', start: '15:45', end: '17:15', Mon: '',            Tue: 'Ing. Software', Wed: '',            Thu: 'Ing. Software', Fri: '',             Sat: '' },
]

const today = new Date()
function isoDate(offset: number) {
  const d = new Date(today)
  d.setDate(d.getDate() + offset)
  return toLocalISODate(d)
}

export const DEFAULT_EVENTS: CalendarEvent[] = [
  { id: 'e1', title: 'Examen Algoritmos',  date: isoDate(8),  color: 'red',    description: 'Sala B-204, traer calculadora' },
  { id: 'e2', title: 'Entrega Informe BD', date: isoDate(3),  color: 'amber',  description: 'Enviar por portal académico'   },
  { id: 'e3', title: 'Lab Redes',          date: isoDate(1),  color: 'blue',   description: 'Laboratorio 3, piso 2'         },
  { id: 'e4', title: 'Reunión grupo SE',   date: isoDate(5),  color: 'green',  description: 'Biblioteca central, sala 4'    },
  { id: 'e5', title: 'Clases suspendidas', date: isoDate(10), color: 'purple', description: ''                              },
]

export const DEFAULT_TIME_ENTRIES:    TimeEntry[]     = []
export const DEFAULT_SUBJECT_GRADES:  SubjectGrades[] = []