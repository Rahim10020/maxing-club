import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { BottomNav } from '@/components/BottomNav'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Maxing Club',
  description: 'Système d\'Aura sociale pour le groupe',
  manifest: '/manifest.json',
  themeColor: '#0284c7',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Maxing Club',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <body className={inter.className}>
        <div className="min-h-screen bg-gray-50">
          {/* Main content with bottom padding for nav */}
          <main className="pb-20 max-w-screen-md mx-auto">
            {children}
          </main>
          
          {/* Bottom Navigation */}
          <BottomNav />
        </div>
      </body>
    </html>
  )
}
