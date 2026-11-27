import { beforeEach, describe, expect, it, vi } from 'vitest'

// Registro de cada query que el store construye y si llegó a ejecutarse
const calls: { table: string; ops: [string, unknown[]][]; executed: boolean }[] = []

vi.mock('../../lib/supabase', () => {
  function builder(table: string) {
    const entry = { table, ops: [] as [string, unknown[]][], executed: false }
    calls.push(entry)
    const b: Record<string, unknown> = {}
    for (const op of ['insert', 'update', 'delete', 'upsert', 'select', 'eq']) {
      b[op] = (...args: unknown[]) => {
        entry.ops.push([op, args])
        return b
      }
    }
    b.then = (ok: (v: unknown) => unknown) => {
      entry.executed = true
      return Promise.resolve({ data: null, error: null }).then(ok)
    }
    return b
  }
  return { supabase: { from: builder } }
})

const { useAppStore } = await import('../useAppStore')
const flush = () => new Promise((r) => setTimeout(r, 0))

describe('escrituras del store a Supabase', () => {
  beforeEach(() => {
    calls.length = 0
    useAppStore.setState({ userId: 'user-1', tasks: [], roadmapGoals: [], todos: [], subjectGrades: [] })
  })

  it('addTask ejecuta el insert con user_id', async () => {
    useAppStore.getState().addTask({
      name: 'Informe', subject: 'BD', due: '2026-12-01', status: 'pending', priority: 'high',
    })
    await flush()

    expect(calls).toHaveLength(1)
    expect(calls[0].table).toBe('tasks')
    expect(calls[0].executed).toBe(true)
    const [, [row]] = calls[0].ops[0] as [string, [Record<string, unknown>]]
    expect(row.user_id).toBe('user-1')
  })

  it('deleteTask filtra por id y por user_id', async () => {
    useAppStore.getState().deleteTask('t-9')
    await flush()

    expect(calls[0].executed).toBe(true)
    expect(calls[0].ops).toEqual([
      ['delete', []],
      ['eq', ['id', 't-9']],
      ['eq', ['user_id', 'user-1']],
    ])
  })

  it('updateMilestone envía columnas en snake_case', async () => {
    useAppStore.getState().updateMilestone('g1', 'm1', { dueDate: '2026-12-24' })
    await flush()

    expect(calls[0].ops[0]).toEqual(['update', [{ due_date: '2026-12-24' }]])
  })

  it('sin sesión no toca Supabase', async () => {
    useAppStore.setState({ userId: null })
    useAppStore.getState().deleteTask('t-1')
    await flush()
    expect(calls).toHaveLength(0)
  })

  it('addTodo (antes solo local) se guarda en la tabla todos', async () => {
    useAppStore.getState().addTodo('Comprar cuaderno')
    await flush()

    expect(calls[0].table).toBe('todos')
    expect(calls[0].executed).toBe(true)
    const [op, [row]] = calls[0].ops[0] as [string, [Record<string, unknown>]]
    expect(op).toBe('insert')
    expect(row).toMatchObject({ text: 'Comprar cuaderno', done: false, user_id: 'user-1' })
  })

  it('las notas de un ramo se guardan completas en subject_grades', async () => {
    useAppStore.getState().initSubjectGrades('Cálculo')
    const sg = useAppStore.getState().subjectGrades[0]
    useAppStore.getState().addGradeItem(sg.id, { name: 'Control 1', score: 5.5, maxScore: 7, weight: 20 })
    await flush()

    const last = calls[calls.length - 1]
    expect(last.table).toBe('subject_grades')
    const [op, [row]] = last.ops[0] as [string, [Record<string, unknown>]]
    expect(op).toBe('upsert')
    expect(row).toMatchObject({ id: sg.id, subject: 'Cálculo', passing_grade: 4, max_grade: 7 })
    expect(row.items).toHaveLength(1)
  })

  it('cambiar el tema guarda user_settings', async () => {
    useAppStore.getState().setBaseTheme('midnight')
    await flush()

    expect(calls[0].table).toBe('user_settings')
    const [, [row]] = calls[0].ops[0] as [string, [Record<string, unknown>]]
    expect(row).toMatchObject({ user_id: 'user-1', base_theme: 'midnight' })
  })

  it('reviewCard guarda los campos de repetición espaciada en snake_case', async () => {
    useAppStore.setState({
      flashDecks: [{ id: 'd1', name: 'Redes', subject: '', color: '', cards: [{ id: 'c1', front: 'f', back: 'b', known: false }] }],
    })
    useAppStore.getState().reviewCard('d1', 'c1', 'good')
    await flush()

    expect(calls[0].table).toBe('flash_cards')
    const [op, [patch]] = calls[0].ops[0] as [string, [Record<string, unknown>]]
    expect(op).toBe('update')
    expect(patch).toMatchObject({ known: true, interval_days: 1, reps: 1, ease: 2.5 })
    expect(typeof patch.due_date).toBe('string')
    expect(calls[0].ops.slice(1)).toEqual([['eq', ['id', 'c1']], ['eq', ['user_id', 'user-1']]])
  })
})
