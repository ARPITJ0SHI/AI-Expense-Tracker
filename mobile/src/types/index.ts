// ─── Expense Types ────────────────────────────────────────────────────────────

export interface Expense {
  id: number;
  amount: number;
  currency: string;
  category: string;
  description: string;
  merchant: string | null;
  original_input: string;
  created_at: string;
}

export interface ExpenseStats {
  total_count: number;
  total_amount: number;
  by_category: Array<{
    category: string;
    count: number;
    total: number;
  }>;
}

// ─── API Response Types ───────────────────────────────────────────────────────

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  error: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

// ─── UI State Types ───────────────────────────────────────────────────────────

export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

// ─── Category Config ──────────────────────────────────────────────────────────

export const CATEGORY_CONFIG: Record<
  string,
  { emoji: string; color: string; bg: string }
> = {
  'Food & Dining':    { emoji: '🍔', color: '#E85D04', bg: '#FFF3E8' },
  Transport:          { emoji: '🚗', color: '#2563EB', bg: '#EFF6FF' },
  Shopping:           { emoji: '🛒', color: '#7C3AED', bg: '#F5F3FF' },
  Entertainment:      { emoji: '📺', color: '#DB2777', bg: '#FDF2F8' },
  'Bills & Utilities':{ emoji: '📄', color: '#0891B2', bg: '#ECFEFF' },
  Health:             { emoji: '💊', color: '#16A34A', bg: '#F0FDF4' },
  Travel:             { emoji: '✈️', color: '#D97706', bg: '#FFFBEB' },
  Other:              { emoji: '📦', color: '#6B7280', bg: '#F9FAFB' },
};

export function getCategoryConfig(category: string) {
  return CATEGORY_CONFIG[category] ?? CATEGORY_CONFIG['Other']!;
}
