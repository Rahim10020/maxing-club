'use client'

import { useEffect, useState } from 'react'
import { HistoryEntry, User } from '@/types'
import { getAllHistory } from '@/lib/history'
import { getAllUsers } from '@/lib/users'
import { Card } from '@/components/Card'

export default function HistoryPage() {
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadHistory()
  }, [])

  async function loadHistory() {
    try {
      const [historyData, usersData] = await Promise.all([
        getAllHistory(),
        getAllUsers()
      ])
      setHistory(historyData)
      setUsers(usersData)
    } catch (error) {
      console.error('Failed to load history:', error)
    } finally {
      setLoading(false)
    }
  }

  function getUserName(userId: string): string {
    return users.find(u => u.id === userId)?.name || 'Inconnu'
  }

  function formatDate(timestamp: number): string {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'À l\'instant'
    if (diffMins < 60) return `Il y a ${diffMins} min`
    if (diffHours < 24) return `Il y a ${diffHours}h`
    if (diffDays < 7) return `Il y a ${diffDays}j`
    
    return date.toLocaleDateString('fr-FR', { 
      day: 'numeric', 
      month: 'short',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    })
  }

  function getIcon(actionType: HistoryEntry['actionType']): string {
    switch (actionType) {
      case 'aura_change': return '⚡'
      case 'behavior_added': return '➕'
      case 'user_added': return '👤'
      default: return '📝'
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

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Historique</h1>
        <p className="text-gray-600">
          {history.length === 0 ? 'Aucune action' : `${history.length} action${history.length > 1 ? 's' : ''}`}
        </p>
      </div>

      {history.length === 0 && (
        <Card className="p-8 text-center space-y-4">
          <div className="text-6xl">📜</div>
          <div>
            <p className="text-lg font-medium text-gray-900">Aucun historique</p>
            <p className="text-gray-600 mt-1">Les actions du groupe apparaîtront ici</p>
          </div>
        </Card>
      )}

      {/* History Timeline */}
      <div className="space-y-3">
        {history.map((entry, index) => (
          <Card key={entry.id} className="p-4">
            <div className="flex gap-4">
              {/* Icon */}
              <div className="flex-shrink-0">
                <div className="w-10 h-10 rounded-full bg-accent-100 flex items-center justify-center text-xl">
                  {getIcon(entry.actionType)}
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">
                      {entry.description}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      par {getUserName(entry.initiatorId)}
                    </p>
                  </div>
                  <div className="flex-shrink-0">
                    <span className="inline-block px-3 py-1 rounded-full bg-green-100 text-green-800 text-xs font-medium">
                      {entry.result}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  {formatDate(entry.createdAt)}
                </p>
              </div>
            </div>

            {/* Separator line for all but last item */}
            {index < history.length - 1 && (
              <div className="ml-5 mt-4 border-l-2 border-gray-200 h-4" />
            )}
          </Card>
        ))}
      </div>
    </div>
  )
}
