import { useState } from 'react'
import Modal from '../ui/Modal'
import { Input, Select, Button } from '../ui/FormField'
import { useAppStore } from '../../store/useAppStore'
import type { Task, TaskStatus, TaskPriority } from '../../types'

interface TaskModalProps {
  task?:    Task
  initial?: Partial<Omit<Task, 'id'>>   // ← Agrega esta línea
  onClose:  () => void
}

export default function TaskModal({ task, onClose }: TaskModalProps) {
  const addTask    = useAppStore(s => s.addTask)
  const updateTask = useAppStore(s => s.updateTask)
  const courses    = useAppStore(s => s.courses)

  const [form, setForm] = useState({
    name:     task?.name     ?? '',
    subject:  task?.subject  ?? (courses[0]?.name ?? ''),
    status:   task?.status   ?? 'pending' as TaskStatus,
    priority: task?.priority ?? 'medium'  as TaskPriority,
    due:      task?.due      ?? '',
  })

  function set(key: string, value: string) {
    setForm(f => ({ ...f, [key]: value }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim()) return
    if (task) {
      updateTask(task.id, form)
    } else {
      addTask(form)
    }
    onClose()
  }

  const subjectOptions = courses.length > 0
    ? courses.map(c => ({ value: c.name, label: `${c.code} — ${c.name}` }))
    : [{ value: 'General', label: 'General' }]

  return (
    <Modal title={task ? 'Editar Tarea' : 'Nueva Tarea'} onClose={onClose} width={460}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

        <Input
          label="Nombre de la tarea"
          required
          placeholder="Ej: Preparar informe de algoritmos"
          value={form.name}
          onChange={e => set('name', e.target.value)}
        />

        <Select
          label="Ramo / Materia"
          value={form.subject}
          options={subjectOptions}
          onChange={e => set('subject', e.target.value)}
        />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Select
            label="Estado"
            value={form.status}
            options={[
              { value: 'pending',  label: '◌ Pendiente' },
              { value: 'progress', label: '⟳ En curso'  },
              { value: 'review',   label: '◎ Revisión'  },
              { value: 'done',     label: '✓ Listo'     },
              { value: 'overdue',  label: '⚠ Vencida'   },
            ]}
            onChange={e => set('status', e.target.value)}
          />
          <Select
            label="Prioridad"
            value={form.priority}
            options={[
              { value: 'high',   label: '🔴 Alta'  },
              { value: 'medium', label: '🟡 Media' },
              { value: 'low',    label: '🟢 Baja'  },
            ]}
            onChange={e => set('priority', e.target.value)}
          />
        </div>

        <Input
          label="Fecha de entrega"
          type="date"
          value={form.due}
          onChange={e => set('due', e.target.value)}
        />

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 4 }}>
          <Button variant="ghost" type="button" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" type="submit">
            {task ? 'Guardar cambios' : 'Crear tarea'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}