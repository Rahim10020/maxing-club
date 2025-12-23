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

type PostgresChangesConfig = {
    event: RealtimeEvent
    schema: string
    table: string
    filter?: string
}

/**
 * Hook générique pour écouter les changements en temps réel sur une table Supabase
 */
export function useRealtimeTable(
    table: string,
    callback: (payload: unknown) => void,
    options: UseRealtimeOptions = {}
) {
    const channelRef = useRef<RealtimeChannel | null>(null)
    const callbackRef = useRef(callback)

    // Mettre à jour la référence du callback sans recréer le channel
    useEffect(() => {
        callbackRef.current = callback
    }, [callback])

    const event = options.event ?? '*'
    const schema = options.schema ?? 'public'
    const filter = options.filter

    useEffect(() => {
        // Nom unique du channel
        const channelName = `${table}-changes-${Date.now()}`

        // Créer le channel Realtime
        const channel = supabase.channel(channelName)

        const config: PostgresChangesConfig = {
            event,
            schema,
            table,
            ...(filter ? { filter } : {})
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
    }, [table, event, schema, filter])
}

/**
 * Hook pour écouter plusieurs tables en même temps
 */
export function useRealtimeTables(
    tables: string[],
    callback: (table: string, payload: unknown) => void,
    options: UseRealtimeOptions = {}
) {
    const channelsRef = useRef<RealtimeChannel[]>([])
    const callbackRef = useRef(callback)

    useEffect(() => {
        callbackRef.current = callback
    }, [callback])

    const event = options.event ?? '*'
    const schema = options.schema ?? 'public'
    const filter = options.filter

    const tablesKey = tables.join(',')

    useEffect(() => {
        const channels = tables.map((table) => {
            const channelName = `${table}-changes-${Date.now()}`
            const channel = supabase.channel(channelName)

            const config: PostgresChangesConfig = {
                event,
                schema,
                table,
                ...(filter ? { filter } : {})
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
    }, [tables, tablesKey, event, schema, filter])
}

/**
 * Hook pour écouter les changements sur une ligne spécifique
 */
export function useRealtimeRow(
    table: string,
    id: string | null | undefined,
    callback: (payload: unknown) => void
) {
    useRealtimeTable(
        table,
        callback,
        id ? { filter: `id=eq.${id}` } : { event: 'INSERT' } // Éviter l'écoute si pas d'ID
    )
}
