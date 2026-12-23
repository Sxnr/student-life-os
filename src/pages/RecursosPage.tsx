import { useState } from 'react'
import { Plus, Trash2, Star, ExternalLink, Filter } from 'lucide-react'
import Modal from '../components/ui/Modal'
import { Input, Button } from '../components/ui/FormField'
import { useAppStore } from '../store/useAppStore'
import type { ResourceType } from '../types'
import { normalizeUrl } from '../lib/resources'

const TYPE_ICONS: Record<ResourceType, string> = {
  video:   '▶',
  article: '📄',
  book:    '📚',
  doc:     '📝',
  tool:    '🔧',
  other:   '🔗',
}

const TYPE_COLORS: Record<ResourceType, string> = {
  video:   '#f87171',
  article: '#60a5fa',
  book:    '#a78bfa',
  doc:     '#34d399',
  tool:    '#fbbf24',
  other:   '#94a3b8',
}

const TYPES: ResourceType[] = ['video', 'article', 'book', 'doc', 'tool', 'other']

function AddResourceModal({ onClose }: { onClose: () => void }) {
  const addResource = useAppStore(s => s.addResource)
  const courses     = useAppStore(s => s.courses)
  const [form, setForm] = useState({
    title:   '',
    url:     '',
    type:    'article' as ResourceType,
    subject: courses[0]?.name ?? 'General',
    notes:   '',
    starred: false,
  })
  const [urlError, setUrlError] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.title.trim()) return
    const url = normalizeUrl(form.url)
    if (!url) {
      setUrlError('Ese link no parece válido. Ejemplo: https://react.dev')
      return
    }
    addResource({ ...form, url })
    onClose()
  }

  return (
    <Modal title="Agregar recurso" onClose={onClose} width={440}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Input label="Título" required placeholder="Ej: Introducción a SQL — YouTube" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
        <Input label="URL" required placeholder="https://..." value={form.url} inputMode="url" onChange={e => { setForm(f => ({ ...f, url: e.target.value })); setUrlError('') }} />
        {urlError && <p role="alert" style={{ fontSize: 12, color: 'var(--red)', marginTop: -8 }}>{urlError}</p>}

        <div>
          <div style={{ fontSize: 11, color: 'var(--text-faint)', marginBottom: 6, fontWeight: 600 }}>Tipo</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
            {TYPES.map(t => (
              <button key={t} type="button" onClick={() => setForm(f => ({ ...f, type: t }))} style={{
                fontSize: 11, padding: '3px 10px', borderRadius: 'var(--radius-sm)',
                fontFamily: 'inherit', cursor: 'pointer', transition: 'all 120ms',
                border: form.type === t ? `1px solid ${TYPE_COLORS[t]}` : '1px solid var(--border-2)',
                background: form.type === t ? `${TYPE_COLORS[t]}18` : 'var(--surface-3)',
                color: form.type === t ? TYPE_COLORS[t] : 'var(--text-muted)',
              }}>
                {TYPE_ICONS[t]} {t}
              </button>
            ))}
          </div>
        </div>

        {courses.length > 0 && (
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-faint)', marginBottom: 6, fontWeight: 600 }}>Ramo</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
              <button type="button" onClick={() => setForm(f => ({ ...f, subject: 'General' }))} style={{
                fontSize: 11, padding: '3px 10px', borderRadius: 'var(--radius-sm)',
                fontFamily: 'inherit', cursor: 'pointer',
                border: form.subject === 'General' ? '1px solid var(--accent-dim)' : '1px solid var(--border-2)',
                background: form.subject === 'General' ? 'var(--accent-glow)' : 'var(--surface-3)',
                color: form.subject === 'General' ? 'var(--accent)' : 'var(--text-muted)',
              }}>General</button>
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

        <Input label="Notas (opcional)" placeholder="Ej: Capítulo 3 muy útil" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 4 }}>
          <Button variant="ghost" type="button" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" type="submit">Guardar recurso</Button>
        </div>
      </form>
    </Modal>
  )
}

export default function RecursosPage() {
  const resources      = useAppStore(s => s.resources)
  const deleteResource = useAppStore(s => s.deleteResource)
  const toggleStarred  = useAppStore(s => s.toggleStarred)
  const courses        = useAppStore(s => s.courses)

  const [showAdd,      setShowAdd     ] = useState(false)
  const [filterType,   setFilterType  ] = useState<ResourceType | 'all'>('all')
  const [filterSubject, setFilterSubject] = useState('all')
  const [showStarred,  setShowStarred ] = useState(false)

  const subjects = ['all', 'General', ...courses.map(c => c.name)]

  const filtered = resources.filter(r => {
    if (showStarred && !r.starred) return false
    if (filterType !== 'all' && r.type !== filterType) return false
    if (filterSubject !== 'all' && r.subject !== filterSubject) return false
    return true
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--text)', marginBottom: 4 }}>Recursos</h1>
          <p style={{ fontSize: 13, color: 'var(--text-faint)' }}>
            Links, videos, libros y materiales de estudio.
          </p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            fontSize: 12, fontWeight: 700, padding: '8px 16px',
            borderRadius: 'var(--radius-md)', fontFamily: 'inherit',
            background: 'var(--accent-glow)', color: 'var(--accent)',
            border: '1px solid var(--accent-dim)', cursor: 'pointer',
          }}
        >
          <Plus size={13} /> Agregar recurso
        </button>
      </div>

      {/* Filtros */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <Filter size={12} style={{ color: 'var(--text-faint)' }} />

        {/* Tipo */}
        <div style={{ display: 'flex', gap: 4 }}>
          {(['all', ...TYPES] as const).map(t => (
            <button key={t} onClick={() => setFilterType(t)} style={{
              fontSize: 10, padding: '3px 9px', borderRadius: 'var(--radius-sm)',
              fontFamily: 'inherit', cursor: 'pointer', transition: 'all 120ms',
              border: filterType === t ? '1px solid var(--accent-dim)' : '1px solid var(--border)',
              background: filterType === t ? 'var(--accent-glow)' : 'transparent',
              color: filterType === t ? 'var(--accent)' : 'var(--text-faint)',
            }}>
              {t === 'all' ? 'Todo' : `${TYPE_ICONS[t]} ${t}`}
            </button>
          ))}
        </div>

        <div style={{ width: 1, height: 16, background: 'var(--border)' }} />

        {/* Estrellas */}
        <button onClick={() => setShowStarred(s => !s)} style={{
          display: 'flex', alignItems: 'center', gap: 5,
          fontSize: 10, padding: '3px 9px', borderRadius: 'var(--radius-sm)',
          fontFamily: 'inherit', cursor: 'pointer', transition: 'all 120ms',
          border: showStarred ? '1px solid #fbbf24' : '1px solid var(--border)',
          background: showStarred ? 'rgba(251,191,36,0.1)' : 'transparent',
          color: showStarred ? '#fbbf24' : 'var(--text-faint)',
        }}>
          <Star size={10} /> Destacados
        </button>
      </div>

      {/* Filtro por ramo */}
      {subjects.length > 2 && (
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
          {subjects.map(s => (
            <button key={s} onClick={() => setFilterSubject(s)} style={{
              fontSize: 10, padding: '3px 10px', borderRadius: 9999,
              fontFamily: 'inherit', cursor: 'pointer', transition: 'all 120ms',
              border: filterSubject === s ? '1px solid var(--accent-dim)' : '1px solid var(--border)',
              background: filterSubject === s ? 'var(--accent-glow)' : 'transparent',
              color: filterSubject === s ? 'var(--accent)' : 'var(--text-faint)',
            }}>
              {s === 'all' ? 'Todos los ramos' : s}
            </button>
          ))}
        </div>
      )}

      {/* Lista */}
      {filtered.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '60px 0', color: 'var(--text-faint)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
        }}>
          <span style={{ fontSize: 28, opacity: 0.4 }}>🔗</span>
          <span style={{ fontSize: 13 }}>
            {resources.length === 0 ? 'Sin recursos · agrega el primero.' : 'Sin resultados con estos filtros.'}
          </span>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {filtered.map(r => (
            <div
              key={r.id}
              style={{
                display: 'flex', alignItems: 'center', gap: 12,
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)', padding: '10px 14px',
                transition: 'background 120ms',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface-3)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'var(--surface-2)')}
            >
              {/* Tipo badge */}
              <div style={{
                width: 32, height: 32, borderRadius: 'var(--radius-sm)',
                background: `${TYPE_COLORS[r.type]}18`,
                border: `1px solid ${TYPE_COLORS[r.type]}44`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 14, flexShrink: 0,
              }}>
                {TYPE_ICONS[r.type]}
              </div>

              {/* Contenido */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                  <span style={{
                    fontSize: 13, fontWeight: 600, color: 'var(--text)',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>
                    {r.title}
                  </span>
                  <span style={{
                    fontSize: 9, fontWeight: 700, padding: '1px 6px', borderRadius: 9999,
                    background: `${TYPE_COLORS[r.type]}18`, color: TYPE_COLORS[r.type],
                    flexShrink: 0,
                  }}>
                    {r.type}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 10, fontSize: 10, color: 'var(--text-faint)' }}>
                  <span>{r.subject}</span>
                  {r.notes && <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>· {r.notes}</span>}
                </div>
              </div>

              {/* Acciones */}
              <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                <button
                  onClick={() => toggleStarred(r.id)}
                  style={{
                    padding: 5, background: 'none', border: 'none',
                    cursor: 'pointer', display: 'flex', transition: 'color 120ms',
                    color: r.starred ? '#fbbf24' : 'var(--text-faint)',
                  }}
                >
                  <Star size={13} fill={r.starred ? '#fbbf24' : 'none'} />
                </button>
                {normalizeUrl(r.url) && <a
                  href={normalizeUrl(r.url) ?? undefined} target="_blank" rel="noopener noreferrer"
                  aria-label={`Abrir ${r.title}`}
                  style={{
                    padding: 5, display: 'flex', color: 'var(--text-faint)',
                    transition: 'color 120ms', textDecoration: 'none',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.color = 'var(--accent)')}
                  onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-faint)')}
                >
                  <ExternalLink size={13} />
                </a>}
                <button
                  onClick={() => deleteResource(r.id)}
                  style={{
                    padding: 5, background: 'none', border: 'none',
                    cursor: 'pointer', display: 'flex', transition: 'color 120ms',
                    color: 'var(--text-faint)',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.color = 'var(--red)')}
                  onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-faint)')}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAdd && <AddResourceModal onClose={() => setShowAdd(false)} />}
    </div>
  )
}