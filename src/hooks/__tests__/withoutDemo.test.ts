import { describe, expect, it } from 'vitest'
import { withoutDemo } from '../useSync'
import { DEFAULT_TASKS } from '../../data/defaults'

describe('withoutDemo', () => {
  it('quita los datos de ejemplo y deja los del usuario', () => {
    const mine = { ...DEFAULT_TASKS[0], id: 'abc123' }
    expect(withoutDemo([...DEFAULT_TASKS, mine])).toEqual([mine])
  })
})
