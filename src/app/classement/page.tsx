'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { UserCard, ToggleTabs, BottomNav } from '@/components/ui'
import { useLeaderboard } from '@/hooks/useProfiles'

export default function ClassementPage() {
    const router = useRouter()
    const [activeTab, setActiveTab] = useState(1) // 0 = Par mois, 1 = Generale

    // Récupérer le classement en fonction du tab actif
    const type = activeTab === 0 ? 'monthly' : 'general'
    const { leaderboard, loading, error } = useLeaderboard(type)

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
                    <div className="bg-white/50 rounded-xl p-4 text-center border border-gray-200">
                        <p className="text-sm text-gray-600">
                            📅 Classement du mois en cours
                        </p>
                    </div>
                )}

                {/* Gestion des états de chargement et erreur */}
                {loading ? (
                    <div className="space-y-3">
                        {[...Array(10)].map((_, i) => (
                            <div key={i} className="h-20 bg-gray-200 rounded-xl animate-pulse" />
                        ))}
                    </div>
                ) : error ? (
                    <div className="bg-[#FEE2E2] rounded-xl p-6 text-center border border-[#EF4444]">
                        <p className="text-[#DC2626] font-semibold mb-2">
                            Erreur de chargement
                        </p>
                        <p className="text-sm text-gray-600">
                            {error}
                        </p>
                    </div>
                ) : leaderboard.length === 0 ? (
                    <div className="bg-white/50 rounded-xl p-8 text-center border border-gray-200">
                        <p className="text-gray-500">
                            Aucun membre dans le classement
                        </p>
                    </div>
                ) : (
                    /* Liste complète des utilisateurs avec données réelles */
                    <div className="space-y-3 pb-8">
                        {leaderboard.map((entry) => (
                            <UserCard
                                key={entry.id}
                                rank={entry.rank}
                                avatarUrl={entry.avatar_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200'}
                                username={entry.username}
                                description={entry.description || 'Membre du club'}
                                aura={type === 'monthly' ? entry.aura_mensuelle : entry.aura_general}
                            />
                        ))}
                    </div>
                )}

                {/* Message de fin */}
                {!loading && !error && leaderboard.length > 0 && (
                    <div className="text-center text-sm text-gray-500 pb-4">
                        <p>🏆 Continue à maxer ton aura !</p>
                    </div>
                )}
            </main>

            {/* Navigation bottom */}
            <BottomNav />
        </div>
    )
}