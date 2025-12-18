import { getDB } from '@/db/indexeddb'
import { Notification, NotificationType } from '@/types'
import { v4 as uuidv4 } from 'uuid'

/**
 * Create notification
 */
export async function createNotification(
  type: NotificationType,
  title: string,
  message: string,
  proposalId?: string
): Promise<Notification> {
  const db = await getDB()
  const notification: Notification = {
    id: uuidv4(),
    type,
    title,
    message,
    proposalId,
    createdAt: Date.now(),
    read: false,
  }
  await db.add('notifications', notification)
  return notification
}

/**
 * Get all notifications (sorted by date, newest first)
 */
export async function getAllNotifications(): Promise<Notification[]> {
  const db = await getDB()
  const notifications = await db.getAllFromIndex('notifications', 'by-date')
  return notifications.reverse() // Newest first
}

/**
 * Get unread notifications
 */
export async function getUnreadNotifications(): Promise<Notification[]> {
  const db = await getDB()
  const notifications = await db.getAllFromIndex('notifications', 'by-read', 0)
  return notifications.reverse()
}

/**
 * Mark notification as read
 */
export async function markNotificationAsRead(id: string): Promise<void> {
  const db = await getDB()
  const notification = await db.get('notifications', id)
  if (!notification) return

  notification.read = true
  await db.put('notifications', notification)
}

/**
 * Mark all notifications as read
 */
export async function markAllNotificationsAsRead(): Promise<void> {
  const db = await getDB()
  const unread = await getUnreadNotifications()
  
  const tx = db.transaction('notifications', 'readwrite')
  for (const notification of unread) {
    notification.read = true
    await tx.store.put(notification)
  }
  await tx.done
}

/**
 * Get unread count
 */
export async function getUnreadCount(): Promise<number> {
  const unread = await getUnreadNotifications()
  return unread.length
}
