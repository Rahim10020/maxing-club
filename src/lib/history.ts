import { getDB } from '@/db/indexeddb'
import { HistoryEntry, HistoryActionType } from '@/types'
import { v4 as uuidv4 } from 'uuid'

/**
 * Add entry to history
 */
export async function addHistoryEntry(
  actionType: HistoryActionType,
  initiatorId: string,
  targetId: string,
  description: string,
  result: string
): Promise<HistoryEntry> {
  const db = await getDB()
  const entry: HistoryEntry = {
    id: uuidv4(),
    actionType,
    initiatorId,
    targetId,
    description,
    result,
    createdAt: Date.now(),
  }
  await db.add('history', entry)
  return entry
}

/**
 * Get all history entries (sorted by date, newest first)
 */
export async function getAllHistory(): Promise<HistoryEntry[]> {
  const db = await getDB()
  const entries = await db.getAllFromIndex('history', 'by-date')
  return entries.reverse() // Newest first
}

/**
 * Get history for specific user
 */
export async function getHistoryForUser(userId: string): Promise<HistoryEntry[]> {
  const db = await getDB()
  const allHistory = await getAllHistory()
  return allHistory.filter(
    entry => entry.initiatorId === userId || entry.targetId === userId
  )
}

/**
 * Get history by action type
 */
export async function getHistoryByType(actionType: HistoryActionType): Promise<HistoryEntry[]> {
  const db = await getDB()
  const allHistory = await getAllHistory()
  return allHistory.filter(entry => entry.actionType === actionType)
}
