'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { User } from '@/types'
import { getAllUsers, createUser } from '@/lib/users'
import { initializeDefaultBehaviors } from '@/lib/behaviors'
import { UserCard } from '@/components/UserCard'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'

export default function HomePage() {
  const router = useRouter()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddUser, setShowAddUser] = useState(false)
  const [newUserName, setNewUserName] = useState('')

  useEffect(() => {
    initApp()
  }, [])

  async function initApp() {
    try {
      // Initialize default behaviors if not exists
      await initializeDefaultBehaviors()
      
      // Load users
      const data = await getAllUsers()
      
      // If no users, create first user
      if (data.length === 0) {
        setShowAddUser(true)
      }
      
      setUsers(data)
    } catch (error) {
      console.error('Failed to initialize app:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleCreateFirstUser() {
    if (!newUserName.trim()) return
    
    try {
      await createUser(newUserName.trim())
      await initApp()
      setShowAddUser(false)
      setNewUserName('')
    } catch (error) {
      console.error('Failed to create user:', error)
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

  if (showAddUser) {
    return (
      <div className="p-6 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold">Bienvenue sur Maxing Club</h1>
          <p className="text-gray-600">Créez votre premier utilisateur</p>
        </div>

        <Card className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Votre nom
            </label>
            <input
              type="text"
              value={newUserName}
              onChange={(e) => setNewUserName(e.target.value)}
              placeholder="Entrez votre nom"
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-accent-500"
              autoFocus
            />
          </div>
          <Button onClick={handleCreateFirstUser} fullWidth>
            Créer mon profil
          </Button>
        </Card>
      </div>
    )
  }

  // Sort users by aura (highest first)
  const sortedUsers = [...users].sort((a, b) => b.aura - a.aura)

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Maxing Club</h1>
        <p className="text-gray-600">Classement Aura du groupe</p>
      </div>

      {/* Stats Summary */}
      <Card className="p-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-accent-600">{users.length}</div>
            <div className="text-sm text-gray-600">Membres</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-accent-600">
              {Math.round(users.reduce((sum, u) => sum + u.aura, 0) / users.length) || 0}
            </div>
            <div className="text-sm text-gray-600">Aura moyenne</div>
          </div>
        </div>
      </Card>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <Button
          variant="primary"
          fullWidth
          onClick={() => router.push('/proposal/aura')}
        >
          ⚡ Modifier Aura
        </Button>
        <Button
          variant="secondary"
          fullWidth
          onClick={() => router.push('/proposal/user')}
        >
          👤 Ajouter Ami
        </Button>
      </div>

      {/* Users List */}
      <div className="space-y-3">
        <h2 className="text-xl font-semibold">Membres</h2>
        {sortedUsers.map((user, index) => (
          <div key={user.id} className="relative">
            {/* Rank badge */}
            <div className="absolute -left-2 top-3 z-10">
              <div className={`
                w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm
                ${index === 0 ? 'bg-yellow-400 text-yellow-900' : 
                  index === 1 ? 'bg-gray-300 text-gray-700' :
                  index === 2 ? 'bg-orange-400 text-orange-900' :
                  'bg-gray-200 text-gray-600'}
              `}>
                {index + 1}
              </div>
            </div>
            <div className="ml-8">
              <UserCard
                user={user}
                onClick={() => router.push(`/user/${user.id}`)}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
