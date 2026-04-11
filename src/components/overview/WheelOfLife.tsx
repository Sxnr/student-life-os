import { useState, useRef, useEffect } from 'react'
import { Settings2, X, RotateCcw } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'

// ─── Colores por área ────────────────────────────────────────────────
const AREA_COLORS = [
  '#84cc16', // Lima
  '#60a5fa', // Azul
  '#a78bfa', // Morado
  '#fbbf24', // Ámbar
  '#f87171', // Rojo
  '#34d399', // Esmeralda
  '#fb923c', // Naranja
  '#22d3ee', // Cyan
]

const DEFAULT_LABELS = [
  'Estudios', 'Salud', 'Social', 'Finanzas',
  'Bienestar', 'Familia', 'Ocio', 'Carrera',
]

// ─── SVG Radar Chart ─────────────────────────────────────────────────
function RadarChart({
  values, labels, size = 200, hoveredIndex, onHover
}: {
  values:       number[]
  labels:       string[]
  size?:        number
  hoveredIndex: number | null
  onHover:      (i: number | null) => void
}) {
  const n      = values.length
  const cx     = size / 2
  const cy     = size / 2
  const maxR   = size * 0.36
  const labelR = size * 0.47
  const levels = 5

  // Ángulo de cada eje (-90° para empezar arriba)
  function angle(i: number) {
    return (i / n) * 2 * Math.PI - Math.PI / 2
  }

  // Punto en el radar según valor (0-10)
  function point(i: number, val: number) {
    const r = (val / 10) * maxR
    const a = angle(i)
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) }
  }

  // Punto en el borde del eje
  function axisPoint(i: number, r = maxR) {
    const a = angle(i)
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) }
  }

  // Polígono principal
  const polyPoints = values
    .map((v, i) => { const p = point(i, v); return `${p.x},${p.y}` })
    .join(' ')

  // Polígono de un área resaltada
  function segmentPath(i: number) {
    const prev = (i - 1 + n) % n
    const next = (i + 1) % n
    const p0   = { x: cx, y: cy }
    const p1   = point(prev, values[prev])
    const p2   = point(i, values[i])
    const p3   = point(next, values[next])
    return `M${p0.x},${p0.y} L${p1.x},${p1.y} L${p2.x},${p2.y} L${p3.x},${p3.y} Z`
  }

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ overflow: 'visible' }}>
      {/* Círculos de nivel */}
      {Array.from({ length: levels }).map((_, l) => {
        const r = ((l + 1) / levels) * maxR
        return (
          <circle
            key={l} cx={cx} cy={cy} r={r}
            fill="none"
            stroke="var(--border)"
            strokeWidth={l === levels - 1 ? 0.8 : 0.5}
            strokeDasharray={l === levels - 1 ? 'none' : '2,3'}
          />
        )
      })}

      {/* Ejes */}
      {Array.from({ length: n }).map((_, i) => {
        const p = axisPoint(i)
        return (
          <line key={i}
            x1={cx} y1={cy} x2={p.x} y2={p.y}
            stroke="var(--border-2)" strokeWidth={0.7}
          />
        )
      })}

      {/* Polígono de fondo (fill suave) */}
      <polygon
        points={polyPoints}
        fill="var(--accent)"
        fillOpacity={0.07}
        stroke="none"
      />

      {/* Segmento resaltado */}
      {hoveredIndex !== null && (
        <path
          d={segmentPath(hoveredIndex)}
          fill={AREA_COLORS[hoveredIndex]}
          fillOpacity={0.18}
          stroke="none"
        />
      )}

      {/* Polígono principal */}
      <polygon
        points={polyPoints}
        fill="none"
        stroke="var(--accent)"
        strokeWidth={1.5}
        strokeLinejoin="round"
        opacity={0.7}
      />

      {/* Puntos en cada vértice */}
      {values.map((v, i) => {
        const p        = point(i, v)
        const isHover  = hoveredIndex === i
        const color    = AREA_COLORS[i]
        return (
          <g key={i}>
            <circle
              cx={p.x} cy={p.y}
              r={isHover ? 5 : 3.5}
              fill={color}
              stroke="var(--bg)"
              strokeWidth={1.5}
              style={{ transition: 'r 140ms, filter 140ms' }}
              filter={isHover ? `drop-shadow(0 0 4px ${color})` : 'none'}
            />
          </g>
        )
      })}

      {/* Áreas invisibles para hover */}
      {Array.from({ length: n }).map((_, i) => {
        const p = axisPoint(i, labelR * 0.85)
        return (
          <circle
            key={i}
            cx={p.x} cy={p.y} r={14}
            fill="transparent"
            style={{ cursor: 'pointer' }}
            onMouseEnter={() => onHover(i)}
            onMouseLeave={() => onHover(null)}
          />
        )
      })}

      {/* Etiquetas */}
      {labels.map((label, i) => {
        const p       = axisPoint(i, labelR)
        const isHover = hoveredIndex === i
        const color   = AREA_COLORS[i]
        const val     = values[i]

        // Alineación según posición
        let textAnchor: 'start' | 'middle' | 'end' = 'middle'
        const a = angle(i) * (180 / Math.PI)
        if (a > -150 && a < -30) textAnchor = 'middle'
        else if (a >= -30 && a <= 30) textAnchor = 'start'
        else if (a > 30 && a < 150) textAnchor = 'middle'
        else textAnchor = 'end'

        return (
          <g key={i}
            style={{ cursor: 'pointer' }}
            onMouseEnter={() => onHover(i)}
            onMouseLeave={() => onHover(null)}
          >
            <text
              x={p.x} y={p.y - 6}
              textAnchor={textAnchor}
              fontSize={isHover ? 8.5 : 7.5}
              fontWeight={isHover ? 700 : 500}
              fill={isHover ? color : 'var(--text-muted)'}
              fontFamily="inherit"
              style={{ transition: 'all 120ms' }}
            >
              {label}
            </text>
            <text
              x={p.x} y={p.y + 5}
              textAnchor={textAnchor}
              fontSize={isHover ? 9 : 8}
              fontWeight={700}
              fill={isHover ? color : 'var(--text-faint)'}
              fontFamily="inherit"
              style={{ transition: 'all 120ms' }}
            >
              {val}/10
            </text>
          </g>
        )
      })}
    </svg>
  )
}

// ─── Panel de edición ────────────────────────────────────────────────
function EditPanel({
  values, labels, onClose, focusIndex
}: {
  values:     number[]
  labels:     string[]
  onClose:    () => void
  focusIndex: number | null
}) {
  const updateValue  = useAppStore(s => s.updateWheelValue)
  const updateLabel  = useAppStore(s => s.updateWheelLabel)
  const panelRef     = useRef<HTMLDivElement>(null)

  // Scroll al área enfocada
  useEffect(() => {
    if (focusIndex === null || !panelRef.current) return
    const el = panelRef.current.querySelector(`[data-index="${focusIndex}"]`)
    el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [focusIndex])

  const avg = (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1)

  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      background: 'var(--surface-2)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 14px 10px',
        borderBottom: '1px solid var(--border)',
      }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>
            Editar áreas
          </div>
          <div style={{ fontSize: 10, color: 'var(--text-faint)', marginTop: 1 }}>
            Promedio:{' '}
            <span style={{ color: 'var(--accent)', fontWeight: 700 }}>
              {avg}/10
            </span>
          </div>
        </div>
        <button
          onClick={onClose}
          style={{
            background: 'none', border: 'none',
            color: 'var(--text-faint)', cursor: 'pointer',
            padding: 4, display: 'flex', transition: 'color 120ms',
          }}
          onMouseEnter={e => (e.currentTarget.style.color = 'var(--text)')}
          onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-faint)')}
        >
          <X size={14} />
        </button>
      </div>

      {/* Áreas */}
      <div
        ref={panelRef}
        style={{
          display: 'flex', flexDirection: 'column', gap: 2,
          padding: '8px 0', overflowY: 'auto', maxHeight: 360,
        }}
      >
        {values.map((val, i) => {
          const color     = AREA_COLORS[i]
          const isFocused = focusIndex === i
          const pct       = (val / 10) * 100

          return (
            <div
              key={i}
              data-index={i}
              style={{
                padding: '8px 14px',
                background: isFocused ? `${color}0a` : 'transparent',
                borderLeft: isFocused ? `2px solid ${color}` : '2px solid transparent',
                transition: 'all 140ms',
              }}
            >
              {/* Label editable */}
              <div style={{
                display: 'flex', alignItems: 'center',
                justifyContent: 'space-between', marginBottom: 6,
              }}>
                <input
                  value={labels[i]}
                  onChange={e => updateLabel(i, e.target.value)}
                  style={{
                    fontSize: 11, fontWeight: 600,
                    color: isFocused ? color : 'var(--text-muted)',
                    background: 'transparent', border: 'none',
                    outline: 'none', fontFamily: 'inherit',
                    width: 0, flex: 1, minWidth: 0,
                    cursor: 'text',
                  }}
                />
                <div style={{
                  fontSize: 12, fontWeight: 800,
                  color: color, fontVariantNumeric: 'tabular-nums',
                  minWidth: 28, textAlign: 'right',
                }}>
                  {val}
                </div>
              </div>

              {/* Slider custom */}
              <div style={{ position: 'relative', height: 20, display: 'flex', alignItems: 'center' }}>
                {/* Track fondo */}
                <div style={{
                  position: 'absolute', left: 0, right: 0,
                  height: 4, borderRadius: 9999,
                  background: 'var(--surface-4)',
                }} />
                {/* Track fill */}
                <div style={{
                  position: 'absolute', left: 0,
                  height: 4, borderRadius: 9999,
                  background: color,
                  width: `${pct}%`,
                  transition: 'width 100ms',
                  boxShadow: isFocused ? `0 0 6px ${color}66` : 'none',
                }} />
                {/* Input range */}
                <input
                  type="range"
                  min={0} max={10} step={1}
                  value={val}
                  onChange={e => updateValue(i, Number(e.target.value))}
                  style={{
                    position: 'absolute', left: 0, right: 0,
                    width: '100%', height: '100%',
                    opacity: 0, cursor: 'pointer', margin: 0,
                  }}
                />
                {/* Thumb visual */}
                <div style={{
                  position: 'absolute',
                  left: `calc(${pct}% - 7px)`,
                  width: 14, height: 14, borderRadius: '50%',
                  background: color,
                  border: '2px solid var(--bg)',
                  boxShadow: `0 0 0 1px ${color}`,
                  pointerEvents: 'none',
                  transition: 'left 100ms',
                }} />
              </div>

              {/* Ticks */}
              <div style={{
                display: 'flex', justifyContent: 'space-between',
                paddingTop: 3,
              }}>
                {[0, 2, 4, 6, 8, 10].map(t => (
                  <span key={t} style={{
                    fontSize: 8,
                    color: val >= t ? color : 'var(--text-faint)',
                    fontVariantNumeric: 'tabular-nums',
                    transition: 'color 100ms',
                  }}>
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {/* Reset */}
      <div style={{
        padding: '8px 14px 10px',
        borderTop: '1px solid var(--border)',
      }}>
        <button
          onClick={() => {
            values.forEach((_, i) => updateValue(i, 5))
            labels.forEach((_, i) => updateLabel(i, DEFAULT_LABELS[i] ?? labels[i]))
          }}
          style={{
            display: 'flex', alignItems: 'center', gap: 5,
            fontSize: 10, fontWeight: 600, color: 'var(--text-faint)',
            background: 'none', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)',
            padding: '5px 10px', cursor: 'pointer',
            fontFamily: 'inherit', transition: 'all 120ms',
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLElement).style.color = 'var(--text-muted)'
            ;(e.currentTarget as HTMLElement).style.borderColor = 'var(--border-2)'
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLElement).style.color = 'var(--text-faint)'
            ;(e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'
          }}
        >
          <RotateCcw size={10} /> Resetear valores
        </button>
      </div>
    </div>
  )
}

// ─── Componente principal ────────────────────────────────────────────
export default function WheelOfLife() {
  const values      = useAppStore(s => s.wheelValues)
  const labels      = useAppStore(s => s.wheelLabels)

  const [editing,      setEditing]      = useState(false)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const [focusIndex,   setFocusIndex]   = useState<number | null>(null)

  const avg     = (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1)
  const highest = labels[values.indexOf(Math.max(...values))]
  const lowest  = labels[values.indexOf(Math.min(...values))]

  function handleHover(i: number | null) {
    setHoveredIndex(i)
    if (editing && i !== null) setFocusIndex(i)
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
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 14px 8px',
        borderBottom: '1px solid var(--border)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <div style={{
            width: 6, height: 6, borderRadius: '50%',
            background: 'var(--accent)',
            boxShadow: '0 0 6px var(--accent)',
          }} />
          <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>
            Wheel of Life
          </span>
        </div>
        <button
          onClick={() => setEditing(e => !e)}
          style={{
            display: 'flex', alignItems: 'center', gap: 5,
            fontSize: 10, fontWeight: 600,
            padding: '4px 9px', borderRadius: 'var(--radius-sm)',
            background: editing ? 'var(--accent-glow)' : 'var(--surface-3)',
            color: editing ? 'var(--accent)' : 'var(--text-faint)',
            border: editing ? '1px solid var(--accent-dim)' : '1px solid var(--border)',
            cursor: 'pointer', fontFamily: 'inherit', transition: 'all 140ms',
          }}
        >
          <Settings2 size={10} />
          {editing ? 'Listo' : 'Editar'}
        </button>
      </div>

      {/* Contenido */}
      <div style={{ padding: '14px 14px 12px' }}>

        {/* Radar + Panel lado a lado cuando se edita */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: editing ? '1fr 1fr' : '1fr',
          gap: 12,
          alignItems: 'start',
          transition: 'grid-template-columns 200ms',
        }}>

          {/* Radar */}
          <div style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
          }}>
            <RadarChart
              values={values}
              labels={labels}
              size={editing ? 190 : 210}
              hoveredIndex={hoveredIndex}
              onHover={handleHover}
            />

            {/* Stats bajo el radar */}
            {!editing && (
              <div style={{
                display: 'flex', gap: 8, width: '100%', justifyContent: 'center',
              }}>
                {[
                  { label: 'Promedio', value: `${avg}/10`, color: 'var(--accent)' },
                  { label: 'Mejor',   value: highest,     color: '#84cc16'       },
                  { label: 'A mejorar', value: lowest,    color: 'var(--amber)'  },
                ].map(s => (
                  <div key={s.label} style={{
                    flex: 1, padding: '6px 8px',
                    background: 'var(--surface-3)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border)',
                    textAlign: 'center',
                  }}>
                    <div style={{
                      fontSize: 11, fontWeight: 700,
                      color: s.color,
                    }}>
                      {s.value}
                    </div>
                    <div style={{ fontSize: 9, color: 'var(--text-faint)', marginTop: 2 }}>
                      {s.label}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Hint cuando no está editando */}
            {!editing && (
              <p style={{
                fontSize: 9, color: 'var(--text-faint)',
                textAlign: 'center',
                margin: 0,
              }}>
                Pasa el cursor sobre el radar · Haz clic en Editar para ajustar
              </p>
            )}
          </div>

          {/* Panel de edición */}
          {editing && (
            <EditPanel
              values={values}
              labels={labels}
              onClose={() => setEditing(false)}
              focusIndex={focusIndex}
            />
          )}
        </div>

        {/* Barra de colores resumen (siempre visible) */}
        <div style={{
          display: 'flex', gap: 2, marginTop: 12, height: 5,
          borderRadius: 9999, overflow: 'hidden',
        }}>
          {values.map((v, i) => (
            <div
              key={i}
              title={`${labels[i]}: ${v}/10`}
              style={{
                flex: v || 0.3,
                background: AREA_COLORS[i],
                opacity: hoveredIndex === null || hoveredIndex === i ? 1 : 0.3,
                transition: 'opacity 140ms, flex 300ms',
                cursor: 'pointer',
              }}
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
            />
          ))}
        </div>

        {/* Leyenda de colores */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '4px 8px', marginTop: 8,
        }}>
          {labels.map((label, i) => (
            <div
              key={i}
              style={{
                display: 'flex', alignItems: 'center', gap: 5,
                cursor: 'pointer',
                opacity: hoveredIndex === null || hoveredIndex === i ? 1 : 0.4,
                transition: 'opacity 140ms',
              }}
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
              onClick={() => { setEditing(true); setFocusIndex(i) }}
            >
              <div style={{
                width: 6, height: 6, borderRadius: '50%',
                background: AREA_COLORS[i], flexShrink: 0,
                boxShadow: hoveredIndex === i ? `0 0 5px ${AREA_COLORS[i]}` : 'none',
                transition: 'box-shadow 140ms',
              }} />
              <span style={{
                fontSize: 9, color: hoveredIndex === i
                  ? AREA_COLORS[i]
                  : 'var(--text-faint)',
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                transition: 'color 140ms',
              }}>
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
