// src/components/ui/QuickActionModal.tsx
import { useState } from 'react'
import Modal from './Modal'
import { Input, Select, Button } from './FormField'
import { useAppStore } from '../../store/useAppStore'
import type { TaskStatus, TaskPriority, ReminderUrgency } from '../../types'
import { toLocalISODate } from '../../lib/dates'
import { guessResourceType, normalizeUrl, titleFromUrl } from '../../lib/resources'

interface Props {
  action: string
  onClose: () => void
}

// ─── Nueva Tarea ─────────────────────────────────────────────────────
function NewTaskForm({ onClose }: { onClose: () => void }) {
  const addTask = useAppStore(s => s.addTask)
  const courses = useAppStore(s => s.courses)
  const [form, setForm] = useState({
    name: '', subject: courses[0]?.name ?? 'General',
    status: 'pending' as TaskStatus,
    priority: 'medium' as TaskPriority,
    due: '',
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim()) return
    addTask(form)
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Input label="Tarea" required placeholder="¿Qué tienes que hacer?" value={form.name}
        onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
      <Select label="Ramo" value={form.subject}
        options={courses.length > 0
          ? courses.map(c => ({ value: c.name, label: c.name }))
          : [{ value: 'General', label: 'General' }]}
        onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Select label="Prioridad" value={form.priority}
          options={[
            { value: 'high', label: '🔴 Alta' },
            { value: 'medium', label: '🟡 Media' },
            { value: 'low', label: '🟢 Baja' },
          ]}
          onChange={e => setForm(f => ({ ...f, priority: e.target.value as TaskPriority }))} />
        <Input label="Vence" type="date" value={form.due}
          onChange={e => setForm(f => ({ ...f, due: e.target.value }))} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 4 }}>
        <Button variant="ghost" type="button" onClick={onClose}>Cancelar</Button>
        <Button variant="primary" type="submit">Crear tarea</Button>
      </div>
    </form>
  )
}

// ─── Nuevo Evento ────────────────────────────────────────────────────
function NewEventForm({ onClose }: { onClose: () => void }) {
  const addEvent = useAppStore(s => s.addEvent)
  const today = toLocalISODate(new Date())
  const [form, setForm] = useState({
    title: '', date: today, color: 'blue', description: ''
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.title.trim()) return
    addEvent(form)
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Input label="Título" required placeholder="Ej: Examen parcial" value={form.title}
        onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
      <Input label="Fecha" type="date" required value={form.date}
        onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
      <Select label="Color" value={form.color}
        options={[
          { value: 'green',  label: '🟢 Verde'  },
          { value: 'blue',   label: '🔵 Azul'   },
          { value: 'red',    label: '🔴 Rojo'   },
          { value: 'amber',  label: '🟡 Ámbar'  },
          { value: 'purple', label: '🟣 Morado' },
        ]}
        onChange={e => setForm(f => ({ ...f, color: e.target.value }))} />
      <Input label="Descripción (opcional)" placeholder="Sala, notas…" value={form.description}
        onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 4 }}>
        <Button variant="ghost" type="button" onClick={onClose}>Cancelar</Button>
        <Button variant="primary" type="submit">Crear evento</Button>
      </div>
    </form>
  )
}

// ─── Nuevo Recordatorio ──────────────────────────────────────────────
function NewReminderForm({ onClose }: { onClose: () => void }) {
  const addReminder = useAppStore(s => s.addReminder)
  const [form, setForm] = useState({
    title: '', date: '', urgency: 'normal' as ReminderUrgency
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.title.trim() || !form.date.trim()) return
    addReminder(form)
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Input label="Título" required placeholder="Ej: Entregar tarea" value={form.title}
        onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
      <Input label="Fecha / Hora" required placeholder="Ej: Mañana · 10:00" value={form.date}
        onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
        hint="Escribe libremente: 'Vie 11 Abr · 14:00'" />
      <Select label="Urgencia" value={form.urgency}
        options={[
          { value: 'urgent', label: '🔴 Urgente' },
          { value: 'soon',   label: '🟡 Pronto'  },
          { value: 'normal', label: '🟢 Normal'  },
        ]}
        onChange={e => setForm(f => ({ ...f, urgency: e.target.value as ReminderUrgency }))} />
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 4 }}>
        <Button variant="ghost" type="button" onClick={onClose}>Cancelar</Button>
        <Button variant="primary" type="submit">Agregar</Button>
      </div>
    </form>
  )
}

// ─── Nueva Nota ──────────────────────────────────────────────────────
function NewNoteForm({ onClose }: { onClose: () => void }) {
  const addTodo = useAppStore(s => s.addTodo)
  const [text, setText] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!text.trim()) return
    addTodo(text.trim())
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
        La nota se agregará a tu Mini To-Do en el Overview.
      </p>
      <Input label="Nota" required placeholder="Escribe algo rápido…" value={text}
        onChange={e => setText(e.target.value)} />
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 4 }}>
        <Button variant="ghost" type="button" onClick={onClose}>Cancelar</Button>
        <Button variant="primary" type="submit">Guardar nota</Button>
      </div>
    </form>
  )
}

// ─── Start Focus (Pomodoro hint) ─────────────────────────────────────
function StartFocusInfo({ onClose }: { onClose: () => void }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6 }}>
        El temporizador Pomodoro está disponible en el <strong style={{ color: 'var(--accent)' }}>Overview</strong> y en la sección de <strong style={{ color: 'var(--accent)' }}>Tareas</strong>.
      </p>
      <p style={{ fontSize: 12, color: 'var(--text-faint)' }}>
        Navega a cualquiera de esas secciones desde el sidebar izquierdo para iniciar una sesión de focus.
      </p>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button variant="primary" onClick={onClose}>Entendido</Button>
      </div>
    </div>
  )
}

// ─── Guardar Link (va a Recursos) ────────────────────────────────────
function SaveLinkForm({ onClose }: { onClose: () => void }) {
  const addResource = useAppStore(s => s.addResource)
  const courses = useAppStore(s => s.courses)
  const [url,     setUrl]     = useState('')
  const [label,   setLabel]   = useState('')
  const [subject, setSubject] = useState('')
  const [error,   setError]   = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const normalized = normalizeUrl(url)
    if (!normalized) {
      setError('Ese link no parece válido. Ejemplo: https://react.dev')
      return
    }
    addResource({
      title: label.trim() || titleFromUrl(normalized),
      url: normalized,
      type: guessResourceType(normalized),
      subject,
      notes: '',
      starred: false,
    })
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Input label="URL" required placeholder="https://…" value={url} inputMode="url"
        onChange={e => { setUrl(e.target.value); setError('') }} />
      {error && <p role="alert" style={{ fontSize: 12, color: 'var(--red)', marginTop: -8 }}>{error}</p>}
      <Input label="Título (opcional)" placeholder="Ej: Documentación React" value={label}
        onChange={e => setLabel(e.target.value)} />
      <Select label="Ramo (opcional)" value={subject}
        options={[{ value: '', label: 'Sin ramo' }, ...courses.map(c => ({ value: c.name, label: c.name }))]}
        onChange={e => setSubject(e.target.value)} />
      <p style={{ fontSize: 11, color: 'var(--text-faint)' }}>
        El link se guarda en Recursos.
      </p>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 4 }}>
        <Button variant="ghost" type="button" onClick={onClose}>Cancelar</Button>
        <Button variant="primary" type="submit">Guardar link</Button>
      </div>
    </form>
  )
}

// ─── Router de acciones ──────────────────────────────────────────────
const ACTION_CONFIG: Record<string, { title: string; component: React.FC<{ onClose: () => void }> }> = {
  'new-task':    { title: 'Nueva Tarea',         component: NewTaskForm       },
  'new-event':   { title: 'Nuevo Evento',        component: NewEventForm      },
  'new-note':    { title: 'Nueva Nota',          component: NewNoteForm       },
  'new-reminder': { title: 'Nuevo Recordatorio', component: NewReminderForm   },
  'start-focus': { title: 'Iniciar Focus',       component: StartFocusInfo    },
  'save-link':   { title: 'Guardar Link',        component: SaveLinkForm      },
}

export default function QuickActionModal({ action, onClose }: Props) {
  const config = ACTION_CONFIG[action]
  if (!config) return null

  const FormComponent = config.component

  return (
    <Modal title={config.title} onClose={onClose} width={440}>
      <FormComponent onClose={onClose} />
    </Modal>
  )
}