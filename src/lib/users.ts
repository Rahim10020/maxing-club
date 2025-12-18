import { getDB } from '@/db/indexeddb'
import { User, UserProposal, Vote } from '@/types'
import { v4 as uuidv4 } from 'uuid'
import { addToSyncQueue } from '@/db/sync'

/**
 * Get all users
 */
export async function getAllUsers(): Promise<User[]> {
  const db = await getDB()
  return db.getAll('users')
}

/**
 * Get user by ID
 */
export async function getUserById(id: string): Promise<User | undefined> {
  const db = await getDB()
  return db.get('users', id)
}

/**
 * Create new user (after proposal approval)
 */
export async function createUser(name: string): Promise<User> {
  const db = await getDB()
  const user: User = {
    id: uuidv4(),
    name,
    aura: 50, // Start at 50 aura
    createdAt: Date.now(),
  }
  await db.add('users', user)
  await addToSyncQueue('user_add', user)
  return user
}

/**
 * Update user aura
 */
export async function updateUserAura(userId: string, newAura: number): Promise<void> {
  const db = await getDB()
  const user = await db.get('users', userId)
  if (!user) throw new Error('User not found')

  user.aura = Math.min(100, newAura) // Cap at 100
  await db.put('users', user)
}

/**
 * Create user proposal
 */
export async function createUserProposal(
  name: string,
  initiatorId: string
): Promise<UserProposal> {
  const db = await getDB()
  const proposal: UserProposal = {
    id: uuidv4(),
    name,
    initiatorId,
    votes: [],
    status: 'pending',
    createdAt: Date.now(),
  }
  await db.add('userProposals', proposal)
  await addToSyncQueue('proposal', proposal)
  return proposal
}

/**
 * Get pending user proposals
 */
export async function getPendingUserProposals(): Promise<UserProposal[]> {
  const db = await getDB()
  return db.getAllFromIndex('userProposals', 'by-status', 'pending')
}

/**
 * Vote on user proposal
 */
export async function voteOnUserProposal(
  proposalId: string,
  userId: string,
  value: Vote['value']
): Promise<void> {
  const db = await getDB()
  const proposal = await db.get('userProposals', proposalId)
  if (!proposal) throw new Error('Proposal not found')

  // Remove existing vote from this user
  proposal.votes = proposal.votes.filter(v => v.userId !== userId)
  // Add new vote
  proposal.votes.push({ userId, value })

  await db.put('userProposals', proposal)
  await addToSyncQueue('vote', { proposalId, userId, value })
}
