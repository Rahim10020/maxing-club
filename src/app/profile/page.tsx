'use client'

import Image from 'next/image'
import Link from 'next/link'
import { AuraBadge, BottomNav } from '@/components/ui'

// Mock data - Profil utilisateur
const mockUserProfile = {
    id: 'thomas-123',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
    username: 'Thomas',
    title: 'The Charismatic boy',
    bio: `Passionné de développement et d'entrepreneuriat, je crois au pouvoir de la communauté et du travail d'équipe. 
  
Toujours à la recherche de nouveaux défis et d'opportunités de croissance personnelle. Le Maxing Club représente pour moi l'excellence collective et l'amélioration continue.

"Success is not final, failure is not fatal: it is the courage to continue that counts." - Winston Churchill`,
    objective: `Mon objectif est de devenir un leader inspirant qui aide les autres à atteindre leur plein potentiel. Je veux construire des projets qui ont un impact positif sur la vie des gens.`,
    aura: -50,
    stats: {
        totalActions: 42,
        positiveActions: 28,
        negativeActions: 14,
        rulesCreated: 5,
        votesParticipated: 38
    },
    joinedDate: 'Janvier 2024',
    rank: 1
}

export default function ProfilePage() {
    return (
        <div className="min-h-screen bg-[#F5F5DC] pb-20">
            {/* Gradient background header */}
            <div className="relative bg-gradient-to-b from-yellow-300 via-yellow-100 to-transparent h-48" />

            {/* Contenu principal */}
            <main className="max-w-screen-md mx-auto px-4 -mt-24 pb-8">
                {/* Avatar et infos principales */}
                <div className="flex flex-col items-center text-center space-y-4 mb-8">
                    {/* Avatar */}
                    <div className="relative">
                        <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg bg-gray-200">
                            <Image
                                src={mockUserProfile.avatarUrl}
                                alt={mockUserProfile.username}
                                width={128}
                                height={128}
                                className="w-full h-full object-cover"
                            />
                        </div>

                        {/* Badge de rang */}
                        {mockUserProfile.rank && (
                            <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-[#FFF200] rounded-full flex items-center justify-center shadow-md border-2 border-white">
                                <span className="text-black text-sm font-bold">#{mockUserProfile.rank}</span>
                            </div>
                        )}
                    </div>

                    {/* Pseudo et titre */}
                    <div className="space-y-1">
                        <h1 className="text-3xl font-bold text-black">
                            {mockUserProfile.username}
                        </h1>
                        <p className="text-gray-600 italic">
                            {mockUserProfile.title}
                        </p>
                    </div>

                    {/* AuraBadge grand */}
                    <div className="py-2">
                        <AuraBadge value={mockUserProfile.aura} size="large" />
                    </div>

                    {/* Bouton modifier profil */}
                    <Link href="/profile/edit">
                        <button className="flex items-center gap-2 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition-colors">
                            <Image
                                src="/icons/pen.svg"
                                alt="Modifier"
                                width={18}
                                height={18}
                                className="opacity-60"
                            />
                            <span>Modifier le profil</span>
                        </button>
                    </Link>
                </div>

                {/* Statistiques rapides */}
                <div className="grid grid-cols-3 gap-3 mb-8">
                    <div className="bg-white rounded-xl p-4 text-center shadow-sm border border-gray-100">
                        <div className="text-2xl font-bold text-black">{mockUserProfile.stats.totalActions}</div>
                        <div className="text-xs text-gray-500 mt-1">Actions</div>
                    </div>
                    <div className="bg-white rounded-xl p-4 text-center shadow-sm border border-gray-100">
                        <div className="text-2xl font-bold text-[#22C55E]">{mockUserProfile.stats.positiveActions}</div>
                        <div className="text-xs text-gray-500 mt-1">Positives</div>
                    </div>
                    <div className="bg-white rounded-xl p-4 text-center shadow-sm border border-gray-100">
                        <div className="text-2xl font-bold text-[#EF4444]">{mockUserProfile.stats.negativeActions}</div>
                        <div className="text-xs text-gray-500 mt-1">Négatives</div>
                    </div>
                </div>

                {/* Section Bio */}
                <section className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-4 space-y-3">
                    <div className="flex items-center gap-2">
                        <div className="w-1 h-6 bg-[#FFF200] rounded-full" />
                        <h2 className="text-lg font-bold text-black">Bio</h2>
                    </div>
                    <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                        {mockUserProfile.bio}
                    </p>
                </section>

                {/* Section Objectif */}
                <section className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-4 space-y-3">
                    <div className="flex items-center gap-2">
                        <div className="w-1 h-6 bg-[#FFF200] rounded-full" />
                        <h2 className="text-lg font-bold text-black">Objectif</h2>
                    </div>
                    <p className="text-gray-700 leading-relaxed">
                        {mockUserProfile.objective}
                    </p>
                </section>

                {/* Statistiques détaillées */}
                <section className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-4 space-y-4">
                    <div className="flex items-center gap-2">
                        <div className="w-1 h-6 bg-[#FFF200] rounded-full" />
                        <h2 className="text-lg font-bold text-black">Statistiques</h2>
                    </div>

                    <div className="space-y-3">
                        <div className="flex items-center justify-between py-2 border-b border-gray-100">
                            <span className="text-gray-600">Règles créées</span>
                            <span className="font-bold text-black">{mockUserProfile.stats.rulesCreated}</span>
                        </div>
                        <div className="flex items-center justify-between py-2 border-b border-gray-100">
                            <span className="text-gray-600">Votes participés</span>
                            <span className="font-bold text-black">{mockUserProfile.stats.votesParticipated}</span>
                        </div>
                        <div className="flex items-center justify-between py-2">
                            <span className="text-gray-600">Membre depuis</span>
                            <span className="font-bold text-black">{mockUserProfile.joinedDate}</span>
                        </div>
                    </div>
                </section>

                {/* Actions rapides */}
                <section className="space-y-3">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide px-2">
                        Actions rapides
                    </h3>

                    <Link href="/history" className="block">
                        <button className="w-full flex items-center justify-between p-4 bg-white hover:bg-gray-50 rounded-xl shadow-sm border border-gray-100 transition-colors">
                            <div className="flex items-center gap-3">
                                <Image
                                    src="/icons/history.svg"
                                    alt="Historique"
                                    width={24}
                                    height={24}
                                    className="opacity-60"
                                />
                                <span className="font-semibold text-gray-700">Mon historique</span>
                            </div>
                            <span className="text-gray-400">→</span>
                        </button>
                    </Link>

                    <Link href="/regles" className="block">
                        <button className="w-full flex items-center justify-between p-4 bg-white hover:bg-gray-50 rounded-xl shadow-sm border border-gray-100 transition-colors">
                            <div className="flex items-center gap-3">
                                <Image
                                    src="/icons/vote.svg"
                                    alt="Règles"
                                    width={24}
                                    height={24}
                                    className="opacity-60"
                                />
                                <span className="font-semibold text-gray-700">Règles du club</span>
                            </div>
                            <span className="text-gray-400">→</span>
                        </button>
                    </Link>

                    <Link href="/settings" className="block">
                        <button className="w-full flex items-center justify-between p-4 bg-white hover:bg-gray-50 rounded-xl shadow-sm border border-gray-100 transition-colors">
                            <div className="flex items-center gap-3">
                                <Image
                                    src="/icons/settings.svg"
                                    alt="Paramètres"
                                    width={24}
                                    height={24}
                                    className="opacity-60"
                                />
                                <span className="font-semibold text-gray-700">Paramètres</span>
                            </div>
                            <span className="text-gray-400">→</span>
                        </button>
                    </Link>
                </section>

                {/* Badge membre */}
                <div className="mt-8 text-center">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-yellow-200 to-yellow-300 rounded-full">
                        <span className="text-sm font-bold text-gray-800">✨ Membre Actif</span>
                    </div>
                </div>
            </main>

            {/* Navigation bottom */}
            <BottomNav />
        </div>
    )
}