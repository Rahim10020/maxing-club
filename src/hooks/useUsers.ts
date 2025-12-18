'use client'

import { useState, useEffect } from 'react'
import { User } from '@/types'
import { getAllUsers } from '@/lib/users'

export function useUsers() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadUsers()
  }, [])

  async function loadUsers() {
    try {
      const data = await getAllUsers()
      setUsers(data)
    } catch (error) {
      console.error('Failed to load users:', error)
    } finally {
      setLoading(false)
    }
  }

  function refresh() {
    loadUsers()
  }

  return { users, loading, refresh }
}
