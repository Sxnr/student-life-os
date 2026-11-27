import { useState, useEffect, useRef } from 'react'
import { Play, Pause, RotateCcw, SkipForward, Timer } from 'lucide-react'
import { notify, playChime } from '../../lib/notify'
import { useAppStore } from '../../store/useAppStore'

// ─── Modos ───────────────────────────────────────────────────────────
type PomoMode = 'focus' | 'short' | 'long'

const MODES: { key: PomoMode; label: string; seconds: number }[] = [
  { key: 'focus', label: 'Focus',     seconds: 25 * 60 },
  { key: 'short', label: 'Descanso',  seconds:  5 * 60 },
  { key: 'long',  label: 'Largo',     seconds: 15 * 60 },
]

const MODE_COLOR: Record<PomoMode, string> = {
  focus: 'var(--accent)',
  short: 'var(--blue)',
  long:  'var(--purple)',
}

function fmt(s: number) {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`
}

// ─── Componente ──────────────────────────────────────────────────────
export default function PomodoroTimer() {
  const tasks = useAppStore(s => s.tasks)
  const activeTasks = tasks.filter(t => t.status === 'progress' || t.status === 'pending')

  const [mode,      setMode]      = useState<PomoMode>('focus')
  const [remaining, setRemaining] = useState(MODES[0].seconds)
  const [running,   setRunning]   = useState(false)
  const [sessions,  setSessions]  = useState([true, true, false, false])
  const [taskIdx,   setTaskIdx]   = useState(0)

  const [total,     setTotal]     = useState(MODES[0].seconds)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const prevRemaining = useRef(remaining)

  // Al llegar a 0: sonido + notificación (si están permitidas)
  useEffect(() => {
    if (prevRemaining.current > 0 && remaining === 0) {
      playChime()
      notify(
        mode === 'focus' ? '¡Pomodoro terminado!' : 'Fin del descanso',
        mode === 'focus' ? 'Toma un descanso de 5 minutos.' : 'Hora de volver a concentrarte.',
        'pomodoro',
      )
    }
    prevRemaining.current = remaining
  }, [remaining, mode])

  // Limpia el intervalo al desmontar
  useEffect(() => () => {
    if (intervalRef.current) clearInterval(intervalRef.current)
  }, [])

  // Inicia / pausa
  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    if (!running) return

    intervalRef.current = setInterval(() => {
      setRemaining(r => {
        if (r <= 1) {
          clearInterval(intervalRef.current!)
          setRunning(false)
          // Marca siguiente sesión
          setSessions(prev => {
            const next = [...prev]
            const idx  = next.indexOf(false)
            if (idx !== -1) next[idx] = true
            else next.fill(false)
            return next
          })
          return 0
        }
        return r - 1
      })
    }, 1000)

    return () => clearInterval(intervalRef.current!)
  }, [running])

  function switchMode(m: PomoMode) {
    if (intervalRef.current) clearInterval(intervalRef.current)
    const secs = MODES.find(x => x.key === m)!.seconds
    setMode(m)
    setRemaining(secs)
    setTotal(secs)
    setRunning(false)
  }

  function reset() {
    if (intervalRef.current) clearInterval(intervalRef.current)
    setRunning(false)
    setRemaining(total)
  }

  function skip() {
    if (intervalRef.current) clearInterval(intervalRef.current)
    setRunning(false)
    setRemaining(0)
  }

  const pct   = (remaining / total) * 100
  const color = MODE_COLOR[mode]

  const currentTask = activeTasks[taskIdx]

  return (
    <div style={{
      background: 'var(--surface-2)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      padding: '16px',
      display: 'flex', flexDirection: 'column', gap: 14,
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Timer size={15} style={{ color }} />
        <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>Pomodoro</span>
      </div>

      {/* Tabs de modo */}
      <div style={{
        display: 'flex', gap: 3,
        background: 'var(--surface-3)',
        borderRadius: 'var(--radius-md)',
        padding: 3,
      }}>
        {MODES.map(m => (
          <button
            key={m.key}
            onClick={() => switchMode(m.key)}
            style={{
              flex: 1, padding: '5px 6px',
              textAlign: 'center', borderRadius: 6,
              fontSize: 11, fontWeight: 700,
              cursor: 'pointer', border: 'none',
              fontFamily: 'inherit',
              transition: 'all 140ms',
              background: mode === m.key ? color : 'transparent',
              color: mode === m.key ? (m.key === 'focus' ? '#000' : '#fff') : 'var(--text-muted)',
            }}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Tiempo */}
      <div style={{ textAlign: 'center', padding: '4px 0' }}>
        <div style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 52, fontWeight: 600,
          letterSpacing: '-3px', lineHeight: 1,
          color: running ? color : 'var(--text)',
          transition: 'color 300ms',
        }}>
          {fmt(remaining)}
        </div>
        <div style={{
          fontSize: 11, color: 'var(--text-faint)', marginTop: 6,
        }}>
          {running
            ? mode === 'focus' ? '🎯 Enfocado…' : '☕ Descansando…'
            : remaining === 0 ? '✓ ¡Completado!' : 'Listo para comenzar'}
        </div>
      </div>

      {/* Barra de progreso */}
      <div style={{ height: 3, background: 'var(--surface-4)', borderRadius: 9999 }}>
        <div style={{
          height: '100%', borderRadius: 9999,
          width: `${pct}%`,
          background: color,
          transition: 'width 1s linear, background 300ms',
        }} />
      </div>

      {/* Controles */}
      <div style={{
        display: 'flex', alignItems: 'center',
        justifyContent: 'center', gap: 10,
      }}>
        {/* Reiniciar */}
        <button
          onClick={reset}
          title="Reiniciar"
          style={{
            width: 36, height: 36, borderRadius: '50%',
            border: '1px solid var(--border-2)',
            background: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--text-muted)', transition: 'all 140ms',
          }}
          onMouseEnter={e => {
            (e.currentTarget.style.borderColor = 'var(--accent-dim)')
            ;(e.currentTarget.style.color = 'var(--accent)')
            ;(e.currentTarget.style.background = 'var(--accent-glow)')
          }}
          onMouseLeave={e => {
            (e.currentTarget.style.borderColor = 'var(--border-2)')
            ;(e.currentTarget.style.color = 'var(--text-muted)')
            ;(e.currentTarget.style.background = 'none')
          }}
        >
          <RotateCcw size={15} />
        </button>

        {/* Play / Pause */}
        <button
          onClick={() => setRunning(r => !r)}
          style={{
            width: 50, height: 50, borderRadius: '50%',
            background: color,
            border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: mode === 'focus' ? '#000' : '#fff',
            boxShadow: running ? `0 0 16px ${color}55` : 'none',
            transition: 'all 200ms',
          }}
          onMouseEnter={e => (e.currentTarget.style.opacity = '0.85')}
          onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
        >
          {running
            ? <Pause  size={20} strokeWidth={2.5} fill="currentColor" />
            : <Play   size={20} strokeWidth={2.5} fill="currentColor" style={{ marginLeft: 2 }} />
          }
        </button>

        {/* Saltar */}
        <button
          onClick={skip}
          title="Saltar"
          style={{
            width: 36, height: 36, borderRadius: '50%',
            border: '1px solid var(--border-2)',
            background: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--text-muted)', transition: 'all 140ms',
          }}
          onMouseEnter={e => {
            (e.currentTarget.style.borderColor = 'var(--accent-dim)')
            ;(e.currentTarget.style.color = 'var(--accent)')
            ;(e.currentTarget.style.background = 'var(--accent-glow)')
          }}
          onMouseLeave={e => {
            (e.currentTarget.style.borderColor = 'var(--border-2)')
            ;(e.currentTarget.style.color = 'var(--text-muted)')
            ;(e.currentTarget.style.background = 'none')
          }}
        >
          <SkipForward size={15} />
        </button>
      </div>

      {/* Sesiones */}
      <div style={{
        display: 'flex', justifyContent: 'center', gap: 7,
      }}>
        {sessions.map((done, i) => (
          <div
            key={i}
            style={{
              width: 9, height: 9, borderRadius: '50%',
              background: done ? color : 'var(--surface-4)',
              transition: 'background 300ms',
              boxShadow: done ? `0 0 6px ${color}88` : 'none',
            }}
          />
        ))}
      </div>

      {/* Tarea actual */}
      {activeTasks.length > 0 && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 7,
          padding: '7px 10px',
          background: 'var(--surface-3)',
          borderRadius: 'var(--radius-sm)',
          fontSize: 11,
        }}>
          <div style={{
            width: 6, height: 6, borderRadius: '50%',
            background: color, flexShrink: 0,
            boxShadow: `0 0 5px ${color}`,
          }} />
          <span style={{
            flex: 1, color: 'var(--text-muted)',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {currentTask?.name ?? 'Sin tarea asignada'}
          </span>
          {activeTasks.length > 1 && (
            <button
              onClick={() => setTaskIdx(i => (i + 1) % activeTasks.length)}
              style={{
                fontSize: 9, color: 'var(--text-faint)',
                background: 'none', border: 'none',
                cursor: 'pointer', fontFamily: 'inherit',
              }}
            >
              ↕
            </button>
          )}
        </div>
      )}
    </div>
  )
}