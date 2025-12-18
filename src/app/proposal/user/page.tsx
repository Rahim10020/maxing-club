'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createUserProposal } from '@/lib/users'
import { createNotification } from '@/lib/notifications'
import { Card } from '@/components/Card'
import { Button } from '@/components/Button'

// Simulated current user
const CURRENT_USER_ID = 'user-1'

export default function NewUserProposalPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit() {
    if (!name.trim()) {
      alert('Veuillez entrer un nom')
      return
    }

    setSubmitting(true)
    try {
      await createUserProposal(name.trim(), CURRENT_USER_ID)

      // Create notification
      await createNotification(
        'new_proposal',
        'Nouvelle proposition',
        `Proposition d'ajout d'un nouveau membre: ${name}`
      )

      router.push('/proposals')
    } catch (error) {
      console.error('Failed to create proposal:', error)
      alert('Erreur lors de la création de la proposition')
    } finally {
      setSubmitting(false)
    }
  }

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
        <h1 className="text-3xl font-bold">Ajouter un ami</h1>
        <p className="text-gray-600">Proposer un nouveau membre</p>
      </div>

      <Card className="p-6 space-y-6">
        {/* Name Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nom du nouveau membre *
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Entrez le nom"
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-accent-500"
            autoFocus
          />
        </div>

        {/* Submit */}
        <Button
          onClick={handleSubmit}
          disabled={submitting || !name.trim()}
          fullWidth
        >
          {submitting ? 'Création...' : 'Créer la proposition'}
        </Button>
      </Card>

      {/* Info Card */}
      <Card className="p-4 bg-blue-50 border-blue-200">
        <p className="text-sm text-blue-900">
          ℹ️ La proposition sera soumise au vote de tous les membres. 
          Le nouveau membre sera ajouté dès qu'une majorité simple l'aura approuvé.
        </p>
      </Card>

      {/* Default Aura Info */}
      <Card className="p-4 bg-gray-50 border-gray-200">
        <p className="text-sm text-gray-700">
          📊 Le nouveau membre commencera avec <span className="font-bold">50 Aura</span>
        </p>
      </Card>
    </div>
  )
}
