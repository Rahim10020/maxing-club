'use client'

import { User } from '@/types'
import { Card } from './Card'
import { AuraBar } from './AuraBar'

interface UserCardProps {
  user: User
  onClick?: () => void
}

export function UserCard({ user, onClick }: UserCardProps) {
  return (
    <Card onClick={onClick} className="p-4">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">{user.name}</h3>
          <div className={`
            text-2xl font-bold
            ${user.aura < 0 ? 'text-red-600' : user.aura >= 80 ? 'text-green-600' : 'text-gray-900'}
          `}>
            {user.aura}
          </div>
        </div>
        <AuraBar aura={user.aura} showLabel={false} />
      </div>
    </Card>
  )
}
