'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { UserCard, ToggleTabs, BottomNav } from '@/components/ui'

// Données mockées - Classement complet
const mockRankings = [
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
    },
    {
        rank: 4,
        avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200',
        username: 'Alex',
        description: 'Régulier et constant',
        aura: 65
    },
    {
        rank: 5,
        avatarUrl: 'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=200',
        username: 'Marie',
        description: 'La stratège',
        aura: 58
    },
    {
        rank: 6,
        avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200',
        username: 'Sarah',
        description: 'Force tranquille',
        aura: 50
    },
    {
        rank: 7,
        avatarUrl: 'https://images.unsplash.com/photo-1463453091185-61582044d556?w=200',
        username: 'Lucas',
        description: 'Le comeback kid',
        aura: 42
    },
    {
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200',
        username: 'Emma',
        description: 'Nouvelle venue',
        aura: 35
    },
    {
        avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200',
        username: 'Nathan',
        description: 'En apprentissage',
        aura: 28
    },
    {
        avatarUrl: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=200',
        username: 'Léa',
        description: 'La petite nouvelle',
        aura: 15
    }
]

export default function ClassementPage() {
    const router = useRouter()
    const [activeTab, setActiveTab] = useState(1) // 0 = Par mois, 1 = Generale

    return (
        <div className="min-h-screen bg-[#F5F5DC] pb-20">
            {/* Header avec back button */}
            <header className="sticky top-0 z-40 bg-[#F5F5DC] border-b border-gray-200">
                <div className="max-w-screen-md mx-auto px-4 h-16 flex items-center">
                    {/* Bouton retour */}
                    <button
                        onClick={() => router.back()}
                        className="w-10 h-10 flex items-center justify-center -ml-2"
                        aria-label="Retour"
                    >
                        <Image
                            src="/icons/back.svg"
                            alt="Retour"
                            width={24}
                            height={24}
                            className="opacity-80"
                        />
                    </button>

                    {/* Titre centré */}
                    <h1 className="flex-1 text-xl font-bold text-black text-center pr-10">
                        Classement
                    </h1>
                </div>
            </header>

            {/* Contenu principal */}
            <main className="max-w-screen-md mx-auto px-4 py-6 space-y-6">
                {/* Toggle Par mois / Generale */}
                <div className="flex justify-center">
                    <ToggleTabs
                        options={['Par mois', 'Generale']}
                        activeIndex={activeTab}
                        onChange={setActiveTab}
                    />
                </div>

                {/* Message selon le tab */}
                {activeTab === 0 && (
                    <div className="bg-white/50 rounded-xl p-4 text-center">
                        <p className="text-sm text-gray-600">
                            📅 Classement du mois en cours
                        </p>
                    </div>
                )}

                {/* Liste complète des utilisateurs */}
                <div className="space-y-3 pb-8">
                    {mockRankings.map((user, index) => (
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

                {/* Message de fin */}
                <div className="text-center text-sm text-gray-500 pb-4">
                    <p>🏆 Continue à maxer ton aura !</p>
                </div>
            </main>

            {/* Navigation bottom */}
            <BottomNav />
        </div>
    )
}