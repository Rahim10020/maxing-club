'use client'

import { useState, useEffect, useCallback } from 'react'
import { countPendingVotesForUser } from '@/lib/supabase/queries'
import { useRealtimeTables } from './useRealtime'

/**
 * Hook pour compter le nombre de propositions en attente
 * où l'utilisateur n'a pas encore voté
 * 
 * Met à jour automatiquement le compteur via Realtime lorsque:
 * - Une nouvelle proposition est créée
 * - L'utilisateur vote
 * - Une proposition est résolue
 * 
 * @param userId - ID de l'utilisateur connecté
 * @returns Nombre de votes en attente
 * 
 * @example
 * ```tsx
 * const pendingVotesCount = usePendingVotesCount(user.id)
 * // Affiche le badge si > 0
 * {pendingVotesCount > 0 && <Badge>{pendingVotesCount}</Badge>}
 * ```
 */
export function usePendingVotesCount(userId: string | null | undefined) {
    const [count, setCount] = useState(0)
    const [loading, setLoading] = useState(true)

    // Fonction pour rafraîchir le compteur
    const refreshCount = useCallback(async () => {
        if (!userId) {
            setCount(0)
            setLoading(false)
            return
        }

        try {
            const pendingCount = await countPendingVotesForUser(userId)
            setCount(pendingCount)
        } catch (error) {
            console.error('Erreur lors du comptage des votes en attente:', error)
            setCount(0)
        } finally {
            setLoading(false)
        }
    }, [userId])

    // Fetch initial
    useEffect(() => {
        refreshCount()
    }, [refreshCount])

    // Écouter les changements en temps réel sur proposals et votes
    useRealtimeTables(
        ['proposals', 'votes'],
        (table, payload) => {
            console.log(`🔔 Changement détecté dans ${table}:`, payload.eventType)

            // Rafraîchir le compteur après un petit délai
            // pour laisser le temps à la base de données de se mettre à jour
            setTimeout(() => {
                refreshCount()
            }, 500)
        },
        { event: '*' }
    )

    return { count, loading, refresh: refreshCount }
}

/**
 * Hook simplifié qui retourne juste le nombre (sans loading ni refresh)
 */
export function usePendingVotesCountSimple(userId: string | null | undefined): number {
    const { count } = usePendingVotesCount(userId)
    return count
}