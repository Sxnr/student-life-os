// src/pages/CoursesPage.tsx
import { useState } from 'react'
import {
  BookOpen, Plus, ArrowLeft, ClipboardList,
  TrendingUp, Trash2, Clock, CheckCircle,
} from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import type { Course, Task } from '../types'
import CourseModal  from '../components/courses/CourseModal'
import TaskModal    from '../components/tasks/TaskModal'
import Badge  from '../components/Badge'
import type { TaskStatus, TaskPriority } from '../types'

// ─── Colores de ramo ──────────────────────────────────────────────────
const COLOR_MAP: Record<string, { bg: string; border: string; text: string }> = {
  green:  { bg: 'rgba(132,204,22,0.08)',  border: 'rgba(132,204,22,0.3)',  text: '#84cc16' },
  blue:   { bg: 'rgba(96,165,250,0.08)',  border: 'rgba(96,165,250,0.3)',  text: '#60a5fa' },
  purple: { bg: 'rgba(167,139,250,0.08)', border: 'rgba(167,139,250,0.3)', text: '#a78bfa' },
  amber:  { bg: 'rgba(251,191,36,0.08)',  border: 'rgba(251,191,36,0.3)',  text: '#fbbf24' },
  cyan:   { bg: 'rgba(34,211,238,0.08)',  border: 'rgba(34,211,238,0.3)',  text: '#22d3ee' },
  red:    { bg: 'rgba(248,113,113,0.08)', border: 'rgba(248,113,113,0.3)', text: '#f87171' },
  pink:   { bg: 'rgba(232,121,249,0.08)', border: 'rgba(232,121,249,0.3)', text: '#e879f9' },
  orange: { bg: 'rgba(251,146,60,0.08)',  border: 'rgba(251,146,60,0.3)',  text: '#fb923c' },
}

const STATUS_LABEL: Record<TaskStatus, string> = {
  done:     'Listo',
  progress: 'En progreso',
  pending:  'Pendiente',
  overdue:  'Vencida',
  review:   'En revisión',
}

const PRIORITY_COLOR: Record<TaskPriority, string> = {
  high:   'var(--red)',
  medium: 'var(--amber)',
  low:    '#22d3ee',
}

// ─── Card del ramo (lista) ────────────────────────────────────────────
function CourseCard({
  course, taskCount, onClick, onEdit, onDelete
}: {
  course:    Course
  taskCount: number
  onClick:   () => void
  onEdit:    () => void
  onDelete:  () => void
}) {
  const col = COLOR_MAP[course.color] ?? COLOR_MAP['blue']
  const [hovering, setHovering] = useState(false)

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      style={{
        background: 'var(--surface-2)',
        border: `1px solid ${hovering ? col.border : 'var(--border)'}`,
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden', cursor: 'pointer',
        transition: 'all 160ms',
        transform: hovering ? 'translateY(-1px)' : 'none',
        boxShadow: hovering ? '0 4px 16px rgba(0,0,0,0.2)' : 'none',
      }}
    >
      {/* Thumbnail */}
      <div style={{ position: 'relative', height: 90, overflow: 'hidden' }}>
        {course.thumb ? (
          <img
            src={course.thumb}
            alt={course.name}
            width={400} height={90}
            loading="lazy"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <div style={{ width: '100%', height: '100%', background: col.bg }} />
        )}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to bottom, transparent 40%, rgba(0,0,0,0.7))',
        }} />
        {/* Barra de progreso overlay */}
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0, height: 3,
        }}>
          <div style={{
            height: '100%', background: col.text,
            width: `${course.progress}%`, transition: 'width 0.6s',
          }} />
        </div>
        {/* Badge de progreso */}
        <div style={{
          position: 'absolute', top: 8, right: 8,
          fontSize: 10, fontWeight: 700,
          padding: '2px 7px', borderRadius: 9999,
          background: 'rgba(0,0,0,0.6)',
          color: col.text,
        }}>
          {course.progress}%
        </div>
      </div>

      {/* Info */}
      <div style={{ padding: '12px 14px 10px' }}>
        <div style={{
          fontSize: 10, fontWeight: 700,
          textTransform: 'uppercase', letterSpacing: '0.08em',
          color: col.text, marginBottom: 4,
        }}>
          {course.code}
        </div>
        <div style={{
          fontSize: 13, fontWeight: 700, color: 'var(--text)',
          lineHeight: 1.3, marginBottom: 8,
        }}>
          {course.name}
        </div>
        <div style={{
          display: 'flex', alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 5,
            fontSize: 11, color: 'var(--text-muted)',
          }}>
            <ClipboardList size={11} />
            <span>{taskCount} tarea{taskCount !== 1 ? 's' : ''}</span>
          </div>
          {/* Acciones */}
          <div style={{
            display: 'flex', gap: 4,
            opacity: hovering ? 1 : 0, transition: 'opacity 140ms',
          }}>
            <button
              onClick={e => { e.stopPropagation(); onEdit() }}
              style={{
                padding: '3px 8px', fontSize: 10, fontWeight: 600,
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-2)',
                background: 'var(--surface-3)', color: 'var(--text-muted)',
                cursor: 'pointer', fontFamily: 'inherit',
              }}
            >
              Editar
            </button>
            <button
              onClick={e => { e.stopPropagation(); onDelete() }}
              style={{
                padding: '3px 8px', fontSize: 10, fontWeight: 600,
                borderRadius: 'var(--radius-sm)',
                border: '1px solid rgba(248,113,113,0.3)',
                background: 'rgba(248,113,113,0.08)', color: 'var(--red)',
                cursor: 'pointer', fontFamily: 'inherit',
              }}
            >
              Borrar
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Empty state ──────────────────────────────────────────────────────
function EmptyCourses({ onAdd }: { onAdd: () => void }) {
  return (
    <div style={{
      textAlign: 'center', padding: '60px 20px',
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16,
    }}>
      <div style={{
        width: 56, height: 56, borderRadius: 'var(--radius-lg)',
        background: 'var(--accent-glow)', border: '1px solid var(--accent-dim)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: 'var(--accent)',
      }}>
        <BookOpen size={24} />
      </div>
      <div>
        <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>
          Sin ramos agregados
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', maxWidth: 300 }}>
          Agrega tus ramos del semestre para organizar tus tareas y seguimiento académico.
        </div>
      </div>
      <button
        onClick={onAdd}
        style={{
          display: 'flex', alignItems: 'center', gap: 7,
          padding: '9px 18px', fontSize: 13, fontWeight: 600,
          borderRadius: 'var(--radius-md)',
          background: 'var(--accent)', color: '#000',
          border: 'none', cursor: 'pointer', fontFamily: 'inherit',
        }}
      >
        <Plus size={14} /> Agregar primer ramo
      </button>
    </div>
  )
}

// ─── Vista de detalle de un ramo ──────────────────────────────────────
function CourseDetail({
  course, onBack
}: {
  course:  Course
  onBack:  () => void
}) {
  const tasks      = useAppStore(s => s.tasks)
  const setStatus  = useAppStore(s => s.setTaskStatus)
  const deleteTask = useAppStore(s => s.deleteTask)
  const [showTask, setShowTask] = useState(false)

  const col         = COLOR_MAP[course.color] ?? COLOR_MAP['blue']
  const courseTasks = tasks.filter(t => t.subject === course.name)
  const done        = courseTasks.filter(t => t.status === 'done').length
  const pct         = courseTasks.length > 0
    ? Math.round((done / courseTasks.length) * 100)
    : 0

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{
        padding: '18px 24px 14px',
        borderBottom: '1px solid var(--border)',
      }}>
        <button
          onClick={onBack}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            fontSize: 12, color: 'var(--text-muted)',
            background: 'none', border: 'none',
            cursor: 'pointer', fontFamily: 'inherit',
            padding: '0 0 12px', transition: 'color 120ms',
          }}
          onMouseEnter={e => (e.currentTarget.style.color = 'var(--accent)')}
          onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
        >
          <ArrowLeft size={13} /> Volver a Ramos
        </button>

        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
          {/* Color badge */}
          <div style={{
            width: 44, height: 44, borderRadius: 'var(--radius-md)',
            background: col.bg, border: `1px solid ${col.border}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <BookOpen size={20} style={{ color: col.text }} />
          </div>

          <div style={{ flex: 1 }}>
            <div style={{
              fontSize: 10, fontWeight: 700, letterSpacing: '0.08em',
              textTransform: 'uppercase', color: col.text, marginBottom: 3,
            }}>
              {course.code}
            </div>
            <h1 style={{
              fontSize: 18, fontWeight: 800, color: 'var(--text)',
              letterSpacing: '-0.3px', marginBottom: 8,
            }}>
              {course.name}
            </h1>

            {/* Stats inline */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              {[
                { icon: <TrendingUp size={11} />, label: `${course.progress}% avance`, color: col.text },
                { icon: <ClipboardList size={11} />, label: `${courseTasks.length} tareas`, color: 'var(--text-muted)' },
                { icon: <CheckCircle size={11} />, label: `${done} completadas`, color: 'var(--text-muted)' },
              ].map((s, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: 5,
                  fontSize: 11, color: s.color,
                }}>
                  {s.icon} {s.label}
                </div>
              ))}
            </div>
          </div>

          {/* Botón agregar tarea */}
          <button
            onClick={() => setShowTask(true)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '7px 14px', fontSize: 12, fontWeight: 600,
              borderRadius: 'var(--radius-md)',
              background: 'var(--accent)', color: '#000',
              border: 'none', cursor: 'pointer', fontFamily: 'inherit',
              flexShrink: 0,
            }}
          >
            <Plus size={13} /> Nueva tarea
          </button>
        </div>

        {/* Barra de progreso */}
        <div style={{ marginTop: 14 }}>
          <div style={{ height: 4, background: 'var(--surface-4)', borderRadius: 9999 }}>
            <div style={{
              height: '100%', borderRadius: 9999,
              width: `${pct}%`, background: col.text,
              transition: 'width 0.6s ease',
            }} />
          </div>
          <div style={{
            display: 'flex', justifyContent: 'space-between',
            fontSize: 10, color: 'var(--text-faint)', marginTop: 3,
          }}>
            <span>Tareas: {done} de {courseTasks.length}</span>
            <span>{pct}%</span>
          </div>
        </div>
      </div>

      {/* Lista de tareas */}
      <div style={{ padding: '18px 24px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {courseTasks.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '40px 0',
            color: 'var(--text-faint)', fontSize: 13,
          }}>
            <ClipboardList size={28} style={{ margin: '0 auto 10px', opacity: 0.3 }} />
            Sin tareas para este ramo. ¡Agrega la primera!
          </div>
        ) : (
          courseTasks.map(task => {
            const col2 = COLOR_MAP[course.color] ?? COLOR_MAP['blue']
            return (
              <div
                key={task.id}
                style={{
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
                {/* Checkbox */}
                <button
                  onClick={() => setStatus(task.id, task.status === 'done' ? 'pending' : 'done')}
                  style={{
                    width: 18, height: 18, borderRadius: 4, flexShrink: 0,
                    border: task.status === 'done'
                      ? `2px solid ${col2.text}`
                      : '2px solid var(--border-2)',
                    background: task.status === 'done' ? col2.bg : 'transparent',
                    cursor: 'pointer', display: 'flex',
                    alignItems: 'center', justifyContent: 'center',
                    transition: 'all 140ms',
                  }}
                >
                  {task.status === 'done' && (
                    <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                      <path d="M1 4L3.5 6.5L9 1" stroke={col2.text}
                        strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </button>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: 13, fontWeight: 600,
                    color: task.status === 'done' ? 'var(--text-faint)' : 'var(--text)',
                    textDecoration: task.status === 'done' ? 'line-through' : 'none',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>
                    {task.name}
                  </div>
                  {task.due && (
                    <div style={{ fontSize: 10, color: 'var(--text-faint)', marginTop: 2 }}>
                      <Clock size={9} style={{ display: 'inline', marginRight: 3 }} />
                      {task.due}
                    </div>
                  )}
                </div>

                {/* Prioridad */}
                <div style={{
                  width: 6, height: 6, borderRadius: '50%', flexShrink: 0,
                  background: PRIORITY_COLOR[task.priority],
                  boxShadow: `0 0 5px ${PRIORITY_COLOR[task.priority]}88`,
                }} />

                {/* Estado badge */}
                <span style={{
                  fontSize: 9, fontWeight: 700, padding: '2px 7px',
                  borderRadius: 9999, whiteSpace: 'nowrap',
                  background: 'var(--surface-4)',
                  color: 'var(--text-faint)',
                }}>
                  {STATUS_LABEL[task.status]}
                </span>

                {/* Eliminar */}
                <button
                  onClick={() => deleteTask(task.id)}
                  style={{
                    color: 'var(--text-faint)', background: 'none', border: 'none',
                    cursor: 'pointer', padding: 4, display: 'flex',
                    transition: 'color 120ms', flexShrink: 0,
                  }}
                  onMouseEnter={e => (e.currentTarget.style.color = 'var(--red)')}
                  onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-faint)')}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            )
          })
        )}
      </div>

      {/* Modal nueva tarea */}
      {showTask && (
        <TaskModal
          initial={{ subject: course.name }}
          onClose={() => setShowTask(false)}
        />
      )}
    </div>
  )
}

// ─── Modal de confirmación de borrado ─────────────────────────────────
function DeleteConfirm({
  course, onConfirm, onCancel
}: {
  course: Course; onConfirm: () => void; onCancel: () => void
}) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.6)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}
      onClick={onCancel}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: 'var(--surface-2)',
          border: '1px solid var(--border-2)',
          borderRadius: 'var(--radius-lg)',
          padding: 24, width: 360,
          display: 'flex', flexDirection: 'column', gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 'var(--radius-md)',
            background: 'rgba(248,113,113,0.1)',
            border: '1px solid rgba(248,113,113,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--red)', flexShrink: 0,
          }}>
            <Trash2 size={16} />
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>
              Eliminar ramo
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              Esta acción no se puede deshacer
            </div>
          </div>
        </div>

        <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6 }}>
          ¿Estás seguro de que quieres eliminar{' '}
          <strong style={{ color: 'var(--text)' }}>{course.name}</strong>?
          Las tareas asociadas a este ramo se mantendrán.
        </p>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button
            onClick={onCancel}
            style={{
              padding: '7px 16px', fontSize: 12, fontWeight: 600,
              borderRadius: 'var(--radius-md)', cursor: 'pointer',
              background: 'var(--surface-3)', color: 'var(--text-muted)',
              border: '1px solid var(--border-2)', fontFamily: 'inherit',
            }}
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            style={{
              padding: '7px 16px', fontSize: 12, fontWeight: 600,
              borderRadius: 'var(--radius-md)', cursor: 'pointer',
              background: 'rgba(248,113,113,0.15)', color: 'var(--red)',
              border: '1px solid rgba(248,113,113,0.4)', fontFamily: 'inherit',
            }}
          >
            Sí, eliminar
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Página principal ─────────────────────────────────────────────────
export default function CoursesPage() {
  const courses      = useAppStore(s => s.courses)
  const tasks        = useAppStore(s => s.tasks)
  const deleteCourse = useAppStore(s => s.deleteCourse)

  const [selected,   setSelected]   = useState<Course | null>(null)
  const [showModal,  setShowModal]  = useState(false)
  const [editTarget, setEditTarget] = useState<Course | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Course | null>(null)

  function taskCount(course: Course) {
    return tasks.filter(t => t.subject === course.name).length
  }

  function handleDelete(course: Course) {
    deleteCourse(course.id)
    setDeleteTarget(null)
    if (selected?.id === course.id) setSelected(null)
  }

  // ── Vista de detalle ──
  if (selected) {
    return (
      <CourseDetail
        course={selected}
        onBack={() => setSelected(null)}
      />
    )
  }

  // ── Vista de lista ──
  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{
        padding: '22px 24px 18px',
        borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <BookOpen size={18} style={{ color: 'var(--accent)' }} />
          <h1 style={{
            fontSize: 20, fontWeight: 800,
            color: 'var(--text)', letterSpacing: '-0.4px',
          }}>
            Mis Ramos
          </h1>
          <span style={{
            fontSize: 11, fontWeight: 700,
            padding: '2px 8px', borderRadius: 9999,
            background: 'var(--surface-4)', color: 'var(--text-faint)',
          }}>
            {courses.length} ramos
          </span>
        </div>
        <button
          onClick={() => { setEditTarget(null); setShowModal(true) }}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '7px 14px', fontSize: 12, fontWeight: 600,
            borderRadius: 'var(--radius-md)',
            background: 'var(--accent)', color: '#000',
            border: 'none', cursor: 'pointer', fontFamily: 'inherit',
          }}
        >
          <Plus size={13} /> Nuevo ramo
        </button>
      </div>

      {/* Grid de ramos */}
      <div style={{ padding: '20px 24px' }}>
        {courses.length === 0 ? (
          <EmptyCourses onAdd={() => setShowModal(true)} />
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
            gap: 14,
          }}>
            {courses.map(c => (
              <CourseCard
                key={c.id}
                course={c}
                taskCount={taskCount(c)}
                onClick={() => setSelected(c)}
                onEdit={() => { setEditTarget(c); setShowModal(true) }}
                onDelete={() => setDeleteTarget(c)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modales */}
      {showModal && (
        <CourseModal
          course={editTarget ?? undefined}
          onClose={() => { setShowModal(false); setEditTarget(null) }}
        />
      )}
      {deleteTarget && (
        <DeleteConfirm
          course={deleteTarget}
          onConfirm={() => handleDelete(deleteTarget)}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  )
}