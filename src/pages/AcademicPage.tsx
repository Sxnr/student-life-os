import { useState } from 'react'
import { Clock, BarChart2, CalendarDays } from 'lucide-react'
import Timetable    from '../components/timetable/Timetable'
import TimeTracker  from '../components/academic/TimeTracker'
import GradeTracker from '../components/academic/GradeTracker'

type AcademicTab = 'timetable' | 'time' | 'grades'

const TABS: { key: AcademicTab; label: string; icon: React.ReactNode }[] = [
  { key: 'timetable', label: 'Horario',       icon: <CalendarDays size={13} /> },
  { key: 'time',      label: 'Time Tracker',  icon: <Clock size={13} />        },
  { key: 'grades',    label: 'Grade Tracker', icon: <BarChart2 size={13} />    },
]

export default function AcademicPage() {
  const [tab, setTab] = useState<AcademicTab>('timetable')

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Header */}
      <div>
        <h1 style={{
          fontSize: 22, fontWeight: 800,
          color: 'var(--text)', marginBottom: 4,
        }}>
          Academic Life
        </h1>
        <p style={{ fontSize: 13, color: 'var(--text-faint)' }}>
          Horario semanal, sesiones de estudio y seguimiento de notas.
        </p>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex', gap: 4,
        background: 'var(--surface-2)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-md)',
        padding: 4,
        width: 'fit-content',
      }}>
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '7px 16px',
              borderRadius: 'var(--radius-sm)',
              fontSize: 12, fontWeight: 600,
              fontFamily: 'inherit', cursor: 'pointer',
              border: 'none', transition: 'all 140ms',
              background: tab === t.key ? 'var(--surface-4)' : 'transparent',
              color:      tab === t.key ? 'var(--text)'      : 'var(--text-faint)',
              boxShadow:  tab === t.key ? 'var(--shadow-sm)' : 'none',
            }}
            onMouseEnter={e => {
              if (tab !== t.key)
                (e.currentTarget as HTMLElement).style.color = 'var(--text-muted)'
            }}
            onMouseLeave={e => {
              if (tab !== t.key)
                (e.currentTarget as HTMLElement).style.color = 'var(--text-faint)'
            }}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* Contenido */}
      {tab === 'timetable' && <Timetable />}
      {tab === 'time'      && <TimeTracker />}
      {tab === 'grades'    && <GradeTracker />}
    </div>
  )
}