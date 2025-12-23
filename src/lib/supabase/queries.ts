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
    type AuraHistoryRow = AuraHistory & {
        profiles?: { username?: string | null; avatar_url?: string | null } | null
    }

    const transformed = (data as unknown as AuraHistoryRow[] | null)?.map((item) => ({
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
 * Voter sur une proposition et résoudre automatiquement si prêt
 */
export async function voteOnProposal(
    proposalId: string,
    userId: string,
    vote: boolean
): Promise<{ success: boolean; resolved?: boolean; status?: string }> {
    try {
        // 1. Vérifier que la proposition est toujours en pending
        const proposal = await getProposal(proposalId)
        if (!proposal) {
            throw new Error('Proposition introuvable')
        }

        if (proposal.status !== 'pending') {
            throw new Error('Cette proposition a déjà été résolue')
        }

        // 2. Vérifier que l'utilisateur n'a pas déjà voté
        const hasVoted = await hasUserVoted(proposalId, userId)
        if (hasVoted) {
            throw new Error('Vous avez déjà voté pour cette proposition')
        }

        // 3. Créer le vote
        await createVote(proposalId, userId, vote)

        // 4. Tenter de résoudre la proposition
        const resolved = await resolveProposalIfReady(proposalId)

        return {
            success: true,
            resolved: resolved.wasResolved,
            status: resolved.status
        }
    } catch (error) {
        console.error('Erreur lors du vote:', error)
        throw error
    }
}

/**
 * Résoudre une proposition si tous les votes sont arrivés
 */
export async function resolveProposalIfReady(
    proposalId: string
): Promise<{ wasResolved: boolean; status?: 'accepted' | 'rejected' }> {
    try {
        // 1. Récupérer la proposition
        const { data: proposal, error: propError } = await supabase
            .from('proposals')
            .select('*')
            .eq('id', proposalId)
            .eq('status', 'pending')
            .single()

        if (propError || !proposal) {
            console.log('Proposition non trouvée ou déjà résolue')
            return { wasResolved: false }
        }

        // 2. Compter le nombre total de membres
        const { count: totalMembers, error: countError } = await supabase
            .from('profiles')
            .select('*', { count: 'exact', head: true })

        if (countError || !totalMembers) {
            console.error('Erreur lors du comptage des membres:', countError)
            return { wasResolved: false }
        }

        // 3. Compter les votes
        const { data: votes, error: votesError } = await supabase
            .from('votes')
            .select('vote')
            .eq('proposal_id', proposalId)

        if (votesError) {
            console.error('Erreur lors du comptage des votes:', votesError)
            return { wasResolved: false }
        }

        const votesFor = votes?.filter(v => v.vote === true).length || 0
        const votesAgainst = votes?.filter(v => v.vote === false).length || 0
        const totalVotes = votes?.length || 0

        // Le proposeur ne peut pas voter, donc on compte (totalMembers - 1)
        const eligibleVoters = totalMembers - 1

        console.log(`Votes: ${votesFor}/${totalVotes} (${eligibleVoters} votants possibles)`)

        // 4. Vérifier si tous les membres ont voté
        if (totalVotes < eligibleVoters) {
            console.log('Pas encore tous les votes')
            return { wasResolved: false }
        }

        // 5. Déterminer le résultat (majorité simple > 50%)
        const isAccepted = votesFor > (totalVotes / 2)
        const newStatus = isAccepted ? 'accepted' : 'rejected'

        console.log(`Proposition ${newStatus}:`, { votesFor, votesAgainst, totalVotes })

        // 6. Mettre à jour le statut de la proposition
        const { error: updateError } = await supabase
            .from('proposals')
            .update({
                status: newStatus,
                resolved_at: new Date().toISOString()
            })
            .eq('id', proposalId)

        if (updateError) {
            console.error('Erreur lors de la mise à jour du statut:', updateError)
            return { wasResolved: false }
        }

        // 7. Si acceptée, appliquer les changements
        if (isAccepted) {
            if (proposal.type === 'aura_change' && proposal.target_user_id && proposal.aura_change) {
                // Mettre à jour l'aura
                const { data: targetProfile, error: targetProfileError } = await supabase
                    .from('profiles')
                    .select('aura_general, aura_mensuelle')
                    .eq('id', proposal.target_user_id)
                    .single()

                if (targetProfileError || !targetProfile) {
                    console.error('Erreur lors de la récupération du profil cible:', targetProfileError)
                } else {
                    const { error: auraError } = await supabase
                        .from('profiles')
                        .update({
                            aura_general: (targetProfile.aura_general ?? 0) + proposal.aura_change,
                            aura_mensuelle: (targetProfile.aura_mensuelle ?? 0) + proposal.aura_change
                        })
                        .eq('id', proposal.target_user_id)

                    if (auraError) {
                        console.error('Erreur lors de la mise à jour de l\'aura:', auraError)
                    } else {
                        // Ajouter à l'historique
                        await supabase
                            .from('aura_history')
                            .insert({
                                user_id: proposal.target_user_id,
                                change_value: proposal.aura_change,
                                reason: proposal.justification,
                                proposal_id: proposalId
                            })
                    }
                }
            } else if (proposal.type === 'new_rule' && proposal.new_rule_name && proposal.new_rule_value) {
                // Créer la nouvelle règle
                const category = proposal.new_rule_value > 0 ? 'popular' : 'sanction'

                const { error: ruleError } = await supabase
                    .from('rules')
                    .insert({
                        name: proposal.new_rule_name,
                        aura_value: proposal.new_rule_value,
                        category,
                        is_active: true,
                        created_by: proposal.proposer_id
                    })

                if (ruleError) {
                    console.error('Erreur lors de la création de la règle:', ruleError)
                }
            }
        }

        return { wasResolved: true, status: newStatus }
    } catch (error) {
        console.error('Erreur lors de la résolution:', error)
        return { wasResolved: false }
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
/**
 * Statistiques affichées sur la page Profil
 *
 * Important: aucune donnée n'est mockée; si une requête échoue, on renvoie 0.
 */
export async function getProfileStats(userId: string): Promise<{
    totalActions: number
    positiveActions: number
    negativeActions: number
    rulesCreated: number
    votesParticipated: number
}> {
    type CountQueryResponse = { count: number | null; error: unknown }

    const safeCount = async (query: PromiseLike<CountQueryResponse>): Promise<number> => {
        try {
            const { count, error } = await query
            if (error) return 0
            return count ?? 0
        } catch {
            return 0
        }
    }

    const totalActions = await safeCount(
        supabase
            .from('aura_history')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', userId) as unknown as PromiseLike<CountQueryResponse>
    )

    const positiveActions = await safeCount(
        supabase
            .from('aura_history')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', userId)
            .gt('change_value', 0) as unknown as PromiseLike<CountQueryResponse>
    )

    const negativeActions = await safeCount(
        supabase
            .from('aura_history')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', userId)
            .lt('change_value', 0) as unknown as PromiseLike<CountQueryResponse>
    )

    const rulesCreated = await safeCount(
        supabase
            .from('rules')
            .select('*', { count: 'exact', head: true })
            .eq('created_by', userId) as unknown as PromiseLike<CountQueryResponse>
    )

    const votesParticipated = await safeCount(
        supabase
            .from('votes')
            .select('*', { count: 'exact', head: true })
            .eq('voter_id', userId) as unknown as PromiseLike<CountQueryResponse>
    )

    return {
        totalActions,
        positiveActions,
        negativeActions,
        rulesCreated,
        votesParticipated
    }
}

/**
 * Récupère le rang (classement général) d'un utilisateur.
 */
export async function getUserGeneralRank(userId: string): Promise<number | null> {
    const { data, error } = await supabase
        .from('leaderboard_general')
        .select('rank')
        .eq('id', userId)
        .single()

    if (error || !data) return null

    const row: unknown = data
    if (row && typeof row == 'object' && 'rank' in row) {
        const rank = (row as { rank: unknown }).rank
        return typeof rank === 'number' ? rank : null
    }

    return null
}
