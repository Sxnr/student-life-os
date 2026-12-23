import { useState } from 'react'
import { Input, Select, Button } from '../ui/FormField'
import { useAppStore } from '../../store/useAppStore'
import type { ReminderUrgency } from '../../types'
import { localISODate } from '../../lib/dates'
import { buildDueAt } from '../../lib/reminders'

/** Formulario de recordatorio con fecha y hora reales (se pueden avisar y exportar). */
export default function ReminderForm({ onClose }: { onClose: () => void }) {
  const addReminder = useAppStore(s => s.addReminder)
  const [form, setForm] = useState({
    title: '',
    date: localISODate(),
    time: '09:00',
    urgency: 'normal' as ReminderUrgency,
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const dueAt = buildDueAt(form.date, form.time)
    if (!form.title.trim() || !dueAt) return
    addReminder({ title: form.title.trim(), date: '', urgency: form.urgency, dueAt })
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Input label="Título" required placeholder="Ej: Examen Algoritmos" value={form.title} autoFocus
        onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Input label="Fecha" type="date" required value={form.date}
          onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
        <Input label="Hora" type="time" required value={form.time}
          onChange={e => setForm(f => ({ ...f, time: e.target.value }))} />
      </div>
      <Select label="Urgencia" value={form.urgency}
        options={[
          { value: 'urgent', label: '🔴 Urgente' },
          { value: 'soon',   label: '🟡 Pronto'  },
          { value: 'normal', label: '🟢 Normal'  },
        ]}
        onChange={e => setForm(f => ({ ...f, urgency: e.target.value as ReminderUrgency }))} />
      <p style={{ fontSize: 11, color: 'var(--text-faint)' }}>
        Te avisamos 10 minutos antes si activaste los avisos y tienes la app abierta.
      </p>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 4 }}>
        <Button variant="ghost" type="button" onClick={onClose}>Cancelar</Button>
        <Button variant="primary" type="submit">Agregar</Button>
      </div>
    </form>
  )
}
