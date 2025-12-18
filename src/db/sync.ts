import { getDB } from './indexeddb'
import { supabase, isSupabaseConfigured } from './supabase'
import { SyncAction } from '@/types'
import { v4 as uuidv4 } from 'uuid'

/**
 * Add action to sync queue
 */
export async function addToSyncQueue(
  type: SyncAction['type'],
  data: unknown
): Promise<void> {
  const db = await getDB()
  const action: SyncAction = {
    id: uuidv4(),
    type,
    data,
    createdAt: Date.now(),
    synced: false,
  }
  await db.add('syncQueue', action)
}

/**
 * Process sync queue when online
 */
export async function processSyncQueue(): Promise<void> {
  if (!isSupabaseConfigured()) {
    console.log('Supabase not configured, skipping sync')
    return
  }

  const db = await getDB()
  const actions = await db.getAllFromIndex('syncQueue', 'by-synced', 0)

  for (const action of actions) {
    try {
      await syncActionToSupabase(action)
      action.synced = true
      await db.put('syncQueue', action)
    } catch (error) {
      console.error('Failed to sync action:', action.id, error)
    }
  }
}

/**
 * Sync individual action to Supabase
 */
async function syncActionToSupabase(action: SyncAction): Promise<void> {
  switch (action.type) {
    case 'vote':
      await syncVote(action.data)
      break
    case 'proposal':
      await syncProposal(action.data)
      break
    case 'user_add':
      await syncUserAdd(action.data)
      break
    case 'behavior_add':
      await syncBehaviorAdd(action.data)
      break
  }
}

async function syncVote(data: unknown): Promise<void> {
  // Implementation depends on your Supabase schema
  console.log('Syncing vote:', data)
}

async function syncProposal(data: unknown): Promise<void> {
  console.log('Syncing proposal:', data)
}

async function syncUserAdd(data: unknown): Promise<void> {
  console.log('Syncing user add:', data)
}

async function syncBehaviorAdd(data: unknown): Promise<void> {
  console.log('Syncing behavior add:', data)
}

/**
 * Pull latest data from Supabase
 */
export async function pullFromSupabase(): Promise<void> {
  if (!isSupabaseConfigured()) {
    return
  }

  const db = await getDB()

  // Pull users
  const { data: users } = await supabase.from('users').select('*')
  if (users) {
    const tx = db.transaction('users', 'readwrite')
    for (const user of users) {
      await tx.store.put(user)
    }
    await tx.done
  }

  // Pull behaviors
  const { data: behaviors } = await supabase.from('behaviors').select('*')
  if (behaviors) {
    const tx = db.transaction('behaviors', 'readwrite')
    for (const behavior of behaviors) {
      await tx.store.put(behavior)
    }
    await tx.done
  }

  // Similar for other entities...
}

/**
 * Setup realtime subscriptions
 */
export function setupRealtimeSync(): void {
  if (!isSupabaseConfigured()) {
    return
  }

  // Subscribe to users changes
  supabase
    .channel('users-changes')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'users' }, async (payload) => {
      const db = await getDB()
      if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
        await db.put('users', payload.new as any)
      } else if (payload.eventType === 'DELETE') {
        await db.delete('users', payload.old.id)
      }
    })
    .subscribe()

  // Subscribe to proposals, votes, etc.
  // Similar pattern for other tables
}

/**
 * Check online status and sync
 */
export function initAutoSync(): void {
  if (typeof window === 'undefined') return

  // Sync on initial load
  if (navigator.onLine) {
    pullFromSupabase().catch(console.error)
    processSyncQueue().catch(console.error)
  }

  // Setup realtime
  setupRealtimeSync()

  // Sync when coming back online
  window.addEventListener('online', () => {
    pullFromSupabase().catch(console.error)
    processSyncQueue().catch(console.error)
  })

  // Periodic sync when online
  setInterval(() => {
    if (navigator.onLine) {
      processSyncQueue().catch(console.error)
    }
  }, 30000) // Every 30 seconds
}
