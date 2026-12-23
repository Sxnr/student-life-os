import { useState } from 'react'
import { Plus } from 'lucide-react'
import Banner         from '../components/layout/Banner'
import CourseCard     from '../components/courses/CourseCard'
import CourseModal    from '../components/courses/CourseModal'
import WheelOfLife    from '../components/overview/WheelOfLife'
import MiniTodo       from '../components/overview/MiniTodo'
import Reminders      from '../components/overview/Reminders'
import TaskManager    from '../components/tasks/TaskManager'
import PomodoroTimer  from '../components/overview/PomodoroTimer'
import { useAppStore } from '../store/useAppStore'
import type { Course } from '../types'
import Timetable   from '../components/timetable/Timetable'
import CalendarView from '../components/calendar/CalendarView'

function SectionHeader({
  title, icon, onAdd, addLabel
}: {
  title: string
  icon: React.ReactNode
  onAdd?: () => void
  addLabel?: string
}) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center',
      justifyContent: 'space-between', marginBottom: 14,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ color: 'var(--accent)' }}>{icon}</span>
        <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>{title}</span>
      </div>
      {onAdd && (
        <button
          onClick={onAdd}
          style={{
            display: 'flex', alignItems: 'center', gap: 5,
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
          <Plus size={12} /> {addLabel ?? 'Agregar'}
        </button>
      )}
    </div>
  )
}

export default function OverviewPage() {
  const courses      = useAppStore(s => s.courses)
  const deleteCourse = useAppStore(s => s.deleteCourse)

  const [showModal,     setShowModal]     = useState(false)
  const [editingCourse, setEditingCourse] = useState<Course | undefined>()

  function handleEdit(course: Course) {
    setEditingCourse(course)
    setShowModal(true)
  }
  function handleCloseModal() {
    setShowModal(false)
    setEditingCourse(undefined)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <Banner />

      <div style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: 28 }}>

        {/* ── COURSES ── */}
        <section>
          <SectionHeader
            title="Mis Ramos"
            icon={
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2">
                <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
                <path d="M6 12v5c3 3 9 3 12 0v-5"/>
              </svg>
            }
            onAdd={() => { setEditingCourse(undefined); setShowModal(true) }}
            addLabel="Nuevo ramo"
          />
          {courses.length === 0 ? (
            <div style={{
              textAlign: 'center', padding: '32px 16px',
              color: 'var(--text-faint)', fontSize: 13,
              border: '1px dashed var(--border)',
              borderRadius: 'var(--radius-lg)',
            }}>
              <p style={{ marginBottom: 10 }}>No tienes ramos agregados aún.</p>
              <button
                onClick={() => setShowModal(true)}
                style={{
                  color: 'var(--accent)', background: 'none', border: 'none',
                  cursor: 'pointer', fontSize: 13,
                  fontFamily: 'inherit', fontWeight: 600,
                }}
              >
                + Agregar mi primer ramo
              </button>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
              gap: 12,
            }}>
              {courses.map(course => (
                <CourseCard
                  key={course.id}
                  course={course}
                  onEdit={handleEdit}
                  onDelete={deleteCourse}
                />
              ))}
            </div>
          )}
        </section>

        {/* ── WHEEL + TODO + REMINDERS ── */}
        <section className="stack-mobile" style={{
          display: 'grid',
          gridTemplateColumns: '1fr 260px 260px',
          gap: 16, alignItems: 'start',
        }}>
          <WheelOfLife />
          <MiniTodo />
          <Reminders />
        </section>

        {/* ── TASK MANAGER + POMODORO ── */}
        <section className="stack-mobile" style={{
          display: 'grid',
          gridTemplateColumns: '1fr 270px',
          gap: 16, alignItems: 'start',
        }}>
          <TaskManager />
          <PomodoroTimer />
        </section>

        {/* Placeholder */}
        <div style={{
          padding: 16,
          border: '1px dashed var(--border)',
          borderRadius: 'var(--radius-lg)',
          color: 'var(--text-faint)',
          fontSize: 12, textAlign: 'center',
        }}>
        </div>

        {/* ── HORARIO + CALENDARIO ── */}
        <section className="stack-mobile" style={{
          display: 'grid',
          gridTemplateColumns: '1fr 300px',
          gap: 16, alignItems: 'start',
        }}>
          <Timetable />
          <CalendarView />
        </section>

      </div>

      {showModal && (
        <CourseModal course={editingCourse} onClose={handleCloseModal} />
      )}
    </div>
  )
}