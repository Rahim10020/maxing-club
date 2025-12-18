import { getDB } from '@/db/indexeddb'
import { AuraProposal, Vote } from '@/types'
import { v4 as uuidv4 } from 'uuid'
import { addToSyncQueue } from '@/db/sync'
import { validateAuraDelta } from './voting'

/**
 * Create aura change proposal
 */
export async function createAuraProposal(
  targetUserId: string,
  initiatorId: string,
  behaviorId: string,
  auraDelta: number,
  reason: string,
  behaviorBaseImpact: number
): Promise<AuraProposal> {
  // Validate delta (±3 max from behavior base)
  if (!validateAuraDelta(behaviorBaseImpact, auraDelta)) {
    throw new Error('Delta must be within ±3 of behavior base impact')
  }

  const db = await getDB()
  const proposal: AuraProposal = {
    id: uuidv4(),
    targetUserId,
    initiatorId,
    behaviorId,
    auraDelta,
    reason,
    votes: [],
    status: 'pending',
    createdAt: Date.now(),
  }
  await db.add('auraProposals', proposal)
  await addToSyncQueue('proposal', proposal)
  return proposal
}

/**
 * Get pending aura proposals
 */
export async function getPendingAuraProposals(): Promise<AuraProposal[]> {
  const db = await getDB()
  return db.getAllFromIndex('auraProposals', 'by-status', 'pending')
}

/**
 * Get all aura proposals
 */
export async function getAllAuraProposals(): Promise<AuraProposal[]> {
  const db = await getDB()
  return db.getAll('auraProposals')
}

/**
 * Vote on aura proposal
 */
export async function voteOnAuraProposal(
  proposalId: string,
  userId: string,
  value: Vote['value']
): Promise<void> {
  const db = await getDB()
  const proposal = await db.get('auraProposals', proposalId)
  if (!proposal) throw new Error('Proposal not found')

  // Remove existing vote from this user
  proposal.votes = proposal.votes.filter(v => v.userId !== userId)
  // Add new vote
  proposal.votes.push({ userId, value })

  await db.put('auraProposals', proposal)
  await addToSyncQueue('vote', { proposalId, userId, value })
}

/**
 * Get aura proposal by ID
 */
export async function getAuraProposalById(id: string): Promise<AuraProposal | undefined> {
  const db = await getDB()
  return db.get('auraProposals', id)
}

/**
 * Update aura proposal status
 */
export async function updateAuraProposalStatus(
  proposalId: string,
  status: AuraProposal['status']
): Promise<void> {
  const db = await getDB()
  const proposal = await db.get('auraProposals', proposalId)
  if (!proposal) throw new Error('Proposal not found')

  proposal.status = status
  await db.put('auraProposals', proposal)
}
