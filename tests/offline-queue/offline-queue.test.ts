import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  drainOfflineMutations,
  enqueueMutation,
  getPendingInserts,
  isOfflineError,
} from '../../lib/offline-queue'

describe('offline mutation queue', () => {
  let storage: Map<string, string>
  let id: number

  beforeEach(() => {
    storage = new Map()
    id = 0
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (key: string) => storage.get(key) ?? null,
        setItem: (key: string, value: string) => storage.set(key, value),
      },
      dispatchEvent: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })
    vi.stubGlobal('crypto', { randomUUID: () => `offline-${++id}` })
    vi.stubGlobal('CustomEvent', class CustomEvent {})
    vi.stubGlobal('navigator', { onLine: true })
  })

  it('returns pending inserts only for the requested table, user, and farm', () => {
    enqueueMutation({
      table: 'income',
      operation: 'insert',
      payload: { id: 'income-1', user_id: 'user-1', farm_id: 'farm-1' },
    })
    enqueueMutation({
      table: 'income',
      operation: 'insert',
      payload: { id: 'income-2', user_id: 'user-1', farm_id: 'farm-2' },
    })
    enqueueMutation({
      table: 'tasks',
      operation: 'insert',
      payload: { id: 'task-1', user_id: 'user-1', farm_id: 'farm-1' },
    })

    expect(getPendingInserts('income', 'user-1', 'farm-1')).toEqual([
      { id: 'income-1', user_id: 'user-1', farm_id: 'farm-1' },
    ])
  })

  it('syncs matching mutations and preserves other farms and failed writes', async () => {
    enqueueMutation({
      table: 'income',
      operation: 'insert',
      payload: { id: 'income-1', user_id: 'user-1', farm_id: 'farm-1' },
    })
    enqueueMutation({
      table: 'income',
      operation: 'insert',
      payload: { id: 'income-2', user_id: 'user-1', farm_id: 'farm-2' },
    })

    const result = await drainOfflineMutations(async () => {
      throw new Error('Temporary sync failure')
    }, (mutation) => mutation.payload.farm_id === 'farm-1')

    expect(result).toEqual({ synced: 0, remaining: 2 })
    expect(getPendingInserts('income', 'user-1', ['farm-1', 'farm-2'])).toHaveLength(2)
  })

  it('removes only successfully synced mutations selected by the caller', async () => {
    enqueueMutation({
      table: 'income',
      operation: 'insert',
      payload: { id: 'income-1', user_id: 'user-1', farm_id: 'farm-1' },
    })
    enqueueMutation({
      table: 'tasks',
      operation: 'insert',
      payload: { id: 'task-1', user_id: 'user-1', farm_id: 'farm-1' },
    })

    const result = await drainOfflineMutations(async () => undefined, (mutation) => (
      mutation.table === 'income'
    ))

    expect(result).toEqual({ synced: 1, remaining: 1 })
    expect(getPendingInserts('income', 'user-1', 'farm-1')).toEqual([])
  })

  it('recognizes offline state and fetch-related errors', () => {
    expect(isOfflineError(new Error('Failed to save record'))).toBe(false)
    expect(isOfflineError(new TypeError('Failed to fetch'))).toBe(true)

    vi.stubGlobal('navigator', { onLine: false })
    expect(isOfflineError(new Error('Request rejected'))).toBe(true)
  })

  it('preserves mutations queued while a sync is in progress', async () => {
    enqueueMutation({
      table: 'income',
      operation: 'insert',
      payload: { id: 'income-1', user_id: 'user-1', farm_id: 'farm-1' },
    })

    const result = await drainOfflineMutations(async () => {
      enqueueMutation({
        table: 'tasks',
        operation: 'insert',
        payload: { id: 'task-1', user_id: 'user-1', farm_id: 'farm-1' },
      })
    })

    expect(result).toEqual({ synced: 1, remaining: 1 })
    expect(getPendingInserts('tasks', 'user-1', 'farm-1')).toEqual([
      { id: 'task-1', user_id: 'user-1', farm_id: 'farm-1' },
    ])
  })
})
