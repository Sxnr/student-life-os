import { useState } from 'react'
import Modal from '../ui/Modal'
import { Input, Select, Button } from '../ui/FormField'
import { useAppStore } from '../../store/useAppStore'
import type { Course, CourseColor } from '../../types'

interface CourseModalProps {
  course?: Course          // si viene → editar, si no → crear
  onClose: () => void
}

const COLOR_OPTIONS = [
  { value: 'green',  label: '🟢 Verde'  },
  { value: 'blue',   label: '🔵 Azul'   },
  { value: 'purple', label: '🟣 Morado' },
  { value: 'amber',  label: '🟡 Ámbar'  },
  { value: 'red',    label: '🔴 Rojo'   },
  { value: 'cyan',   label: '🩵 Cyan'   },
]

const THUMB_SUGGESTIONS = [
  { label: 'Código',       url: 'https://images.unsplash.com/photo-1555099962-4199c345e5dd?w=320&q=70' },
  { label: 'Matemáticas',  url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=320&q=70' },
  { label: 'Base de datos',url: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=320&q=70' },
  { label: 'Programación', url: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=320&q=70' },
  { label: 'Datos',        url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=320&q=70' },
  { label: 'Física',       url: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=320&q=70' },
  { label: 'Diseño',       url: 'https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=320&q=70' },
  { label: 'Electrónica',  url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=320&q=70' },
]

export default function CourseModal({ course, onClose }: CourseModalProps) {
  const addCourse    = useAppStore(s => s.addCourse)
  const updateCourse = useAppStore(s => s.updateCourse)

  const [form, setForm] = useState({
    name:         course?.name         ?? '',
    code:         course?.code         ?? '',
    color:        course?.color        ?? 'green',
    progress:     course?.progress     ?? 0,
    thumb:        course?.thumb        ?? THUMB_SUGGESTIONS[0].url,
    pendingTasks: course?.pendingTasks ?? 0,
  })

  function set(key: string, value: string | number) {
    setForm(f => ({ ...f, [key]: value }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim() || !form.code.trim()) return

    if (course) {
      updateCourse(course.id, { ...form, color: form.color as CourseColor })
    } else {
      addCourse({ ...form, color: form.color as CourseColor })
    }
    onClose()
  }

  return (
    <Modal title={course ? 'Editar Curso' : 'Agregar Curso'} onClose={onClose}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

        <Input
          label="Nombre del ramo"
          required
          placeholder="Ej: Computación Científica"
          value={form.name}
          onChange={e => set('name', e.target.value)}
        />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Input
            label="Código"
            required
            placeholder="Ej: CS-401"
            value={form.code}
            onChange={e => set('code', e.target.value.toUpperCase())}
          />
          <Select
            label="Color"
            value={form.color}
            options={COLOR_OPTIONS}
            onChange={e => set('color', e.target.value)}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Input
            label="Progreso (%)"
            type="number"
            min={0} max={100}
            value={form.progress}
            onChange={e => set('progress', Number(e.target.value))}
          />
          <Input
            label="Tareas pendientes"
            type="number"
            min={0}
            value={form.pendingTasks}
            onChange={e => set('pendingTasks', Number(e.target.value))}
          />
        </div>

        {/* Selector de imagen */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }}>
            Imagen del curso
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
            {THUMB_SUGGESTIONS.map(s => (
              <button
                key={s.url}
                type="button"
                onClick={() => set('thumb', s.url)}
                style={{
                  border: form.thumb === s.url
                    ? '2px solid var(--accent)'
                    : '2px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  background: 'none',
                  padding: 0,
                  transition: 'border-color 120ms',
                }}
              >
                <img
                  src={s.url}
                  alt={s.label}
                  style={{ width: '100%', height: 48, objectFit: 'cover', display: 'block' }}
                />
              </button>
            ))}
          </div>
          <Input
            label="O pega una URL de imagen personalizada"
            placeholder="https://..."
            value={form.thumb}
            onChange={e => set('thumb', e.target.value)}
          />
        </div>

        {/* Botones */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 4 }}>
          <Button variant="ghost" type="button" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" type="submit">
            {course ? 'Guardar cambios' : 'Agregar curso'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}