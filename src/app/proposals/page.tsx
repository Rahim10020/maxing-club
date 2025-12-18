'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  AuraProposal,
  BehaviorProposal,
  UserProposal,
  User,
  Behavior
} from '@/types'
import { getPendingAuraProposals, voteOnAuraProposal, updateAuraProposalStatus } from '@/lib/aura'
import { getPendingBehaviorProposals, voteOnBehaviorProposal } from '@/lib/behaviors'
import { getPendingUserProposals, voteOnUserProposal, getAllUsers, createUser, updateUserAura } from '@/lib/users'
import { getBehaviorById } from '@/lib/behaviors'
import { Card } from '@/components/Card'
import { Button } from '@/components/Button'
import { VoteButtons } from '@/components/VoteButtons'
import { calculateProposalStatus, hasUserVoted, getVoteCounts } from '@/lib/voting'
import { addHistoryEntry } from '@/lib/history'
import { calculateNewAura } from '@/lib/voting'

// Simulated current user (in real app, would come from auth)
const CURRENT_USER_ID = 'user-1'

export default function ProposalsPage() {
  const router = useRouter()
  const [auraProposals, setAuraProposals] = useState<AuraProposal[]>([])
  const [behaviorProposals, setBehaviorProposals] = useState<BehaviorProposal[]>([])
  const [userProposals, setUserProposals] = useState<UserProposal[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadProposals()
  }, [])

  async function loadProposals() {
    try {
      const [aura, behavior, user, allUsers] = await Promise.all([
        getPendingAuraProposals(),
        getPendingBehaviorProposals(),
        getPendingUserProposals(),
        getAllUsers()
      ])
      
      setAuraProposals(aura)
      setBehaviorProposals(behavior)
      setUserProposals(user)
      setUsers(allUsers)
    } catch (error) {
      console.error('Failed to load proposals:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleVoteAura(proposalId: string, value: 'approve' | 'reject') {
    try {
      await voteOnAuraProposal(proposalId, CURRENT_USER_ID, value)
      
      // Check if vote triggers decision
      const proposal = auraProposals.find(p => p.id === proposalId)
      if (proposal) {
        proposal.votes.push({ userId: CURRENT_USER_ID, value })
        const newStatus = calculateProposalStatus(proposal.votes, users.length)
        
        if (newStatus !== 'pending') {
          await updateAuraProposalStatus(proposalId, newStatus)
          
          // If approved, apply aura change
          if (newStatus === 'approved') {
            const targetUser = users.find(u => u.id === proposal.targetUserId)
            if (targetUser) {
              const newAura = calculateNewAura(targetUser.aura, proposal.auraDelta)
              await updateUserAura(proposal.targetUserId, newAura)
              
              // Add to history
              const behavior = await getBehaviorById(proposal.behaviorId)
              await addHistoryEntry(
                'aura_change',
                proposal.initiatorId,
                proposal.targetUserId,
                `${behavior?.label}: ${proposal.reason}`,
                `Aura ${proposal.auraDelta > 0 ? '+' : ''}${proposal.auraDelta}`
              )
            }
          }
        }
      }
      
      await loadProposals()
    } catch (error) {
      console.error('Failed to vote:', error)
    }
  }

  async function handleVoteBehavior(proposalId: string, value: 'approve' | 'reject') {
    try {
      await voteOnBehaviorProposal(proposalId, CURRENT_USER_ID, value)
      await loadProposals()
    } catch (error) {
      console.error('Failed to vote:', error)
    }
  }

  async function handleVoteUser(proposalId: string, value: 'approve' | 'reject') {
    try {
      await voteOnUserProposal(proposalId, CURRENT_USER_ID, value)
      
      // Check if vote triggers decision
      const proposal = userProposals.find(p => p.id === proposalId)
      if (proposal) {
        proposal.votes.push({ userId: CURRENT_USER_ID, value })
        const newStatus = calculateProposalStatus(proposal.votes, users.length)
        
        if (newStatus === 'approved') {
          await createUser(proposal.name)
          await addHistoryEntry(
            'user_added',
            proposal.initiatorId,
            proposal.id,
            `Nouveau membre: ${proposal.name}`,
            'Approuvé'
          )
        }
      }
      
      await loadProposals()
    } catch (error) {
      console.error('Failed to vote:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-4xl mb-4">⏳</div>
          <p className="text-gray-600">Chargement...</p>
        </div>
      </div>
    )
  }

  const totalProposals = auraProposals.length + behaviorProposals.length + userProposals.length

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Votes en attente</h1>
        <p className="text-gray-600">
          {totalProposals === 0 ? 'Aucune proposition' : `${totalProposals} proposition${totalProposals > 1 ? 's' : ''}`}
        </p>
      </div>

      {totalProposals === 0 && (
        <Card className="p-8 text-center space-y-4">
          <div className="text-6xl">🗳️</div>
          <div>
            <p className="text-lg font-medium text-gray-900">Tout est à jour !</p>
            <p className="text-gray-600 mt-1">Aucune proposition en attente de vote</p>
          </div>
          <Button onClick={() => router.push('/proposal/aura')}>
            Créer une proposition
          </Button>
        </Card>
      )}

      {/* Aura Proposals */}
      {auraProposals.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-xl font-semibold">Modifications d'Aura</h2>
          {auraProposals.map(proposal => {
            const targetUser = users.find(u => u.id === proposal.targetUserId)
            const initiator = users.find(u => u.id === proposal.initiatorId)
            const hasVoted = hasUserVoted(proposal.votes, CURRENT_USER_ID)
            const voteCounts = getVoteCounts(proposal.votes)

            return (
              <Card key={proposal.id} className="p-4 space-y-4">
                <div>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-lg">{targetUser?.name}</h3>
                      <p className="text-sm text-gray-600">
                        par {initiator?.name}
                      </p>
                    </div>
                    <div className={`
                      text-2xl font-bold
                      ${proposal.auraDelta > 0 ? 'text-green-600' : 'text-red-600'}
                    `}>
                      {proposal.auraDelta > 0 ? '+' : ''}{proposal.auraDelta}
                    </div>
                  </div>
                  <p className="text-gray-700 mt-2">{proposal.reason}</p>
                </div>

                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span>✓ {voteCounts.approve}</span>
                  <span>✗ {voteCounts.reject}</span>
                  <span className="ml-auto">{proposal.votes.length} / {users.length} votes</span>
                </div>

                <VoteButtons
                  onApprove={() => handleVoteAura(proposal.id, 'approve')}
                  onReject={() => handleVoteAura(proposal.id, 'reject')}
                  hasVoted={hasVoted}
                />
              </Card>
            )
          })}
        </div>
      )}

      {/* User Proposals */}
      {userProposals.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-xl font-semibold">Nouveaux membres</h2>
          {userProposals.map(proposal => {
            const initiator = users.find(u => u.id === proposal.initiatorId)
            const hasVoted = hasUserVoted(proposal.votes, CURRENT_USER_ID)
            const voteCounts = getVoteCounts(proposal.votes)

            return (
              <Card key={proposal.id} className="p-4 space-y-4">
                <div>
                  <h3 className="font-semibold text-lg">👤 {proposal.name}</h3>
                  <p className="text-sm text-gray-600">
                    Proposé par {initiator?.name}
                  </p>
                </div>

                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span>✓ {voteCounts.approve}</span>
                  <span>✗ {voteCounts.reject}</span>
                  <span className="ml-auto">{proposal.votes.length} / {users.length} votes</span>
                </div>

                <VoteButtons
                  onApprove={() => handleVoteUser(proposal.id, 'approve')}
                  onReject={() => handleVoteUser(proposal.id, 'reject')}
                  hasVoted={hasVoted}
                />
              </Card>
            )
          })}
        </div>
      )}

      {/* Behavior Proposals */}
      {behaviorProposals.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-xl font-semibold">Nouveaux comportements</h2>
          {behaviorProposals.map(proposal => {
            const initiator = users.find(u => u.id === proposal.initiatorId)
            const hasVoted = hasUserVoted(proposal.votes, CURRENT_USER_ID)
            const voteCounts = getVoteCounts(proposal.votes)

            return (
              <Card key={proposal.id} className="p-4 space-y-4">
                <div>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-lg">{proposal.label}</h3>
                      <p className="text-sm text-gray-600">
                        par {initiator?.name}
                      </p>
                    </div>
                    <div className={`
                      text-xl font-bold
                      ${proposal.auraImpact > 0 ? 'text-green-600' : 'text-red-600'}
                    `}>
                      {proposal.auraImpact > 0 ? '+' : ''}{proposal.auraImpact}
                    </div>
                  </div>
                  <p className="text-gray-700 mt-2">{proposal.description}</p>
                </div>

                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span>✓ {voteCounts.approve}</span>
                  <span>✗ {voteCounts.reject}</span>
                  <span className="ml-auto">{proposal.votes.length} / {users.length} votes</span>
                </div>

                <VoteButtons
                  onApprove={() => handleVoteBehavior(proposal.id, 'approve')}
                  onReject={() => handleVoteBehavior(proposal.id, 'reject')}
                  hasVoted={hasVoted}
                />
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
