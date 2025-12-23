'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'

interface NavItem {
    id: string
    label: string
    icon: string
    href: string
}

const navItems: NavItem[] = [
    {
        id: 'home',
        label: 'Accueil',
        icon: '/icons/home.svg',
        href: '/'
    },
    {
        id: 'classement',
        label: 'Classement',
        icon: '/icons/stats.svg',
        href: '/classement'
    },
    {
        id: 'profile',
        label: 'Profil',
        icon: '/icons/user.svg',
        href: '/profile'
    },
    {
        id: 'settings',
        label: 'Paramètres',
        icon: '/icons/settings.svg',
        href: '/settings'
    }
]

export default function BottomNav() {
    const pathname = usePathname()

    const isActive = (href: string) => {
        if (href === '/') {
            return pathname === '/'
        }
        return pathname.startsWith(href)
    }

    return (
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 safe-area-bottom z-50">
            <div className="max-w-screen-md mx-auto">
                <div className="flex items-center justify-around h-16">
                    {navItems.map((item) => {
                        const active = isActive(item.href)

                        return (
                            <Link
                                key={item.id}
                                href={item.href}
                                className="flex flex-col items-center justify-center flex-1 h-full transition-colors"
                            >
                                <div className={`
                  w-6 h-6 mb-1 transition-all
                  ${active ? 'opacity-100' : 'opacity-40'}
                `}>
                                    <Image
                                        src={item.icon}
                                        alt={item.label}
                                        width={24}
                                        height={24}
                                        className="w-full h-full"
                                        style={{
                                            filter: active ? 'brightness(0)' : 'brightness(0) opacity(0.5)'
                                        }}
                                    />
                                </div>
                                <span className={`
                  text-xs font-medium
                  ${active ? 'text-black' : 'text-gray-400'}
                `}>
                                    {item.label}
                                </span>
                            </Link>
                        )
                    })}
                </div>
            </div>
        </nav>
    )
}