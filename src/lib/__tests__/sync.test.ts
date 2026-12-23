import { describe, expect, it, vi } from 'vitest'
import { onSyncError, syncDB } from '../sync'

type Result = { error: { message: string } | null }

// Imita un builder de supabase-js: no hace nada hasta que se llama a then()
function lazyQuery(result: Result) {
  const run = vi.fn(() => Promise.resolve(result))
  const query: PromiseLike<Result> = {
    then: (ok, fail) => run().then(ok, fail),
  }
  return { query, run }
}

const flush = () => new Promise((r) => setTimeout(r, 0))

describe('syncDB', () => {
  it('ejecuta la query perezosa', async () => {
    const { query, run } = lazyQuery({ error: null })
    syncDB('tasks.insert', query)
    await flush()
    expect(run).toHaveBeenCalledTimes(1)
  })

  it('notifica a los listeners cuando Supabase devuelve error', async () => {
    const listener = vi.fn()
    const off = onSyncError(listener)
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const { query } = lazyQuery({ error: { message: 'RLS violation' } })

    syncDB('tasks.insert', query)
    await flush()

    expect(listener).toHaveBeenCalledWith('tasks.insert', 'RLS violation')
    off()
  })

  it('notifica cuando la promesa se rechaza (sin red)', async () => {
    const listener = vi.fn()
    const off = onSyncError(listener)
    vi.spyOn(console, 'error').mockImplementation(() => {})

    syncDB('tasks.delete', Promise.reject(new Error('Failed to fetch')))
    await flush()

    expect(listener).toHaveBeenCalledWith('tasks.delete', 'Failed to fetch')
    off()
  })
})
