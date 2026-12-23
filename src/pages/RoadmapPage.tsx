import { useState } from 'react'
import { Plus, Trash2, ChevronDown, ChevronUp, Sparkles, CheckCircle2, Circle, Loader2 } from 'lucide-react'
import Modal from '../components/ui/Modal'
import { Input, Button } from '../components/ui/FormField'
import { useAppStore } from '../store/useAppStore'
import type { MilestoneCategory, MilestoneStatus, RoadmapGoal, Milestone } from '../types'

const CATEGORY_CONFIG: Record<MilestoneCategory, { label: string; color: string; emoji: string }> = {
  academic: { label: 'Académico', color: '#60a5fa', emoji: '🎓' },
  personal: { label: 'Personal',  color: '#f87171', emoji: '💪' },
  career:   { label: 'Carrera',   color: '#a78bfa', emoji: '🚀' },
  project:  { label: 'Proyecto',  color: '#34d399', emoji: '⚙️' },
}

const STATUS_CONFIG: Record<MilestoneStatus, { label: string; color: string }> = {
  'todo':        { label: 'Por hacer',   color: 'var(--text-faint)'  },
  'in-progress': { label: 'En progreso', color: '#fbbf24'            },
  'done':        { label: 'Completado',  color: '#84cc16'            },
}

const GOAL_COLORS = ['#60a5fa','#a78bfa','#34d399','#f87171','#fbbf24','#fb923c','#22d3ee','#84cc16']
const CATEGORIES: MilestoneCategory[] = ['academic','personal','career','project']

// ── Modal nuevo objetivo ──────────────────────────────────────────
function NewGoalModal({ onClose }: { onClose: () => void }) {
  const addRoadmapGoal = useAppStore(s => s.addRoadmapGoal)
  const [title,    setTitle   ] = useState('')
  const [category, setCategory] = useState<MilestoneCategory>('career')
  const [color,    setColor   ] = useState(GOAL_COLORS[0])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    addRoadmapGoal({ title: title.trim(), category, color })
    onClose()
  }

  return (
    <Modal title="Nuevo objetivo" onClose={onClose} width={400}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Input label="Título del objetivo" required placeholder="Ej: Aprender Machine Learning" value={title} onChange={e => setTitle(e.target.value)} />
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-faint)', marginBottom: 6 }}>Categoría</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {CATEGORIES.map(c => (
              <button key={c} type="button" onClick={() => setCategory(c)} style={{
                fontSize: 11, padding: '4px 12px', borderRadius: 'var(--radius-sm)',
                fontFamily: 'inherit', cursor: 'pointer', transition: 'all 120ms',
                border: category === c ? `1px solid ${CATEGORY_CONFIG[c].color}` : '1px solid var(--border-2)',
                background: category === c ? `${CATEGORY_CONFIG[c].color}18` : 'var(--surface-3)',
                color: category === c ? CATEGORY_CONFIG[c].color : 'var(--text-muted)',
              }}>
                {CATEGORY_CONFIG[c].emoji} {CATEGORY_CONFIG[c].label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-faint)', marginBottom: 6 }}>Color</div>
          <div style={{ display: 'flex', gap: 6 }}>
            {GOAL_COLORS.map(c => (
              <button key={c} type="button" onClick={() => setColor(c)} style={{
                width: 22, height: 22, borderRadius: '50%', background: c,
                border: color === c ? '2px solid var(--text)' : '2px solid transparent',
                cursor: 'pointer', transition: 'border 120ms',
              }} />
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 4 }}>
          <Button variant="ghost" type="button" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" type="submit">Crear objetivo</Button>
        </div>
      </form>
    </Modal>
  )
}

// ── Modal nuevo hito ──────────────────────────────────────────────
function NewMilestoneModal({ goal, onClose }: { goal: RoadmapGoal; onClose: () => void }) {
  const addMilestone = useAppStore(s => s.addMilestone)
  const [form, setForm] = useState({
    title: '', description: '', status: 'todo' as MilestoneStatus,
    dueDate: '', category: goal.category, order: goal.milestones.length,
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.title.trim()) return
    addMilestone(goal.id, { ...form, title: form.title.trim() })
    onClose()
  }

  return (
    <Modal title={`Nuevo hito — ${goal.title}`} onClose={onClose} width={420}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Input label="Título del hito" required placeholder="Ej: Completar curso de Python" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
        <Input label="Descripción (opcional)" placeholder="Detalla el hito…" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Input label="Fecha objetivo" type="date" value={form.dueDate} onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))} />
          <div>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-faint)', marginBottom: 6 }}>Estado</div>
            <select
              value={form.status}
              onChange={e => setForm(f => ({ ...f, status: e.target.value as MilestoneStatus }))}
              style={{
                width: '100%', padding: '7px 10px', fontSize: 12,
                background: 'var(--surface-3)', color: 'var(--text)',
                border: '1px solid var(--border)', borderRadius: 'var(--radius-md)',
                fontFamily: 'inherit', cursor: 'pointer', outline: 'none',
              }}
            >
              {(Object.keys(STATUS_CONFIG) as MilestoneStatus[]).map(s => (
                <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
              ))}
            </select>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 4 }}>
          <Button variant="ghost" type="button" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" type="submit">Agregar hito</Button>
        </div>
      </form>
    </Modal>
  )
}

// ── Modal generar hitos con IA ────────────────────────────────────
function AIGenerateModal({ goal, onClose }: { goal: RoadmapGoal; onClose: () => void }) {
  const addMilestone = useAppStore(s => s.addMilestone)
  const [apiKey,   setApiKey  ] = useState('')
  const [context,  setContext ] = useState('')
  const [loading,  setLoading ] = useState(false)
  const [preview,  setPreview ] = useState<Omit<Milestone, 'id'>[]>([])
  const [error,    setError   ] = useState('')

  async function generate() {
    if (!apiKey.trim()) return
    setLoading(true); setError('')
    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: `Eres un asistente de planificación de objetivos personales y académicos.
Dado un objetivo, genera entre 4 y 8 hitos (milestones) concretos, ordenados y alcanzables.
Responde SOLO con JSON válido, sin markdown:
[{"title":"título corto","description":"descripción concisa de qué hacer","status":"todo","dueDate":"","category":"${goal.category}","order":0}]
Incrementa order desde 0. status siempre "todo". dueDate vacío "".`,
            },
            {
              role: 'user',
              content: `Objetivo: "${goal.title}"\n${context ? `Contexto adicional: ${context}` : ''}`,
            },
          ],
          temperature: 0.7, max_tokens: 1500,
        }),
      })
      if (!res.ok) { const err = await res.json(); throw new Error(err.error?.message ?? 'Error API') }
      const data  = await res.json()
      const text  = data.choices[0].message.content.trim()
      const items = JSON.parse(text)
      if (!Array.isArray(items)) throw new Error('Respuesta inválida')
      setPreview(items)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }

  function handleAddAll() {
    preview.forEach((m, i) => addMilestone(goal.id, { ...m, order: (goal.milestones.length) + i }))
    onClose()
  }

  return (
    <Modal title={`✦ Generar hitos con IA — ${goal.title}`} onClose={onClose} width={520}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Input label="OpenAI API Key" type="password" placeholder="sk-..." value={apiKey} onChange={e => setApiKey(e.target.value)} hint="No se guarda. Solo se usa para esta petición." />
        <Input label="Contexto adicional (opcional)" placeholder="Ej: Soy estudiante de ingeniería en 2do año, tengo 1 hora diaria…" value={context} onChange={e => setContext(e.target.value)} />

        {error && (
          <div style={{ padding: '8px 12px', background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)', borderRadius: 'var(--radius-sm)', fontSize: 11, color: 'var(--red)' }}>
            {error}
          </div>
        )}

        {preview.length === 0 ? (
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Button variant="ghost" onClick={onClose}>Cancelar</Button>
            <Button variant="primary" onClick={generate} disabled={!apiKey.trim() || loading}>
              {loading ? <><Loader2 size={12} style={{ animation: 'spin 1s linear infinite' }} /> Generando…</> : '✦ Generar hitos'}
            </Button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)' }}>
              {preview.length} hitos generados:
            </div>
            <div style={{ maxHeight: 280, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 5 }}>
              {preview.map((m, i) => (
                <div key={i} style={{
                  display: 'flex', gap: 10, alignItems: 'flex-start',
                  background: 'var(--surface-3)', borderRadius: 'var(--radius-md)',
                  padding: '8px 12px', border: '1px solid var(--border)',
                }}>
                  <div style={{
                    width: 20, height: 20, borderRadius: '50%',
                    background: goal.color, color: '#000',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 9, fontWeight: 800, flexShrink: 0, marginTop: 1,
                  }}>
                    {i + 1}
                  </div>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)' }}>{m.title}</div>
                    {m.description && <div style={{ fontSize: 11, color: 'var(--text-faint)', marginTop: 2 }}>{m.description}</div>}
                  </div>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <button onClick={() => { setPreview([]); setError('') }} style={{ fontSize: 11, color: 'var(--text-faint)', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
                ← Regenerar
              </button>
              <div style={{ display: 'flex', gap: 8 }}>
                <Button variant="ghost" onClick={onClose}>Cancelar</Button>
                <Button variant="primary" onClick={handleAddAll}>Agregar {preview.length} hitos</Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  )
}

// ── Tarjeta de objetivo ───────────────────────────────────────────
function GoalCard({ goal }: { goal: RoadmapGoal }) {
  const updateMilestone  = useAppStore(s => s.updateMilestone)
  const deleteMilestone  = useAppStore(s => s.deleteMilestone)
  const deleteRoadmapGoal = useAppStore(s => s.deleteRoadmapGoal)

  const [expanded,     setExpanded    ] = useState(true)
  const [showAdd,      setShowAdd     ] = useState(false)
  const [showAI,       setShowAI      ] = useState(false)

  const done       = goal.milestones.filter(m => m.status === 'done').length
  const total      = goal.milestones.length
  const pct        = total > 0 ? (done / total) * 100 : 0
  const catConfig  = CATEGORY_CONFIG[goal.category]

  function cycleStatus(m: Milestone) {
    const order: MilestoneStatus[] = ['todo', 'in-progress', 'done']
    const next = order[(order.indexOf(m.status) + 1) % order.length]
    updateMilestone(goal.id, m.id, { status: next })
  }

  return (
    <div style={{
      background: 'var(--surface-2)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)', overflow: 'hidden',
      borderTop: `3px solid ${goal.color}`,
    }}>
      {/* Header del objetivo */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '14px 16px', cursor: 'pointer',
      }} onClick={() => setExpanded(e => !e)}>
        <span style={{ fontSize: 16 }}>{catConfig.emoji}</span>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>{goal.title}</span>
            <span style={{
              fontSize: 9, fontWeight: 700, padding: '1px 7px', borderRadius: 9999,
              background: `${catConfig.color}18`, color: catConfig.color,
            }}>
              {catConfig.label}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ flex: 1, height: 4, background: 'var(--surface-4)', borderRadius: 9999, maxWidth: 200 }}>
              <div style={{
                height: '100%', borderRadius: 9999,
                width: `${pct}%`, background: goal.color,
                transition: 'width 0.5s ease',
              }} />
            </div>
            <span style={{ fontSize: 10, color: 'var(--text-faint)' }}>
              {done}/{total} hitos
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }} onClick={e => e.stopPropagation()}>
          <button
            onClick={() => setShowAI(true)}
            style={{
              fontSize: 10, fontWeight: 600, padding: '4px 10px',
              borderRadius: 'var(--radius-sm)', fontFamily: 'inherit',
              background: 'var(--surface-3)', border: '1px solid var(--border-2)',
              color: 'var(--text-faint)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 4,
            }}
          >
            <Sparkles size={10} /> IA
          </button>
          <button
            onClick={() => setShowAdd(true)}
            style={{
              fontSize: 10, fontWeight: 600, padding: '4px 10px',
              borderRadius: 'var(--radius-sm)', fontFamily: 'inherit',
              background: 'var(--accent-glow)', border: '1px solid var(--accent-dim)',
              color: 'var(--accent)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 4,
            }}
          >
            <Plus size={10} /> Hito
          </button>
          <button
            onClick={() => deleteRoadmapGoal(goal.id)}
            style={{
              padding: 4, background: 'none', border: 'none',
              cursor: 'pointer', color: 'var(--text-faint)',
              transition: 'color 120ms', display: 'flex',
            }}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--red)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-faint)')}
          >
            <Trash2 size={13} />
          </button>
          {expanded ? <ChevronUp size={14} style={{ color: 'var(--text-faint)' }} /> : <ChevronDown size={14} style={{ color: 'var(--text-faint)' }} />}
        </div>
      </div>

      {/* Lista de hitos */}
      {expanded && (
        <div style={{ borderTop: '1px solid var(--border)' }}>
          {goal.milestones.length === 0 ? (
            <div style={{ padding: '20px 16px', textAlign: 'center', fontSize: 12, color: 'var(--text-faint)' }}>
              Sin hitos · agrega uno manualmente o usa ✦ IA para generarlos.
            </div>
          ) : (
            goal.milestones.map((m, i) => {
              const sc = STATUS_CONFIG[m.status]
              return (
                <div
                  key={m.id}
                  style={{
                    display: 'grid', gridTemplateColumns: 'auto 1fr auto auto',
                    alignItems: 'center', gap: 12,
                    padding: '10px 16px',
                    borderBottom: i < goal.milestones.length - 1 ? '1px solid var(--border)' : 'none',
                    transition: 'background 100ms',
                    background: m.status === 'done' ? 'var(--surface-offset)' : 'transparent',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface-3)')}
                  onMouseLeave={e => (e.currentTarget.style.background = m.status === 'done' ? 'var(--surface-offset)' : 'transparent')}
                >
                  {/* Icono de estado clickeable */}
                  <button
                    onClick={() => cycleStatus(m)}
                    title="Cambiar estado"
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer',
                      color: sc.color, display: 'flex', padding: 0,
                      transition: 'transform 120ms',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.2)')}
                    onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
                  >
                    {m.status === 'done'
                      ? <CheckCircle2 size={16} />
                      : m.status === 'in-progress'
                        ? <Loader2 size={16} style={{ animation: 'spin 2s linear infinite' }} />
                        : <Circle size={16} />
                    }
                  </button>

                  {/* Contenido */}
                  <div>
                    <div style={{
                      fontSize: 12, fontWeight: 500, color: 'var(--text)',
                      textDecoration: m.status === 'done' ? 'line-through' : 'none',
                      opacity: m.status === 'done' ? 0.6 : 1,
                    }}>
                      {m.title}
                    </div>
                    {m.description && (
                      <div style={{ fontSize: 10, color: 'var(--text-faint)', marginTop: 2 }}>
                        {m.description}
                      </div>
                    )}
                  </div>

                  {/* Badge estado */}
                  <span style={{
                    fontSize: 9, fontWeight: 700, padding: '2px 7px', borderRadius: 9999,
                    background: `${sc.color}18`, color: sc.color, whiteSpace: 'nowrap',
                  }}>
                    {sc.label}
                  </span>

                  {/* Fecha + delete */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {m.dueDate && (
                      <span style={{ fontSize: 10, color: 'var(--text-faint)' }}>{m.dueDate}</span>
                    )}
                    <button
                      onClick={() => deleteMilestone(goal.id, m.id)}
                      style={{
                        padding: 3, background: 'none', border: 'none',
                        cursor: 'pointer', color: 'var(--text-faint)',
                        display: 'flex', transition: 'color 120ms',
                      }}
                      onMouseEnter={e => (e.currentTarget.style.color = 'var(--red)')}
                      onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-faint)')}
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                </div>
              )
            })
          )}
        </div>
      )}

      {showAdd && <NewMilestoneModal goal={goal} onClose={() => setShowAdd(false)} />}
      {showAI  && <AIGenerateModal  goal={goal} onClose={() => setShowAI(false)}  />}
    </div>
  )
}

// ── Página principal ──────────────────────────────────────────────
export default function RoadmapPage() {
  const roadmapGoals = useAppStore(s => s.roadmapGoals)
  const [showNew,   setShowNew  ] = useState(false)
  const [filterCat, setFilterCat] = useState<MilestoneCategory | 'all'>('all')

  const filtered = filterCat === 'all' ? roadmapGoals : roadmapGoals.filter(g => g.category === filterCat)

  const totalMilestones = roadmapGoals.flatMap(g => g.milestones)
  const doneMilestones  = totalMilestones.filter(m => m.status === 'done').length
  const inProgress      = totalMilestones.filter(m => m.status === 'in-progress').length

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--text)', marginBottom: 4 }}>Roadmap</h1>
          <p style={{ fontSize: 13, color: 'var(--text-faint)' }}>
            Objetivos y hitos · haz clic en el ícono de estado para avanzar.
          </p>
        </div>
        <button
          onClick={() => setShowNew(true)}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            fontSize: 12, fontWeight: 700, padding: '8px 16px',
            borderRadius: 'var(--radius-md)', fontFamily: 'inherit',
            background: 'var(--accent-glow)', color: 'var(--accent)',
            border: '1px solid var(--accent-dim)', cursor: 'pointer',
          }}
        >
          <Plus size={13} /> Nuevo objetivo
        </button>
      </div>

      {/* Stats rápidas */}
      {totalMilestones.length > 0 && (
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10,
        }}>
          {[
            { label: 'Total hitos',  value: totalMilestones.length, color: 'var(--text)'    },
            { label: 'En progreso',  value: inProgress,             color: '#fbbf24'         },
            { label: 'Completados',  value: doneMilestones,         color: '#84cc16'         },
          ].map(stat => (
            <div key={stat.label} style={{
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)', padding: '12px 14px', textAlign: 'center',
            }}>
              <div style={{ fontSize: 22, fontWeight: 800, color: stat.color }}>{stat.value}</div>
              <div style={{ fontSize: 10, color: 'var(--text-faint)' }}>{stat.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Filtros */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button onClick={() => setFilterCat('all')} style={{
          fontSize: 11, padding: '4px 12px', borderRadius: 'var(--radius-sm)',
          fontFamily: 'inherit', cursor: 'pointer', transition: 'all 120ms',
          border: filterCat === 'all' ? '1px solid var(--accent-dim)' : '1px solid var(--border)',
          background: filterCat === 'all' ? 'var(--accent-glow)' : 'transparent',
          color: filterCat === 'all' ? 'var(--accent)' : 'var(--text-faint)',
        }}>Todos</button>
        {CATEGORIES.map(c => (
          <button key={c} onClick={() => setFilterCat(c)} style={{
            fontSize: 11, padding: '4px 12px', borderRadius: 'var(--radius-sm)',
            fontFamily: 'inherit', cursor: 'pointer', transition: 'all 120ms',
            border: filterCat === c ? `1px solid ${CATEGORY_CONFIG[c].color}` : '1px solid var(--border)',
            background: filterCat === c ? `${CATEGORY_CONFIG[c].color}18` : 'transparent',
            color: filterCat === c ? CATEGORY_CONFIG[c].color : 'var(--text-faint)',
          }}>
            {CATEGORY_CONFIG[c].emoji} {CATEGORY_CONFIG[c].label}
          </button>
        ))}
      </div>

      {/* Lista de objetivos */}
      {filtered.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '60px 0', color: 'var(--text-faint)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12,
        }}>
          <span style={{ fontSize: 32, opacity: 0.3 }}>🗺️</span>
          <span style={{ fontSize: 13 }}>
            {roadmapGoals.length === 0 ? 'Sin objetivos · crea el primero para empezar.' : 'Sin objetivos en esta categoría.'}
          </span>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map(goal => <GoalCard key={goal.id} goal={goal} />)}
        </div>
      )}

      {/* Agrega estilo de spin inline */}
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>

      {showNew && <NewGoalModal onClose={() => setShowNew(false)} />}
    </div>
  )
}