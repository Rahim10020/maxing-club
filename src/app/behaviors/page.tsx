'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Behavior } from '@/types'
import { getAllBehaviors, createBehaviorProposal } from '@/lib/behaviors'
import { createNotification } from '@/lib/notifications'
import { Card } from '@/components/Card'
import { Button } from '@/components/Button'

// Simulated current user
const CURRENT_USER_ID = 'user-1'

export default function BehaviorsPage() {
  const router = useRouter()
  const [behaviors, setBehaviors] = useState<Behavior[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [newBehavior, setNewBehavior] = useState({
    label: '',
    description: '',
    auraImpact: 0
  })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    loadBehaviors()
  }, [])

  async function loadBehaviors() {
    try {
      const data = await getAllBehaviors()
      setBehaviors(data)
    } catch (error) {
      console.error('Failed to load behaviors:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmitNewBehavior() {
    if (!newBehavior.label.trim() || !newBehavior.description.trim()) {
      alert('Veuillez remplir tous les champs')
      return
    }

    setSubmitting(true)
    try {
      await createBehaviorProposal(
        newBehavior.label.trim(),
        newBehavior.description.trim(),
        newBehavior.auraImpact,
        CURRENT_USER_ID
      )

      await createNotification(
        'new_proposal',
        'Nouvelle proposition',
        `Proposition d'ajout de comportement: ${newBehavior.label}`
      )

      setShowAddForm(false)
      setNewBehavior({ label: '', description: '', auraImpact: 0 })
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

  // Sort behaviors by impact
  const sortedBehaviors = [...behaviors].sort((a, b) => a.auraImpact - b.auraImpact)

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Comportements</h1>
        <p className="text-gray-600">{behaviors.length} comportement{behaviors.length > 1 ? 's' : ''}</p>
      </div>

      {/* Add Button */}
      {!showAddForm && (
        <Button onClick={() => setShowAddForm(true)} fullWidth>
          ➕ Proposer un nouveau comportement
        </Button>
      )}

      {/* Add Form */}
      {showAddForm && (
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Nouveau comportement</h2>
            <button
              onClick={() => setShowAddForm(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nom du comportement *
            </label>
            <input
              type="text"
              value={newBehavior.label}
              onChange={(e) => setNewBehavior({ ...newBehavior, label: e.target.value })}
              placeholder="Ex: Arrivée à l'heure"
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-accent-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description *
            </label>
            <textarea
              value={newBehavior.description}
              onChange={(e) => setNewBehavior({ ...newBehavior, description: e.target.value })}
              placeholder="Décrivez le comportement..."
              rows={3}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-accent-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Impact sur l'Aura
            </label>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setNewBehavior({ ...newBehavior, auraImpact: Math.max(-50, newBehavior.auraImpact - 5) })}
                className="w-12 h-12 rounded-lg bg-gray-200 hover:bg-gray-300 font-bold text-xl"
              >
                −
              </button>
              <div className="flex-1 text-center">
                <div className={`text-3xl font-bold ${newBehavior.auraImpact > 0 ? 'text-green-600' : newBehavior.auraImpact < 0 ? 'text-red-600' : 'text-gray-900'}`}>
                  {newBehavior.auraImpact > 0 ? '+' : ''}{newBehavior.auraImpact}
                </div>
              </div>
              <button
                onClick={() => setNewBehavior({ ...newBehavior, auraImpact: Math.min(50, newBehavior.auraImpact + 5) })}
                className="w-12 h-12 rounded-lg bg-gray-200 hover:bg-gray-300 font-bold text-xl"
              >
                +
              </button>
            </div>
          </div>

          <Button
            onClick={handleSubmitNewBehavior}
            disabled={submitting || !newBehavior.label.trim() || !newBehavior.description.trim()}
            fullWidth
          >
            {submitting ? 'Création...' : 'Créer la proposition'}
          </Button>

          <p className="text-sm text-gray-600 text-center">
            La proposition sera soumise au vote du groupe
          </p>
        </Card>
      )}

      {/* Behaviors List */}
      <div className="space-y-3">
        <h2 className="text-xl font-semibold">Liste des comportements</h2>
        {sortedBehaviors.map(behavior => (
          <Card key={behavior.id} className="p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <h3 className="font-semibold text-lg">{behavior.label}</h3>
                <p className="text-sm text-gray-600 mt-1">{behavior.description}</p>
              </div>
              <div className={`
                flex-shrink-0 px-4 py-2 rounded-lg font-bold text-lg
                ${behavior.auraImpact > 0 
                  ? 'bg-green-100 text-green-700' 
                  : 'bg-red-100 text-red-700'}
              `}>
                {behavior.auraImpact > 0 ? '+' : ''}{behavior.auraImpact}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
