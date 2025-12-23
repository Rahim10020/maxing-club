'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { ToggleTabs, ProposalCard, BottomNav } from '@/components/ui'

// Mock data - Propositions en attente
const pendingProposals = [
    {
        id: 1,
        avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200',
        username: 'Rodrigue',
        timestamp: 'il y a 2h',
        type: 'aura' as const,
        auraChange: 10,
        justification: 'A aidé tout le monde pour le déménagement',
        votesFor: 3,
        votesTotal: 4,
        status: 'pending' as const,
        showVoteButtons: true,
        hasAudio: false,
        proposer: 'Djato'
    },
    {
        id: 2,
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200',
        username: 'Jean',
        timestamp: 'il y a 5h',
        type: 'aura' as const,
        auraChange: -10,
        justification: 'N\'a pas respecté les horaires convenus',
        votesFor: 4,
        votesTotal: 5,
        status: 'pending' as const,
        showVoteButtons: true,
        hasAudio: true,
        proposer: 'Thomas'
    },
    {
        id: 3,
        avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200',
        username: 'Rodrigue',
        timestamp: 'il y a 1j',
        type: 'rule' as const,
        title: 'Nouvelle règle',
        proposer: 'Par Djato',
        justification: 'Toujours prévenir 24h à l\'avance en cas d\'absence',
        votesFor: 1,
        votesTotal: 4,
        status: 'pending' as const,
        showVoteButtons: true,
        hasAudio: false
    },
    {
        id: 4,
        avatarUrl: 'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=200',
        username: 'Marie',
        timestamp: 'il y a 1j',
        type: 'aura' as const,
        auraChange: 15,
        justification: 'Organisation impeccable de la soirée',
        votesFor: 2,
        votesTotal: 4,
        status: 'pending' as const,
        showVoteButtons: true,
        hasAudio: true,
        proposer: 'Alex'
    }
]

// Mock data - Historique
const historyProposals = [
    {
        id: 5,
        avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200',
        username: 'Djato',
        timestamp: 'il y a 2j',
        type: 'aura' as const,
        auraChange: 25,
        justification: 'Pour avoir bien préparé à manger et régalé tout le monde',
        votesFor: 5,
        votesTotal: 5,
        status: 'accepted' as const,
        showVoteButtons: false,
        hasAudio: false,
        proposer: 'Thomas'
    },
    {
        id: 6,
        avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200',
        username: 'Alex',
        timestamp: 'il y a 3j',
        type: 'aura' as const,
        auraChange: -15,
        justification: 'Comportement inapproprié lors de la réunion',
        votesFor: 1,
        votesTotal: 5,
        status: 'rejected' as const,
        showVoteButtons: false,
        hasAudio: false,
        proposer: 'Sarah'
    },
    {
        id: 7,
        avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200',
        username: 'Rodrigue',
        timestamp: 'il y a 4j',
        type: 'rule' as const,
        title: 'Nouvelle règle',
        proposer: 'Par Djato',
        justification: 'Pas de téléphone pendant les repas en commun',
        votesFor: 4,
        votesTotal: 5,
        status: 'accepted' as const,
        showVoteButtons: false,
        hasAudio: false
    },
    {
        id: 8,
        avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200',
        username: 'Sarah',
        timestamp: 'il y a 5j',
        type: 'aura' as const,
        auraChange: 20,
        justification: 'Excellente initiative pour améliorer l\'ambiance du groupe',
        votesFor: 5,
        votesTotal: 5,
        status: 'accepted' as const,
        showVoteButtons: false,
        hasAudio: true,
        proposer: 'Marie'
    },
    {
        id: 9,
        avatarUrl: 'https://images.unsplash.com/photo-1463453091185-61582044d556?w=200',
        username: 'Lucas',
        timestamp: 'il y a 6j',
        type: 'aura' as const,
        auraChange: -5,
        justification: 'Petit retard répété cette semaine',
        votesFor: 2,
        votesTotal: 5,
        status: 'rejected' as const,
        showVoteButtons: false,
        hasAudio: false,
        proposer: 'Thomas'
    }
]

export default function NotificationsPage() {
    const router = useRouter()
    const [activeTab, setActiveTab] = useState(0) // 0 = En attente, 1 = Historique

    const currentProposals = activeTab === 0 ? pendingProposals : historyProposals

    const handleVote = (proposalId: number, voteType: 'for' | 'against') => {
        // Pour l'instant : console.log (plus tard : sauvegarde locale + sync)
        console.log(`Vote pour la proposition #${proposalId}:`, voteType)

        // Simulation feedback
        alert(`Vous avez voté "${voteType === 'for' ? 'Pour' : 'Contre'}" !`)
    }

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

                {/* Message selon le tab */}
                {activeTab === 0 && pendingProposals.length > 0 && (
                    <div className="bg-white/50 rounded-xl p-3 text-center border border-gray-200">
                        <p className="text-sm text-gray-600">
                            🗳️ {pendingProposals.length} proposition{pendingProposals.length > 1 ? 's' : ''} en attente de votre vote
                        </p>
                    </div>
                )}

                {activeTab === 1 && historyProposals.length > 0 && (
                    <div className="bg-white/50 rounded-xl p-3 text-center border border-gray-200">
                        <p className="text-sm text-gray-600">
                            📜 Historique des {historyProposals.length} dernières propositions
                        </p>
                    </div>
                )}

                {/* Liste des propositions */}
                {currentProposals.length > 0 ? (
                    <div className="space-y-4 pb-8">
                        {currentProposals.map((proposal) => (
                            <ProposalCard
                                key={proposal.id}
                                avatarUrl={proposal.avatarUrl}
                                username={proposal.username}
                                timestamp={proposal.timestamp}
                                type={proposal.type}
                                auraChange={proposal.auraChange}
                                title={proposal.title}
                                proposer={proposal.proposer}
                                justification={proposal.justification}
                                votesFor={proposal.votesFor}
                                votesTotal={proposal.votesTotal}
                                status={proposal.status}
                                showVoteButtons={proposal.showVoteButtons}
                                hasAudio={proposal.hasAudio}
                                onVote={(vote) => handleVote(proposal.id, vote)}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="bg-white/50 rounded-xl p-12 text-center">
                        <p className="text-gray-500">
                            {activeTab === 0
                                ? '✨ Aucune proposition en attente'
                                : '📭 Aucun historique disponible'
                            }
                        </p>
                    </div>
                )}

                {/* Message de fin */}
                {currentProposals.length > 0 && (
                    <div className="text-center text-xs text-gray-500 pb-4">
                        <p>
                            {activeTab === 0
                                ? '⏰ N\'oubliez pas de voter avant expiration'
                                : '🏆 Historique des votes passés'
                            }
                        </p>
                    </div>
                )}
            </main>

            {/* Navigation bottom */}
            <BottomNav />
        </div>
    )
}