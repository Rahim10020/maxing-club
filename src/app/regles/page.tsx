'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { RuleCard, BottomNav } from '@/components/ui'

// Type pour les règles
interface Rule {
    id: number
    text: string
    auraValue: number
    category: 'popular' | 'sanction'
}

// Mock data - Règles du club
const mockRules: Rule[] = [
    // Règles populaires (positives)
    {
        id: 1,
        text: 'Cuisiner pour le groupe',
        auraValue: 12,
        category: 'popular'
    },
    {
        id: 2,
        text: 'Organiser une sortie groupe',
        auraValue: 15,
        category: 'popular'
    },
    {
        id: 3,
        text: 'Aider un membre en difficulté',
        auraValue: 10,
        category: 'popular'
    },
    {
        id: 4,
        text: 'Chanter pour le groupe',
        auraValue: 2,
        category: 'popular'
    },
    {
        id: 5,
        text: 'Partager ses connaissances',
        auraValue: 8,
        category: 'popular'
    },
    {
        id: 6,
        text: 'Faire rire tout le monde',
        auraValue: 5,
        category: 'popular'
    },
    // Sanctions (négatives)
    {
        id: 7,
        text: 'Danser en public',
        auraValue: -12,
        category: 'sanction'
    },
    {
        id: 8,
        text: 'Parler mal français',
        auraValue: -6,
        category: 'sanction'
    },
    {
        id: 9,
        text: 'Courir en traversant la route',
        auraValue: -72,
        category: 'sanction'
    },
    {
        id: 10,
        text: 'Arriver en retard sans prévenir',
        auraValue: -8,
        category: 'sanction'
    },
    {
        id: 11,
        text: 'Oublier un anniversaire',
        auraValue: -15,
        category: 'sanction'
    },
    {
        id: 12,
        text: 'Ne pas respecter les horaires',
        auraValue: -10,
        category: 'sanction'
    },
    {
        id: 13,
        text: 'Utiliser son téléphone pendant les repas',
        auraValue: -5,
        category: 'sanction'
    }
]

type FilterType = 'all' | 'positive' | 'negative'

export default function ReglesPage() {
    const router = useRouter()
    const [activeFilter, setActiveFilter] = useState<FilterType>('all')

    // Filtrer les règles selon le filtre actif
    const getFilteredRules = () => {
        if (activeFilter === 'positive') {
            return mockRules.filter(rule => rule.auraValue > 0)
        } else if (activeFilter === 'negative') {
            return mockRules.filter(rule => rule.auraValue < 0)
        }
        return mockRules
    }

    const filteredRules = getFilteredRules()

    // Séparer les règles par catégorie (seulement pour "Tous")
    const popularRules = filteredRules.filter(rule => rule.category === 'popular')
    const sanctionRules = filteredRules.filter(rule => rule.category === 'sanction')

    // Compter les règles par type
    const positiveCount = mockRules.filter(r => r.auraValue > 0).length
    const negativeCount = mockRules.filter(r => r.auraValue < 0).length

    const handleNewRule = () => {
        router.push('/regles/new')
    }

    return (
        <div className="min-h-screen bg-[#F5F5DC] pb-20">
            {/* Header */}
            <header className="sticky top-0 z-40 bg-[#F5F5DC] border-b border-gray-200">
                <div className="max-w-screen-md mx-auto px-4 h-16 flex items-center justify-center">
                    <h1 className="text-xl font-bold text-black">
                        Règles du Club
                    </h1>
                </div>
            </header>

            {/* Contenu principal */}
            <main className="max-w-screen-md mx-auto px-4 py-6 space-y-6">
                {/* Filtres avec bouton + */}
                <div className="flex items-center justify-between gap-3">
                    {/* Toggle Tabs */}
                    <div className="inline-flex bg-gray-100 rounded-full p-1 gap-1">
                        {/* Tous */}
                        <button
                            onClick={() => setActiveFilter('all')}
                            className={`
                px-5 py-2 rounded-full font-semibold text-sm
                transition-all duration-200
                ${activeFilter === 'all'
                                    ? 'bg-[#FFF200] text-black shadow-sm'
                                    : 'bg-transparent text-gray-500 hover:text-gray-700'
                                }
              `}
                        >
                            Tous
                        </button>

                        {/* Positifs */}
                        <button
                            onClick={() => setActiveFilter('positive')}
                            className={`
                px-5 py-2 rounded-full font-semibold text-sm
                transition-all duration-200 flex items-center gap-1
                ${activeFilter === 'positive'
                                    ? 'bg-[#E6F7ED] text-[#22C55E] shadow-sm'
                                    : 'bg-transparent text-gray-500 hover:text-gray-700'
                                }
              `}
                        >
                            <span>Positifs</span>
                            <span className="text-xs opacity-70">({positiveCount})</span>
                        </button>

                        {/* Négatifs */}
                        <button
                            onClick={() => setActiveFilter('negative')}
                            className={`
                px-5 py-2 rounded-full font-semibold text-sm
                transition-all duration-200 flex items-center gap-1
                ${activeFilter === 'negative'
                                    ? 'bg-[#FECACA] text-[#EF4444] shadow-sm'
                                    : 'bg-transparent text-gray-500 hover:text-gray-700'
                                }
              `}
                        >
                            <span>Négatifs</span>
                            <span className="text-xs opacity-70">({negativeCount})</span>
                        </button>
                    </div>

                    {/* Bouton + pour nouvelle règle */}
                    <button
                        onClick={handleNewRule}
                        className="w-12 h-12 bg-[#FFF200] hover:bg-[#E6DB00] rounded-full flex items-center justify-center shadow-sm transition-all duration-200 active:scale-95 flex-shrink-0"
                        aria-label="Nouvelle règle"
                    >
                        <Image
                            src="/icons/plus.svg"
                            alt="Ajouter"
                            width={24}
                            height={24}
                        />
                    </button>
                </div>

                {/* Message informatif */}
                <div className="bg-white/50 rounded-xl p-3 text-center border border-gray-200">
                    <p className="text-sm text-gray-600">
                        {activeFilter === 'all' && `📋 ${mockRules.length} règles au total`}
                        {activeFilter === 'positive' && `✨ ${positiveCount} actions positives`}
                        {activeFilter === 'negative' && `⚠️ ${negativeCount} sanctions`}
                    </p>
                </div>

                {/* Affichage selon le filtre */}
                {activeFilter === 'all' ? (
                    // Vue "Tous" avec sections séparées
                    <div className="space-y-8">
                        {/* Section POPULAIRES */}
                        {popularRules.length > 0 && (
                            <section className="space-y-4">
                                <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wide px-2">
                                    Populaires
                                </h2>
                                <div className="space-y-3">
                                    {popularRules.map((rule) => (
                                        <RuleCard
                                            key={rule.id}
                                            text={rule.text}
                                            auraValue={rule.auraValue}
                                        />
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Section SANCTIONS */}
                        {sanctionRules.length > 0 && (
                            <section className="space-y-4">
                                <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wide px-2">
                                    Sanctions
                                </h2>
                                <div className="space-y-3">
                                    {sanctionRules.map((rule) => (
                                        <RuleCard
                                            key={rule.id}
                                            text={rule.text}
                                            auraValue={rule.auraValue}
                                        />
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>
                ) : (
                    // Vue filtrée (Positifs ou Négatifs) sans sections
                    <div className="space-y-3">
                        {filteredRules.length > 0 ? (
                            filteredRules.map((rule) => (
                                <RuleCard
                                    key={rule.id}
                                    text={rule.text}
                                    auraValue={rule.auraValue}
                                />
                            ))
                        ) : (
                            <div className="bg-white/50 rounded-xl p-12 text-center">
                                <p className="text-gray-500">
                                    Aucune règle dans cette catégorie
                                </p>
                            </div>
                        )}
                    </div>
                )}

                {/* Légende */}
                <div className="bg-white rounded-xl p-4 border border-gray-200 space-y-2">
                    <h3 className="text-sm font-semibold text-gray-700 mb-3">
                        💡 Comment ça marche ?
                    </h3>
                    <div className="space-y-2 text-sm text-gray-600">
                        <p>
                            • <span className="font-semibold text-[#22C55E]">Actions positives</span> : Augmentent votre aura
                        </p>
                        <p>
                            • <span className="font-semibold text-[#EF4444]">Sanctions</span> : Diminuent votre aura
                        </p>
                        <p>
                            • Les règles sont votées par tous les membres
                        </p>
                    </div>
                </div>

                {/* Bouton d'action secondaire */}
                <div className="pt-4">
                    <button
                        onClick={handleNewRule}
                        className="w-full h-12 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
                    >
                        <Image
                            src="/icons/plus.svg"
                            alt="Ajouter"
                            width={20}
                            height={20}
                            className="opacity-60"
                        />
                        <span>Proposer une nouvelle règle</span>
                    </button>
                </div>

                {/* Note de fin */}
                <div className="text-center text-xs text-gray-500 pb-4">
                    <p>📖 Respectez les règles pour maintenir une bonne aura</p>
                </div>
            </main>

            {/* Navigation bottom */}
            <BottomNav />
        </div>
    )
}