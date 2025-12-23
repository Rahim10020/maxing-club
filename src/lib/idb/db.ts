import { openDB, DBSchema, IDBPDatabase } from 'idb'

// Schéma de la base de données IndexedDB
interface MaxingClubDB extends DBSchema {
    pending_proposals: {
        key: string
        value: {
            id: string
            type: 'aura_change' | 'new_rule'
            target_user_id?: string
            proposer_id: string
            aura_change?: number
            new_rule_name?: string
            new_rule_value?: number
            justification: string
            audio_url?: string
            created_at: string
            sync_status: 'pending' | 'syncing' | 'failed'
            retry_count: number
            last_error?: string
        }
        indexes: {
            sync_status: 'pending' | 'syncing' | 'failed'
            created_at: string
        }
    }
    pending_votes: {
        key: string
        value: {
            id: string
            proposal_id: string
            voter_id: string
            vote: boolean
            created_at: string
            sync_status: 'pending' | 'syncing' | 'failed'
            retry_count: number
            last_error?: string
        }
        indexes: {
            sync_status: 'pending' | 'syncing' | 'failed'
            proposal_id: string
            created_at: string
        }
    }
}

const DB_NAME = 'maxing-club-offline'
const DB_VERSION = 1

let dbInstance: IDBPDatabase<MaxingClubDB> | null = null

/**
 * Initialise et retourne l'instance de la base de données IndexedDB
 */
export async function getDB(): Promise<IDBPDatabase<MaxingClubDB>> {
    if (dbInstance) {
        return dbInstance
    }

    dbInstance = await openDB<MaxingClubDB>(DB_NAME, DB_VERSION, {
        upgrade(db) {
            // Store pour les propositions en attente de sync
            if (!db.objectStoreNames.contains('pending_proposals')) {
                const proposalStore = db.createObjectStore('pending_proposals', {
                    keyPath: 'id'
                })
                proposalStore.createIndex('sync_status', 'sync_status')
                proposalStore.createIndex('created_at', 'created_at')
                console.log('✅ Store pending_proposals créé')
            }

            // Store pour les votes en attente de sync
            if (!db.objectStoreNames.contains('pending_votes')) {
                const voteStore = db.createObjectStore('pending_votes', {
                    keyPath: 'id'
                })
                voteStore.createIndex('sync_status', 'sync_status')
                voteStore.createIndex('proposal_id', 'proposal_id')
                voteStore.createIndex('created_at', 'created_at')
                console.log('✅ Store pending_votes créé')
            }
        },
        blocked() {
            console.warn('⚠️ IndexedDB bloquée par une autre connexion')
        },
        blocking() {
            console.warn('⚠️ IndexedDB bloque une autre connexion')
        },
        terminated() {
            console.error('❌ IndexedDB terminée de manière inattendue')
            dbInstance = null
        }
    })

    console.log('✅ IndexedDB initialisée:', DB_NAME)
    return dbInstance
}

/**
 * Ferme la connexion à la base de données
 */
export function closeDB(): void {
    if (dbInstance) {
        dbInstance.close()
        dbInstance = null
        console.log('🔌 IndexedDB fermée')
    }
}

/**
 * Supprime complètement la base de données (pour debug/reset)
 */
export async function deleteDB(): Promise<void> {
    closeDB()
    await new Promise<void>((resolve, reject) => {
        const request = indexedDB.deleteDatabase(DB_NAME)
        request.onsuccess = () => {
            console.log('🗑️ IndexedDB supprimée')
            resolve()
        }
        request.onerror = () => reject(request.error)
    })
}

/**
 * Vérifie si on est en ligne
 */
export function isOnline(): boolean {
    return typeof navigator !== 'undefined' && navigator.onLine
}

/**
 * Génère un UUID v4 simple
 */
export function generateUUID(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0
        const v = c === 'x' ? r : (r & 0x3) | 0x8
        return v.toString(16)
    })
}