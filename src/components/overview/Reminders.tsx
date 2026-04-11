import { useState } from 'react'
import { Bell, Plus, X } from 'lucide-react'
import Modal from '../ui/Modal'
import { Input, Select, Button } from '../ui/FormField'
import { useAppStore } from '../../store/useAppStore'
import type { ReminderUrgency } from '../../types'

// ─── Colores por urgencia ────────────────────────────────────────────
const URGENCY_COLOR: Record<ReminderUrgency, string> = {
  urgent: 'var(--red)',
  soon:   'var(--amber)',
  normal: 'var(--accent)',
}

const URGENCY_LABEL: Record<ReminderUrgency, string> = {
  urgent: 'Urgente',
  soon:   'Pronto',
  normal: 'Normal',
}

// ─── Modal para agregar recordatorio ────────────────────────────────
function AddReminderModal({ onClose }: { onClose: () => void }) {
  const addReminder = useAppStore(s => s.addReminder)

  const [form, setForm] = useState({
    title:   '',
    date:    '',
    urgency: 'normal' as ReminderUrgency,
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.title.trim() || !form.date.trim()) return
    addReminder(form)
    onClose()
  }

  return (
    <Modal title="Nuevo Recordatorio" onClose={onClose} width={400}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Input
          label="Título"
          required
          placeholder="Ej: Examen Algoritmos"
          value={form.title}
          onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
        />
        <Input
          label="Fecha y hora"
          required
          placeholder="Ej: Mañana · 10:00 o 15 Abr · 14:00"
          value={form.date}
          onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
          hint="Escribe libremente, como 'Hoy · 23:59' o '15 Abr · 14:00'"
        />
        <Select
          label="Urgencia"
          value={form.urgency}
          options={[
            { value: 'urgent', label: '🔴 Urgente' },
            { value: 'soon',   label: '🟡 Pronto'  },
            { value: 'normal', label: '🟢 Normal'  },
          ]}
          onChange={e => setForm(f => ({ ...f, urgency: e.target.value as ReminderUrgency }))}
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 4 }}>
          <Button variant="ghost" type="button" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" type="submit">Agregar</Button>
        </div>
      </form>
    </Modal>
  )
}

// ─── Componente principal ────────────────────────────────────────────
export default function Reminders() {
  const reminders      = useAppStore(s => s.reminders)
  const deleteReminder = useAppStore(s => s.deleteReminder)
  const [showModal, setShowModal] = useState(false)

  return (
    <div style={{
      background: 'var(--surface-2)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      padding: '14px 16px',
      display: 'flex', flexDirection: 'column', gap: 10,
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Bell size={15} style={{ color: 'var(--accent)' }} />
          <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>
            Recordatorios
          </span>
        </div>
        <button
          onClick={() => setShowModal(true)}
          style={{
            display: 'flex', alignItems: 'center', gap: 4,
            fontSize: 11, fontWeight: 600, color: 'var(--text-faint)',
            padding: '4px 10px', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)', background: 'none',
            cursor: 'pointer', transition: 'all 120ms', fontFamily: 'inherit',
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLElement).style.color = 'var(--accent)'
            ;(e.currentTarget as HTMLElement).style.borderColor = 'var(--accent-dim)'
            ;(e.currentTarget as HTMLElement).style.background = 'var(--accent-glow)'
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLElement).style.color = 'var(--text-faint)'
            ;(e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'
            ;(e.currentTarget as HTMLElement).style.background = 'none'
          }}
        >
          <Plus size={11} /> Agregar
        </button>
      </div>

      {/* Lista */}
      <div style={{
        display: 'flex', flexDirection: 'column', gap: 6,
        maxHeight: 240, overflowY: 'auto',
      }}>
        {reminders.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '20px 0',
            color: 'var(--text-faint)', fontSize: 12,
          }}>
            Sin recordatorios próximos.
          </div>
        ) : (
          reminders.map(r => (
            <div
              key={r.id}
              style={{
                display: 'flex', alignItems: 'flex-start', gap: 10,
                padding: '8px 10px',
                background: 'var(--surface-3)',
                borderRadius: 'var(--radius-md)',
                borderLeft: `2px solid ${URGENCY_COLOR[r.urgency]}`,
                position: 'relative',
              }}
            >
              {/* Punto de urgencia */}
              <div style={{
                width: 7, height: 7, borderRadius: '50%',
                background: URGENCY_COLOR[r.urgency],
                flexShrink: 0, marginTop: 3,
              }} />

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontSize: 12, fontWeight: 500,
                  color: 'var(--text)', lineHeight: 1.3,
                  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                }}>
                  {r.title}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                  {r.date}
                </div>
              </div>

              {/* Badge urgencia */}
              <span style={{
                fontSize: 9, fontWeight: 700,
                padding: '2px 5px', borderRadius: 9999,
                background: `${URGENCY_COLOR[r.urgency]}22`,
                color: URGENCY_COLOR[r.urgency],
                textTransform: 'uppercase', letterSpacing: '0.05em',
                flexShrink: 0,
              }}>
                {URGENCY_LABEL[r.urgency]}
              </span>

              {/* Eliminar */}
              <button
                onClick={() => deleteReminder(r.id)}
                style={{
                  color: 'var(--text-faint)', background: 'none',
                  border: 'none', cursor: 'pointer', padding: 2,
                  display: 'flex', flexShrink: 0,
                  transition: 'color 120ms',
                }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--red)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-faint)')}
              >
                <X size={12} />
              </button>
            </div>
          ))
        )}
      </div>

      {showModal && <AddReminderModal onClose={() => setShowModal(false)} />}
    </div>
  )
}