'use client'

import { useState, useEffect } from 'react'
import { User, Session } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase/client'

interface Profile {
    id: string
    username: string
    aura_general: number
    aura_mensuelle: number
    description?: string
    bio?: string
    objectif?: string
    avatar_url?: string
    created_at: string
}

interface UseAuthReturn {
    user: User | null
    profile: Profile | null
    session: Session | null
    loading: boolean
    error: string | null
    signOut: () => Promise<void>
}

/**
 * Hook personnalisé pour gérer l'authentification
 * Écoute les changements d'état d'authentification Supabase
 * et récupère le profil utilisateur associé
 */
export function useAuth(): UseAuthReturn {
    const [user, setUser] = useState<User | null>(null)
    const [profile, setProfile] = useState<Profile | null>(null)
    const [session, setSession] = useState<Session | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        // Récupérer la session initiale
        const getInitialSession = async () => {
            try {
                const { data: { session }, error } = await supabase.auth.getSession()

                if (error) {
                    throw error
                }

                setSession(session)
                setUser(session?.user ?? null)

                // Récupérer le profil si l'utilisateur est connecté
                if (session?.user) {
                    await fetchProfile(session.user.id)
                }
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Erreur de session')
            } finally {
                setLoading(false)
            }
        }

        getInitialSession()

        // Écouter les changements d'état d'authentification
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (_event, session) => {
                setSession(session)
                setUser(session?.user ?? null)

                if (session?.user) {
                    await fetchProfile(session.user.id)
                } else {
                    setProfile(null)
                }

                setLoading(false)
            }
        )

        // Nettoyer l'abonnement
        return () => {
            subscription.unsubscribe()
        }
    }, [])

    /**
     * Récupère le profil utilisateur depuis la base de données
     */
    const fetchProfile = async (userId: string) => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single()

            if (error) {
                throw error
            }

            setProfile(data)
        } catch (err) {
            console.error('Erreur de récupération du profil:', err)
            // Ne pas définir d'erreur critique pour le profil
            // L'utilisateur peut être authentifié sans profil complet
        }
    }

    /**
     * Déconnecte l'utilisateur
     */
    const signOut = async () => {
        try {
            setLoading(true)
            const { error } = await supabase.auth.signOut()

            if (error) {
                throw error
            }

            setUser(null)
            setProfile(null)
            setSession(null)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur de déconnexion')
            throw err
        } finally {
            setLoading(false)
        }
    }

    return {
        user,
        profile,
        session,
        loading,
        error,
        signOut
    }
}