import { Trash2, Pencil } from 'lucide-react'
import Badge from '../Badge'
import type { Course } from '../../types'

interface CourseCardProps {
  course: Course
  onEdit:   (course: Course) => void
  onDelete: (id: string) => void
}

export default function CourseCard({ course, onEdit, onDelete }: CourseCardProps) {
  return (
    <div
      style={{
        background: 'var(--surface-2)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        transition: 'transform 160ms, border-color 160ms, box-shadow 160ms',
        cursor: 'pointer',
        position: 'relative',
      }}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLElement
        el.style.transform = 'translateY(-2px)'
        el.style.borderColor = 'var(--accent-dim)'
        el.style.boxShadow = '0 8px 24px rgba(0,0,0,0.4)'
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLElement
        el.style.transform = 'translateY(0)'
        el.style.borderColor = 'var(--border)'
        el.style.boxShadow = 'none'
      }}
    >
      {/* Thumbnail */}
      <div style={{ height: 90, overflow: 'hidden', position: 'relative' }}>
        <img
          src={course.thumb}
          alt={course.name}
          loading="lazy"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={e =>
            ((e.target as HTMLImageElement).src =
              `https://picsum.photos/seed/${course.id}/320/180`)
          }
        />
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to bottom, transparent 20%, rgba(15,14,13,0.9))',
        }} />

        {/* Acciones rápidas */}
        <div style={{
          position: 'absolute', top: 6, right: 6,
          display: 'flex', gap: 4,
          opacity: 0, transition: 'opacity 160ms',
        }}
          className="card-actions"
        >
          <button
            onClick={e => { e.stopPropagation(); onEdit(course) }}
            style={{
              background: 'rgba(22,21,19,0.85)', border: '1px solid var(--border-2)',
              borderRadius: 6, padding: '4px', cursor: 'pointer',
              color: 'var(--accent)', display: 'flex',
            }}
          >
            <Pencil size={11} />
          </button>
          <button
            onClick={e => { e.stopPropagation(); onDelete(course.id) }}
            style={{
              background: 'rgba(22,21,19,0.85)', border: '1px solid var(--border-2)',
              borderRadius: 6, padding: '4px', cursor: 'pointer',
              color: 'var(--red)', display: 'flex',
            }}
          >
            <Trash2 size={11} />
          </button>
        </div>
      </div>

      {/* Info */}
      <div style={{ padding: '10px 12px 12px' }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)', marginBottom: 5, lineHeight: 1.3 }}>
          {course.name}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <Badge color={course.color} size="xs">{course.code}</Badge>
          <span style={{ fontSize: 10, color: 'var(--text-faint)' }}>
            {course.pendingTasks} tarea{course.pendingTasks !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Barra de progreso */}
        <div style={{ height: 2, background: 'var(--surface-4)', borderRadius: 9999 }}>
          <div style={{
            height: '100%', borderRadius: 9999,
            width: `${course.progress}%`,
            background: 'var(--accent)',
            transition: 'width 0.6s ease',
          }} />
        </div>
        <div style={{ fontSize: 10, color: 'var(--text-faint)', marginTop: 4, textAlign: 'right' }}>
          {course.progress}%
        </div>
      </div>

      {/* Hack CSS para mostrar acciones al hover */}
      <style>{`.card-actions { opacity: 0 }
        [style*="translateY(-2px)"] .card-actions { opacity: 1 }`}
      </style>
    </div>
  )
}
