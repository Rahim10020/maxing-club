'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { User, Behavior } from '@/types'
import { getAllUsers } from '@/lib/users'
import { getAllBehaviors } from '@/lib/behaviors'
import { createAuraProposal } from '@/lib/aura'
import { createNotification } from '@/lib/notifications'
import { Card } from '@/components/Card'
import { Button } from '@/components/Button'

// Simulated current user
const CURRENT_USER_ID = 'user-1'

export default function NewAuraProposalPage() {
  const router = useRouter()
  const [users, setUsers] = useState<User[]>([])
  const [behaviors, setBehaviors] = useState<Behavior[]>([])
  const [selectedUserId, setSelectedUserId] = useState('')
  const [selectedBehaviorId, setSelectedBehaviorId] = useState('')
  const [auraDelta, setAuraDelta] = useState(0)
  const [reason, setReason] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    try {
      const [usersData, behaviorsData] = await Promise.all([
        getAllUsers(),
        getAllBehaviors()
      ])
      setUsers(usersData)
      setBehaviors(behaviorsData)
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // Auto-set delta when behavior is selected
    if (selectedBehaviorId) {
      const behavior = behaviors.find(b => b.id === selectedBehaviorId)
      if (behavior) {
        setAuraDelta(behavior.auraImpact)
      }
    }
  }, [selectedBehaviorId, behaviors])

  async function handleSubmit() {
    if (!selectedUserId || !selectedBehaviorId || !reason.trim()) {
      alert('Veuillez remplir tous les champs')
      return
    }

    setSubmitting(true)
    try {
      const behavior = behaviors.find(b => b.id === selectedBehaviorId)
      if (!behavior) return

      await createAuraProposal(
        selectedUserId,
        CURRENT_USER_ID,
        selectedBehaviorId,
        auraDelta,
        reason.trim(),
        behavior.auraImpact
      )

      // Create notification
      const targetUser = users.find(u => u.id === selectedUserId)
      await createNotification(
        'new_proposal',
        'Nouvelle proposition',
        `Proposition de modification d'aura pour ${targetUser?.name}`
      )

      router.push('/proposals')
    } catch (error) {
      console.error('Failed to create proposal:', error)
      alert('Erreur lors de la création de la proposition')
    } finally {
      setSubmitting(false)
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

  const selectedBehavior = behaviors.find(b => b.id === selectedBehaviorId)
  const baseImpact = selectedBehavior?.auraImpact || 0
  const canAdjust = selectedBehaviorId !== ''
  const deltaFromBase = auraDelta - baseImpact

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="space-y-2">
        <button
          onClick={() => router.back()}
          className="text-accent-600 font-medium"
        >
          ← Retour
        </button>
        <h1 className="text-3xl font-bold">Modifier l'Aura</h1>
        <p className="text-gray-600">Proposer un changement d'aura</p>
      </div>

      <Card className="p-6 space-y-6">
        {/* Select User */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Membre concerné *
          </label>
          <select
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-accent-500"
          >
            <option value="">Sélectionner un membre</option>
            {users.map(user => (
              <option key={user.id} value={user.id}>
                {user.name} (Aura: {user.aura})
              </option>
            ))}
          </select>
        </div>

        {/* Select Behavior */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Comportement *
          </label>
          <select
            value={selectedBehaviorId}
            onChange={(e) => setSelectedBehaviorId(e.target.value)}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-accent-500"
          >
            <option value="">Sélectionner un comportement</option>
            {behaviors.map(behavior => (
              <option key={behavior.id} value={behavior.id}>
                {behavior.label} ({behavior.auraImpact > 0 ? '+' : ''}{behavior.auraImpact})
              </option>
            ))}
          </select>
          {selectedBehavior && (
            <p className="mt-2 text-sm text-gray-600">
              {selectedBehavior.description}
            </p>
          )}
        </div>

        {/* Adjust Delta */}
        {canAdjust && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ajustement (±3 max)
            </label>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setAuraDelta(Math.max(baseImpact - 3, auraDelta - 1))}
                disabled={deltaFromBase <= -3}
                className="w-12 h-12 rounded-lg bg-gray-200 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed font-bold text-xl"
              >
                −
              </button>
              <div className="flex-1 text-center">
                <div className={`text-3xl font-bold ${auraDelta > 0 ? 'text-green-600' : auraDelta < 0 ? 'text-red-600' : 'text-gray-900'}`}>
                  {auraDelta > 0 ? '+' : ''}{auraDelta}
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  Base: {baseImpact > 0 ? '+' : ''}{baseImpact}
                  {deltaFromBase !== 0 && ` (${deltaFromBase > 0 ? '+' : ''}${deltaFromBase})`}
                </div>
              </div>
              <button
                onClick={() => setAuraDelta(Math.min(baseImpact + 3, auraDelta + 1))}
                disabled={deltaFromBase >= 3}
                className="w-12 h-12 rounded-lg bg-gray-200 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed font-bold text-xl"
              >
                +
              </button>
            </div>
          </div>
        )}

        {/* Reason */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Justification *
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Expliquez pourquoi cette modification est justifiée..."
            rows={4}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-accent-500 resize-none"
          />
        </div>

        {/* Submit */}
        <Button
          onClick={handleSubmit}
          disabled={submitting || !selectedUserId || !selectedBehaviorId || !reason.trim()}
          fullWidth
        >
          {submitting ? 'Création...' : 'Créer la proposition'}
        </Button>
      </Card>

      {/* Info Card */}
      <Card className="p-4 bg-blue-50 border-blue-200">
        <p className="text-sm text-blue-900">
          ℹ️ La proposition sera soumise au vote de tous les membres. 
          Elle sera appliquée dès qu'une majorité simple l'aura approuvée.
        </p>
      </Card>
    </div>
  )
}
