'use client'

import { useEffect, useState } from 'react'
import { CloudOff, CloudUpload, Wifi } from 'lucide-react'
import { Database } from '@/lib/database.types'
import { createClient } from '@/lib/supabase/client'
import {
  drainOfflineMutations,
  getPendingMutationCount,
  subscribeToNewMutations,
  subscribeToQueueChanges,
} from '@/lib/offline-queue'

export default function OfflineStatus() {
  const [isOnline, setIsOnline] = useState(true)
  const [pendingCount, setPendingCount] = useState(0)

  useEffect(() => {
    let active = true
    let syncing = false
    let rerunRequested = false
    const supabase = createClient()

    const updateStatus = () => {
      setIsOnline(navigator.onLine)
      setPendingCount(getPendingMutationCount())
    }

    const syncPendingMutations = async () => {
      if (!navigator.onLine || syncing) return
      syncing = true

      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession()
        if (sessionError) throw sessionError
        if (!session?.user) return

        const userId = session.user.id
        await drainOfflineMutations(async (mutation) => {
          let error
          switch (mutation.table) {
            case 'tasks': {
              const { error: syncError } = await supabase
                .from('tasks')
                .upsert(
                  mutation.payload as Database['public']['Tables']['tasks']['Insert'],
                  { onConflict: 'id', ignoreDuplicates: true },
                )
              error = syncError
              break
            }
            case 'crops': {
              const { error: syncError } = await supabase
                .from('crops')
                .upsert(
                  mutation.payload as Database['public']['Tables']['crops']['Insert'],
                  { onConflict: 'id', ignoreDuplicates: true },
                )
              error = syncError
              break
            }
            case 'income': {
              const { error: syncError } = await supabase
                .from('income')
                .upsert(
                  mutation.payload as Database['public']['Tables']['income']['Insert'],
                  { onConflict: 'id', ignoreDuplicates: true },
                )
              error = syncError
              break
            }
            case 'expenses': {
              const { error: syncError } = await supabase
                .from('expenses')
                .upsert(
                  mutation.payload as Database['public']['Tables']['expenses']['Insert'],
                  { onConflict: 'id', ignoreDuplicates: true },
                )
              error = syncError
              break
            }
            case 'inventory_items': {
              const { error: syncError } = await supabase
                .from('inventory_items')
                .upsert(
                  mutation.payload as Database['public']['Tables']['inventory_items']['Insert'],
                  { onConflict: 'id', ignoreDuplicates: true },
                )
              error = syncError
              break
            }
            default:
              throw new Error(`Unsupported offline table: ${mutation.table}`)
          }

          if (error) throw error
        }, (mutation) => (
          mutation.operation === 'insert'
          && mutation.payload.user_id === userId
          && ['tasks', 'crops', 'income', 'expenses', 'inventory_items'].includes(mutation.table)
        ))
      } catch (error) {
        console.error('Failed to sync offline records:', error)
      } finally {
        syncing = false
        if (active) {
          updateStatus()
          if (rerunRequested && navigator.onLine) {
            rerunRequested = false
            queueMicrotask(() => void syncPendingMutations())
          }
        }
      }
    }

    const handleNewMutation = () => {
      updateStatus()
      if (syncing) {
        rerunRequested = true
        return
      }
      void syncPendingMutations()
    }

    updateStatus()
    window.addEventListener('online', syncPendingMutations)
    window.addEventListener('offline', updateStatus)
    const unsubscribeQueue = subscribeToQueueChanges(updateStatus)
    const unsubscribeEnqueued = subscribeToNewMutations(handleNewMutation)
    void syncPendingMutations()

    return () => {
      active = false
      window.removeEventListener('online', syncPendingMutations)
      window.removeEventListener('offline', updateStatus)
      unsubscribeQueue()
      unsubscribeEnqueued()
    }
  }, [])

  if (isOnline && pendingCount === 0) return null

  return (
    <div
      className={`fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full px-3 py-2 text-xs font-medium shadow-lg ${
        isOnline ? 'bg-[#FFF3CD] text-[#856404]' : 'bg-[#1B4332] text-white'
      }`}
      role="status"
      aria-live="polite"
    >
      {isOnline ? <CloudUpload size={14} /> : <CloudOff size={14} />}
      <span>
        {isOnline
          ? `Syncing ${pendingCount} pending ${pendingCount === 1 ? 'change' : 'changes'}`
          : 'Offline mode'}
      </span>
      {isOnline ? <Wifi size={13} /> : null}
    </div>
  )
}
