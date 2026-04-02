import type { Expense, ExpenseStats, ApiResponse } from '../types';
import { API_BASE_URL, API_TIMEOUT_MS } from '../constants';

// ─── HTTP Helper ──────────────────────────────────────────────────────────────

async function fetchWithTimeout(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Request timed out. Check your connection and try again.');
    }
    throw new Error('Network error. Please check your connection.');
  } finally {
    clearTimeout(timer);
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  const json: ApiResponse<T> = await response.json();

  if (!json.success) {
    throw new Error(json.error ?? 'Something went wrong.');
  }

  return json.data;
}

// ─── API Methods ──────────────────────────────────────────────────────────────

export async function addExpense(input: string): Promise<Expense> {
  const response = await fetchWithTimeout(`${API_BASE_URL}/api/expenses`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ input }),
  });

  return handleResponse<Expense>(response);
}

export async function getExpenses(): Promise<Expense[]> {
  const response = await fetchWithTimeout(`${API_BASE_URL}/api/expenses`);
  return handleResponse<Expense[]>(response);
}

export async function deleteExpense(id: number): Promise<void> {
  const response = await fetchWithTimeout(
    `${API_BASE_URL}/api/expenses/${id}`,
    { method: 'DELETE' }
  );
  await handleResponse<{ message: string }>(response);
}

export async function updateExpense(
  id: number,
  fields: { description?: string; amount?: number; category?: string; merchant?: string | null }
): Promise<Expense> {
  const response = await fetchWithTimeout(
    `${API_BASE_URL}/api/expenses/${id}`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fields),
    }
  );
  return handleResponse<Expense>(response);
}

export async function getExpenseStats(): Promise<ExpenseStats> {
  const response = await fetchWithTimeout(`${API_BASE_URL}/api/expenses/stats`);
  return handleResponse<ExpenseStats>(response);
}

export async function checkHealth(): Promise<boolean> {
  try {
    const response = await fetchWithTimeout(`${API_BASE_URL}/health`);
    return response.ok;
  } catch {
    return false;
  }
}
