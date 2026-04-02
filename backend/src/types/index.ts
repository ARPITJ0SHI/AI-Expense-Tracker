// ─── Expense Categories ─────────────────────────────────────────────────────

export const EXPENSE_CATEGORIES = [
  'Food & Dining',
  'Transport',
  'Shopping',
  'Entertainment',
  'Bills & Utilities',
  'Health',
  'Travel',
  'Other',
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export const CATEGORY_EMOJIS: Record<ExpenseCategory, string> = {
  'Food & Dining': '🍔',
  Transport: '🚗',
  Shopping: '🛒',
  Entertainment: '📺',
  'Bills & Utilities': '📄',
  Health: '💊',
  Travel: '✈️',
  Other: '📦',
};

// ─── AI Parsing Types ────────────────────────────────────────────────────────

export interface ParsedExpense {
  amount: number;
  currency: string;
  category: ExpenseCategory;
  description: string;
  merchant: string | null;
}

export interface ParseError {
  error: string;
  amount: null;
}

export type ParseResult = ParsedExpense | ParseError;

export function isParseError(result: ParseResult): result is ParseError {
  return 'error' in result && result.amount === null;
}

// ─── Database Types ───────────────────────────────────────────────────────────

export interface ExpenseRow {
  id: number;
  amount: number;
  currency: string;
  category: string;
  description: string;
  merchant: string | null;
  original_input: string;
  created_at: string;
}

export interface CreateExpenseInput {
  amount: number;
  currency: string;
  category: string;
  description: string;
  merchant: string | null;
  original_input: string;
}

export interface UpdateExpenseInput {
  amount?: number;
  currency?: string;
  category?: string;
  description?: string;
  merchant?: string | null;
  original_input?: string;
}

// ─── API Response Types ───────────────────────────────────────────────────────

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  error: string;
  details?: unknown;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

// ─── Request Body Types ───────────────────────────────────────────────────────

export interface AddExpenseBody {
  input: string;
}

export interface EditExpenseBody {
  input?: string;          // Re-parse from natural language
  description?: string;    // Direct field edit
  amount?: number;
  category?: string;
  merchant?: string | null;
}
