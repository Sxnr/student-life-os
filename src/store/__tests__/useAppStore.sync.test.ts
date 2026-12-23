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
    useAppStore.setState({ userId: 'user-1', tasks: [], roadmapGoals: [] })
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
})
