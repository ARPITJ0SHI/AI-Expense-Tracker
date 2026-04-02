import { Router } from 'express';
import { body, param } from 'express-validator';
import { validateRequest } from '../middleware/validate';
import {
  addExpense,
  getExpenses,
  removeExpense,
  updateExpense,
  getStats,
} from '../controllers/expense.controller';

const router = Router();

/**
 * GET /api/expenses
 * Returns all expenses, newest first
 */
router.get('/', getExpenses);

/**
 * GET /api/expenses/stats
 * Get spending statistics — MUST be before /:id to avoid param collision
 */
router.get('/stats', getStats);

/**
 * POST /api/expenses
 * Add a new expense using natural language
 * Body: { input: string }
 */
router.post(
  '/',
  [
    body('input')
      .isString()
      .withMessage('Input must be a string')
      .notEmpty()
      .withMessage('Input cannot be empty')
      .trim()
      .isLength({ max: 500 })
      .withMessage('Input must be under 500 characters'),
  ],
  validateRequest,
  addExpense
);

/**
 * PUT /api/expenses/:id
 * Edit an existing expense's description or re-parse from new input
 * Body: { input?: string, description?: string, amount?: number, category?: string, merchant?: string }
 */
router.put(
  '/:id',
  [
    param('id')
      .isInt({ min: 1 })
      .withMessage('ID must be a positive integer'),
  ],
  validateRequest,
  updateExpense
);

/**
 * DELETE /api/expenses/:id
 * Delete an expense by ID
 */
router.delete(
  '/:id',
  [
    param('id')
      .isInt({ min: 1 })
      .withMessage('ID must be a positive integer'),
  ],
  validateRequest,
  removeExpense
);

export default router;
