// Core entities
export interface User {
  id: string
  name: string
  aura: number // max 100, peut être négatif
  createdAt: number
}

export interface Behavior {
  id: string
  label: string
  description: string
  auraImpact: number
  createdAt: number
}

// Proposals
export type ProposalStatus = 'pending' | 'approved' | 'rejected'

export interface BehaviorProposal {
  id: string
  label: string
  description: string
  auraImpact: number
  initiatorId: string
  votes: Vote[]
  status: ProposalStatus
  createdAt: number
}

export interface AuraProposal {
  id: string
  targetUserId: string
  initiatorId: string
  behaviorId: string
  auraDelta: number // ±3 max
  reason: string
  votes: Vote[]
  status: ProposalStatus
  createdAt: number
}

export interface UserProposal {
  id: string
  name: string
  initiatorId: string
  votes: Vote[]
  status: ProposalStatus
  createdAt: number
}

// Votes
export type VoteValue = 'approve' | 'reject'

export interface Vote {
  userId: string
  value: VoteValue
}

// History
export type HistoryActionType = 'aura_change' | 'behavior_added' | 'user_added'

export interface HistoryEntry {
  id: string
  actionType: HistoryActionType
  initiatorId: string
  targetId: string
  description: string
  result: string
  createdAt: number
}

// Notification
export type NotificationType = 'new_proposal' | 'vote_required' | 'decision_made'

export interface Notification {
  id: string
  type: NotificationType
  title: string
  message: string
  proposalId?: string
  createdAt: number
  read: boolean
}

// Sync Queue
export interface SyncAction {
  id: string
  type: 'vote' | 'proposal' | 'user_add' | 'behavior_add'
  data: unknown
  createdAt: number
  synced: boolean
}
