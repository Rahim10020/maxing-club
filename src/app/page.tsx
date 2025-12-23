'use client'

import Link from 'next/link'
import Image from 'next/image'
import { UserCard, BottomNav, OfflineIndicator } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { useLeaderboard } from '@/hooks/useProfiles'
import { usePendingVotesCount } from '@/hooks/usePendingVotesCount'

export default function HomePage() {
    const { user, profile, loading: authLoading } = useAuth()
    const { leaderboard, loading: leaderboardLoading } = useLeaderboard('monthly')
    const { count: pendingVotesCount, loading: votesLoading } = usePendingVotesCount(user?.id)

    // Top 3 pour l'aperçu de la page d'accueil
    const topThree = leaderboard.slice(0, 3)

    // État de chargement global
    const isLoading = authLoading || leaderboardLoading

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#F5F5DC] pb-20">
                <header className="sticky top-0 z-40 bg-[#F5F5DC] border-b border-gray-200">
                    <div className="max-w-screen-md mx-auto px-4 h-16 flex items-center justify-between">
                        <h1 className="text-xl font-bold text-black">MAXING-CLUB</h1>
                        <div className="w-10 h-10" />
                    </div>
                </header>

                <div className="flex items-center justify-center h-[calc(100vh-5rem)]">
                    <div className="flex flex-col items-center gap-4">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FFF200]" />
                        <p className="text-gray-600 text-sm">Chargement...</p>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-[#F5F5DC] pb-20">
            {/* Header avec logo et notification */}
            <header className="sticky top-0 z-40 bg-[#F5F5DC] border-b border-gray-200">
                <div className="max-w-screen-md mx-auto px-4 h-16 flex items-center justify-between">
                    <h1 className="text-xl font-bold text-black">
                        MAXING-CLUB
                    </h1>

                    <Link href="/notifications" className="relative">
                        <div className="w-10 h-10 flex items-center justify-center">
                            <Image
                                src="/icons/notification.svg"
                                alt="Notifications"
                                width={24}
                                height={24}
                                className="opacity-80"
                            />
                            {/* Badge notification avec compteur Realtime */}
                            {!votesLoading && pendingVotesCount > 0 && (
                                <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#EF4444] text-white text-xs font-bold rounded-full flex items-center justify-center animate-pulse">
                                    {pendingVotesCount}
                                </span>
                            )}
                        </div>
                    </Link>
                </div>
            </header>

            {/* Contenu principal */}
            <main className="max-w-screen-md mx-auto px-4 py-6 space-y-6">
                {/* Section de bienvenue */}
                <div className="space-y-4">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                            <h2 className="text-2xl font-bold text-black mb-2">
                                Bonjour, <span className="text-gray-700">{profile?.username || 'Membre'}</span>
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
                    <div className="flex items-center justify-between">
                        <h3 className="text-xl font-bold text-black">
                            Classement
                        </h3>
                        <Link
                            href="/classement"
                            className="text-sm font-semibold text-gray-600 hover:text-black transition-colors"
                        >
                            Voir tout →
                        </Link>
                    </div>

                    {/* Top 3 UserCards avec données réelles */}
                    {leaderboardLoading ? (
                        <div className="space-y-3">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="h-20 bg-gray-200 rounded-xl animate-pulse" />
                            ))}
                        </div>
                    ) : topThree.length > 0 ? (
                        <div className="space-y-3">
                            {topThree.map((entry) => (
                                <UserCard
                                    key={entry.id}
                                    rank={entry.rank}
                                    avatarUrl={entry.avatar_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200'}
                                    username={entry.username}
                                    description={entry.description || 'Membre du club'}
                                    aura={entry.aura_mensuelle}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white/50 rounded-xl p-6 text-center border border-gray-200">
                            <p className="text-gray-500 text-sm">
                                Aucun membre dans le classement
                            </p>
                        </div>
                    )}
                </section>

                {/* Section Propositions en cours */}
                <section className="space-y-4 pb-8">
                    <div className="flex items-center justify-between">
                        <h3 className="text-xl font-bold text-black">
                            Propositions en cours
                        </h3>
                        <Link
                            href="/notifications"
                            className="text-sm font-semibold text-gray-600 hover:text-black transition-colors"
                        >
                            Voir tout →
                        </Link>
                    </div>

                    {/* Indication du nombre de votes en attente */}
                    {pendingVotesCount > 0 ? (
                        <Link href="/notifications">
                            <div className="bg-[#FEFFC4] rounded-xl p-4 border border-[#FFF200] hover:bg-[#FFF200] transition-colors cursor-pointer">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-[#FFF200] rounded-full flex items-center justify-center">
                                            <Image src="/icons/vote.svg" alt="Vote" width={20} height={20} />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-black">
                                                {pendingVotesCount} proposition{pendingVotesCount > 1 ? 's' : ''} en attente
                                            </p>
                                            <p className="text-sm text-gray-600">
                                                Votre vote est requis
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-2xl">→</div>
                                </div>
                            </div>
                        </Link>
                    ) : (
                        <div className="bg-white/50 rounded-xl p-6 text-center border border-gray-200">
                            <p className="text-gray-500 text-sm">
                                ✨ Aucune proposition en attente
                            </p>
                        </div>
                    )}
                </section>

                {/* Message d'encouragement si aura faible */}
                {profile && profile.aura_mensuelle < 50 && (
                    <div className="bg-[#FEE2E2] rounded-xl p-4 border border-[#EF4444]">
                        <p className="text-sm text-[#DC2626]">
                            💪 Continue à maxer ton aura ! Tu peux le faire !
                        </p>
                    </div>
                )}
            </main>

            {/* Navigation bottom */}
            <BottomNav />

            {/* Indicateur offline/sync */}
            <OfflineIndicator />
        </div>
    )
}