'use client'

export type OfflineMutation = {
  id: string
  createdAt: string
  table: string
  operation: 'insert' | 'update' | 'delete'
  payload: Record<string, unknown>
}

const STORAGE_KEY = 'rootbase-offline-mutations'
const QUEUE_EVENT = 'rootbase-offline-queue-changed'
const ENQUEUED_EVENT = 'rootbase-offline-mutation-enqueued'
const CACHE_PREFIX = 'rootbase-offline-cache'

export function getOfflineCacheKey(table: string, userId: string, farmIds: string | string[]) {
  const ids = (Array.isArray(farmIds) ? farmIds : [farmIds]).slice().sort()
  return `${CACHE_PREFIX}:${table}:${userId}:${ids.join(',')}`
}

export function readCachedRecords<T>(key: string): T[] | null {
  try {
    const value = window.localStorage.getItem(key)
    if (!value) return null
    const parsed: unknown = JSON.parse(value)
    return Array.isArray(parsed) ? parsed as T[] : null
  } catch {
    return null
  }
}

export function writeCachedRecords<T>(key: string, records: T[]) {
  window.localStorage.setItem(key, JSON.stringify(records))
}

export function mergePendingRecords<T extends { id: string }>(
  records: T[],
  pendingRecords: T[],
): T[] {
  const existingIds = new Set(records.map((record) => record.id))
  return [
    ...pendingRecords.filter((record) => !existingIds.has(record.id)),
    ...records,
  ]
}

export function isOfflineError(error: unknown) {
  if (!navigator.onLine) return true
  if (!(error instanceof Error)) return false

  return error instanceof TypeError
    || /failed to fetch|fetch failed|network error|network request failed|load failed/i.test(error.message)
}

export function getPendingInserts<T extends Record<string, unknown>>(
  table: string,
  userId: string,
  farmIds: string | string[],
): T[] {
  const allowedFarmIds = new Set(Array.isArray(farmIds) ? farmIds : [farmIds])
  return readQueue()
    .filter((mutation) => {
      const payload = mutation.payload
      return mutation.table === table
        && mutation.operation === 'insert'
        && payload.user_id === userId
        && typeof payload.farm_id === 'string'
        && typeof payload.id === 'string'
        && allowedFarmIds.has(payload.farm_id)
    })
    .map((mutation) => mutation.payload as T)
}

function readQueue(): OfflineMutation[] {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY)
    if (!value) return []
    const parsed: unknown = JSON.parse(value)
    return Array.isArray(parsed) ? parsed as OfflineMutation[] : []
  } catch {
    return []
  }
}

function writeQueue(queue: OfflineMutation[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(queue))
  window.dispatchEvent(new CustomEvent(QUEUE_EVENT))
}

export function getPendingMutationCount() {
  return readQueue().length
}

export function subscribeToQueueChanges(listener: () => void) {
  window.addEventListener(QUEUE_EVENT, listener)
  return () => window.removeEventListener(QUEUE_EVENT, listener)
}

export function subscribeToNewMutations(listener: () => void) {
  window.addEventListener(ENQUEUED_EVENT, listener)
  return () => window.removeEventListener(ENQUEUED_EVENT, listener)
}

export function enqueueMutation(mutation: Omit<OfflineMutation, 'id' | 'createdAt'>) {
  const queuedMutation: OfflineMutation = {
    ...mutation,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  }
  writeQueue([...readQueue(), queuedMutation])
  window.dispatchEvent(new CustomEvent(ENQUEUED_EVENT))
  return queuedMutation
}

export async function drainOfflineMutations(
  executor: (mutation: OfflineMutation) => Promise<void>,
  shouldProcess: (mutation: OfflineMutation) => boolean = () => true,
  onError: (error: unknown, mutation: OfflineMutation) => void = (error, mutation) => {
    console.error(`Offline ${mutation.table} sync failed:`, error)
  },
) {
  const queue = readQueue()
  const initialIds = new Set(queue.map((mutation) => mutation.id))
  const remaining: OfflineMutation[] = []

  for (const mutation of queue) {
    if (!shouldProcess(mutation)) {
      remaining.push(mutation)
      continue
    }

    try {
      await executor(mutation)
    } catch (error) {
      onError(error, mutation)
      remaining.push(mutation)
    }
  }

  const newlyQueued = readQueue().filter((mutation) => !initialIds.has(mutation.id))
  const nextQueue = [...remaining, ...newlyQueued]
  writeQueue(nextQueue)
  return { synced: queue.length - remaining.length, remaining: nextQueue.length }
}