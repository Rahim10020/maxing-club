import { getDB, generateUUID, isOnline } from './db'

/**
 * Interface pour une proposition en attente
 */
export interface PendingProposal {
    id: string
    type: 'aura_change' | 'new_rule'
    target_user_id?: string
    proposer_id: string
    aura_change?: number
    new_rule_name?: string
    new_rule_value?: number
    justification: string
    audio_url?: string
    created_at: string
    sync_status: 'pending' | 'syncing' | 'failed'
    retry_count: number
    last_error?: string
}

/**
 * Interface pour un vote en attente
 */
export interface PendingVote {
    id: string
    proposal_id: string
    voter_id: string
    vote: boolean
    created_at: string
    sync_status: 'pending' | 'syncing' | 'failed'
    retry_count: number
    last_error?: string
}

/**
 * Ajouter une proposition à la file d'attente
 */
export async function addPendingProposal(proposal: Omit<PendingProposal, 'id' | 'created_at' | 'sync_status' | 'retry_count'>): Promise<string> {
    const db = await getDB()

    const pendingProposal: PendingProposal = {
        ...proposal,
        id: generateUUID(),
        created_at: new Date().toISOString(),
        sync_status: 'pending',
        retry_count: 0
    }

    await db.add('pending_proposals', pendingProposal)
    console.log('📦 Proposition ajoutée à la file:', pendingProposal.id)

    return pendingProposal.id
}

/**
 * Ajouter un vote à la file d'attente
 */
export async function addPendingVote(vote: Omit<PendingVote, 'id' | 'created_at' | 'sync_status' | 'retry_count'>): Promise<string> {
    const db = await getDB()

    const pendingVote: PendingVote = {
        ...vote,
        id: generateUUID(),
        created_at: new Date().toISOString(),
        sync_status: 'pending',
        retry_count: 0
    }

    await db.add('pending_votes', pendingVote)
    console.log('📦 Vote ajouté à la file:', pendingVote.id)

    return pendingVote.id
}

/**
 * Récupérer toutes les propositions en attente
 */
export async function getAllPendingProposals(): Promise<PendingProposal[]> {
    const db = await getDB()
    const proposals = await db.getAllFromIndex('pending_proposals', 'sync_status', 'pending')
    return proposals.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
}

/**
 * Récupérer tous les votes en attente
 */
export async function getAllPendingVotes(): Promise<PendingVote[]> {
    const db = await getDB()
    const votes = await db.getAllFromIndex('pending_votes', 'sync_status', 'pending')
    return votes.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
}

/**
 * Récupérer le nombre total d'éléments en attente
 */
export async function getPendingCount(): Promise<{ proposals: number; votes: number; total: number }> {
    const db = await getDB()
    const proposals = await db.countFromIndex('pending_proposals', 'sync_status', 'pending')
    const votes = await db.countFromIndex('pending_votes', 'sync_status', 'pending')

    return {
        proposals,
        votes,
        total: proposals + votes
    }
}

/**
 * Marquer une proposition comme en cours de sync
 */
export async function markProposalSyncing(id: string): Promise<void> {
    const db = await getDB()
    const proposal = await db.get('pending_proposals', id)

    if (proposal) {
        await db.put('pending_proposals', {
            ...proposal,
            sync_status: 'syncing'
        })
    }
}

/**
 * Marquer un vote comme en cours de sync
 */
export async function markVoteSyncing(id: string): Promise<void> {
    const db = await getDB()
    const vote = await db.get('pending_votes', id)

    if (vote) {
        await db.put('pending_votes', {
            ...vote,
            sync_status: 'syncing'
        })
    }
}

/**
 * Marquer une proposition comme échouée
 */
export async function markProposalFailed(id: string, error: string): Promise<void> {
    const db = await getDB()
    const proposal = await db.get('pending_proposals', id)

    if (proposal) {
        await db.put('pending_proposals', {
            ...proposal,
            sync_status: 'failed',
            retry_count: proposal.retry_count + 1,
            last_error: error
        })
    }
}

/**
 * Marquer un vote comme échoué
 */
export async function markVoteFailed(id: string, error: string): Promise<void> {
    const db = await getDB()
    const vote = await db.get('pending_votes', id)

    if (vote) {
        await db.put('pending_votes', {
            ...vote,
            sync_status: 'failed',
            retry_count: vote.retry_count + 1,
            last_error: error
        })
    }
}

/**
 * Remettre une proposition en attente (pour retry)
 */
export async function resetProposalToPending(id: string): Promise<void> {
    const db = await getDB()
    const proposal = await db.get('pending_proposals', id)

    if (proposal && proposal.retry_count < 3) {
        await db.put('pending_proposals', {
            ...proposal,
            sync_status: 'pending'
        })
    }
}

/**
 * Remettre un vote en attente (pour retry)
 */
export async function resetVoteToPending(id: string): Promise<void> {
    const db = await getDB()
    const vote = await db.get('pending_votes', id)

    if (vote && vote.retry_count < 3) {
        await db.put('pending_votes', {
            ...vote,
            sync_status: 'pending'
        })
    }
}

/**
 * Supprimer une proposition de la file
 */
export async function clearPendingProposal(id: string): Promise<void> {
    const db = await getDB()
    await db.delete('pending_proposals', id)
    console.log('🗑️ Proposition supprimée de la file:', id)
}

/**
 * Supprimer un vote de la file
 */
export async function clearPendingVote(id: string): Promise<void> {
    const db = await getDB()
    await db.delete('pending_votes', id)
    console.log('🗑️ Vote supprimé de la file:', id)
}

/**
 * Vider toute la file d'attente (pour debug)
 */
export async function clearAllPending(): Promise<void> {
    const db = await getDB()
    await db.clear('pending_proposals')
    await db.clear('pending_votes')
    console.log('🗑️ File d\'attente vidée')
}

/**
 * Récupérer les propositions échouées
 */
export async function getFailedProposals(): Promise<PendingProposal[]> {
    const db = await getDB()
    return await db.getAllFromIndex('pending_proposals', 'sync_status', 'failed')
}

/**
 * Récupérer les votes échoués
 */
export async function getFailedVotes(): Promise<PendingVote[]> {
    const db = await getDB()
    return await db.getAllFromIndex('pending_votes', 'sync_status', 'failed')
}