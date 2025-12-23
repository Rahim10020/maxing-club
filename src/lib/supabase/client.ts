import { createBrowserClient } from '@supabase/ssr'

/**
 * Crée une instance du client Supabase pour le navigateur
 * Utilise les variables d'environnement pour la configuration
 */
export function createSupabaseClient() {
    return createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
}

/**
 * Instance singleton du client Supabase
 * À utiliser dans les composants client et les hooks
 */
export const supabase = createSupabaseClient()