import { useState, useCallback, useRef, useEffect } from 'react';
import type { Expense } from '../types';
import * as api from '../services/api';
import { getQueue, enqueue, dequeue } from '../utils/offlineQueue';

// ─── Types ────────────────────────────────────────────────────────────────────

interface UseExpensesReturn {
  expenses: Expense[];
  isLoading: boolean;
  isRefreshing: boolean;
  isAdding: boolean;
  isSyncing: boolean;
  offlineQueueCount: number;
  deletingIds: Set<number>;
  editingId: number | null;
  lastAdded: Expense | null;
  error: string | null;
  fetchExpenses: () => Promise<void>;
  addExpense: (input: string) => Promise<boolean>;
  removeExpense: (id: number) => Promise<void>;
  editExpense: (
    id: number,
    fields: { description?: string; amount?: number; category?: string; merchant?: string | null }
  ) => Promise<boolean>;
  syncOfflineQueue: () => Promise<void>;
  clearLastAdded: () => void;
  clearError: () => void;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useExpenses(): UseExpensesReturn {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [offlineQueueCount, setOfflineQueueCount] = useState(0);
  const [deletingIds, setDeletingIds] = useState<Set<number>>(new Set());
  const [editingId, setEditingId] = useState<number | null>(null);
  const [lastAdded, setLastAdded] = useState<Expense | null>(null);
  const [error, setError] = useState<string | null>(null);
  const initialFetched = useRef(false);
  const expensesRef = useRef<Expense[]>([]);

  // Keep ref in sync with state for use in callbacks that close over it
  useEffect(() => {
    expensesRef.current = expenses;
  }, [expenses]);

  // ─── Load offline queue count on mount ──────────────────────────────────────
  useEffect(() => {
    getQueue().then((q) => setOfflineQueueCount(q.length));
  }, []);

  // ─── Fetch ───────────────────────────────────────────────────────────────────

  const fetchExpenses = useCallback(async () => {
    if (!initialFetched.current) {
      setIsLoading(true);
    } else {
      setIsRefreshing(true);
    }

    try {
      const data = await api.getExpenses();
      setExpenses(data);
      initialFetched.current = true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load expenses.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  // ─── Add (with offline fallback) ─────────────────────────────────────────────

  const addExpense = useCallback(async (input: string): Promise<boolean> => {
    setIsAdding(true);
    setError(null);

    try {
      const expense = await api.addExpense(input);
      setLastAdded(expense);
      setExpenses((prev) => [expense, ...prev]); // optimistic prepend
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to add expense.';

      // If it looks like a network error, queue for later sync
      if (
        message.toLowerCase().includes('network') ||
        message.toLowerCase().includes('timed out') ||
        message.toLowerCase().includes('unavailable')
      ) {
        await enqueue(input);
        const q = await getQueue();
        setOfflineQueueCount(q.length);
        setError('Saved offline. Will sync when connected.');
        return false;
      }

      setError(message);
      return false;
    } finally {
      setIsAdding(false);
    }
  }, []);

  // ─── Delete (optimistic) ─────────────────────────────────────────────────────

  const removeExpense = useCallback(async (id: number) => {
    setDeletingIds((prev) => new Set(prev).add(id));
    const snapshot = expensesRef.current;

    try {
      setExpenses((prev) => prev.filter((e) => e.id !== id));
      await api.deleteExpense(id);
    } catch (err) {
      // Rollback
      setExpenses(snapshot);
      setError(err instanceof Error ? err.message : 'Failed to delete expense.');
    } finally {
      setDeletingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  }, []);

  // ─── Edit ────────────────────────────────────────────────────────────────────

  const editExpense = useCallback(
    async (
      id: number,
      fields: { description?: string; amount?: number; category?: string; merchant?: string | null }
    ): Promise<boolean> => {
      setEditingId(id);
      setError(null);

      // Optimistic update
      const snapshot = expensesRef.current;
      setExpenses((prev) =>
        prev.map((e) => (e.id === id ? { ...e, ...fields } : e))
      );

      try {
        const updated = await api.updateExpense(id, fields);
        // Sync with server response
        setExpenses((prev) => prev.map((e) => (e.id === id ? updated : e)));
        return true;
      } catch (err) {
        // Rollback
        setExpenses(snapshot);
        setError(err instanceof Error ? err.message : 'Failed to update expense.');
        return false;
      } finally {
        setEditingId(null);
      }
    },
    []
  );

  // ─── Sync offline queue ───────────────────────────────────────────────────────

  const syncOfflineQueue = useCallback(async () => {
    const queue = await getQueue();
    if (queue.length === 0) return;

    setIsSyncing(true);
    let synced = 0;

    for (const item of queue) {
      try {
        await api.addExpense(item.input);
        await dequeue(item.id);
        synced++;
      } catch (err) {
        const msg = err instanceof Error ? err.message.toLowerCase() : '';
        const isNetworkError =
          msg.includes('network') ||
          msg.includes('timed out') ||
          msg.includes('unavailable');

        if (isNetworkError) {
          break; // still offline — stop syncing, try later
        }

        // Server returned an error (400, 500, etc.) — this item will never
        // succeed, so remove it from the queue and continue with the rest.
        await dequeue(item.id);
      }
    }

    const remaining = await getQueue();
    setOfflineQueueCount(remaining.length);

    if (synced > 0) {
      await fetchExpenses(); // refresh list with newly synced items
    }

    setIsSyncing(false);
  }, [fetchExpenses]);

  // ─── Helpers ─────────────────────────────────────────────────────────────────

  const clearLastAdded = useCallback(() => setLastAdded(null), []);
  const clearError = useCallback(() => setError(null), []);

  return {
    expenses,
    isLoading,
    isRefreshing,
    isAdding,
    isSyncing,
    offlineQueueCount,
    deletingIds,
    editingId,
    lastAdded,
    error,
    fetchExpenses,
    addExpense,
    removeExpense,
    editExpense,
    syncOfflineQueue,
    clearLastAdded,
    clearError,
  };
}
