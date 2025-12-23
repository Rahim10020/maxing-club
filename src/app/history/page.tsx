'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ToggleTabs, ProposalCard, BottomNav } from '@/components/ui'

// Types pour les filtres
type FilterType = 'all' | 'positive' | 'negative'

// Mock data - Historique complet groupé par période
const historyData = [
    {
        period: 'Tout à l\'heure',
        entries: [
            {
                id: 1,
                avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200',
                username: 'Djato',
                timestamp: 'il y a 30 min',
                type: 'aura' as const,
                auraChange: 12,
                justification: 'Excellente présentation du projet devant le client',
                votesFor: 5,
                votesTotal: 5,
                status: 'accepted' as const,
                showVoteButtons: false,
                hasAudio: true,
                proposer: 'Thomas'
            },
            {
                id: 2,
                avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200',
                username: 'Rodrigue',
                timestamp: 'il y a 1h',
                type: 'aura' as const,
                auraChange: 8,
                justification: 'A aidé à résoudre un problème technique urgent',
                votesFor: 4,
                votesTotal: 5,
                status: 'accepted' as const,
                showVoteButtons: false,
                hasAudio: false,
                proposer: 'Alex'
            }
        ]
    },
    {
        period: 'Hier, à 14h10',
        entries: [
            {
                id: 3,
                avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200',
                username: 'Thomas',
                timestamp: 'Hier à 14:10',
                type: 'aura' as const,
                auraChange: -7,
                justification: 'Retard sans prévenir à la réunion importante',
                votesFor: 4,
                votesTotal: 5,
                status: 'accepted' as const,
                showVoteButtons: false,
                hasAudio: false,
                proposer: 'Sarah'
            },
            {
                id: 4,
                avatarUrl: 'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=200',
                username: 'Marie',
                timestamp: 'Hier à 10:25',
                type: 'aura' as const,
                auraChange: 15,
                justification: 'Organisation parfaite de l\'événement d\'équipe',
                votesFor: 5,
                votesTotal: 5,
                status: 'accepted' as const,
                showVoteButtons: false,
                hasAudio: true,
                proposer: 'Djato'
            }
        ]
    },
    {
        period: 'Vendredi, à 10h20',
        entries: [
            {
                id: 5,
                avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200',
                username: 'Alex',
                timestamp: 'Vendredi à 10:20',
                type: 'aura' as const,
                auraChange: 22,
                justification: 'Dépassement des objectifs du trimestre et mentorat des nouveaux',
                votesFor: 5,
                votesTotal: 5,
                status: 'accepted' as const,
                showVoteButtons: false,
                hasAudio: true,
                proposer: 'Thomas'
            }
        ]
    },
    {
        period: 'Jeudi dernier',
        entries: [
            {
                id: 6,
                avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200',
                username: 'Sarah',
                timestamp: 'Jeudi à 16:45',
                type: 'aura' as const,
                auraChange: -5,
                justification: 'Manque de communication sur les délais',
                votesFor: 3,
                votesTotal: 5,
                status: 'accepted' as const,
                showVoteButtons: false,
                hasAudio: false,
                proposer: 'Marie'
            },
            {
                id: 7,
                avatarUrl: 'https://images.unsplash.com/photo-1463453091185-61582044d556?w=200',
                username: 'Lucas',
                timestamp: 'Jeudi à 09:15',
                type: 'aura' as const,
                auraChange: 18,
                justification: 'Initiative brillante qui a amélioré le workflow de toute l\'équipe',
                votesFor: 5,
                votesTotal: 5,
                status: 'accepted' as const,
                showVoteButtons: false,
                hasAudio: false,
                proposer: 'Alex'
            }
        ]
    }
]

export default function HistoryPage() {
    const [activeFilter, setActiveFilter] = useState<FilterType>('all')

    // Filtrer les données selon le filtre actif
    const getFilteredData = () => {
        if (activeFilter === 'all') {
            return historyData
        }

        return historyData.map(period => ({
            ...period,
            entries: period.entries.filter(entry => {
                if (activeFilter === 'positive') {
                    return entry.auraChange && entry.auraChange > 0
                } else if (activeFilter === 'negative') {
                    return entry.auraChange && entry.auraChange < 0
                }
                return true
            })
        })).filter(period => period.entries.length > 0)
    }

    const filteredData = getFilteredData()

    // Compter les actions par type
    const getCounts = () => {
        let positive = 0
        let negative = 0
        historyData.forEach(period => {
            period.entries.forEach(entry => {
                if (entry.auraChange && entry.auraChange > 0) positive++
                if (entry.auraChange && entry.auraChange < 0) negative++
            })
        })
        return { positive, negative, total: positive + negative }
    }

    const counts = getCounts()

    return (
        <div className="min-h-screen bg-[#F5F5DC] pb-20">
            {/* Header */}
            <header className="bg-[#F5F5DC] border-b border-gray-200">
                <div className="max-w-screen-md mx-auto px-4 py-6 space-y-3">
                    {/* Titre principal */}
                    <div className="text-center space-y-2">
                        <h1 className="text-2xl font-bold text-black">
                            Le registre de la vérité
                        </h1>
                        <p className="text-sm text-gray-600">
                            Suivez chaque changement d'aura en temps réel
                        </p>
                    </div>

                    {/* Statistiques */}
                    <div className="flex items-center justify-center gap-4 text-xs">
                        <div className="flex items-center gap-1">
                            <span className="text-[#22C55E] font-bold">▲ {counts.positive}</span>
                            <span className="text-gray-500">positives</span>
                        </div>
                        <div className="w-1 h-1 bg-gray-300 rounded-full" />
                        <div className="flex items-center gap-1">
                            <span className="text-[#EF4444] font-bold">▼ {counts.negative}</span>
                            <span className="text-gray-500">négatives</span>
                        </div>
                    </div>
                </div>
            </header>

            {/* Contenu principal */}
            <main className="max-w-screen-md mx-auto px-4 py-6 space-y-6">
                {/* Filtres */}
                <div className="space-y-3">
                    <div className="flex justify-center">
                        <div className="inline-flex bg-gray-100 rounded-full p-1 gap-1">
                            {/* Tous */}
                            <button
                                onClick={() => setActiveFilter('all')}
                                className={`
                  px-5 py-2 rounded-full font-semibold text-sm
                  transition-all duration-200 flex items-center gap-2
                  ${activeFilter === 'all'
                                        ? 'bg-[#FFF200] text-black shadow-sm'
                                        : 'bg-transparent text-gray-500 hover:text-gray-700'
                                    }
                `}
                            >
                                <span>Tous</span>
                                <span className="text-xs opacity-70">({counts.total})</span>
                            </button>

                            {/* Actions positives */}
                            <button
                                onClick={() => setActiveFilter('positive')}
                                className={`
                  px-5 py-2 rounded-full font-semibold text-sm
                  transition-all duration-200 flex items-center gap-2
                  ${activeFilter === 'positive'
                                        ? 'bg-[#E6F7ED] text-[#22C55E] shadow-sm'
                                        : 'bg-transparent text-gray-500 hover:text-gray-700'
                                    }
                `}
                            >
                                <Image
                                    src="/icons/like.svg"
                                    alt="Positives"
                                    width={16}
                                    height={16}
                                    className="opacity-60"
                                />
                                <span className="text-xs opacity-70">({counts.positive})</span>
                            </button>

                            {/* Actions négatives */}
                            <button
                                onClick={() => setActiveFilter('negative')}
                                className={`
                  px-5 py-2 rounded-full font-semibold text-sm
                  transition-all duration-200 flex items-center gap-2
                  ${activeFilter === 'negative'
                                        ? 'bg-[#FECACA] text-[#EF4444] shadow-sm'
                                        : 'bg-transparent text-gray-500 hover:text-gray-700'
                                    }
                `}
                            >
                                <span className="rotate-180 inline-block">
                                    <Image
                                        src="/icons/like.svg"
                                        alt="Négatives"
                                        width={16}
                                        height={16}
                                        className="opacity-60"
                                    />
                                </span>
                                <span className="text-xs opacity-70">({counts.negative})</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Liste groupée par période */}
                {filteredData.length > 0 ? (
                    <div className="space-y-8">
                        {filteredData.map((periodData, periodIndex) => (
                            <div key={periodIndex} className="space-y-4">
                                {/* Header de période */}
                                <div className="flex items-center gap-3">
                                    <div className="h-px flex-1 bg-gray-300" />
                                    <h2 className="text-sm font-bold text-gray-600 uppercase tracking-wide">
                                        {periodData.period}
                                    </h2>
                                    <div className="h-px flex-1 bg-gray-300" />
                                </div>

                                {/* Entrées de cette période */}
                                <div className="space-y-3">
                                    {periodData.entries.map((entry) => (
                                        <ProposalCard
                                            key={entry.id}
                                            avatarUrl={entry.avatarUrl}
                                            username={entry.username}
                                            timestamp={entry.timestamp}
                                            type={entry.type}
                                            auraChange={entry.auraChange}
                                            justification={entry.justification}
                                            votesFor={entry.votesFor}
                                            votesTotal={entry.votesTotal}
                                            status={entry.status}
                                            showVoteButtons={entry.showVoteButtons}
                                            hasAudio={entry.hasAudio}
                                            proposer={entry.proposer}
                                        />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-white/50 rounded-xl p-12 text-center">
                        <p className="text-gray-500">
                            📭 Aucune action ne correspond à ce filtre
                        </p>
                    </div>
                )}

                {/* Message de fin */}
                {filteredData.length > 0 && (
                    <div className="text-center text-xs text-gray-500 pb-4">
                        <p>📖 Fin du registre</p>
                    </div>
                )}
            </main>

            {/* Navigation bottom */}
            <BottomNav />
        </div>
    )
}