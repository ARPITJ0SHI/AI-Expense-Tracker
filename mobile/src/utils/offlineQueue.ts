/**
 * Offline Queue — stores expense inputs that failed to sync while offline.
 * When connectivity returns, the queue is drained automatically.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const QUEUE_KEY = '@ai_expense_tracker/offline_queue';

export interface OfflineQueueItem {
  id: string;         // local UUID to deduplicate
  input: string;      // the natural language text to parse
  timestamp: number;  // epoch ms when it was queued
}

// ─── Read / Write ─────────────────────────────────────────────────────────────

export async function getQueue(): Promise<OfflineQueueItem[]> {
  try {
    const raw = await AsyncStorage.getItem(QUEUE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as OfflineQueueItem[];
  } catch {
    return [];
  }
}

export async function enqueue(input: string): Promise<OfflineQueueItem> {
  const item: OfflineQueueItem = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    input: input.trim(),
    timestamp: Date.now(),
  };

  try {
    const current = await getQueue();
    await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify([...current, item]));
  } catch {
    // silently ignore storage errors
  }

  return item;
}

export async function dequeue(id: string): Promise<void> {
  try {
    const current = await getQueue();
    const updated = current.filter((item) => item.id !== id);
    await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(updated));
  } catch {
    // silently ignore
  }
}

export async function clearQueue(): Promise<void> {
  try {
    await AsyncStorage.removeItem(QUEUE_KEY);
  } catch {
    // silently ignore
  }
}
