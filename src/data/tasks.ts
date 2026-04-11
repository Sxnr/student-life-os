import type { Task, Reminder, Assignment, TimetableSlot } from '../types'

export const TASKS: Task[] = [
  { id:'t1', name:'Actualizar documentación proyecto', subject:'Ing. Software', status:'progress', priority:'high',   due:'09 Abr' },
  { id:'t2', name:'Análisis de complejidad algoritmos', subject:'Algoritmos',   status:'pending',  priority:'high',   due:'10 Abr' },
  { id:'t3', name:'Preparar informe trimestral DS',     subject:'Data Science', status:'pending',  priority:'medium', due:'11 Abr' },
  { id:'t4', name:'Sección práctica Base de Datos',     subject:'Base de Datos',status:'done',     priority:'low',    due:'08 Abr' },
  { id:'t5', name:'Apuntes prácticos CS',               subject:'Comp. Cient.', status:'overdue',  priority:'high',   due:'07 Abr' },
  { id:'t6', name:'Ejercicios Física cap. 5',           subject:'Física II',    status:'progress', priority:'medium', due:'12 Abr' },
]

export const REMINDERS: Reminder[] = [
  { id:'r1', title:'Entrega Proyecto BD',       date:'Hoy · 23:59',      urgency:'urgent' },
  { id:'r2', title:'Examen Algoritmos',         date:'Mañana · 10:00',   urgency:'soon'   },
  { id:'r3', title:'Reunión grupo Ing. SW',     date:'12 Abr · 15:00',   urgency:'normal' },
  { id:'r4', title:'Asesoría Prof. García',     date:'14 Abr · 11:00',   urgency:'normal' },
]

export const ASSIGNMENTS: Assignment[] = [
  { id:'a1', name:'Informe Lab. Algoritmos',  subject:'ALG-302', due:'10 Abr', status:'todo'     },
  { id:'a2', name:'Análisis Dataset DS',      subject:'DS-205',  due:'13 Abr', status:'todo'     },
  { id:'a3', name:'Proyecto Final BD',        subject:'DB-201',  due:'09 Abr', status:'progress' },
  { id:'a4', name:'Mockup App SW',            subject:'SW-303',  due:'15 Abr', status:'progress' },
  { id:'a5', name:'Ensayo Física Cuántica',   subject:'PHY-202', due:'11 Abr', status:'review'   },
  { id:'a6', name:'Examen Parcial CS',        subject:'CS-401',  due:'05 Abr', status:'done'     },
]

export const TIMETABLE: TimetableSlot[] = [
  { id:'s1', time:'08:00', end:'09:00', Mon:'CS-401',  Tue:'',        Wed:'ALG-302', Thu:'',        Fri:'DS-205',  Sat:'' },
  { id:'s2', time:'09:00', end:'10:00', Mon:'CS-401',  Tue:'DB-201',  Wed:'ALG-302', Thu:'DB-201',  Fri:'DS-205',  Sat:'' },
  { id:'s3', time:'10:00', end:'11:00', Mon:'',        Tue:'DB-201',  Wed:'',        Thu:'DB-201',  Fri:'',        Sat:'' },
  { id:'s4', time:'11:00', end:'12:00', Mon:'ALG-302', Tue:'SW-303',  Wed:'',        Thu:'SW-303',  Fri:'',        Sat:'' },
  { id:'s5', time:'14:00', end:'15:00', Mon:'',        Tue:'',        Wed:'CS-401',  Thu:'',        Fri:'SW-303',  Sat:'DS-205' },
  { id:'s6', time:'15:00', end:'16:00', Mon:'DS-205',  Tue:'',        Wed:'CS-401',  Thu:'',        Fri:'SW-303',  Sat:'DS-205' },
  { id:'s7', time:'16:00', end:'17:00', Mon:'DS-205',  Tue:'PHY-202', Wed:'',        Thu:'PHY-202', Fri:'',        Sat:'' },
]

export const WHEEL_DATA = {
  labels: ['Estudio', 'Salud', 'Social', 'Finanzas', 'Ocio', 'Familia', 'Trabajo', 'Personal'],
  values: [8, 6, 7, 5, 6, 7, 4, 8],
}