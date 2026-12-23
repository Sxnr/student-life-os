import { useState } from 'react'
import { Plus, Pencil, Trash2, ChevronDown } from 'lucide-react'
import TaskModal from './TaskModal'
import { useAppStore } from '../../store/useAppStore'
import type { Task, TaskStatus, TaskPriority } from '../../types'

// ─── Helpers de estilo ───────────────────────────────────────────────
const STATUS_STYLE: Record<TaskStatus, { bg: string; color: string; label: string }> = {
  done:     { bg: 'rgba(132,204,22,0.1)',  color: 'var(--accent)', label: '✓ Listo'     },
  progress: { bg: 'rgba(96,165,250,0.1)',  color: 'var(--blue)',   label: '⟳ En curso'  },
  pending:  { bg: 'rgba(251,191,36,0.1)',  color: 'var(--amber)',  label: '◌ Pendiente' },
  overdue:  { bg: 'rgba(248,113,113,0.1)', color: 'var(--red)',    label: '⚠ Vencida'   },
  review:   { bg: 'rgba(167,139,250,0.1)', color: 'var(--purple)', label: '◎ Revisión'  },
}

const PRIORITY_COLOR: Record<TaskPriority, string> = {
  high:   'var(--red)',
  medium: 'var(--amber)',
  low:    'var(--accent)',
}

const PRIORITY_LABEL: Record<TaskPriority, string> = {
  high: 'Alta', medium: 'Media', low: 'Baja',
}

function formatDate(iso: string) {
  if (!iso) return '—'
  // Si el formato es YYYY-MM-DD, lo formateamos
  const d = new Date(iso + 'T12:00:00')
  if (isNaN(d.getTime())) return iso  // ya viene formateado
  const months = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic']
  return `${d.getDate()} ${months[d.getMonth()]}`
}

// ─── Row de tarea ────────────────────────────────────────────────────
function TaskRow({
  task,
  onEdit,
  onDelete,
  onStatusChange,
}: {
  task: Task
  onEdit: (t: Task) => void
  onDelete: (id: string) => void
  onStatusChange: (id: string, s: TaskStatus) => void
}) {
  const [showStatusMenu, setShowStatusMenu] = useState(false)
  const s = STATUS_STYLE[task.status] ?? STATUS_STYLE.pending

  return (
    <tr
      style={{ borderBottom: '1px solid var(--border)', transition: 'background 100ms' }}
      onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface-3)')}
      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
    >
      {/* Nombre */}
      <td style={{ padding: '9px 14px', fontSize: 12, fontWeight: 500, color: 'var(--text)', maxWidth: 220 }}>
        <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {task.name}
        </div>
      </td>

      {/* Ramo */}
      <td style={{ padding: '9px 8px' }}>
        <span style={{
          fontSize: 10, fontWeight: 600,
          padding: '2px 7px', borderRadius: 'var(--radius-sm)',
          background: 'var(--surface-4)', color: 'var(--text-muted)',
          whiteSpace: 'nowrap',
        }}>
          {task.subject}
        </span>
      </td>

      {/* Estado (clickeable) */}
      <td style={{ padding: '9px 8px', position: 'relative' }}>
        <button
          onClick={() => setShowStatusMenu(v => !v)}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 4,
            fontSize: 10, fontWeight: 700,
            padding: '3px 7px', borderRadius: 9999,
            background: s.bg, color: s.color,
            border: 'none', cursor: 'pointer',
            fontFamily: 'inherit', textTransform: 'uppercase', letterSpacing: '0.04em',
          }}
        >
          {s.label}
          <ChevronDown size={9} />
        </button>

        {showStatusMenu && (
          <div style={{
            position: 'absolute', top: '100%', left: 0, zIndex: 50,
            background: 'var(--surface-3)', border: '1px solid var(--border-2)',
            borderRadius: 'var(--radius-md)', overflow: 'hidden',
            boxShadow: '0 8px 24px rgba(0,0,0,0.4)', minWidth: 130,
          }}>
            {(Object.entries(STATUS_STYLE) as [TaskStatus, typeof STATUS_STYLE[TaskStatus]][]).map(([key, val]) => (
              <button
                key={key}
                onClick={() => { onStatusChange(task.id, key); setShowStatusMenu(false) }}
                style={{
                  display: 'block', width: '100%', textAlign: 'left',
                  padding: '7px 12px', fontSize: 11, fontWeight: 600,
                  color: val.color, background: 'none', border: 'none',
                  cursor: 'pointer', fontFamily: 'inherit',
                  transition: 'background 100ms',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface-4)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'none')}
              >
                {val.label}
              </button>
            ))}
          </div>
        )}
      </td>

      {/* Prioridad */}
      <td style={{ padding: '9px 8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <div style={{
            width: 7, height: 7, borderRadius: '50%',
            background: PRIORITY_COLOR[task.priority],
          }} />
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            {PRIORITY_LABEL[task.priority]}
          </span>
        </div>
      </td>

      {/* Fecha */}
      <td style={{
        padding: '9px 8px',
        fontSize: 11, color: 'var(--text-muted)',
        fontVariantNumeric: 'tabular-nums',
        whiteSpace: 'nowrap',
      }}>
        {formatDate(task.due)}
      </td>

      {/* Acciones */}
      <td style={{ padding: '9px 8px' }}>
        <div style={{ display: 'flex', gap: 4 }}>
          <button
            onClick={() => onEdit(task)}
            style={{
              color: 'var(--text-faint)', background: 'none', border: 'none',
              cursor: 'pointer', padding: 4, borderRadius: 4,
              transition: 'color 120ms', display: 'flex',
            }}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--accent)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-faint)')}
          >
            <Pencil size={12} />
          </button>
          <button
            onClick={() => onDelete(task.id)}
            style={{
              color: 'var(--text-faint)', background: 'none', border: 'none',
              cursor: 'pointer', padding: 4, borderRadius: 4,
              transition: 'color 120ms', display: 'flex',
            }}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--red)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-faint)')}
          >
            <Trash2 size={12} />
          </button>
        </div>
      </td>
    </tr>
  )
}

// ─── Filtros ─────────────────────────────────────────────────────────
type Filter = 'all' | TaskStatus

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all',      label: 'Todas'     },
  { key: 'pending',  label: 'Pendiente' },
  { key: 'progress', label: 'En curso'  },
  { key: 'overdue',  label: 'Vencidas'  },
  { key: 'done',     label: 'Listas'    },
]

// ─── Componente principal ────────────────────────────────────────────
export default function TaskManager() {
  const tasks         = useAppStore(s => s.tasks)
  const deleteTask    = useAppStore(s => s.deleteTask)
  const setTaskStatus = useAppStore(s => s.setTaskStatus)

  const [filter,      setFilter]      = useState<Filter>('all')
  const [showModal,   setShowModal]   = useState(false)
  const [editingTask, setEditingTask] = useState<Task | undefined>()

  const filtered = filter === 'all'
    ? tasks
    : tasks.filter(t => t.status === filter)

  function handleEdit(task: Task) {
    setEditingTask(task)
    setShowModal(true)
  }

  function handleClose() {
    setShowModal(false)
    setEditingTask(undefined)
  }

  return (
    <div style={{
      background: 'var(--surface-2)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center',
        justifyContent: 'space-between',
        padding: '14px 16px 10px',
        borderBottom: '1px solid var(--border)',
        gap: 12, flexWrap: 'wrap',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
            stroke="var(--accent)" strokeWidth="2">
            <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
          </svg>
          <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>
            Task Manager
          </span>
          <span style={{
            fontSize: 10, fontWeight: 700,
            padding: '2px 6px', borderRadius: 9999,
            background: 'var(--surface-4)', color: 'var(--text-faint)',
          }}>
            {tasks.length}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {/* Filtros */}
          <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
            {FILTERS.map(f => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                style={{
                  fontSize: 10, fontWeight: 600,
                  padding: '3px 8px', borderRadius: 9999,
                  border: '1px solid transparent',
                  cursor: 'pointer', fontFamily: 'inherit',
                  transition: 'all 120ms',
                  background: filter === f.key ? 'var(--accent-glow)' : 'transparent',
                  color: filter === f.key ? 'var(--accent)' : 'var(--text-faint)',
                  borderColor: filter === f.key ? 'var(--accent-dim)' : 'transparent',
                }}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Botón agregar */}
          <button
            onClick={() => { setEditingTask(undefined); setShowModal(true) }}
            style={{
              display: 'flex', alignItems: 'center', gap: 5,
              fontSize: 11, fontWeight: 600,
              padding: '5px 10px',
              background: 'var(--accent)', color: '#000',
              border: 'none', borderRadius: 'var(--radius-sm)',
              cursor: 'pointer', fontFamily: 'inherit',
              transition: 'opacity 120ms',
            }}
            onMouseEnter={e => (e.currentTarget.style.opacity = '0.82')}
            onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
          >
            <Plus size={12} strokeWidth={2.5} /> Nueva
          </button>
        </div>
      </div>

      {/* Tabla */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{
          width: '100%', borderCollapse: 'collapse',
          fontSize: 12, minWidth: 560,
        }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              {['Tarea', 'Ramo', 'Estado', 'Prioridad', 'Vence', ''].map(h => (
                <th key={h} style={{
                  padding: '8px 14px',
                  textAlign: 'left', fontSize: 10,
                  fontWeight: 700, textTransform: 'uppercase',
                  letterSpacing: '0.07em', color: 'var(--text-faint)',
                }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} style={{
                  padding: '28px 0', textAlign: 'center',
                  color: 'var(--text-faint)', fontSize: 12,
                }}>
                  No hay tareas {filter !== 'all' ? `con estado "${filter}"` : ''}
                </td>
              </tr>
            ) : (
              filtered.map(task => (
                <TaskRow
                  key={task.id}
                  task={task}
                  onEdit={handleEdit}
                  onDelete={deleteTask}
                  onStatusChange={setTaskStatus}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <TaskModal task={editingTask} onClose={handleClose} />
      )}
    </div>
  )
}
