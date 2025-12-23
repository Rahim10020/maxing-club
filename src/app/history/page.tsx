'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import { ProposalCard, BottomNav } from '@/components/ui'
import { getAuraHistory } from '@/lib/supabase/queries'
import { useRealtimeTable } from '@/hooks/useRealtime'

type FilterType = 'all' | 'positive' | 'negative'

function formatTimestamp(isoDate: string): string {
    const date = new Date(isoDate)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 60) return `il y a ${diffMins}min`
    if (diffHours < 24) return `il y a ${diffHours}h`
    if (diffDays === 1) return 'hier'
    if (diffDays < 7) return `il y a ${diffDays}j`
    return date.toLocaleDateString('fr-FR')
}

function periodLabel(isoDate: string): string {
    const date = new Date(isoDate)
    const now = new Date()

    const isSameDay = date.getFullYear() === now.getFullYear()
        && date.getMonth() === now.getMonth()
        && date.getDate() === now.getDate()

    if (isSameDay) return "Aujourd'hui"

    const yesterday = new Date(now)
    yesterday.setDate(now.getDate() - 1)

    const isYesterday = date.getFullYear() === yesterday.getFullYear()
        && date.getMonth() === yesterday.getMonth()
        && date.getDate() === yesterday.getDate()

    if (isYesterday) return 'Hier'

    return date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
}

export default function HistoryPage() {
    const [activeFilter, setActiveFilter] = useState<FilterType>('all')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [items, setItems] = useState<Array<{
        id: string
        avatarUrl: string
        username: string
        createdAt: string
        auraChange: number
        reason: string
    }>>([])

    const fetchHistory = useCallback(async () => {
        try {
            setLoading(true)
            const data = await getAuraHistory()
            setItems(
                data.map((h) => ({
                    id: h.id,
                    avatarUrl: h.avatar_url || '/icons/user.svg',
                    username: h.username,
                    createdAt: h.created_at,
                    auraChange: h.change_value,
                    reason: h.reason
                }))
            )
            setError(null)
        } catch (e) {
            console.error(e)
            setError("Impossible de charger l'historique")
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchHistory()
    }, [fetchHistory])

    // Rafraîchir en temps réel quand aura_history change
    useRealtimeTable('aura_history', () => {
        fetchHistory()
    })

    const counts = useMemo(() => {
        let positive = 0
        let negative = 0

        items.forEach((entry) => {
            if (entry.auraChange > 0) positive++
            if (entry.auraChange < 0) negative++
        })

        return { positive, negative, total: positive + negative }
    }, [items])

    const filtered = useMemo(() => {
        if (activeFilter === 'all') return items
        if (activeFilter === 'positive') return items.filter(e => e.auraChange > 0)
        if (activeFilter === 'negative') return items.filter(e => e.auraChange < 0)
        return items
    }, [items, activeFilter])

    const grouped = useMemo(() => {
        const map = new Map<string, typeof filtered>()
        for (const entry of filtered) {
            const label = periodLabel(entry.createdAt)
            const existing = map.get(label)
            if (existing) existing.push(entry)
            else map.set(label, [entry])
        }

        return Array.from(map.entries()).map(([period, entries]) => ({ period, entries }))
    }, [filtered])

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
                            Suivez chaque changement d&apos;aura en temps réel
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

                {/* États */}
                {loading ? (
                    <div className="space-y-4">
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="h-40 bg-gray-200 rounded-xl animate-pulse" />
                        ))}
                    </div>
                ) : error ? (
                    <div className="bg-[#FEE2E2] rounded-xl p-6 text-center border border-[#EF4444]">
                        <p className="text-[#DC2626] font-semibold mb-2">Erreur de chargement</p>
                        <p className="text-sm text-gray-600">{error}</p>
                    </div>
                ) : grouped.length > 0 ? (
                    <div className="space-y-8">
                        {grouped.map((periodData) => (
                            <div key={periodData.period} className="space-y-4">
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
                                            timestamp={formatTimestamp(entry.createdAt)}
                                            type="aura"
                                            auraChange={entry.auraChange}
                                            justification={entry.reason}
                                            votesFor={0}
                                            votesTotal={0}
                                            status="accepted"
                                            showVoteButtons={false}
                                            hasAudio={false}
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
                {!loading && !error && grouped.length > 0 && (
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
