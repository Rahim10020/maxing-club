'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { ToggleTabs, ProposalCard, BottomNav } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { usePendingProposals, useResolvedProposals } from '@/hooks/useProposalsAndRules'
import { hasUserVoted } from '@/lib/supabase/queries'
import { useVote } from '@/hooks/useVote'

// Fonction utilitaire pour formater la date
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

// Composant pour une ProposalCard avec gestion du vote
function VotableProposalCard({ proposal, userId }: { proposal: any; userId: string | null }) {
    const [hasVoted, setHasVoted] = useState(false)
    const [isVoting, setIsVoting] = useState(false)
    const { vote } = useVote(proposal.id, userId)

    // Vérifier si l'utilisateur a déjà voté
    useEffect(() => {
        const checkVote = async () => {
            if (!userId) return
            const voted = await hasUserVoted(proposal.id, userId)
            setHasVoted(voted)
        }
        checkVote()
    }, [proposal.id, userId])

    const handleVote = async (voteType: 'for' | 'against') => {
        if (isVoting || hasVoted) return

        setIsVoting(true)
        const result = await vote(voteType === 'for')

        if (result.success && result.message) {
            alert(result.message)
            setHasVoted(true)
        } else if (result.message) {
            alert(result.message)
        }

        setIsVoting(false)
    }

    // Déterminer le type pour ProposalCard
    const getType = (): 'aura' | 'rule' | 'other' => {
        if (proposal.type === 'aura_change') return 'aura'
        if (proposal.type === 'new_rule') return 'rule'
        return 'other'
    }

    return (
        <ProposalCard
            avatarUrl={proposal.target_avatar || proposal.proposer_avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200'}
            username={proposal.target_username || proposal.new_rule_name || 'Membre'}
            timestamp={formatTimestamp(proposal.created_at)}
            type={getType()}
            auraChange={proposal.aura_change ?? undefined}
            title={proposal.new_rule_name ?? undefined}
            proposer={`Par ${proposal.proposer_username || 'Quelqu\'un'}`}
            justification={proposal.justification}
            votesFor={proposal.votes_for || 0}
            votesTotal={proposal.votes_total || 0}
            status={proposal.status}
            showVoteButtons={!hasVoted && !isVoting}
            hasAudio={!!proposal.audio_url}
            onVote={handleVote}
        />
    )
}

export default function NotificationsPage() {
    const router = useRouter()
    const { user } = useAuth()
    const [activeTab, setActiveTab] = useState(0) // 0 = En attente, 1 = Historique

    const { proposals: pendingProposals, loading: loadingPending } = usePendingProposals()
    const { proposals: resolvedProposals, loading: loadingResolved } = useResolvedProposals()

    const isLoading = activeTab === 0 ? loadingPending : loadingResolved
    const proposals = activeTab === 0 ? pendingProposals : resolvedProposals

    return (
        <div className="min-h-screen bg-[#F5F5DC] pb-20">
            {/* Header */}
            <header className="sticky top-0 z-40 bg-[#F5F5DC] border-b border-gray-200">
                <div className="max-w-screen-md mx-auto px-4 h-16 flex items-center">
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

                    <h1 className="flex-1 text-xl font-bold text-black text-center pr-10">
                        Notifications/Votes
                    </h1>
                </div>
            </header>

            {/* Contenu principal */}
            <main className="max-w-screen-md mx-auto px-4 py-6 space-y-6">
                {/* Toggle Tabs */}
                <div className="flex justify-center">
                    <ToggleTabs
                        options={['En attente', 'Historique']}
                        activeIndex={activeTab}
                        onChange={setActiveTab}
                    />
                </div>

                {/* Liste des propositions */}
                {isLoading ? (
                    <div className="space-y-4">
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="h-40 bg-gray-200 rounded-xl animate-pulse" />
                        ))}
                    </div>
                ) : proposals.length === 0 ? (
                    <div className="bg-white/50 rounded-xl p-8 text-center border border-gray-200">
                        <p className="text-gray-500">
                            {activeTab === 0
                                ? '✨ Aucune proposition en attente'
                                : '📋 Aucun historique pour le moment'
                            }
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4 pb-8">
                        {proposals.map((proposal) => (
                            activeTab === 0 ? (
                                <VotableProposalCard
                                    key={proposal.id}
                                    proposal={proposal}
                                    userId={user?.id || null}
                                />
                            ) : (
                                <ProposalCard
                                    key={proposal.id}
                                    avatarUrl={proposal.target_avatar || proposal.proposer_avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200'}
                                    username={proposal.target_username || proposal.new_rule_name || 'Membre'}
                                    timestamp={formatTimestamp(proposal.created_at)}
                                    type={proposal.type === 'aura_change' ? 'aura' : proposal.type === 'new_rule' ? 'rule' : 'other'}
                                    auraChange={proposal.aura_change ?? undefined}
                                    title={proposal.new_rule_name ?? undefined}
                                    proposer={`Par ${proposal.proposer_username || 'Quelqu\'un'}`}
                                    justification={proposal.justification}
                                    votesFor={proposal.votes_for || 0}
                                    votesTotal={proposal.votes_total || 0}
                                    status={proposal.status}
                                    showVoteButtons={false}
                                    hasAudio={!!proposal.audio_url}
                                />
                            )
                        ))}
                    </div>
                )}

                {/* Message informatif */}
                {!isLoading && proposals.length > 0 && activeTab === 0 && (
                    <div className="bg-[#FEFFC4] rounded-xl p-4 border border-[#FFF200]">
                        <p className="text-sm text-gray-700 text-center">
                            💡 Votez pour ou contre chaque proposition
                        </p>
                    </div>
                )}
            </main>

            <BottomNav />
        </div>
    )
}