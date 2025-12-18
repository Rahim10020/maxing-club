import { getDB } from '@/db/indexeddb'
import { Behavior, BehaviorProposal, Vote } from '@/types'
import { v4 as uuidv4 } from 'uuid'
import { addToSyncQueue } from '@/db/sync'

/**
 * Get all behaviors
 */
export async function getAllBehaviors(): Promise<Behavior[]> {
  const db = await getDB()
  return db.getAll('behaviors')
}

/**
 * Get behavior by ID
 */
export async function getBehaviorById(id: string): Promise<Behavior | undefined> {
  const db = await getDB()
  return db.get('behaviors', id)
}

/**
 * Create new behavior (after proposal approval)
 */
export async function createBehavior(
  label: string,
  description: string,
  auraImpact: number
): Promise<Behavior> {
  const db = await getDB()
  const behavior: Behavior = {
    id: uuidv4(),
    label,
    description,
    auraImpact,
    createdAt: Date.now(),
  }
  await db.add('behaviors', behavior)
  await addToSyncQueue('behavior_add', behavior)
  return behavior
}

/**
 * Initialize default behaviors
 */
export async function initializeDefaultBehaviors(): Promise<void> {
  const db = await getDB()
  const existing = await db.getAll('behaviors')
  
  if (existing.length > 0) return // Already initialized

  const defaults: Omit<Behavior, 'id' | 'createdAt'>[] = [
    { label: 'Mauvais comportement', description: 'Comportement inapproprié ou déplacé', auraImpact: -10 },
    { label: 'Manque de respect', description: 'Irrespect envers un membre', auraImpact: -15 },
    { label: 'Bonne action', description: 'Action positive pour le groupe', auraImpact: 10 },
    { label: 'Leadership', description: 'Prise d\'initiative pour le groupe', auraImpact: 5 },
    { label: 'Retard répété', description: 'Retards fréquents aux rendez-vous', auraImpact: -5 },
  ]

  for (const def of defaults) {
    await createBehavior(def.label, def.description, def.auraImpact)
  }
}

/**
 * Create behavior proposal
 */
export async function createBehaviorProposal(
  label: string,
  description: string,
  auraImpact: number,
  initiatorId: string
): Promise<BehaviorProposal> {
  const db = await getDB()
  const proposal: BehaviorProposal = {
    id: uuidv4(),
    label,
    description,
    auraImpact,
    initiatorId,
    votes: [],
    status: 'pending',
    createdAt: Date.now(),
  }
  await db.add('behaviorProposals', proposal)
  await addToSyncQueue('proposal', proposal)
  return proposal
}

/**
 * Get pending behavior proposals
 */
export async function getPendingBehaviorProposals(): Promise<BehaviorProposal[]> {
  const db = await getDB()
  return db.getAllFromIndex('behaviorProposals', 'by-status', 'pending')
}

/**
 * Vote on behavior proposal
 */
export async function voteOnBehaviorProposal(
  proposalId: string,
  userId: string,
  value: Vote['value']
): Promise<void> {
  const db = await getDB()
  const proposal = await db.get('behaviorProposals', proposalId)
  if (!proposal) throw new Error('Proposal not found')

  // Remove existing vote from this user
  proposal.votes = proposal.votes.filter(v => v.userId !== userId)
  // Add new vote
  proposal.votes.push({ userId, value })

  await db.put('behaviorProposals', proposal)
  await addToSyncQueue('vote', { proposalId, userId, value })
}
