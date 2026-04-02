import type { Request, Response } from 'express';
import { parseExpense, isParseError } from '../services/gemini.service';
import {
  createExpense,
  getAllExpenses,
  getExpenseById,
  deleteExpense,
  updateExpense as dbUpdateExpense,
  getExpenseStats,
} from '../database';
import type { AddExpenseBody, EditExpenseBody } from '../types';

// ─── Add Expense ──────────────────────────────────────────────────────────────

export async function addExpense(
  req: Request<Record<string, never>, unknown, AddExpenseBody>,
  res: Response
): Promise<void> {
  const { input } = req.body;

  if (!input || typeof input !== 'string' || !input.trim()) {
    res.status(400).json({
      success: false,
      error: 'Input text is required.',
    });
    return;
  }

  const trimmedInput = input.trim();

  if (trimmedInput.length > 500) {
    res.status(400).json({
      success: false,
      error: 'Input is too long. Please keep it under 500 characters.',
    });
    return;
  }

  try {
    // Step 1: Parse with AI
    const parsed = await parseExpense(trimmedInput);

    // Step 2: Check for AI parse error
    if (isParseError(parsed)) {
      res.status(400).json({
        success: false,
        error: parsed.error,
      });
      return;
    }

    // Step 3: Save to database
    const expense = createExpense({
      amount: parsed.amount,
      currency: parsed.currency,
      category: parsed.category,
      description: parsed.description,
      merchant: parsed.merchant,
      original_input: trimmedInput,
    });

    // Step 4: Return success
    res.status(201).json({
      success: true,
      data: expense,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to add expense.';
    res.status(500).json({
      success: false,
      error: message,
    });
  }
}

// ─── Get All Expenses ─────────────────────────────────────────────────────────

export function getExpenses(_req: Request, res: Response): void {
  try {
    const expenses = getAllExpenses();
    res.status(200).json({
      success: true,
      data: expenses,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch expenses.';
    res.status(500).json({
      success: false,
      error: message,
    });
  }
}

// ─── Delete Expense ───────────────────────────────────────────────────────────

export function removeExpense(req: Request<{ id: string }>, res: Response): void {
  const id = parseInt(req.params['id'] ?? '', 10);

  if (isNaN(id) || id <= 0) {
    res.status(400).json({
      success: false,
      error: 'Invalid expense ID.',
    });
    return;
  }

  try {
    // Check existence first for a better 404 message
    const existing = getExpenseById(id);
    if (!existing) {
      res.status(404).json({
        success: false,
        error: 'Expense not found.',
      });
      return;
    }

    const deleted = deleteExpense(id);
    if (!deleted) {
      res.status(500).json({
        success: false,
        error: 'Failed to delete expense.',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: { message: 'Expense deleted successfully.' },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete expense.';
    res.status(500).json({
      success: false,
      error: message,
    });
  }
}

// ─── Update Expense ────────────────────────────────────────────────────────────

export async function updateExpense(
  req: Request<{ id: string }, unknown, EditExpenseBody>,
  res: Response
): Promise<void> {
  const id = parseInt(req.params['id'] ?? '', 10);

  if (isNaN(id) || id <= 0) {
    res.status(400).json({ success: false, error: 'Invalid expense ID.' });
    return;
  }

  const existing = getExpenseById(id);
  if (!existing) {
    res.status(404).json({ success: false, error: 'Expense not found.' });
    return;
  }

  const { input, description, amount, category, merchant } = req.body;

  // If natural language re-parsing is requested
  if (input && typeof input === 'string' && input.trim()) {
    try {
      const parsed = await parseExpense(input.trim());
      if (isParseError(parsed)) {
        res.status(400).json({ success: false, error: parsed.error });
        return;
      }

      const updated = dbUpdateExpense(id, {
        amount: parsed.amount,
        currency: parsed.currency,
        category: parsed.category,
        description: parsed.description,
        merchant: parsed.merchant,
        original_input: input.trim(),
      });

      res.status(200).json({ success: true, data: updated });
      return;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to re-parse expense.';
      res.status(500).json({ success: false, error: message });
      return;
    }
  }

  // Direct field edits (no AI re-parsing)
  const hasDirectEdit = description !== undefined || amount !== undefined ||
    category !== undefined || merchant !== undefined;

  if (!hasDirectEdit) {
    res.status(400).json({
      success: false,
      error: 'Provide either "input" for AI re-parsing or at least one field to edit.',
    });
    return;
  }

  try {
    const updated = dbUpdateExpense(id, {
      ...(description !== undefined && { description }),
      ...(amount !== undefined && { amount }),
      ...(category !== undefined && { category }),
      ...(merchant !== undefined && { merchant }),
    });

    if (!updated) {
      res.status(500).json({ success: false, error: 'Failed to update expense.' });
      return;
    }

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update expense.';
    res.status(500).json({ success: false, error: message });
  }
}

// ─── Get Stats (Bonus) ────────────────────────────────────────────────────────

export function getStats(_req: Request, res: Response): void {
  try {
    const stats = getExpenseStats();
    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch stats.';
    res.status(500).json({
      success: false,
      error: message,
    });
  }
}
