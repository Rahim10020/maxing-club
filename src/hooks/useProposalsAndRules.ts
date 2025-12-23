'use client'

import { useState, useEffect, useCallback } from 'react'
import {
    getPendingProposals,
    getResolvedProposals,
    getRules
} from '@/lib/supabase/queries'
import { useRealtimeTable } from './useRealtime'
import type { ProposalWithStats, Rule } from '@/types/supabase'

/**
 * Hook pour récupérer les propositions en attente avec Realtime
 */
export function usePendingProposals() {
    const [proposals, setProposals] = useState<ProposalWithStats[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const fetchProposals = useCallback(async () => {
        try {
            setLoading(true)
            const data = await getPendingProposals()
            setProposals(data)
            setError(null)
        } catch (err) {
            console.error('Erreur lors de la récupération des propositions:', err)
            setError('Impossible de charger les propositions')
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchProposals()
    }, [fetchProposals])

    // Écouter les changements sur proposals
    useRealtimeTable('proposals', (payload) => {
        console.log('🔄 Proposition changée:', payload.eventType)
        // Rafraîchir toute la liste pour avoir les stats à jour
        fetchProposals()
    })

    // Écouter aussi les votes car ils changent les stats
    useRealtimeTable('votes', () => {
        console.log('🗳️ Vote changé, rafraîchissement...')
        fetchProposals()
    })

    return { proposals, loading, error, refresh: fetchProposals }
}

/**
 * Hook pour récupérer les propositions résolues avec Realtime
 */
export function useResolvedProposals() {
    const [proposals, setProposals] = useState<ProposalWithStats[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const fetchProposals = useCallback(async () => {
        try {
            setLoading(true)
            const data = await getResolvedProposals()
            setProposals(data)
            setError(null)
        } catch (err) {
            console.error('Erreur lors de la récupération des propositions résolues:', err)
            setError('Impossible de charger l\'historique')
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchProposals()
    }, [fetchProposals])

    // Écouter les changements sur proposals
    useRealtimeTable('proposals', (payload) => {
        // Ne rafraîchir que si une proposition change de statut
        if (payload.eventType === 'UPDATE') {
            const newStatus = payload.new?.status
            const oldStatus = payload.old?.status

            if (newStatus !== oldStatus && (newStatus === 'accepted' || newStatus === 'rejected')) {
                console.log('✅ Proposition résolue, rafraîchissement...')
                fetchProposals()
            }
        }
    })

    return { proposals, loading, error, refresh: fetchProposals }
}

/**
 * Hook pour récupérer toutes les propositions (pending + resolved)
 * avec switch entre les deux
 */
export function useProposals(filter: 'pending' | 'resolved' = 'pending') {
    const pending = usePendingProposals()
    const resolved = useResolvedProposals()

    return filter === 'pending' ? pending : resolved
}

/**
 * Hook pour récupérer les règles avec Realtime
 */
export function useRules() {
    const [rules, setRules] = useState<Rule[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const fetchRules = useCallback(async () => {
        try {
            setLoading(true)
            const data = await getRules()
            setRules(data)
            setError(null)
        } catch (err) {
            console.error('Erreur lors de la récupération des règles:', err)
            setError('Impossible de charger les règles')
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchRules()
    }, [fetchRules])

    // Écouter les changements sur rules
    useRealtimeTable('rules', (payload) => {
        console.log('📋 Règle changée:', payload.eventType)

        if (payload.eventType === 'INSERT') {
            // Ajouter la nouvelle règle si elle est active
            const newRule = payload.new as Rule
            if (newRule.is_active) {
                setRules(prev => [...prev, newRule].sort((a, b) => b.aura_value - a.aura_value))
            }
        } else if (payload.eventType === 'UPDATE') {
            // Mettre à jour ou retirer si désactivée
            const updatedRule = payload.new as Rule
            if (updatedRule.is_active) {
                setRules(prev =>
                    prev.map(r => r.id === updatedRule.id ? updatedRule : r)
                        .sort((a, b) => b.aura_value - a.aura_value)
                )
            } else {
                setRules(prev => prev.filter(r => r.id !== updatedRule.id))
            }
        } else if (payload.eventType === 'DELETE') {
            setRules(prev => prev.filter(r => r.id !== payload.old.id))
        }
    })

    return { rules, loading, error, refresh: fetchRules }
}

/**
 * Hook pour filtrer les règles par catégorie
 */
export function useFilteredRules(filter: 'all' | 'positive' | 'negative' = 'all') {
    const { rules, loading, error, refresh } = useRules()

    const filteredRules = rules.filter(rule => {
        if (filter === 'positive') return rule.aura_value > 0
        if (filter === 'negative') return rule.aura_value < 0
        return true
    })

    return { rules: filteredRules, loading, error, refresh }
}