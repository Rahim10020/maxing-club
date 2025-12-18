'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export function BottomNav() {
  const pathname = usePathname()

  const isActive = (path: string) => pathname === path

  const navItems = [
    { path: '/', icon: '🏠', label: 'Accueil' },
    { path: '/proposals', icon: '🗳️', label: 'Votes' },
    { path: '/history', icon: '📜', label: 'Historique' },
    { path: '/behaviors', icon: '⚙️', label: 'Réglages' },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 safe-area-bottom">
      <div className="flex justify-around items-center h-16 max-w-screen-md mx-auto">
        {navItems.map(item => (
          <Link
            key={item.path}
            href={item.path}
            className={`
              flex flex-col items-center justify-center flex-1 h-full
              transition-colors
              ${isActive(item.path) 
                ? 'text-accent-600' 
                : 'text-gray-500 hover:text-gray-700'
              }
            `}
          >
            <span className="text-2xl mb-1">{item.icon}</span>
            <span className="text-xs font-medium">{item.label}</span>
          </Link>
        ))}
      </div>
    </nav>
  )
}
