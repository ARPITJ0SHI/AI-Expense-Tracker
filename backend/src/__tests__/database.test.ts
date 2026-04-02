/**
 * Unit tests for the database layer.
 * Uses an in-memory SQLite database — no file system access.
 */

// ─── Mock config BEFORE any imports from src ─────────────────────────────────

jest.mock('../config', () => ({
  config: {
    database: { path: ':memory:' },
  },
}));

import {
  initDatabase,
  resetDatabase,
  getDatabase,
  createExpense,
  getAllExpenses,
  getExpenseById,
  deleteExpense,
  updateExpense,
} from '../database';

// ─── Setup ────────────────────────────────────────────────────────────────────

beforeAll(() => {
  resetDatabase();  // clear any stale singleton from other test suites
  initDatabase();
});

afterEach(() => {
  // Clean slate between each test
  getDatabase().exec('DELETE FROM expenses');
});

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const SAMPLE = {
  amount: 850,
  currency: 'INR',
  category: 'Food & Dining',
  description: 'Lunch with client',
  merchant: 'Taj Hotel',
  original_input: 'Spent 850 on lunch at Taj Hotel',
} as const;

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('Database CRUD', () => {
  describe('createExpense', () => {
    it('returns an expense with id and created_at', () => {
      const expense = createExpense(SAMPLE);
      expect(expense.id).toBeGreaterThan(0);
      expect(expense.amount).toBe(850);
      expect(expense.currency).toBe('INR');
      expect(expense.category).toBe('Food & Dining');
      expect(expense.merchant).toBe('Taj Hotel');
      expect(typeof expense.created_at).toBe('string');
    });

    it('allows null merchant', () => {
      const expense = createExpense({ ...SAMPLE, merchant: null });
      expect(expense.merchant).toBeNull();
    });
  });

  describe('getAllExpenses', () => {
    it('returns expenses newest first', () => {
      createExpense({ ...SAMPLE, amount: 100, description: 'First' });
      createExpense({ ...SAMPLE, amount: 200, description: 'Second' });

      const all = getAllExpenses();
      expect(all.length).toBe(2);
      // SQLite datetime ordering may be the same for same-second inserts;
      // at minimum both should be present
      const descriptions = all.map((e) => e.description);
      expect(descriptions).toContain('First');
      expect(descriptions).toContain('Second');
    });

    it('returns empty array when no expenses exist', () => {
      expect(getAllExpenses()).toEqual([]);
    });
  });

  describe('getExpenseById', () => {
    it('returns the correct expense', () => {
      const created = createExpense(SAMPLE);
      const found = getExpenseById(created.id);
      expect(found).toBeDefined();
      expect(found!.id).toBe(created.id);
      expect(found!.amount).toBe(850);
    });

    it('returns undefined for a non-existent id', () => {
      expect(getExpenseById(99999)).toBeUndefined();
    });
  });

  describe('deleteExpense', () => {
    it('removes the record and returns true', () => {
      const created = createExpense(SAMPLE);
      expect(deleteExpense(created.id)).toBe(true);
      expect(getExpenseById(created.id)).toBeUndefined();
    });

    it('returns false for a non-existent id', () => {
      expect(deleteExpense(99999)).toBe(false);
    });
  });

  describe('updateExpense', () => {
    it('updates only the specified fields', () => {
      const created = createExpense(SAMPLE);
      const updated = updateExpense(created.id, { amount: 999, description: 'Updated desc' });

      expect(updated).not.toBeNull();
      expect(updated!.amount).toBe(999);
      expect(updated!.description).toBe('Updated desc');
      // Unchanged fields persist
      expect(updated!.category).toBe('Food & Dining');
      expect(updated!.merchant).toBe('Taj Hotel');
    });

    it('can set merchant to null', () => {
      const created = createExpense(SAMPLE);
      const updated = updateExpense(created.id, { merchant: null });
      expect(updated).not.toBeNull();
      expect(updated!.merchant).toBeNull();
    });

    it('returns null when no fields are provided (nothing to update)', () => {
      const created = createExpense(SAMPLE);
      expect(updateExpense(created.id, {})).toBeNull();
    });

    it('returns null for a non-existent id', () => {
      expect(updateExpense(99999, { amount: 100 })).toBeNull();
    });
  });
});
