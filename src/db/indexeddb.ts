import { openDB, DBSchema, IDBPDatabase } from 'idb'
import {
  User,
  Behavior,
  BehaviorProposal,
  AuraProposal,
  UserProposal,
  HistoryEntry,
  Notification,
  SyncAction
} from '@/types'

// Define database schema
interface MaxingClubDB extends DBSchema {
  users: {
    key: string
    value: User
  }
  behaviors: {
    key: string
    value: Behavior
  }
  behaviorProposals: {
    key: string
    value: BehaviorProposal
    indexes: { 'by-status': string }
  }
  auraProposals: {
    key: string
    value: AuraProposal
    indexes: { 'by-status': string }
  }
  userProposals: {
    key: string
    value: UserProposal
    indexes: { 'by-status': string }
  }
  history: {
    key: string
    value: HistoryEntry
    indexes: { 'by-date': number }
  }
  notifications: {
    key: string
    value: Notification
    indexes: { 'by-date': number; 'by-read': number }
  }
  syncQueue: {
    key: string
    value: SyncAction
    indexes: { 'by-synced': number }
  }
}

const DB_NAME = 'maxing-club-db'
const DB_VERSION = 1

let dbInstance: IDBPDatabase<MaxingClubDB> | null = null

/**
 * Initialize and get IndexedDB instance
 */
export async function getDB(): Promise<IDBPDatabase<MaxingClubDB>> {
  if (dbInstance) {
    return dbInstance
  }

  dbInstance = await openDB<MaxingClubDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Users store
      if (!db.objectStoreNames.contains('users')) {
        db.createObjectStore('users', { keyPath: 'id' })
      }

      // Behaviors store
      if (!db.objectStoreNames.contains('behaviors')) {
        db.createObjectStore('behaviors', { keyPath: 'id' })
      }

      // Behavior proposals
      if (!db.objectStoreNames.contains('behaviorProposals')) {
        const store = db.createObjectStore('behaviorProposals', { keyPath: 'id' })
        store.createIndex('by-status', 'status')
      }

      // Aura proposals
      if (!db.objectStoreNames.contains('auraProposals')) {
        const store = db.createObjectStore('auraProposals', { keyPath: 'id' })
        store.createIndex('by-status', 'status')
      }

      // User proposals
      if (!db.objectStoreNames.contains('userProposals')) {
        const store = db.createObjectStore('userProposals', { keyPath: 'id' })
        store.createIndex('by-status', 'status')
      }

      // History
      if (!db.objectStoreNames.contains('history')) {
        const store = db.createObjectStore('history', { keyPath: 'id' })
        store.createIndex('by-date', 'createdAt')
      }

      // Notifications
      if (!db.objectStoreNames.contains('notifications')) {
        const store = db.createObjectStore('notifications', { keyPath: 'id' })
        store.createIndex('by-date', 'createdAt')
        store.createIndex('by-read', 'read')
      }

      // Sync queue
      if (!db.objectStoreNames.contains('syncQueue')) {
        const store = db.createObjectStore('syncQueue', { keyPath: 'id' })
        store.createIndex('by-synced', 'synced')
      }
    },
  })

  return dbInstance
}

/**
 * Clear all local data (for testing/reset)
 */
export async function clearLocalDB(): Promise<void> {
  const db = await getDB()
  const stores = [
    'users',
    'behaviors',
    'behaviorProposals',
    'auraProposals',
    'userProposals',
    'history',
    'notifications',
    'syncQueue'
  ] as const

  const tx = db.transaction(stores, 'readwrite')
  await Promise.all(stores.map(store => tx.objectStore(store).clear()))
  await tx.done
}
