import { useState } from 'react'
import { Plus, Trash2, Users, Clock, ChevronRight, Calendar, Edit2 } from 'lucide-react'
import Modal from '../components/ui/Modal'
import { Input, Button } from '../components/ui/FormField'
import { useAppStore } from '../store/useAppStore'
import type { StudyGroup, StudySession } from '../types'

const GROUP_COLORS = ['#84cc16','#60a5fa','#a78bfa','#fbbf24','#f87171','#34d399']

// ── Modal nuevo grupo ─────────────────────────────────────────────
function NewGroupModal({ onClose }: { onClose: () => void }) {
  const addStudyGroup = useAppStore(s => s.addStudyGroup)
  const courses       = useAppStore(s => s.courses)
  const [form, setForm] = useState({
    name: '', subject: courses[0]?.name ?? '',
    color: GROUP_COLORS[0], members: '' as string,
    description: '', nextSession: '',
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim()) return
    addStudyGroup({
      name:        form.name.trim(),
      subject:     form.subject,
      color:       form.color,
      members:     form.members.split(',').map(m => m.trim()).filter(Boolean),
      description: form.description.trim(),
      nextSession: form.nextSession,
    })
    onClose()
  }

  return (
    <Modal title="Nuevo grupo de estudio" onClose={onClose} width={440}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Input label="Nombre del grupo" required placeholder="Ej: Equipo Algoritmos" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
        <Input label="Miembros (separados por coma)" placeholder="Ej: Ana, Pedro, Sofía" value={form.members} onChange={e => setForm(f => ({ ...f, members: e.target.value }))} />
        <Input label="Descripción (opcional)" placeholder="Ej: Preparamos el examen final juntos" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
        <Input label="Próxima sesión" type="date" value={form.nextSession} onChange={e => setForm(f => ({ ...f, nextSession: e.target.value }))} />

        {courses.length > 0 && (
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-faint)', marginBottom: 6, fontWeight: 600 }}>Ramo</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
              {courses.map(c => (
                <button key={c.id} type="button" onClick={() => setForm(f => ({ ...f, subject: c.name }))} style={{
                  fontSize: 11, padding: '3px 10px', borderRadius: 'var(--radius-sm)',
                  fontFamily: 'inherit', cursor: 'pointer', transition: 'all 120ms',
                  border: form.subject === c.name ? '1px solid var(--accent-dim)' : '1px solid var(--border-2)',
                  background: form.subject === c.name ? 'var(--accent-glow)' : 'var(--surface-3)',
                  color: form.subject === c.name ? 'var(--accent)' : 'var(--text-muted)',
                }}>{c.name}</button>
              ))}
            </div>
          </div>
        )}

        <div>
          <div style={{ fontSize: 11, color: 'var(--text-faint)', marginBottom: 6, fontWeight: 600 }}>Color</div>
          <div style={{ display: 'flex', gap: 6 }}>
            {GROUP_COLORS.map(c => (
              <button key={c} type="button" onClick={() => setForm(f => ({ ...f, color: c }))} style={{
                width: 22, height: 22, borderRadius: '50%', background: c,
                border: form.color === c ? '2px solid var(--text)' : '2px solid transparent',
                cursor: 'pointer',
              }} />
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 4 }}>
          <Button variant="ghost" type="button" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" type="submit">Crear grupo</Button>
        </div>
      </form>
    </Modal>
  )
}

// ── Modal registrar sesión ────────────────────────────────────────
function AddSessionModal({ group, onClose }: { group: StudyGroup; onClose: () => void }) {
  const addStudySession = useAppStore(s => s.addStudySession)
  const [form, setForm] = useState({
    date:     new Date().toISOString().split('T')[0],
    duration: 60,
    notes:    '',
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    addStudySession(group.id, form)
    onClose()
  }

  return (
    <Modal title={`Registrar sesión — ${group.name}`} onClose={onClose} width={380}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Input label="Fecha" type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
          <Input label="Duración (min)" type="number" min="5" value={String(form.duration)} onChange={e => setForm(f => ({ ...f, duration: Number(e.target.value) }))} />
        </div>
        <Input label="Notas de la sesión" placeholder="Ej: Repasamos sorting algorithms…" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 4 }}>
          <Button variant="ghost" type="button" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" type="submit">Guardar sesión</Button>
        </div>
      </form>
    </Modal>
  )
}

// ── Vista detalle de grupo ────────────────────────────────────────
function GroupDetail({ group, onBack }: { group: StudyGroup; onBack: () => void }) {
  const deleteStudyGroup = useAppStore(s => s.deleteStudyGroup)
  const updateStudyGroup = useAppStore(s => s.updateStudyGroup)
  const [showSession, setShowSession] = useState(false)

  const totalMinutes = group.sessions.reduce((a, b) => a + b.duration, 0)
  const hours        = Math.floor(totalMinutes / 60)
  const mins         = totalMinutes % 60

  const currentGroup = useAppStore(s => s.studyGroups.find(g => g.id === group.id)) ?? group

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Nav */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button onClick={onBack} style={{
          display: 'flex', alignItems: 'center', gap: 5,
          fontSize: 12, color: 'var(--text-faint)',
          background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit',
        }}>
          <ChevronRight size={14} style={{ transform: 'rotate(180deg)' }} /> Volver
        </button>
      </div>

      {/* Header */}
      <div style={{
        background: 'var(--surface-2)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)', padding: '20px',
        borderTop: `3px solid ${currentGroup.color}`,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--text)', marginBottom: 4 }}>
              {currentGroup.name}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-faint)' }}>{currentGroup.subject}</div>
          </div>
          <button
            onClick={() => setShowSession(true)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              fontSize: 11, fontWeight: 700, padding: '6px 14px',
              borderRadius: 'var(--radius-sm)', fontFamily: 'inherit',
              background: 'var(--accent-glow)', color: 'var(--accent)',
              border: '1px solid var(--accent-dim)', cursor: 'pointer',
            }}
          >
            <Plus size={11} /> Sesión
          </button>
        </div>

        {currentGroup.description && (
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 14 }}>
            {currentGroup.description}
          </p>
        )}

        {/* Stats */}
        <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, color: currentGroup.color }}>
              {hours}h {mins}m
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-faint)' }}>Total estudiado</div>
          </div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--text)' }}>
              {currentGroup.sessions.length}
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-faint)' }}>Sesiones</div>
          </div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--text)' }}>
              {currentGroup.members.length}
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-faint)' }}>Miembros</div>
          </div>
        </div>

        {/* Miembros */}
        {currentGroup.members.length > 0 && (
          <div style={{ marginTop: 14, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {currentGroup.members.map((m, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 6,
                background: 'var(--surface-3)', borderRadius: 9999,
                padding: '3px 10px 3px 6px',
              }}>
                <div style={{
                  width: 20, height: 20, borderRadius: '50%',
                  background: GROUP_COLORS[i % GROUP_COLORS.length],
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 9, fontWeight: 800, color: '#000',
                }}>
                  {m.charAt(0).toUpperCase()}
                </div>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{m}</span>
              </div>
            ))}
          </div>
        )}

        {/* Próxima sesión */}
        {currentGroup.nextSession && (
          <div style={{
            marginTop: 14, display: 'flex', alignItems: 'center', gap: 7,
            fontSize: 11, color: 'var(--accent)',
          }}>
            <Calendar size={11} />
            Próxima sesión: <strong>{currentGroup.nextSession}</strong>
          </div>
        )}
      </div>

      {/* Historial de sesiones */}
      <div style={{
        background: 'var(--surface-2)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)', overflow: 'hidden',
      }}>
        <div style={{
          padding: '12px 16px 10px', borderBottom: '1px solid var(--border)',
          fontSize: 12, fontWeight: 700, color: 'var(--text-muted)',
        }}>
          Historial de sesiones
        </div>
        {currentGroup.sessions.length === 0 ? (
          <div style={{ padding: '24px 16px', textAlign: 'center', fontSize: 12, color: 'var(--text-faint)' }}>
            Sin sesiones registradas aún.
          </div>
        ) : (
          [...currentGroup.sessions].reverse().map(session => (
            <div key={session.id} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '10px 16px', borderBottom: '1px solid var(--border)',
              transition: 'background 100ms',
            }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface-3)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              <div style={{
                width: 6, height: 6, borderRadius: '50%',
                background: currentGroup.color, flexShrink: 0,
              }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, color: 'var(--text)', fontWeight: 500 }}>
                  {session.date}
                </div>
                {session.notes && (
                  <div style={{ fontSize: 10, color: 'var(--text-faint)', marginTop: 2 }}>
                    {session.notes}
                  </div>
                )}
              </div>
              <div style={{
                fontSize: 12, fontWeight: 700, color: currentGroup.color,
                display: 'flex', alignItems: 'center', gap: 4,
              }}>
                <Clock size={10} /> {session.duration}m
              </div>
            </div>
          ))
        )}
      </div>

      {showSession && <AddSessionModal group={currentGroup} onClose={() => setShowSession(false)} />}
    </div>
  )
}

// ── Página principal ──────────────────────────────────────────────
export default function StudyGroupsPage() {
  const studyGroups     = useAppStore(s => s.studyGroups)
  const deleteStudyGroup = useAppStore(s => s.deleteStudyGroup)
  const [showNew,      setShowNew     ] = useState(false)
  const [activeGroup,  setActiveGroup ] = useState<StudyGroup | null>(null)

  const currentGroup = activeGroup
    ? studyGroups.find(g => g.id === activeGroup.id) ?? null
    : null

  if (currentGroup) return <GroupDetail group={currentGroup} onBack={() => setActiveGroup(null)} />

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--text)', marginBottom: 4 }}>Study Groups</h1>
          <p style={{ fontSize: 13, color: 'var(--text-faint)' }}>
            Grupos de estudio, miembros y sesiones registradas.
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
          <Plus size={13} /> Nuevo grupo
        </button>
      </div>

      {studyGroups.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '60px 0', color: 'var(--text-faint)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12,
        }}>
          <Users size={32} style={{ opacity: 0.3 }} />
          <span style={{ fontSize: 13 }}>Sin grupos · crea el primero para empezar.</span>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
          gap: 12,
        }}>
          {studyGroups.map(g => {
            const total = g.sessions.reduce((a, b) => a + b.duration, 0)
            const h     = Math.floor(total / 60)
            const m     = total % 60
            return (
              <div
                key={g.id}
                onClick={() => setActiveGroup(g)}
                style={{
                  background: 'var(--surface-2)', border: '1px solid var(--border)',
                  borderTop: `3px solid ${g.color}`, borderRadius: 'var(--radius-lg)',
                  padding: '16px', cursor: 'pointer', transition: 'all 150ms',
                  position: 'relative',
                }}
                onMouseEnter={e => (e.currentTarget.style.boxShadow = 'var(--shadow-md)')}
                onMouseLeave={e => (e.currentTarget.style.boxShadow = 'none')}
              >
                <button
                  onClick={e => { e.stopPropagation(); deleteStudyGroup(g.id) }}
                  style={{
                    position: 'absolute', top: 10, right: 10,
                    color: 'var(--text-faint)', background: 'none', border: 'none',
                    cursor: 'pointer', padding: 4, display: 'flex', transition: 'color 120ms',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.color = 'var(--red)')}
                  onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-faint)')}
                >
                  <Trash2 size={12} />
                </button>

                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', marginBottom: 2 }}>
                  {g.name}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-faint)', marginBottom: 12 }}>
                  {g.subject}
                </div>

                <div style={{ display: 'flex', gap: 16, marginBottom: 10 }}>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: g.color }}>
                      {h}h {m}m
                    </div>
                    <div style={{ fontSize: 9, color: 'var(--text-faint)' }}>estudiado</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--text)' }}>
                      {g.sessions.length}
                    </div>
                    <div style={{ fontSize: 9, color: 'var(--text-faint)' }}>sesiones</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--text)' }}>
                      {g.members.length}
                    </div>
                    <div style={{ fontSize: 9, color: 'var(--text-faint)' }}>miembros</div>
                  </div>
                </div>

                {/* Avatares */}
                <div style={{ display: 'flex', gap: -4 }}>
                  {g.members.slice(0, 5).map((m_, i) => (
                    <div key={i} title={m_} style={{
                      width: 24, height: 24, borderRadius: '50%',
                      background: GROUP_COLORS[i % GROUP_COLORS.length],
                      border: '2px solid var(--surface-2)',
                      marginLeft: i > 0 ? -6 : 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 9, fontWeight: 800, color: '#000', flexShrink: 0,
                    }}>
                      {m_.charAt(0).toUpperCase()}
                    </div>
                  ))}
                  {g.members.length > 5 && (
                    <div style={{
                      width: 24, height: 24, borderRadius: '50%',
                      background: 'var(--surface-4)', border: '2px solid var(--surface-2)',
                      marginLeft: -6, display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 9, color: 'var(--text-faint)',
                    }}>
                      +{g.members.length - 5}
                    </div>
                  )}
                </div>

                {g.nextSession && (
                  <div style={{
                    marginTop: 10, fontSize: 10, color: 'var(--accent)',
                    display: 'flex', alignItems: 'center', gap: 5,
                  }}>
                    <Calendar size={9} /> {g.nextSession}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {showNew && <NewGroupModal onClose={() => setShowNew(false)} />}
    </div>
  )
}