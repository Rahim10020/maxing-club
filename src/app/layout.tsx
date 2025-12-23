'use client'

import { useEffect } from 'react'
import { Inter } from 'next/font/google'
import './globals.css'
import { getDB } from '@/lib/idb/db'
import { setupAutoSync } from '@/lib/idb/sync'

const inter = Inter({ subsets: ['latin'] })

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Initialiser IndexedDB et la synchronisation au démarrage
  useEffect(() => {
    let cleanup: (() => void) | undefined

    const initOfflineSystem = async () => {
      try {
        // Initialiser la base de données IndexedDB
        await getDB()
        console.log('✅ IndexedDB initialisée')

        // Configurer la synchronisation automatique
        cleanup = setupAutoSync()
        console.log('✅ Synchronisation automatique configurée')
      } catch (error) {
        console.error('❌ Erreur lors de l\'initialisation offline:', error)
      }
    }

    initOfflineSystem()

    // Cleanup lors du démontage
    return () => {
      if (cleanup) {
        cleanup()
      }
    }
  }, [])

  return (
    <html lang="fr">
      <head>
        <title>Maxing Club</title>
        <meta name="description" content="Système d'Aura sociale pour le groupe" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#FFF200" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Maxing Club" />
      </head>
      <body className={inter.className}>
        <div className="min-h-screen bg-gray-50">
          {/* Main content */}
          <main className="pb-20 max-w-screen-md mx-auto">
            {children}
          </main>
        </div>
      </body>
    </html>
  )
}