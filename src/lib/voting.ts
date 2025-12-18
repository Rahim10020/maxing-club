import { Vote, ProposalStatus } from '@/types'

/**
 * Calculate if proposal has majority approval
 * Majority = more than 50% of votes are 'approve'
 */
export function hasMajority(votes: Vote[], totalUsers: number): boolean {
  if (totalUsers === 0) return false
  
  const approveCount = votes.filter(v => v.value === 'approve').length
  return approveCount > totalUsers / 2
}

/**
 * Calculate if proposal has majority rejection
 */
export function hasMajorityRejection(votes: Vote[], totalUsers: number): boolean {
  if (totalUsers === 0) return false
  
  const rejectCount = votes.filter(v => v.value === 'reject').length
  return rejectCount > totalUsers / 2
}

/**
 * Determine proposal status based on votes
 */
export function calculateProposalStatus(votes: Vote[], totalUsers: number): ProposalStatus {
  if (hasMajority(votes, totalUsers)) {
    return 'approved'
  }
  if (hasMajorityRejection(votes, totalUsers)) {
    return 'rejected'
  }
  return 'pending'
}

/**
 * Check if user has already voted
 */
export function hasUserVoted(votes: Vote[], userId: string): boolean {
  return votes.some(v => v.userId === userId)
}

/**
 * Get vote counts
 */
export function getVoteCounts(votes: Vote[]): { approve: number; reject: number } {
  return {
    approve: votes.filter(v => v.value === 'approve').length,
    reject: votes.filter(v => v.value === 'reject').length,
  }
}

/**
 * Validate aura delta (±3 max from behavior base)
 */
export function validateAuraDelta(behaviorImpact: number, delta: number): boolean {
  const diff = Math.abs(delta - behaviorImpact)
  return diff <= 3
}

/**
 * Cap aura at 100
 */
export function capAura(aura: number): number {
  return Math.min(100, aura)
}

/**
 * Calculate new aura after change
 */
export function calculateNewAura(currentAura: number, delta: number): number {
  const newAura = currentAura + delta
  return Math.min(100, newAura) // Cap at 100, can be negative
}
