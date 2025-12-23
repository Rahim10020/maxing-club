'use client'

import Link from 'next/link'
import Image from 'next/image'
import { UserCard, PrimaryButton, BottomNav } from '@/components/ui'

// Données mockées
const mockUser = {
    pseudo: 'Thomas'
}

const mockTopUsers = [
    {
        rank: 1,
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200',
        username: 'Thomas',
        description: 'Le boss incontesté',
        aura: 100
    },
    {
        rank: 2,
        avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200',
        username: 'Rodrigue',
        description: 'Toujours au top',
        aura: 90
    },
    {
        rank: 3,
        avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200',
        username: 'Djato',
        description: 'En pleine ascension',
        aura: 75
    }
]

export default function HomePage() {
    return (
        <div className="min-h-screen bg-[#F5F5DC] pb-20">
            {/* Header fixe */}
            <header className="sticky top-0 z-40 bg-[#F5F5DC] border-b border-gray-200">
                <div className="max-w-screen-md mx-auto px-4 h-16 flex items-center justify-between">
                    {/* Logo */}
                    <h1 className="text-xl font-bold text-black">
                        MAXING-CLUB
                    </h1>

                    {/* Notification bell avec badge */}
                    <Link href="/notifications" className="relative">
                        <div className="w-10 h-10 flex items-center justify-center">
                            <Image
                                src="/icons/notification.svg"
                                alt="Notifications"
                                width={24}
                                height={24}
                                className="opacity-80"
                            />
                            {/* Badge rouge */}
                            <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#EF4444] text-white text-xs font-bold rounded-full flex items-center justify-center">
                                1
                            </span>
                        </div>
                    </Link>
                </div>
            </header>

            {/* Contenu principal */}
            <main className="max-w-screen-md mx-auto px-4 py-6 space-y-6">
                {/* Section Bonjour */}
                <div className="space-y-4">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                            <h2 className="text-2xl font-bold text-black mb-2">
                                Bonjour, <span className="text-gray-700">{mockUser.pseudo}</span>
                            </h2>
                            <p className="text-lg text-gray-600">
                                La Vibe est bonne ?
                            </p>
                        </div>

                        {/* Bouton Action */}
                        <Link href="/action/new" className="flex-shrink-0">
                            <button className="h-12 px-6 bg-[#FFF200] text-black font-bold rounded-xl shadow-sm hover:bg-[#E6DB00] transition-all duration-200 active:scale-95">
                                Action →
                            </button>
                        </Link>
                    </div>
                </div>

                {/* Section Classement */}
                <section className="space-y-4">
                    {/* Header section */}
                    <div className="flex items-center justify-between">
                        <h3 className="text-xl font-bold text-black">
                            Classement
                        </h3>
                        <Link
                            href="/classement"
                            className="text-sm font-semibold text-gray-600 hover:text-black flex items-center gap-1"
                        >
                            Voir tout
                            <span>→</span>
                        </Link>
                    </div>

                    {/* Liste top users */}
                    <div className="space-y-3">
                        {mockTopUsers.map((user) => (
                            <UserCard
                                key={user.username}
                                rank={user.rank}
                                avatarUrl={user.avatarUrl}
                                username={user.username}
                                description={user.description}
                                aura={user.aura}
                            />
                        ))}
                    </div>
                </section>

                {/* Section propositions récentes (placeholder) */}
                <section className="space-y-4 pb-8">
                    <div className="flex items-center justify-between">
                        <h3 className="text-xl font-bold text-black">
                            Propositions en cours
                        </h3>
                        <Link
                            href="/proposals"
                            className="text-sm font-semibold text-gray-600 hover:text-black"
                        >
                            Voir tout →
                        </Link>
                    </div>

                    <div className="bg-white/50 rounded-xl p-8 text-center">
                        <p className="text-gray-500">
                            Aucune proposition en attente
                        </p>
                    </div>
                </section>
            </main>

            {/* Navigation bottom */}
            <BottomNav />
        </div>
    )
}