// src/pages/CalendarPage.tsx
import { useState } from 'react'
import { CalendarDays, List, LayoutGrid, Download, CalendarPlus } from 'lucide-react'
import ExportCalendarModal from '../components/calendar/ExportCalendarModal'
import { googleCalendarUrl } from '../lib/ics'
import CalendarView from '../components/calendar/CalendarView'
import Timetable    from '../components/timetable/Timetable'
import Reminders    from '../components/overview/Reminders'
import { useAppStore } from '../store/useAppStore'

type CalView = 'month' | 'list'

const MONTHS_SHORT = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic']
const PRIORITY_COLOR: Record<string, string> = {
  green:  '#84cc16',
  blue:   '#60a5fa',
  red:    '#f87171',
  amber:  '#fbbf24',
  purple: '#a78bfa',
}

function EventListView() {
  const events      = useAppStore(s => s.events)
  const deleteEvent = useAppStore(s => s.deleteEvent)

  const sorted = [...events].sort((a, b) => a.date.localeCompare(b.date))

  if (sorted.length === 0) {
    return (
      <div style={{
        textAlign: 'center', padding: '40px 0',
        color: 'var(--text-faint)', fontSize: 13,
      }}>
        No hay eventos agendados aún.
      </div>
    )
  }

  // Agrupar por mes
  const grouped: Record<string, typeof sorted> = {}
  sorted.forEach(ev => {
    const [y, m] = ev.date.split('-')
    const key = `${MONTHS_SHORT[Number(m) - 1]} ${y}`
    if (!grouped[key]) grouped[key] = []
    grouped[key].push(ev)
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {Object.entries(grouped).map(([month, evs]) => (
        <div key={month}>
          <div style={{
            fontSize: 11, fontWeight: 700,
            textTransform: 'uppercase', letterSpacing: '0.08em',
            color: 'var(--text-faint)', marginBottom: 8,
          }}>
            {month}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {evs.map(ev => {
              const [, , d] = ev.date.split('-')
              const dot = PRIORITY_COLOR[ev.color] ?? '#60a5fa'
              return (
                <div key={ev.id} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 14px',
                  background: 'var(--surface-2)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  transition: 'border-color 120ms',
                }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--border-2)')}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
                >
                  {/* Día */}
                  <div style={{
                    width: 36, height: 36, flexShrink: 0,
                    borderRadius: 'var(--radius-md)',
                    background: `${dot}18`,
                    border: `1px solid ${dot}44`,
                    display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center',
                  }}>
                    <span style={{ fontSize: 14, fontWeight: 800, color: dot, lineHeight: 1 }}>
                      {Number(d)}
                    </span>
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontSize: 13, fontWeight: 600, color: 'var(--text)',
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    }}>
                      {ev.title}
                    </div>
                    {ev.description && (
                      <div style={{
                        fontSize: 11, color: 'var(--text-muted)', marginTop: 2,
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                      }}>
                        {ev.description}
                      </div>
                    )}
                  </div>

                  {/* Dot color */}
                  <div style={{
                    width: 8, height: 8, borderRadius: '50%',
                    background: dot, flexShrink: 0,
                    boxShadow: `0 0 6px ${dot}88`,
                  }} />

                  {/* Agregar a Google Calendar */}
                  <a
                    href={googleCalendarUrl(ev.title, ev.date, ev.description)}
                    target="_blank"
                    rel="noreferrer"
                    title="Agregar a Google Calendar"
                    aria-label={`Agregar ${ev.title} a Google Calendar`}
                    style={{ color: 'var(--text-faint)', display: 'flex', padding: 4, flexShrink: 0 }}
                    onMouseEnter={e => (e.currentTarget.style.color = 'var(--accent)')}
                    onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-faint)')}
                  >
                    <CalendarPlus size={14} />
                  </a>

                  {/* Eliminar */}
                  <button
                    onClick={() => deleteEvent(ev.id)}
                    style={{
                      color: 'var(--text-faint)', background: 'none', border: 'none',
                      cursor: 'pointer', padding: 4, display: 'flex',
                      transition: 'color 120ms', flexShrink: 0,
                    }}
                    onMouseEnter={e => (e.currentTarget.style.color = 'var(--red)')}
                    onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-faint)')}
                  >
                    ×
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

export default function CalendarPage() {
  const [view, setView] = useState<CalView>('month')
  const [exporting, setExporting] = useState(false)
  const events = useAppStore(s => s.events)

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>

      {/* ── Header ── */}
      <div style={{
        padding: '22px 24px 18px',
        borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: 12,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <CalendarDays size={18} style={{ color: 'var(--accent)' }} />
          <h1 style={{
            fontSize: 20, fontWeight: 800,
            color: 'var(--text)', letterSpacing: '-0.4px',
          }}>
            Calendario
          </h1>
          <span style={{
            fontSize: 11, fontWeight: 700,
            padding: '2px 8px', borderRadius: 9999,
            background: 'var(--surface-4)', color: 'var(--text-faint)',
          }}>
            {events.length} eventos
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <button
          onClick={() => setExporting(true)}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '6px 12px', borderRadius: 'var(--radius-md)',
            fontSize: 11, fontWeight: 600, fontFamily: 'inherit',
            border: '1px solid var(--border-2)', background: 'var(--surface-3)',
            color: 'var(--text-muted)', cursor: 'pointer',
          }}
        >
          <Download size={13} /> Exportar a Google Calendar
        </button>

        {/* Toggle vista */}
        <div style={{
          display: 'flex', gap: 2,
          background: 'var(--surface-3)',
          borderRadius: 'var(--radius-md)',
          padding: 3,
        }}>
          {([
            { key: 'month', icon: <LayoutGrid size={13} />, label: 'Mes'    },
            { key: 'list',  icon: <List       size={13} />, label: 'Lista'  },
          ] as { key: CalView; icon: React.ReactNode; label: string }[]).map(v => (
            <button
              key={v.key}
              onClick={() => setView(v.key)}
              style={{
                display: 'flex', alignItems: 'center', gap: 5,
                padding: '5px 10px', borderRadius: 6,
                fontSize: 11, fontWeight: 600,
                cursor: 'pointer', border: 'none', fontFamily: 'inherit',
                transition: 'all 140ms',
                background: view === v.key ? 'var(--accent)'      : 'transparent',
                color:      view === v.key ? '#000'                : 'var(--text-muted)',
              }}
            >
              {v.icon} {v.label}
            </button>
          ))}
        </div>
        </div>
      </div>

      {exporting && <ExportCalendarModal onClose={() => setExporting(false)} />}

      {/* ── Contenido ── */}
      <div style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>

        {view === 'month' ? (
          <div className="stack-mobile" style={{
            display: 'grid',
            gridTemplateColumns: '1fr 280px',
            gap: 16, alignItems: 'start',
          }}>
            <CalendarView />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <Reminders />
            </div>
          </div>
        ) : (
          <EventListView />
        )}

        {/* Horario siempre visible abajo */}
        <Timetable />
      </div>
    </div>
  )
}