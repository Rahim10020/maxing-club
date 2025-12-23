'use client'

import { useEffect, useRef } from 'react'
import { RealtimeChannel } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase/client'

type RealtimeEvent = 'INSERT' | 'UPDATE' | 'DELETE' | '*'

interface UseRealtimeOptions {
    /**
     * Événement à écouter : INSERT, UPDATE, DELETE ou * pour tous
     */
    event?: RealtimeEvent
    /**
     * Schéma de la base de données (par défaut 'public')
     */
    schema?: string
    /**
     * Filtre optionnel (ex: 'id=eq.123')
     */
    filter?: string
}

/**
 * Hook générique pour écouter les changements en temps réel sur une table Supabase
 * 
 * @param table - Nom de la table à écouter
 * @param callback - Fonction appelée lors d'un changement
 * @param options - Options de configuration
 * 
 * @example
 * ```tsx
 * useRealtimeTable('proposals', (payload) => {
 *   console.log('Changement:', payload)
 *   // Rafraîchir les données
 * }, { event: 'INSERT' })
 * ```
 */
export function useRealtimeTable(
    table: string,
    callback: (payload: any) => void,
    options: UseRealtimeOptions = {}
) {
    const channelRef = useRef<RealtimeChannel | null>(null)
    const callbackRef = useRef(callback)

    // Mettre à jour la référence du callback sans recréer le channel
    useEffect(() => {
        callbackRef.current = callback
    }, [callback])

    useEffect(() => {
        const {
            event = '*',
            schema = 'public',
            filter
        } = options

        // Nom unique du channel
        const channelName = `${table}-changes-${Date.now()}`

        // Créer le channel Realtime
        const channel = supabase.channel(channelName)

        // Configuration de l'écoute
        const config: any = {
            event,
            schema,
            table
        }

        // Ajouter le filtre si présent
        if (filter) {
            config.filter = filter
        }

        // S'abonner aux changements
        channel
            .on('postgres_changes', config, (payload) => {
                callbackRef.current(payload)
            })
            .subscribe((status) => {
                if (status === 'SUBSCRIBED') {
                    console.log(`✅ Abonné au Realtime sur ${table}`)
                }
                if (status === 'CHANNEL_ERROR') {
                    console.error(`❌ Erreur d'abonnement Realtime sur ${table}`)
                }
                if (status === 'TIMED_OUT') {
                    console.error(`⏱️ Timeout d'abonnement Realtime sur ${table}`)
                }
            })

        channelRef.current = channel

        // Cleanup : se désabonner lors du démontage
        return () => {
            if (channelRef.current) {
                console.log(`🔌 Désabonnement du Realtime sur ${table}`)
                supabase.removeChannel(channelRef.current)
                channelRef.current = null
            }
        }
    }, [table, options.event, options.schema, options.filter])
}

/**
 * Hook pour écouter plusieurs tables en même temps
 * 
 * @param tables - Tableau de noms de tables à écouter
 * @param callback - Fonction appelée lors d'un changement (reçoit le nom de la table en plus)
 * @param options - Options de configuration
 * 
 * @example
 * ```tsx
 * useRealtimeTables(['proposals', 'votes'], (table, payload) => {
 *   console.log(`Changement dans ${table}:`, payload)
 * })
 * ```
 */
export function useRealtimeTables(
    tables: string[],
    callback: (table: string, payload: any) => void,
    options: UseRealtimeOptions = {}
) {
    const channelsRef = useRef<RealtimeChannel[]>([])
    const callbackRef = useRef(callback)

    useEffect(() => {
        callbackRef.current = callback
    }, [callback])

    useEffect(() => {
        const {
            event = '*',
            schema = 'public'
        } = options

        // Créer un channel pour chaque table
        const channels = tables.map((table) => {
            const channelName = `${table}-changes-${Date.now()}`
            const channel = supabase.channel(channelName)

            // Supabase peut typer `table` comme un union de tables connues (via Database),
            // donc on utilise un config "loose" comme dans useRealtimeTable.
            const config: any = { event, schema, table }
            if (options.filter) {
                config.filter = options.filter
            }

            channel
                .on('postgres_changes', config, (payload) => {
                    callbackRef.current(table, payload)
                })
                .subscribe((status) => {
                    if (status === 'SUBSCRIBED') {
                        console.log(`✅ Abonné au Realtime sur ${table}`)
                    }
                })

            return channel
        })

        channelsRef.current = channels

        // Cleanup
        return () => {
            channelsRef.current.forEach((channel) => {
                supabase.removeChannel(channel)
            })
            channelsRef.current = []
        }
    }, [tables.join(','), options.event, options.schema])
}

/**
 * Hook pour écouter les changements sur une ligne spécifique
 * 
 * @param table - Nom de la table
 * @param id - ID de la ligne à écouter
 * @param callback - Fonction appelée lors d'un changement
 * 
 * @example
 * ```tsx
 * useRealtimeRow('proposals', proposalId, (payload) => {
 *   console.log('Proposition mise à jour:', payload.new)
 * })
 * ```
 */
export function useRealtimeRow(
    table: string,
    id: string | null | undefined,
    callback: (payload: any) => void
) {
    useRealtimeTable(
        table,
        callback,
        id ? { filter: `id=eq.${id}` } : { event: 'INSERT' } // Éviter l'écoute si pas d'ID
    )
}