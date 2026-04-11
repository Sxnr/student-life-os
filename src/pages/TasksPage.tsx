// src/pages/TasksPage.tsx
import { useState } from 'react'
import { ClipboardList, TrendingUp, Clock, CheckCircle, AlertCircle } from 'lucide-react'
import TaskManager   from '../components/tasks/TaskManager'
import PomodoroTimer from '../components/overview/PomodoroTimer'
import { useAppStore } from '../store/useAppStore'

function StatCard({
  icon, label, value, color
}: {
  icon: React.ReactNode
  label: string
  value: number | string
  color: string
}) {
  return (
    <div style={{
      background: 'var(--surface-2)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      padding: '14px 16px',
      display: 'flex', alignItems: 'center', gap: 12,
    }}>
      <div style={{
        width: 38, height: 38, borderRadius: 'var(--radius-md)',
        background: `${color}18`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color, flexShrink: 0,
      }}>
        {icon}
      </div>
      <div>
        <div style={{
          fontSize: 22, fontWeight: 800,
          color: 'var(--text)', lineHeight: 1,
          fontVariantNumeric: 'tabular-nums',
        }}>
          {value}
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>
          {label}
        </div>
      </div>
    </div>
  )
}

export default function TasksPage() {
  const tasks = useAppStore(s => s.tasks)

  const total    = tasks.length
  const done     = tasks.filter(t => t.status === 'done').length
  const inProgress = tasks.filter(t => t.status === 'progress').length
  const overdue  = tasks.filter(t => t.status === 'overdue').length
  const pct      = total > 0 ? Math.round((done / total) * 100) : 0

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>

      {/* ── Header de página ── */}
      <div style={{
        padding: '22px 24px 0',
        borderBottom: '1px solid var(--border)',
        paddingBottom: 18,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <ClipboardList size={18} style={{ color: 'var(--accent)' }} />
          <h1 style={{
            fontSize: 20, fontWeight: 800,
            color: 'var(--text)', letterSpacing: '-0.4px',
          }}>
            Tareas
          </h1>
          <span style={{
            fontSize: 11, fontWeight: 700,
            padding: '2px 8px', borderRadius: 9999,
            background: 'var(--surface-4)', color: 'var(--text-faint)',
          }}>
            {total} total
          </span>
        </div>

        {/* Stats */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
          gap: 10,
        }}>
          <StatCard
            icon={<TrendingUp size={16} />}
            label="Completadas"
            value={`${pct}%`}
            color="var(--accent)"
          />
          <StatCard
            icon={<Clock size={16} />}
            label="En progreso"
            value={inProgress}
            color="var(--blue)"
          />
          <StatCard
            icon={<CheckCircle size={16} />}
            label="Listas"
            value={done}
            color="var(--purple)"
          />
          <StatCard
            icon={<AlertCircle size={16} />}
            label="Vencidas"
            value={overdue}
            color="var(--red)"
          />
        </div>

        {/* Barra global de progreso */}
        {total > 0 && (
          <div style={{ marginTop: 14 }}>
            <div style={{ height: 4, background: 'var(--surface-4)', borderRadius: 9999 }}>
              <div style={{
                height: '100%', borderRadius: 9999,
                width: `${pct}%`,
                background: 'linear-gradient(to right, var(--accent), var(--blue))',
                transition: 'width 0.6s ease',
              }} />
            </div>
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              fontSize: 10, color: 'var(--text-faint)', marginTop: 4,
            }}>
              <span>{done} de {total} completadas</span>
              <span style={{ fontVariantNumeric: 'tabular-nums' }}>{pct}%</span>
            </div>
          </div>
        )}
      </div>

      {/* ── Contenido principal ── */}
      <div style={{
        padding: '22px 24px',
        display: 'grid',
        gridTemplateColumns: '1fr 270px',
        gap: 16,
        alignItems: 'start',
      }}>
        <TaskManager />
        <PomodoroTimer />
      </div>
    </div>
  )
}