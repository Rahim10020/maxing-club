import { isOnline } from './db'
import {
    getAllPendingProposals,
    getAllPendingVotes,
    markProposalSyncing,
    markVoteSyncing,
    markProposalFailed,
    markVoteFailed,
    clearPendingProposal,
    clearPendingVote,
    resetProposalToPending,
    resetVoteToPending,
    PendingProposal,
    PendingVote
} from './queue'
import { createProposal, voteOnProposal } from '../supabase/queries'

function getErrorMessage(err: unknown, fallback: string) {
    if (err instanceof Error) return err.message
    if (typeof err === 'string') return err
    return fallback
}

/**
 * Résultat de la synchronisation
 */
export interface SyncResult {
    success: boolean
    synced: {
        proposals: number
        votes: number
    }
    failed: {
        proposals: number
        votes: number
    }
    errors: string[]
}

/**
 * Synchroniser une proposition
 */
async function syncProposal(proposal: PendingProposal): Promise<void> {
    try {
        console.log('🔄 Syncing proposition:', proposal.id)

        // Marquer comme en cours de sync
        await markProposalSyncing(proposal.id)

        // Créer la proposition dans Supabase
        await createProposal({
            type: proposal.type,
            target_user_id: proposal.target_user_id,
            proposer_id: proposal.proposer_id,
            aura_change: proposal.aura_change,
            new_rule_name: proposal.new_rule_name,
            new_rule_value: proposal.new_rule_value,
            justification: proposal.justification,
            audio_url: proposal.audio_url
        })

        // Succès - supprimer de la file
        await clearPendingProposal(proposal.id)
        console.log('✅ Proposition synchronisée:', proposal.id)
    } catch (error: unknown) {
        console.error('❌ Erreur sync proposition:', error)

        // Marquer comme échouée
        const errorMessage = getErrorMessage(error, 'Erreur inconnue')
        await markProposalFailed(proposal.id, errorMessage)

        // Retry si moins de 3 tentatives
        if (proposal.retry_count < 2) {
            await resetProposalToPending(proposal.id)
        }

        throw error
    }
}

/**
 * Synchroniser un vote
 */
async function syncVote(vote: PendingVote): Promise<void> {
    try {
        console.log('🔄 Syncing vote:', vote.id)

        // Marquer comme en cours de sync
        await markVoteSyncing(vote.id)

        // Voter dans Supabase (inclut la résolution automatique)
        await voteOnProposal(vote.proposal_id, vote.voter_id, vote.vote)

        // Succès - supprimer de la file
        await clearPendingVote(vote.id)
        console.log('✅ Vote synchronisé:', vote.id)
    } catch (error: unknown) {
        console.error('❌ Erreur sync vote:', error)

        // Gérer les erreurs spécifiques
        const errorMessage = getErrorMessage(error, 'Erreur inconnue')

        // Si double vote ou proposition résolue, supprimer de la file
        if (
            errorMessage.includes('déjà voté') ||
            errorMessage.includes('déjà été résolue')
        ) {
            console.log('⚠️ Vote obsolète, suppression:', vote.id)
            await clearPendingVote(vote.id)
            return
        }

        // Marquer comme échoué
        await markVoteFailed(vote.id, errorMessage)

        // Retry si moins de 3 tentatives
        if (vote.retry_count < 2) {
            await resetVoteToPending(vote.id)
        }

        throw error
    }
}

/**
 * Synchroniser toutes les opérations en attente
 */
export async function syncQueue(): Promise<SyncResult> {
    const result: SyncResult = {
        success: true,
        synced: { proposals: 0, votes: 0 },
        failed: { proposals: 0, votes: 0 },
        errors: []
    }

    // Vérifier la connexion
    if (!isOnline()) {
        console.log('📴 Hors ligne - synchronisation annulée')
        return {
            ...result,
            success: false,
            errors: ['Pas de connexion internet']
        }
    }

    console.log('🔄 Démarrage de la synchronisation...')

    try {
        // 1. Synchroniser les propositions
        const pendingProposals = await getAllPendingProposals()
        console.log(`📦 ${pendingProposals.length} proposition(s) à synchroniser`)

        for (const proposal of pendingProposals) {
            try {
                await syncProposal(proposal)
                result.synced.proposals++
            } catch (error: unknown) {
                result.failed.proposals++
                result.errors.push(`Proposition ${proposal.id}: ${getErrorMessage(error, 'Erreur inconnue')}`)
            }
        }

        // 2. Synchroniser les votes
        const pendingVotes = await getAllPendingVotes()
        console.log(`📦 ${pendingVotes.length} vote(s) à synchroniser`)

        for (const vote of pendingVotes) {
            try {
                await syncVote(vote)
                result.synced.votes++
            } catch (error: unknown) {
                result.failed.votes++
                result.errors.push(`Vote ${vote.id}: ${getErrorMessage(error, 'Erreur inconnue')}`)
            }
        }

        // 3. Résultat
        const totalSynced = result.synced.proposals + result.synced.votes
        const totalFailed = result.failed.proposals + result.failed.votes

        if (totalSynced > 0) {
            console.log(`✅ Synchronisation terminée: ${totalSynced} élément(s) synchronisé(s)`) 
        }

        if (totalFailed > 0) {
            console.warn(`⚠️ ${totalFailed} élément(s) en échec`)
            result.success = false
        }

        return result
    } catch (error: unknown) {
        console.error('❌ Erreur critique lors de la synchronisation:', error)
        return {
            ...result,
            success: false,
            errors: [...result.errors, `Erreur critique: ${getErrorMessage(error, 'Erreur inconnue')}`]
        }
    }
}

/**
 * Synchroniser de manière silencieuse (background)
 */
export async function syncQueueSilent(): Promise<void> {
    try {
        await syncQueue()
    } catch (error) {
        console.error('Erreur sync silencieuse:', error)
    }
}

/**
 * Configurer la synchronisation automatique
 */
export function setupAutoSync(): () => void {
    console.log('⚙️ Configuration de la synchronisation automatique')

    // Sync lors de la connexion
    const handleOnline = () => {
        console.log('🌐 Connexion rétablie - synchronisation...')
        syncQueueSilent()
    }

    // Sync lors du focus de la page
    const handleFocus = () => {
        if (isOnline()) {
            console.log('👁️ Page en focus - vérification sync...')
            syncQueueSilent()
        }
    }

    // Sync périodique toutes les 30 secondes si en ligne
    const intervalId = setInterval(() => {
        if (isOnline()) {
            syncQueueSilent()
        }
    }, 30000)

    // Écouter les événements
    window.addEventListener('online', handleOnline)
    window.addEventListener('focus', handleFocus)

    // Sync initiale
    if (isOnline()) {
        syncQueueSilent()
    }

    // Fonction de cleanup
    return () => {
        clearInterval(intervalId)
        window.removeEventListener('online', handleOnline)
        window.removeEventListener('focus', handleFocus)
    }
}
