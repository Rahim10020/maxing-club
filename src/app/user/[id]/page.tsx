'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { User, HistoryEntry } from '@/types'
import { getUserById } from '@/lib/users'
import { getHistoryForUser } from '@/lib/history'
import { Card } from '@/components/Card'
import { AuraBar } from '@/components/AuraBar'

export default function UserProfilePage({ params: paramsPromise }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const params = React.use(paramsPromise)
  const [user, setUser] = useState<User | null>(null)
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadUserData()
  }, [params.id])

  async function loadUserData() {
    try {
      const [userData, historyData] = await Promise.all([
        getUserById(params.id),
        getHistoryForUser(params.id)
      ])

      if (userData) {
        setUser(userData)
        setHistory(historyData)
      }
    } catch (error) {
      console.error('Failed to load user:', error)
    } finally {
      setLoading(false)
    }
  }

  function formatDate(timestamp: number): string {
    const date = new Date(timestamp)
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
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

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-4xl mb-4">❌</div>
          <p className="text-gray-600">Utilisateur introuvable</p>
        </div>
      </div>
    )
  }

  const auraChanges = history.filter(h => h.actionType === 'aura_change')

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
        <h1 className="text-3xl font-bold">{user.name}</h1>
        <p className="text-gray-600">Profil du membre</p>
      </div>

      {/* Aura Card */}
      <Card className="p-6 space-y-4">
        <div className="text-center">
          <div className={`
            text-6xl font-bold mb-2
            ${user.aura < 0 ? 'text-red-600' : user.aura >= 80 ? 'text-green-600' : 'text-gray-900'}
          `}>
            {user.aura}
          </div>
          <p className="text-gray-600">Aura actuelle</p>
        </div>
        <AuraBar aura={user.aura} />
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="p-4 text-center">
          <div className="text-2xl font-bold text-accent-600">{auraChanges.length}</div>
          <div className="text-sm text-gray-600">Modifications</div>
        </Card>
        <Card className="p-4 text-center">
          <div className="text-2xl font-bold text-accent-600">
            {formatDate(user.createdAt)}
          </div>
          <div className="text-sm text-gray-600">Membre depuis</div>
        </Card>
      </div>

      {/* History */}
      <div className="space-y-3">
        <h2 className="text-xl font-semibold">Historique</h2>

        {history.length === 0 ? (
          <Card className="p-8 text-center">
            <div className="text-4xl mb-2">📊</div>
            <p className="text-gray-600">Aucune activité</p>
          </Card>
        ) : (
          history.map(entry => (
            <Card key={entry.id} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{entry.description}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {formatDate(entry.createdAt)}
                  </p>
                </div>
                <span className="inline-block px-3 py-1 rounded-full bg-green-100 text-green-800 text-xs font-medium">
                  {entry.result}
                </span>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
