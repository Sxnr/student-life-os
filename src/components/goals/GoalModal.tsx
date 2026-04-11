
import { useState } from 'react'
import Modal from '../ui/Modal'
import { Input, Button } from '../ui/FormField'
import { useAppStore } from '../../store/useAppStore'
import type { GoalItem } from '../../types'
import { nanoid } from 'nanoid'

interface Props { goal?: GoalItem; onClose: () => void }

const PRESET_COLORS = [
  { label: 'Lima',    value: 'rgba(132,204,22,0.9)'  },
  { label: 'Azul',   value: 'rgba(96,165,250,0.9)'   },
  { label: 'Morado', value: 'rgba(167,139,250,0.9)'  },
  { label: 'Ámbar',  value: 'rgba(251,191,36,0.9)'   },
  { label: 'Rojo',   value: 'rgba(248,113,113,0.9)'  },
  { label: 'Cyan',   value: 'rgba(34,211,238,0.9)'   },
]

export default function GoalModal({ goal, onClose }: Props) {
  const addGoal    = useAppStore(s => s.addGoal)
  const updateGoal = useAppStore(s => s.updateGoalFull)

  const [form, setForm] = useState({
    label:    goal?.label    ?? '',
    progress: goal?.progress ?? 0,
    target:   goal?.target   ?? 100,
    unit:     goal?.unit     ?? '%',
    color:    goal?.color    ?? PRESET_COLORS[0].value,
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.label.trim()) return
    if (goal) {
      updateGoal(goal.id, form)
    } else {
      addGoal({ ...form, id: nanoid() })
    }
    onClose()
  }

  return (
    <Modal title={goal ? 'Editar Meta' : 'Nueva Meta'} onClose={onClose} width={420}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Input
          label="Nombre de la meta"
          required
          placeholder="Ej: Promedio semestral, Horas de estudio…"
          value={form.label}
          onChange={e => setForm(f => ({ ...f, label: e.target.value }))}
        />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
          <Input
            label="Progreso actual"
            type="number"
            value={String(form.progress)}
            onChange={e => setForm(f => ({ ...f, progress: Number(e.target.value) }))}
          />
          <Input
            label="Meta máxima"
            type="number"
            value={String(form.target)}
            onChange={e => setForm(f => ({ ...f, target: Number(e.target.value) }))}
          />
          <Input
            label="Unidad"
            placeholder="%"
            value={form.unit}
            onChange={e => setForm(f => ({ ...f, unit: e.target.value }))}
          />
        </div>

        {/* Selector de color */}
        <div>
          <div style={{
            fontSize: 11, fontWeight: 600, color: 'var(--text-muted)',
            marginBottom: 8,
          }}>
            Color
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {PRESET_COLORS.map(c => (
              <button
                key={c.value}
                type="button"
                onClick={() => setForm(f => ({ ...f, color: c.value }))}
                title={c.label}
                style={{
                  width: 26, height: 26, borderRadius: '50%',
                  background: c.value,
                  border: form.color === c.value
                    ? '2px solid var(--text)'
                    : '2px solid transparent',
                  cursor: 'pointer', transition: 'border 120ms',
                  outline: form.color === c.value ? '2px solid var(--accent)' : 'none',
                  outlineOffset: 2,
                }}
              />
            ))}
          </div>
        </div>

        {/* Preview */}
        <div style={{
          padding: '10px 12px', background: 'var(--surface-3)',
          borderRadius: 'var(--radius-md)', border: '1px solid var(--border-2)',
        }}>
          <div style={{
            display: 'flex', justifyContent: 'space-between',
            fontSize: 11, color: 'var(--text-muted)', marginBottom: 6,
          }}>
            <span>{form.label || 'Vista previa'}</span>
            <span>{form.progress}{form.unit} / {form.target}{form.unit}</span>
          </div>
          <div style={{ height: 4, background: 'var(--surface-4)', borderRadius: 9999 }}>
            <div style={{
              height: '100%', borderRadius: 9999,
              width: `${Math.min((form.progress / (form.target || 1)) * 100, 100)}%`,
              background: form.color, transition: 'width 0.3s',
            }} />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 4 }}>
          <Button variant="ghost" type="button" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" type="submit">
            {goal ? 'Guardar cambios' : 'Crear meta'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}