'use client'

import { useState, useCallback } from 'react'
import { voteOnProposal, hasUserVoted } from '@/lib/supabase/queries'
import { addPendingVote } from '@/lib/idb/queue'
import { isOnline } from '@/lib/idb/db'

function getErrorMessage(err: unknown, fallback: string) {
    if (err instanceof Error) return err.message
    if (typeof err === 'string') return err
    return fallback
}

/**
 * Hook pour gérer le vote sur une proposition
 *
 * @param proposalId - ID de la proposition
 * @param userId - ID de l'utilisateur votant
 * @returns Fonction de vote + états
 */
export function useVote(proposalId: string, userId: string | null | undefined) {
    const [isVoting, setIsVoting] = useState(false)
    const [hasVoted, setHasVoted] = useState(false)
    const [error, setError] = useState<string | null>(null)

    // Vérifier si l'utilisateur a déjà voté
    const checkIfVoted = useCallback(async () => {
        if (!userId) return

        try {
            const voted = await hasUserVoted(proposalId, userId)
            setHasVoted(voted)
        } catch (err) {
            console.error('Erreur lors de la vérification du vote:', err)
        }
    }, [proposalId, userId])

    // Fonction pour voter
    const vote = useCallback(async (voteFor: boolean) => {
        if (!userId) {
            setError('Vous devez être connecté pour voter')
            return { success: false }
        }

        if (hasVoted) {
            setError('Vous avez déjà voté pour cette proposition')
            return { success: false }
        }

        setIsVoting(true)
        setError(null)

        try {
            // Vérifier si on est en ligne
            if (isOnline()) {
                // Mode en ligne - vote direct
                const result = await voteOnProposal(proposalId, userId, voteFor)

                if (result.success) {
                    setHasVoted(true)

                    // Message de succès
                    if (result.resolved) {
                        return {
                            success: true,
                            message: result.status === 'accepted'
                                ? '✅ Vote enregistré ! Proposition acceptée !'
                                : '❌ Vote enregistré. Proposition rejetée.'
                        }
                    }

                    return {
                        success: true,
                        message: '✅ Vote enregistré !'
                    }
                }
            } else {
                // Mode hors ligne - sauvegarde dans IndexedDB
                await addPendingVote({
                    proposal_id: proposalId,
                    voter_id: userId,
                    vote: voteFor
                })

                setHasVoted(true)

                return {
                    success: true,
                    message: '📦 Vote enregistré localement. Il sera synchronisé à la reconnexion.'
                }
            }

            return { success: false }
        } catch (err: unknown) {
            const errorMessage = getErrorMessage(err, 'Erreur lors du vote')
            setError(errorMessage)
            console.error('Erreur de vote:', err)

            return {
                success: false,
                message: `❌ ${errorMessage}`
            }
        } finally {
            setIsVoting(false)
        }
    }, [proposalId, userId, hasVoted])

    return {
        vote,
        hasVoted,
        isVoting,
        error,
        checkIfVoted
    }
}
