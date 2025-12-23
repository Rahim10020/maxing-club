'use client'

import { useState, useEffect, useCallback } from 'react'
import { syncQueue, syncQueueSilent, setupAutoSync } from '@/lib/idb/sync'
import { getPendingCount } from '@/lib/idb/queue'
import { isOnline } from '@/lib/idb/db'

interface OfflineSyncState {
    isOnline: boolean
    isSyncing: boolean
    pendingCount: number
    pendingProposals: number
    pendingVotes: number
    lastSyncAt: Date | null
    error: string | null
}

/**
 * Hook pour gérer l'état de synchronisation offline
 * 
 * @returns État et fonctions de synchronisation
 * 
 * @example
 * ```tsx
 * const { isOnline, isSyncing, pendingCount, sync } = useOfflineSync()
 * 
 * {!isOnline && (
 *   <div>📴 Mode hors ligne - {pendingCount} en attente</div>
 * )}
 * ```
 */
export function useOfflineSync() {
    const [state, setState] = useState<OfflineSyncState>({
        isOnline: true,
        isSyncing: false,
        pendingCount: 0,
        pendingProposals: 0,
        pendingVotes: 0,
        lastSyncAt: null,
        error: null
    })

    // Mettre à jour le compteur d'éléments en attente
    const updatePendingCount = useCallback(async () => {
        try {
            const counts = await getPendingCount()
            setState(prev => ({
                ...prev,
                pendingCount: counts.total,
                pendingProposals: counts.proposals,
                pendingVotes: counts.votes
            }))
        } catch (error) {
            console.error('Erreur lors du comptage des éléments en attente:', error)
        }
    }, [])

    // Synchroniser manuellement
    const sync = useCallback(async () => {
        if (!isOnline()) {
            setState(prev => ({
                ...prev,
                error: 'Impossible de synchroniser hors ligne'
            }))
            return
        }

        setState(prev => ({ ...prev, isSyncing: true, error: null }))

        try {
            const result = await syncQueue()

            setState(prev => ({
                ...prev,
                isSyncing: false,
                lastSyncAt: new Date(),
                error: result.errors.length > 0 ? result.errors.join(', ') : null
            }))

            // Mettre à jour le compteur
            await updatePendingCount()
        } catch (error: any) {
            setState(prev => ({
                ...prev,
                isSyncing: false,
                error: error.message || 'Erreur de synchronisation'
            }))
        }
    }, [updatePendingCount])

    // Mettre à jour l'état de connexion
    useEffect(() => {
        const updateOnlineStatus = () => {
            const online = isOnline()
            setState(prev => ({ ...prev, isOnline: online }))

            if (online) {
                // Synchroniser automatiquement quand on revient en ligne
                syncQueueSilent().then(() => updatePendingCount())
            }
        }

        // État initial
        updateOnlineStatus()

        // Écouter les changements de connexion
        window.addEventListener('online', updateOnlineStatus)
        window.addEventListener('offline', updateOnlineStatus)

        return () => {
            window.removeEventListener('online', updateOnlineStatus)
            window.removeEventListener('offline', updateOnlineStatus)
        }
    }, [updatePendingCount])

    // Mettre à jour le compteur périodiquement
    useEffect(() => {
        updatePendingCount()

        const intervalId = setInterval(() => {
            updatePendingCount()
        }, 5000) // Toutes les 5 secondes

        return () => clearInterval(intervalId)
    }, [updatePendingCount])

    // Configurer la synchronisation automatique
    useEffect(() => {
        const cleanup = setupAutoSync()
        return cleanup
    }, [])

    return {
        ...state,
        sync,
        refresh: updatePendingCount
    }
}

/**
 * Hook simplifié qui retourne juste l'état de connexion
 */
export function useOnlineStatus(): boolean {
    const [online, setOnline] = useState(true)

    useEffect(() => {
        const updateStatus = () => setOnline(isOnline())

        updateStatus()

        window.addEventListener('online', updateStatus)
        window.addEventListener('offline', updateStatus)

        return () => {
            window.removeEventListener('online', updateStatus)
            window.removeEventListener('offline', updateStatus)
        }
    }, [])

    return online
}