// Types pour les tables Supabase
// Basé sur le schéma de base de données

export interface Profile {
    id: string
    username: string
    avatar_url: string | null
    description: string | null
    bio: string | null
    objectif: string | null
    aura_general: number
    aura_mensuelle: number
    created_at: string
    updated_at: string
}

export interface Rule {
    id: string
    name: string
    aura_value: number
    category: 'popular' | 'sanction'
    is_active: boolean
    created_by: string | null
    created_at: string
}

export interface Proposal {
    id: string
    type: 'aura_change' | 'new_rule' | 'rule_update' | 'add_member'
    target_user_id: string | null
    proposer_id: string
    aura_change: number | null
    rule_id: string | null
    new_rule_name: string | null
    new_rule_value: number | null
    justification: string
    audio_url: string | null
    status: 'pending' | 'accepted' | 'rejected'
    created_at: string
    resolved_at: string | null
    expires_at: string
}

export interface ProposalWithStats extends Proposal {
    votes_for: number
    votes_total: number
    proposer_username: string | null
    proposer_avatar: string | null
    target_username: string | null
    target_avatar: string | null
}

export interface Vote {
    id: string
    proposal_id: string
    voter_id: string
    vote: boolean // true = pour, false = contre
    created_at: string
}

export interface AuraHistory {
    id: string
    user_id: string
    change_value: number
    reason: string
    proposal_id: string | null
    created_at: string
}

export interface AuraHistoryWithUser extends AuraHistory {
    username: string
    avatar_url: string | null
}

export interface Notification {
    id: string
    user_id: string
    type: 'new_proposal' | 'vote_required' | 'proposal_accepted' | 'proposal_rejected' | 'aura_changed'
    title: string
    message: string
    link: string | null
    read: boolean
    created_at: string
}

// Types pour le classement avec rang
export interface LeaderboardEntry {
    id: string
    username: string
    avatar_url: string | null
    description: string | null
    aura_general: number
    aura_mensuelle: number
    rank: number
}

// Types pour les réponses de requêtes
export interface VoteStats {
    votes_for: number
    votes_against: number
    votes_total: number
}

// Type pour les erreurs Supabase
export interface SupabaseError {
    message: string
    details: string
    hint: string
    code: string
}