import { supabase } from './client'
import type {
    Profile,
    Rule,
    Proposal,
    ProposalWithStats,
    Vote,
    AuraHistory,
    AuraHistoryWithUser,
    LeaderboardEntry,
    VoteStats
} from '@/types/supabase'

/**
 * Récupère tous les profils triés par aura mensuelle
 */
export async function getProfiles(): Promise<Profile[]> {
    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('aura_mensuelle', { ascending: false })

    if (error) {
        console.error('Erreur lors de la récupération des profils:', error)
        throw error
    }

    return data || []
}

/**
 * Récupère un profil spécifique par ID
 */
export async function getProfile(userId: string): Promise<Profile | null> {
    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

    if (error) {
        console.error('Erreur lors de la récupération du profil:', error)
        return null
    }

    return data
}

/**
 * Récupère l'aura mensuelle d'un utilisateur
 */
export async function getCurrentMonthAura(userId: string): Promise<number> {
    const { data, error } = await supabase
        .from('profiles')
        .select('aura_mensuelle')
        .eq('id', userId)
        .single()

    if (error) {
        console.error('Erreur lors de la récupération de l\'aura:', error)
        return 0
    }

    return data?.aura_mensuelle || 0
}

/**
 * Récupère le classement général avec rangs
 */
export async function getLeaderboardGeneral(): Promise<LeaderboardEntry[]> {
    const { data, error } = await supabase
        .from('leaderboard_general')
        .select('*')
        .limit(100)

    if (error) {
        console.error('Erreur lors de la récupération du classement général:', error)
        throw error
    }

    return data || []
}

/**
 * Récupère le classement mensuel avec rangs
 */
export async function getLeaderboardMonthly(): Promise<LeaderboardEntry[]> {
    const { data, error } = await supabase
        .from('leaderboard_monthly')
        .select('*')
        .limit(100)

    if (error) {
        console.error('Erreur lors de la récupération du classement mensuel:', error)
        throw error
    }

    return data || []
}

/**
 * Récupère toutes les règles actives
 */
export async function getRules(): Promise<Rule[]> {
    const { data, error } = await supabase
        .from('rules')
        .select('*')
        .eq('is_active', true)
        .order('aura_value', { ascending: false })

    if (error) {
        console.error('Erreur lors de la récupération des règles:', error)
        throw error
    }

    return data || []
}

/**
 * Récupère les propositions en attente
 */
export async function getPendingProposals(): Promise<ProposalWithStats[]> {
    const { data, error } = await supabase
        .from('proposals_with_stats')
        .select('*')
        .eq('status', 'pending')
        .order('created_at', { ascending: false })

    if (error) {
        console.error('Erreur lors de la récupération des propositions en attente:', error)
        throw error
    }

    return data || []
}

/**
 * Récupère les propositions résolues (acceptées ou rejetées)
 */
export async function getResolvedProposals(): Promise<ProposalWithStats[]> {
    const { data, error } = await supabase
        .from('proposals_with_stats')
        .select('*')
        .in('status', ['accepted', 'rejected'])
        .order('resolved_at', { ascending: false })
        .limit(50)

    if (error) {
        console.error('Erreur lors de la récupération des propositions résolues:', error)
        throw error
    }

    return data || []
}

/**
 * Récupère une proposition spécifique par ID
 */
export async function getProposal(proposalId: string): Promise<ProposalWithStats | null> {
    const { data, error } = await supabase
        .from('proposals_with_stats')
        .select('*')
        .eq('id', proposalId)
        .single()

    if (error) {
        console.error('Erreur lors de la récupération de la proposition:', error)
        return null
    }

    return data
}

/**
 * Récupère l'historique d'aura (100 derniers changements)
 */
export async function getAuraHistory(): Promise<AuraHistoryWithUser[]> {
    const { data, error } = await supabase
        .from('aura_history')
        .select(`
      *,
      profiles:user_id (
        username,
        avatar_url
      )
    `)
        .order('created_at', { ascending: false })
        .limit(100)

    if (error) {
        console.error('Erreur lors de la récupération de l\'historique:', error)
        throw error
    }

    // Transformer les données pour avoir username et avatar_url au premier niveau
    const transformed = data?.map((item: any) => ({
        ...item,
        username: item.profiles?.username || 'Utilisateur inconnu',
        avatar_url: item.profiles?.avatar_url || null
    })) || []

    return transformed
}

/**
 * Récupère l'historique d'aura d'un utilisateur spécifique
 */
export async function getUserAuraHistory(userId: string): Promise<AuraHistory[]> {
    const { data, error } = await supabase
        .from('aura_history')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(50)

    if (error) {
        console.error('Erreur lors de la récupération de l\'historique utilisateur:', error)
        throw error
    }

    return data || []
}

/**
 * Récupère les votes pour une proposition
 */
export async function getVotesForProposal(proposalId: string): Promise<Vote[]> {
    const { data, error } = await supabase
        .from('votes')
        .select('*')
        .eq('proposal_id', proposalId)
        .order('created_at', { ascending: false })

    if (error) {
        console.error('Erreur lors de la récupération des votes:', error)
        throw error
    }

    return data || []
}

/**
 * Compte les votes pour une proposition
 */
export async function countVotesForProposal(proposalId: string): Promise<VoteStats> {
    const { data, error } = await supabase
        .rpc('count_votes', { proposal_uuid: proposalId })

    if (error) {
        console.error('Erreur lors du comptage des votes:', error)
        return { votes_for: 0, votes_against: 0, votes_total: 0 }
    }

    return data || { votes_for: 0, votes_against: 0, votes_total: 0 }
}

/**
 * Vérifie si un utilisateur a déjà voté pour une proposition
 */
export async function hasUserVoted(proposalId: string, userId: string): Promise<boolean> {
    const { data, error } = await supabase
        .from('votes')
        .select('id')
        .eq('proposal_id', proposalId)
        .eq('voter_id', userId)
        .single()

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
        console.error('Erreur lors de la vérification du vote:', error)
    }

    return !!data
}

/**
 * Créer un vote
 */
export async function createVote(proposalId: string, userId: string, vote: boolean): Promise<Vote | null> {
    const { data, error } = await supabase
        .from('votes')
        .insert({
            proposal_id: proposalId,
            voter_id: userId,
            vote
        })
        .select()
        .single()

    if (error) {
        console.error('Erreur lors de la création du vote:', error)
        throw error
    }

    return data
}

/**
 * Supprimer un vote (si la proposition est encore en pending)
 */
export async function deleteVote(proposalId: string, userId: string): Promise<void> {
    const { error } = await supabase
        .from('votes')
        .delete()
        .eq('proposal_id', proposalId)
        .eq('voter_id', userId)

    if (error) {
        console.error('Erreur lors de la suppression du vote:', error)
        throw error
    }
}

/**
 * Créer une proposition
 */
export async function createProposal(proposal: {
    type: Proposal['type']
    target_user_id?: string
    proposer_id: string
    aura_change?: number
    new_rule_name?: string
    new_rule_value?: number
    justification: string
    audio_url?: string
}): Promise<Proposal | null> {
    const { data, error } = await supabase
        .from('proposals')
        .insert(proposal)
        .select()
        .single()

    if (error) {
        console.error('Erreur lors de la création de la proposition:', error)
        throw error
    }

    return data
}

/**
 * Récupère les notifications non lues d'un utilisateur
 */
export async function getUnreadNotifications(userId: string) {
    const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .eq('read', false)
        .order('created_at', { ascending: false })

    if (error) {
        console.error('Erreur lors de la récupération des notifications:', error)
        return []
    }

    return data || []
}

/**
 * Marquer une notification comme lue
 */
export async function markNotificationAsRead(notificationId: string): Promise<void> {
    const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('id', notificationId)

    if (error) {
        console.error('Erreur lors du marquage de la notification:', error)
    }
}

/**
 * Compte le nombre de propositions en attente où l'utilisateur n'a pas encore voté
 */
export async function countPendingVotesForUser(userId: string): Promise<number> {
    // Récupérer toutes les propositions en attente
    const { data: proposals, error: proposalsError } = await supabase
        .from('proposals')
        .select('id, proposer_id')
        .eq('status', 'pending')

    if (proposalsError || !proposals) {
        console.error('Erreur lors du comptage des votes en attente:', proposalsError)
        return 0
    }

    // Filtrer celles où l'utilisateur n'est pas le proposeur
    const votableProposals = proposals.filter(p => p.proposer_id !== userId)

    if (votableProposals.length === 0) {
        return 0
    }

    // Récupérer les votes de l'utilisateur pour ces propositions
    const { data: userVotes, error: votesError } = await supabase
        .from('votes')
        .select('proposal_id')
        .eq('voter_id', userId)
        .in('proposal_id', votableProposals.map(p => p.id))

    if (votesError) {
        console.error('Erreur lors de la récupération des votes utilisateur:', votesError)
        return votableProposals.length
    }

    // Compter celles où l'utilisateur n'a pas encore voté
    const votedProposalIds = new Set(userVotes?.map(v => v.proposal_id) || [])
    const pendingVotesCount = votableProposals.filter(p => !votedProposalIds.has(p.id)).length

    return pendingVotesCount
}