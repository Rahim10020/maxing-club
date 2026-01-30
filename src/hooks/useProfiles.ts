'use client'

import { useState, useEffect, useCallback } from 'react'
import { getProfiles, getLeaderboardGeneral, getLeaderboardMonthly } from '@/lib/supabase/queries'
import { useRealtimeTable } from './useRealtime'
import type { Profile, LeaderboardEntry } from '@/types/supabase'
import { supabase } from '@/lib/supabase/client'

/**
 * Hook pour récupérer les profils avec mise à jour en temps réel
 * 
 * @returns Profils triés par aura mensuelle + état de chargement
 */
export function useProfiles() {
    const [profiles, setProfiles] = useState<Profile[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const fetchProfiles = useCallback(async () => {
        try {
            setLoading(true)
            const data = await getProfiles()
            setProfiles(data)
            setError(null)
        } catch (err) {
            const errorMessage = err instanceof Error
                ? err.message
                : typeof err === 'object' && err !== null
                    ? JSON.stringify(err)
                    : String(err)

            console.error('Erreur lors de la récupération des profils:', {
                error: err,
                message: errorMessage
            })
            setError(`Impossible de charger les profils: ${errorMessage}`)
        } finally {
            setLoading(false)
        }
    }, [])

    // Fetch initial
    useEffect(() => {
        fetchProfiles()
    }, [fetchProfiles])

    // Écouter les changements en temps réel
    useRealtimeTable('profiles', (payload) => {
        console.log('🔄 Profil mis à jour:', payload.eventType)

        if (payload.eventType === 'INSERT') {
            setProfiles(prev => [...prev, payload.new as Profile])
        } else if (payload.eventType === 'UPDATE') {
            setProfiles(prev =>
                prev.map(p => p.id === payload.new.id ? payload.new as Profile : p)
            )
        } else if (payload.eventType === 'DELETE') {
            setProfiles(prev => prev.filter(p => p.id !== payload.old.id))
        }
    })

    return { profiles, loading, error, refresh: fetchProfiles }
}

/**
 * Hook pour récupérer le classement avec rang calculé
 * 
 * @param type - 'general' ou 'monthly'
 * @returns Classement avec rangs + état de chargement
 */
export function useLeaderboard(type: 'general' | 'monthly' = 'monthly') {
    const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const fetchLeaderboard = useCallback(async () => {
        try {
            setLoading(true)
            const data = type === 'general'
                ? await getLeaderboardGeneral()
                : await getLeaderboardMonthly()

            setLeaderboard(data)
            setError(null)
        } catch (err) {
            // Extract meaningful error information
            const errorMessage = err instanceof Error
                ? err.message
                : typeof err === 'object' && err !== null
                    ? JSON.stringify(err)
                    : String(err)

            console.error('Erreur lors de la récupération du classement:', {
                error: err,
                message: errorMessage,
                type: type
            })
            setError(`Impossible de charger le classement: ${errorMessage}`)
        } finally {
            setLoading(false)
        }
    }, [type])

    // Fetch initial et quand le type change
    useEffect(() => {
        fetchLeaderboard()
    }, [fetchLeaderboard])

    // Écouter les changements d'aura en temps réel
    useRealtimeTable('profiles', (payload) => {
        if (payload.eventType === 'UPDATE' || payload.eventType === 'INSERT') {
            // Rafraîchir le classement complet pour recalculer les rangs
            fetchLeaderboard()
        }
    })

    return { leaderboard, loading, error, refresh: fetchLeaderboard }
}

/**
 * Hook pour récupérer un profil spécifique avec mise à jour en temps réel
 * 
 * @param userId - ID du profil à récupérer
 * @returns Profil + état de chargement
 */
export function useProfile(userId: string | null | undefined) {
    const [profile, setProfile] = useState<Profile | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const fetchProfile = useCallback(async () => {
        if (!userId) {
            setProfile(null)
            setLoading(false)
            return
        }

        try {
            setLoading(true)
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single()

            if (error) throw error

            setProfile(data)
            setError(null)
        } catch (err) {
            console.error('Erreur lors de la récupération du profil:', err)
            setError('Impossible de charger le profil')
            setProfile(null)
        } finally {
            setLoading(false)
        }
    }, [userId])

    // Fetch initial
    useEffect(() => {
        fetchProfile()
    }, [fetchProfile])

    // Écouter les changements en temps réel pour ce profil spécifique
    useRealtimeTable('profiles', (payload) => {
        if (payload.eventType === 'UPDATE' && payload.new.id === userId) {
            setProfile(payload.new as Profile)
        }
    }, { filter: userId ? `id=eq.${userId}` : undefined })

    return { profile, loading, error, refresh: fetchProfile }
}