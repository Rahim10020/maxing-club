import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

/**
 * Routes publiques accessibles sans authentification
 */
const PUBLIC_ROUTES = ['/splash', '/login', '/register']

/**
 * Patterns de routes à ignorer (assets, API, etc.)
 */
const IGNORED_PATTERNS = [
    '/api/',
    '/_next/',
    '/favicon.ico',
    '/icons/',
    '/manifest.json',
    '/sw.js'
]

/**
 * Vérifie si une route doit être ignorée par le middleware
 */
function shouldIgnoreRoute(pathname: string): boolean {
    return IGNORED_PATTERNS.some(pattern => pathname.startsWith(pattern))
}

/**
 * Middleware de protection des routes
 * Vérifie l'authentification avant d'accéder aux pages protégées
 */
export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl

    // Ignorer les routes publiques et assets
    if (shouldIgnoreRoute(pathname)) {
        return NextResponse.next()
    }

    // Créer une réponse avec les cookies
    let response = NextResponse.next({
        request: {
            headers: request.headers,
        },
    })

    // Créer le client Supabase côté serveur
    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return request.cookies.get(name)?.value
                },
                set(name: string, value: string, options: CookieOptions) {
                    request.cookies.set({
                        name,
                        value,
                        ...options,
                    })
                    response = NextResponse.next({
                        request: {
                            headers: request.headers,
                        },
                    })
                    response.cookies.set({
                        name,
                        value,
                        ...options,
                    })
                },
                remove(name: string, options: CookieOptions) {
                    request.cookies.set({
                        name,
                        value: '',
                        ...options,
                    })
                    response = NextResponse.next({
                        request: {
                            headers: request.headers,
                        },
                    })
                    response.cookies.set({
                        name,
                        value: '',
                        ...options,
                    })
                },
            },
        }
    )

    // Vérifier la session
    const {
        data: { session },
    } = await supabase.auth.getSession()

    // Si la route est publique, autoriser l'accès
    if (PUBLIC_ROUTES.includes(pathname)) {
        // Si l'utilisateur est déjà connecté et essaie d'accéder à login/register,
        // le rediriger vers la page d'accueil
        if (session && (pathname === '/login' || pathname === '/register')) {
            return NextResponse.redirect(new URL('/', request.url))
        }
        return response
    }

    // Si pas de session et route protégée, rediriger vers login
    if (!session) {
        const redirectUrl = new URL('/login', request.url)
        // Sauvegarder l'URL de destination pour rediriger après connexion
        redirectUrl.searchParams.set('redirectTo', pathname)
        return NextResponse.redirect(redirectUrl)
    }

    // Utilisateur authentifié, autoriser l'accès
    return response
}

/**
 * Configuration du middleware
 * Matcher pour toutes les routes sauf les fichiers statiques
 */
export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
}