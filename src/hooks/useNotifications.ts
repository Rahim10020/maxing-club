'use client'

import { useState, useEffect } from 'react'
import { Notification } from '@/types'
import { getAllNotifications, getUnreadCount } from '@/lib/notifications'

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadNotifications()
  }, [])

  async function loadNotifications() {
    try {
      const data = await getAllNotifications()
      const count = await getUnreadCount()
      setNotifications(data)
      setUnreadCount(count)
    } catch (error) {
      console.error('Failed to load notifications:', error)
    } finally {
      setLoading(false)
    }
  }

  function refresh() {
    loadNotifications()
  }

  return { notifications, unreadCount, loading, refresh }
}
