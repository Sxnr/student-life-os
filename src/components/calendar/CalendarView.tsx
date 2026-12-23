import { useState } from 'react'
import { ChevronLeft, ChevronRight, Plus, Pencil, Trash2, X } from 'lucide-react'
import Modal from '../ui/Modal'
import { Input, Select, Button } from '../ui/FormField'
import { useAppStore } from '../../store/useAppStore'
import type { CalendarEvent } from '../../types'

// ─── Helpers ─────────────────────────────────────────────────────────
const MONTHS = ['Enero','Febrero','Marzo','Abril','Mayo','Junio',
                'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']
const DAYS_SHORT = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb']

const EVENT_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
  green:  { bg: 'rgba(132,204,22,0.15)', text: 'rgba(132,204,22,0.9)',  dot: '#84cc16' },
  blue:   { bg: 'rgba(96,165,250,0.15)', text: 'rgba(96,165,250,0.9)',  dot: '#60a5fa' },
  red:    { bg: 'rgba(248,113,113,0.15)',text: 'rgba(248,113,113,0.9)', dot: '#f87171' },
  amber:  { bg: 'rgba(251,191,36,0.15)', text: 'rgba(251,191,36,0.9)',  dot: '#fbbf24' },
  purple: { bg: 'rgba(167,139,250,0.15)',text: 'rgba(167,139,250,0.9)', dot: '#a78bfa' },
}

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate()
}
function getFirstDay(year: number, month: number) {
  return new Date(year, month, 1).getDay()
}
function toIso(year: number, month: number, day: number) {
  return `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`
}

// ─── Modal Evento ────────────────────────────────────────────────────
function EventModal({
  event,
  defaultDate,
  onClose,
}: {
  event?: CalendarEvent
  defaultDate?: string
  onClose: () => void
}) {
  const addEvent    = useAppStore(s => s.addEvent)
  const updateEvent = useAppStore(s => s.updateEvent)

  const [form, setForm] = useState({
    title:       event?.title       ?? '',
    date:        event?.date        ?? defaultDate ?? '',
    color:       event?.color       ?? 'blue',
    description: event?.description ?? '',
  })

  function set(key: string, value: string) {
    setForm(f => ({ ...f, [key]: value }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.title.trim() || !form.date) return
    if (event) updateEvent(event.id, form)
    else addEvent(form)
    onClose()
  }

  return (
    <Modal title={event ? 'Editar Evento' : 'Nuevo Evento'} onClose={onClose} width={440}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Input
          label="Título del evento"
          required
          placeholder="Ej: Examen parcial"
          value={form.title}
          onChange={e => set('title', e.target.value)}
        />
        <Input
          label="Fecha"
          type="date"
          required
          value={form.date}
          onChange={e => set('date', e.target.value)}
        />
        <Select
          label="Color"
          value={form.color}
          options={[
            { value: 'green',  label: '🟢 Verde'  },
            { value: 'blue',   label: '🔵 Azul'   },
            { value: 'red',    label: '🔴 Rojo'   },
            { value: 'amber',  label: '🟡 Ámbar'  },
            { value: 'purple', label: '🟣 Morado' },
          ]}
          onChange={e => set('color', e.target.value)}
        />
        <Input
          label="Descripción (opcional)"
          placeholder="Sala, notas, enlace…"
          value={form.description}
          onChange={e => set('description', e.target.value)}
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 4 }}>
          <Button variant="ghost" type="button" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" type="submit">
            {event ? 'Guardar cambios' : 'Crear evento'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

// ─── Panel lateral de eventos del día ────────────────────────────────
function DayPanel({
  date, events, onAdd, onEdit, onDelete, onClose
}: {
  date: string
  events: CalendarEvent[]
  onAdd: (date: string) => void
  onEdit: (e: CalendarEvent) => void
  onDelete: (id: string) => void
  onClose: () => void
}) {
  const [y, m, d] = date.split('-').map(Number)
  const label = `${d} de ${MONTHS[m-1]} ${y}`

  return (
    <div style={{
      background: 'var(--surface-3)',
      border: '1px solid var(--border-2)',
      borderRadius: 'var(--radius-lg)',
      padding: '14px 16px',
      display: 'flex', flexDirection: 'column', gap: 10,
      minWidth: 220,
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)' }}>{label}</span>
        <button
          onClick={onClose}
          style={{
            color: 'var(--text-faint)', background: 'none', border: 'none',
            cursor: 'pointer', padding: 2, display: 'flex',
          }}
        >
          <X size={13} />
        </button>
      </div>

      {/* Eventos */}
      {events.length === 0 ? (
        <p style={{ fontSize: 11, color: 'var(--text-faint)', textAlign: 'center', padding: '10px 0' }}>
          Sin eventos este día.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {events.map(ev => {
            const c = EVENT_COLORS[ev.color] ?? EVENT_COLORS.blue
            return (
              <div key={ev.id} style={{
                padding: '8px 10px',
                background: c.bg,
                borderRadius: 'var(--radius-md)',
                borderLeft: `2px solid ${c.dot}`,
              }}>
                <div style={{
                  display: 'flex', alignItems: 'center',
                  justifyContent: 'space-between', gap: 6,
                }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)', flex: 1 }}>
                    {ev.title}
                  </span>
                  <div style={{ display: 'flex', gap: 3 }}>
                    <button
                      onClick={() => onEdit(ev)}
                      style={{
                        color: 'var(--text-faint)', background: 'none', border: 'none',
                        cursor: 'pointer', padding: 2, display: 'flex', transition: 'color 120ms',
                      }}
                      onMouseEnter={e => (e.currentTarget.style.color = 'var(--accent)')}
                      onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-faint)')}
                    >
                      <Pencil size={11} />
                    </button>
                    <button
                      onClick={() => onDelete(ev.id)}
                      style={{
                        color: 'var(--text-faint)', background: 'none', border: 'none',
                        cursor: 'pointer', padding: 2, display: 'flex', transition: 'color 120ms',
                      }}
                      onMouseEnter={e => (e.currentTarget.style.color = 'var(--red)')}
                      onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-faint)')}
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                </div>
                {ev.description && (
                  <p style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 3 }}>
                    {ev.description}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Botón agregar */}
      <button
        onClick={() => onAdd(date)}
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
          padding: '7px', width: '100%',
          fontSize: 11, fontWeight: 600, color: 'var(--text-faint)',
          background: 'none', border: '1px dashed var(--border-2)',
          borderRadius: 'var(--radius-sm)', cursor: 'pointer',
          fontFamily: 'inherit', transition: 'all 120ms',
        }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLElement).style.color = 'var(--accent)'
          ;(e.currentTarget as HTMLElement).style.borderColor = 'var(--accent-dim)'
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLElement).style.color = 'var(--text-faint)'
          ;(e.currentTarget as HTMLElement).style.borderColor = 'var(--border-2)'
        }}
      >
        <Plus size={11} /> Agregar evento
      </button>
    </div>
  )
}

// ─── Componente principal ────────────────────────────────────────────
export default function CalendarView() {
  const events      = useAppStore(s => s.events)
  const deleteEvent = useAppStore(s => s.deleteEvent)

  const now = new Date()
  const [year,  setYear]  = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())

  const [selectedDate,  setSelectedDate]  = useState<string | null>(null)
  const [showModal,     setShowModal]     = useState(false)
  const [editingEvent,  setEditingEvent]  = useState<CalendarEvent | undefined>()
  const [defaultDate,   setDefaultDate]   = useState<string>('')

  const daysInMonth = getDaysInMonth(year, month)
  const firstDay    = getFirstDay(year, month)
  const todayIso    = toIso(now.getFullYear(), now.getMonth(), now.getDate())

  function prevMonth() {
    if (month === 0) { setYear(y => y - 1); setMonth(11) }
    else setMonth(m => m - 1)
    setSelectedDate(null)
  }
  function nextMonth() {
    if (month === 11) { setYear(y => y + 1); setMonth(0) }
    else setMonth(m => m + 1)
    setSelectedDate(null)
  }

  function eventsForDate(iso: string) {
    return events.filter(e => e.date === iso)
  }

  function handleDayClick(iso: string) {
    setSelectedDate(s => s === iso ? null : iso)
  }

  function handleAddFromPanel(date: string) {
    setDefaultDate(date)
    setEditingEvent(undefined)
    setShowModal(true)
  }

  function handleEditEvent(ev: CalendarEvent) {
    setEditingEvent(ev)
    setShowModal(true)
  }

  function handleCloseModal() {
    setShowModal(false)
    setEditingEvent(undefined)
  }

  // Celdas del grid (vacías + días del mes)
  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]
  // Rellenar hasta múltiplo de 7
  while (cells.length % 7 !== 0) cells.push(null)

  const selectedEvents = selectedDate ? eventsForDate(selectedDate) : []

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{
        background: 'var(--surface-2)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
      }}>
        {/* Header del calendario */}
        <div style={{
          display: 'flex', alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 16px 10px',
          borderBottom: '1px solid var(--border)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
              stroke="var(--accent)" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8"  y1="2" x2="8"  y2="6"/>
              <line x1="3"  y1="10" x2="21" y2="10"/>
            </svg>
            <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>
              Calendario Académico
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              onClick={() => {
                setDefaultDate(todayIso)
                setEditingEvent(undefined)
                setShowModal(true)
              }}
              style={{
                display: 'flex', alignItems: 'center', gap: 5,
                fontSize: 11, fontWeight: 600,
                padding: '5px 10px',
                background: 'var(--accent)', color: '#000',
                border: 'none', borderRadius: 'var(--radius-sm)',
                cursor: 'pointer', fontFamily: 'inherit', transition: 'opacity 120ms',
              }}
              onMouseEnter={e => (e.currentTarget.style.opacity = '0.82')}
              onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
            >
              <Plus size={12} /> Evento
            </button>

            {/* Navegación */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button onClick={prevMonth} style={{
                color: 'var(--text-muted)', background: 'none', border: 'none',
                cursor: 'pointer', padding: 4, display: 'flex',
                transition: 'color 120ms',
              }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--text)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
              >
                <ChevronLeft size={16} />
              </button>
              <span style={{
                fontSize: 13, fontWeight: 700, color: 'var(--text)',
                minWidth: 130, textAlign: 'center',
              }}>
                {MONTHS[month]} {year}
              </span>
              <button onClick={nextMonth} style={{
                color: 'var(--text-muted)', background: 'none', border: 'none',
                cursor: 'pointer', padding: 4, display: 'flex',
                transition: 'color 120ms',
              }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--text)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Grid */}
        <div style={{ padding: '10px 12px 14px' }}>
          {/* Cabecera días */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(7,1fr)',
            marginBottom: 4,
          }}>
            {DAYS_SHORT.map(d => (
              <div key={d} style={{
                textAlign: 'center',
                fontSize: 10, fontWeight: 700,
                textTransform: 'uppercase', letterSpacing: '0.07em',
                color: 'var(--text-faint)', padding: '4px 0',
              }}>
                {d}
              </div>
            ))}
          </div>

          {/* Celdas */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(7,1fr)',
            gap: 3,
          }}>
            {cells.map((day, i) => {
              if (!day) return <div key={`empty-${i}`} />

              const iso       = toIso(year, month, day)
              const dayEvents = eventsForDate(iso)
              const isToday   = iso === todayIso
              const isSelected = iso === selectedDate

              return (
                <button
                  key={iso}
                  onClick={() => handleDayClick(iso)}
                  style={{
                    minHeight: 52,
                    padding: '5px 4px',
                    borderRadius: 'var(--radius-md)',
                    border: isSelected
                      ? '1px solid var(--accent-dim)'
                      : '1px solid transparent',
                    background: isSelected
                      ? 'var(--accent-glow)'
                      : isToday
                      ? 'var(--surface-3)'
                      : 'transparent',
                    cursor: 'pointer', fontFamily: 'inherit',
                    transition: 'all 120ms',
                    display: 'flex', flexDirection: 'column',
                    alignItems: 'center', gap: 3,
                  }}
                  onMouseEnter={e => {
                    if (!isSelected) (e.currentTarget.style.background = 'var(--surface-3)')
                  }}
                  onMouseLeave={e => {
                    if (!isSelected) (e.currentTarget.style.background = isToday ? 'var(--surface-3)' : 'transparent')
                  }}
                >
                  {/* Número del día */}
                  <span style={{
                    fontSize: 12, fontWeight: isToday ? 800 : 400,
                    color: isToday ? 'var(--accent)' : isSelected ? 'var(--accent)' : 'var(--text)',
                    lineHeight: 1,
                  }}>
                    {day}
                  </span>

                  {/* Puntos de eventos */}
                  {dayEvents.length > 0 && (
                    <div style={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'center' }}>
                      {dayEvents.slice(0, 3).map(ev => {
                        const c = EVENT_COLORS[ev.color] ?? EVENT_COLORS.blue
                        return (
                          <div key={ev.id} style={{
                            width: 5, height: 5, borderRadius: '50%',
                            background: c.dot,
                          }} />
                        )
                      })}
                      {dayEvents.length > 3 && (
                        <span style={{ fontSize: 8, color: 'var(--text-faint)' }}>
                          +{dayEvents.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Panel lateral del día seleccionado */}
      {selectedDate && (
        <DayPanel
          date={selectedDate}
          events={selectedEvents}
          onAdd={handleAddFromPanel}
          onEdit={handleEditEvent}
          onDelete={deleteEvent}
          onClose={() => setSelectedDate(null)}
        />
      )}

      {/* Modal */}
      {showModal && (
        <EventModal
          event={editingEvent}
          defaultDate={defaultDate}
          onClose={handleCloseModal}
        />
      )}
    </div>
  )
}