import { useState } from 'react'
import { BarChart2, Plus, Trash2, Edit2, CheckCircle, XCircle } from 'lucide-react'
import Modal from '../ui/Modal'
import { Input, Button } from '../ui/FormField'
import { useAppStore } from '../../store/useAppStore'
import type { GradeItem, SubjectGrades } from '../../types'
import { currentAverage as calcAvg, semesterAverage } from '../../lib/grades'
import GradeCalculator from './GradeCalculator'


// ── Modal agregar/editar nota ─────────────────────────────────────
function GradeItemModal({ subjectId, item, onClose }: {
  subjectId: string
  item?:     GradeItem
  onClose:   () => void
}) {
  const addGradeItem    = useAppStore(s => s.addGradeItem)
  const updateGradeItem = useAppStore(s => s.updateGradeItem)

  const [form, setForm] = useState({
    name:     item?.name     ?? '',
    score:    item?.score    ?? 5.0,
    maxScore: item?.maxScore ?? 7.0,
    weight:   item?.weight   ?? 25,
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim()) return
    if (item) {
      updateGradeItem(subjectId, item.id, form)
    } else {
      addGradeItem(subjectId, form)
    }
    onClose()
  }

  const isPassing = form.score >= 4.0

  return (
    <Modal title={item ? 'Editar nota' : 'Agregar nota'} onClose={onClose} width={400}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Input
          label="Nombre"
          required
          placeholder="Ej: Tarea 1, Examen Parcial, Control…"
          value={form.name}
          onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
        />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
          <Input
            label="Nota obtenida"
            type="number"
            step="0.1"
            min="1"
            value={String(form.score)}
            onChange={e => setForm(f => ({ ...f, score: Number(e.target.value) }))}
          />
          <Input
            label="Escala máx."
            type="number"
            step="0.1"
            value={String(form.maxScore)}
            onChange={e => setForm(f => ({ ...f, maxScore: Number(e.target.value) }))}
            hint="Ej: 7.0"
          />
          <Input
            label="Ponderación %"
            type="number"
            min="1"
            max="100"
            value={String(form.weight)}
            onChange={e => setForm(f => ({ ...f, weight: Number(e.target.value) }))}
            hint="Ej: 30"
          />
        </div>

        {/* Preview */}
        <div style={{
          padding: '10px 12px', background: 'var(--surface-3)',
          borderRadius: 'var(--radius-md)', border: '1px solid var(--border-2)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            {form.name || 'Evaluación'} · Peso: {form.weight}%
          </span>
          <span style={{
            fontSize: 16, fontWeight: 800,
            color: isPassing ? 'var(--accent)' : 'var(--red)',
          }}>
            {form.score.toFixed(1)} / {form.maxScore.toFixed(1)}
          </span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 4 }}>
          <Button variant="ghost" type="button" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" type="submit">
            {item ? 'Guardar cambios' : 'Agregar nota'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

// ── Panel de un ramo ──────────────────────────────────────────────
function SubjectPanel({ sg }: { sg: SubjectGrades }) {
  const deleteGradeItem     = useAppStore(s => s.deleteGradeItem)
  const deleteSubjectGrades = useAppStore(s => s.deleteSubjectGrades)

  const [showAdd,  setShowAdd ] = useState(false)
  const [editItem, setEditItem] = useState<GradeItem | null>(null)

  const avg         = calcAvg(sg.items)
  const totalWeight = sg.items.reduce((a, b) => a + b.weight, 0)
  const passing     = avg !== null && avg >= sg.passingGrade
  const pct         = avg !== null
    ? Math.min(((avg - 1) / (sg.maxGrade - 1)) * 100, 100)
    : 0

  return (
    <div style={{
      background: 'var(--surface-2)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        padding: '14px 16px 12px',
        borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: 8,
      }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>
            {sg.subject}
          </div>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10, marginTop: 4, flexWrap: 'wrap',
          }}>
            {avg !== null ? (
              <>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 4,
                  fontSize: 11,
                  color: passing ? '#84cc16' : 'var(--red)',
                }}>
                  {passing ? <CheckCircle size={11} /> : <XCircle size={11} />}
                  <span style={{ fontWeight: 700 }}>Promedio: {avg.toFixed(1)}</span>
                </div>
                <span style={{ fontSize: 10, color: 'var(--text-faint)' }}>
                  {totalWeight >= 100
                    ? (passing ? '✓ Aprobado' : '✗ Reprobado')
                    : (passing ? 'Aprobando' : 'En riesgo')} · Pase: {sg.passingGrade.toFixed(1)}
                </span>
                <span style={{ fontSize: 10, color: 'var(--text-faint)' }}>
                  Pond. total: {totalWeight}%
                  {totalWeight !== 100 && (
                    <span style={{ color: 'var(--amber)', marginLeft: 4 }}>
                      ({totalWeight < 100 ? `faltan ${100 - totalWeight}%` : `excede ${totalWeight - 100}%`})
                    </span>
                  )}
                </span>
              </>
            ) : (
              <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>
                Sin notas registradas
              </span>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <button
            onClick={() => setShowAdd(true)}
            style={{
              display: 'flex', alignItems: 'center', gap: 5,
              fontSize: 11, fontWeight: 600,
              padding: '5px 10px', borderRadius: 'var(--radius-sm)',
              background: 'var(--accent-glow)', color: 'var(--accent)',
              border: '1px solid var(--accent-dim)',
              cursor: 'pointer', fontFamily: 'inherit',
            }}
          >
            <Plus size={11} /> Nota
          </button>
          <button
            onClick={() => deleteSubjectGrades(sg.id)}
            style={{
              padding: 5, borderRadius: 'var(--radius-sm)',
              background: 'none', border: '1px solid var(--border)',
              color: 'var(--text-faint)', cursor: 'pointer',
              transition: 'all 120ms', display: 'flex',
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLElement).style.color = 'var(--red)'
              ;(e.currentTarget as HTMLElement).style.borderColor = 'rgba(248,113,113,0.4)'
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLElement).style.color = 'var(--text-faint)'
              ;(e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'
            }}
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      {/* Barra de promedio */}
      {avg !== null && (
        <div style={{ padding: '10px 16px 4px', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ flex: 1, height: 6, background: 'var(--surface-4)', borderRadius: 9999, position: 'relative' }}>
            {/* Marca de aprobación */}
            <div style={{
              position: 'absolute',
              left: `${((sg.passingGrade - 1) / (sg.maxGrade - 1)) * 100}%`,
              top: -2, bottom: -2, width: 2,
              background: 'var(--border-2)', borderRadius: 9999,
            }} />
            <div style={{
              height: '100%', borderRadius: 9999,
              width: `${pct}%`,
              background: passing ? '#84cc16' : 'var(--red)',
              transition: 'width 0.5s ease',
            }} />
          </div>
          <span style={{ fontSize: 10, color: 'var(--text-faint)', flexShrink: 0 }}>
            {sg.passingGrade.toFixed(1)} / {sg.maxGrade.toFixed(1)}
          </span>
        </div>
      )}

      {sg.items.length > 0 && <GradeCalculator sg={sg} />}

      {/* Tabla de notas */}
      {sg.items.length > 0 ? (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 4 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Evaluación', 'Nota', 'Escala', 'Peso', ''].map((h, i) => (
                  <th key={i} style={{
                    padding: '6px 12px',
                    textAlign: i > 0 && i < 4 ? 'center' : 'left',
                    fontSize: 9, fontWeight: 700,
                    textTransform: 'uppercase', letterSpacing: '0.07em',
                    color: 'var(--text-faint)',
                  }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sg.items.map(item => {
                const itemPassing = item.score >= sg.passingGrade
                return (
                  <tr
                    key={item.id}
                    style={{ borderBottom: '1px solid var(--border)' }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface-3)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    <td style={{ padding: '8px 12px', fontSize: 12, color: 'var(--text)', fontWeight: 500 }}>
                      {item.name}
                    </td>
                    <td style={{ padding: '8px 12px', textAlign: 'center' }}>
                      <span style={{
                        fontSize: 14, fontWeight: 800,
                        color: itemPassing ? '#84cc16' : 'var(--red)',
                        fontVariantNumeric: 'tabular-nums',
                      }}>
                        {item.score.toFixed(1)}
                      </span>
                    </td>
                    <td style={{
                      padding: '8px 12px', textAlign: 'center',
                      fontSize: 11, color: 'var(--text-faint)',
                      fontVariantNumeric: 'tabular-nums',
                    }}>
                      {item.maxScore.toFixed(1)}
                    </td>
                    <td style={{ padding: '8px 12px', textAlign: 'center' }}>
                      <span style={{
                        fontSize: 10, fontWeight: 700,
                        padding: '2px 7px', borderRadius: 9999,
                        background: 'var(--surface-4)', color: 'var(--text-muted)',
                      }}>
                        {item.weight}%
                      </span>
                    </td>
                    <td style={{ padding: '8px 8px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                        <button
                          onClick={() => setEditItem(item)}
                          style={{
                            padding: 4, background: 'none', border: 'none',
                            cursor: 'pointer', color: 'var(--text-faint)',
                            transition: 'color 120ms', display: 'flex',
                          }}
                          onMouseEnter={e => (e.currentTarget.style.color = 'var(--accent)')}
                          onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-faint)')}
                        >
                          <Edit2 size={12} />
                        </button>
                        <button
                          onClick={() => deleteGradeItem(sg.id, item.id)}
                          style={{
                            padding: 4, background: 'none', border: 'none',
                            cursor: 'pointer', color: 'var(--text-faint)',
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
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ padding: '20px 16px', textAlign: 'center', fontSize: 12, color: 'var(--text-faint)' }}>
          Sin notas aún · haz clic en "+ Nota" para agregar la primera.
        </div>
      )}

      {showAdd  && <GradeItemModal subjectId={sg.id} onClose={() => setShowAdd(false)} />}
      {editItem && <GradeItemModal subjectId={sg.id} item={editItem} onClose={() => setEditItem(null)} />}
    </div>
  )
}

// ── Componente principal ──────────────────────────────────────────
export default function GradeTracker() {
  const courses           = useAppStore(s => s.courses)
  const subjectGrades     = useAppStore(s => s.subjectGrades)
  const initSubjectGrades = useAppStore(s => s.initSubjectGrades)

  const untracked = courses.filter(
    c => !subjectGrades.find(sg => sg.subject === c.name)
  )
  const semester = semesterAverage(subjectGrades)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* Resumen del semestre */}
      {semester.average !== null && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap',
          padding: '14px 16px', borderRadius: 'var(--radius-lg)',
          background: 'var(--surface-2)', border: '1px solid var(--border)',
        }}>
          <div>
            <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--text-faint)' }}>
              Promedio del semestre
            </div>
            <div style={{
              fontSize: 26, fontWeight: 800, fontVariantNumeric: 'tabular-nums',
              color: semester.atRisk ? 'var(--amber)' : 'var(--accent)',
            }}>
              {semester.average.toFixed(2)}
            </div>
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', gap: 14 }}>
            <span><strong style={{ color: 'var(--accent)' }}>{semester.passing}</strong> aprobando</span>
            <span><strong style={{ color: semester.atRisk ? 'var(--red)' : 'var(--text-faint)' }}>{semester.atRisk}</strong> en riesgo</span>
          </div>
        </div>
      )}

      {/* Sin ramos */}
      {courses.length === 0 && (
        <div style={{
          textAlign: 'center', padding: '40px 0',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
          color: 'var(--text-faint)',
        }}>
          <BarChart2 size={28} style={{ opacity: 0.3 }} />
          <span style={{ fontSize: 13 }}>
            Agrega ramos en la sección Courses para usar el Grade Tracker.
          </span>
        </div>
      )}

      {/* Activar tracking para ramos sin notas */}
      {untracked.length > 0 && (
        <div style={{
          background: 'var(--surface-2)',
          border: '1px dashed var(--border-2)',
          borderRadius: 'var(--radius-lg)',
          padding: '14px 16px',
        }}>
          <div style={{
            fontSize: 11, fontWeight: 700,
            color: 'var(--text-muted)', marginBottom: 10,
          }}>
            Activar seguimiento de notas:
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
            {untracked.map(c => (
              <button
                key={c.id}
                onClick={() => initSubjectGrades(c.name)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 5,
                  fontSize: 11, fontWeight: 600,
                  padding: '5px 12px', borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-2)', background: 'var(--surface-3)',
                  color: 'var(--text-muted)', cursor: 'pointer',
                  fontFamily: 'inherit', transition: 'all 120ms',
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.color = 'var(--accent)'
                  ;(e.currentTarget as HTMLElement).style.borderColor = 'var(--accent-dim)'
                  ;(e.currentTarget as HTMLElement).style.background = 'var(--accent-glow)'
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.color = 'var(--text-muted)'
                  ;(e.currentTarget as HTMLElement).style.borderColor = 'var(--border-2)'
                  ;(e.currentTarget as HTMLElement).style.background = 'var(--surface-3)'
                }}
              >
                <Plus size={11} /> {c.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Todos los ramos con notas activas */}
      {subjectGrades.map(sg => (
        <SubjectPanel key={sg.id} sg={sg} />
      ))}
    </div>
  )
}