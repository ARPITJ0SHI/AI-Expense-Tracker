/**
 * Unit tests for GeminiExpenseService (response parsing & validation)
 * The AI call itself is mocked — we test the parsing & validation logic.
 */

import { GoogleGenerativeAI } from '@google/generative-ai';

// ─── Module Mock ──────────────────────────────────────────────────────────────

const mockGenerateContent = jest.fn();

jest.mock('@google/generative-ai', () => ({
  GoogleGenerativeAI: jest.fn().mockImplementation(() => ({
    getGenerativeModel: jest.fn().mockReturnValue({
      generateContent: mockGenerateContent,
    }),
  })),
}));

// Mock config BEFORE importing the service (dotenv would fail in test env)
jest.mock('../config', () => ({
  config: {
    gemini: { apiKey: 'test-key', model: 'gemini-flash-lite-latest' },
  },
}));

import { geminiService } from '../services/gemini.service';
import { isParseError } from '../types';

// ─── Helper ───────────────────────────────────────────────────────────────────

function mockResponse(json: object | string) {
  const text = typeof json === 'string' ? json : JSON.stringify(json);
  mockGenerateContent.mockResolvedValueOnce({
    response: { text: () => text },
  });
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('GeminiExpenseService.parseExpense', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns an error for empty input without calling AI', async () => {
    const result = await geminiService.parseExpense('   ');
    expect(isParseError(result)).toBe(true);
    expect(mockGenerateContent).not.toHaveBeenCalled();
  });

  it('parses a valid expense correctly', async () => {
    mockResponse({
      amount: 850,
      currency: 'INR',
      category: 'Food & Dining',
      description: 'Lunch with client',
      merchant: 'Taj Hotel',
    });

    const result = await geminiService.parseExpense('Spent 850 on lunch at Taj Hotel');
    expect(isParseError(result)).toBe(false);
    if (!isParseError(result)) {
      expect(result.amount).toBe(850);
      expect(result.currency).toBe('INR');
      expect(result.category).toBe('Food & Dining');
      expect(result.merchant).toBe('Taj Hotel');
    }
  });

  it('strips markdown fences from AI response', async () => {
    mockResponse('```json\n{"amount":450,"currency":"INR","category":"Transport","description":"Uber ride","merchant":"Uber"}\n```');

    const result = await geminiService.parseExpense('Uber to airport 450');
    expect(isParseError(result)).toBe(false);
    if (!isParseError(result)) {
      expect(result.amount).toBe(450);
      expect(result.category).toBe('Transport');
    }
  });

  it('returns parse error when AI cannot extract amount', async () => {
    mockResponse({ error: 'Could not parse expense. Please include an amount.', amount: null });

    const result = await geminiService.parseExpense('coffee');
    expect(isParseError(result)).toBe(true);
    if (isParseError(result)) {
      expect(result.error).toMatch(/amount/i);
    }
  });

  it('returns parse error when amount is 0 or negative', async () => {
    mockResponse({ amount: 0, currency: 'INR', category: 'Other', description: 'test', merchant: null });

    const result = await geminiService.parseExpense('zero amount test');
    expect(isParseError(result)).toBe(true);
  });

  it('normalizes unknown category to "Other"', async () => {
    mockResponse({
      amount: 100,
      currency: 'INR',
      category: 'UnknownCategory',
      description: 'Miscellaneous',
      merchant: null,
    });

    const result = await geminiService.parseExpense('misc 100');
    expect(isParseError(result)).toBe(false);
    if (!isParseError(result)) {
      expect(result.category).toBe('Other');
    }
  });

  it('defaults currency to INR when missing', async () => {
    mockResponse({
      amount: 200,
      currency: 'xx',   // invalid – not 3 letters that match anything meaningful
      category: 'Shopping',
      description: 'Amazon order',
      merchant: 'Amazon',
    });

    const result = await geminiService.parseExpense('Amazon 200');
    expect(isParseError(result)).toBe(false);
    if (!isParseError(result)) {
      // 'xx' is 2 chars → defaults to INR
      expect(result.currency).toBe('INR');
    }
  });

  it('treats merchant "null" string as null', async () => {
    mockResponse({
      amount: 300,
      currency: 'INR',
      category: 'Health',
      description: 'Medicine',
      merchant: 'null',
    });

    const result = await geminiService.parseExpense('medicine 300');
    expect(isParseError(result)).toBe(false);
    if (!isParseError(result)) {
      expect(result.merchant).toBeNull();
    }
  });

  it('throws on malformed JSON from AI', async () => {
    mockGenerateContent.mockResolvedValueOnce({
      response: { text: () => 'NOT JSON {{{{' },
    });

    await expect(geminiService.parseExpense('some input')).rejects.toThrow('malformed');
  });

  it('rounds amounts to 2 decimal places', async () => {
    mockResponse({
      amount: 99.999,
      currency: 'INR',
      category: 'Food & Dining',
      description: 'Snacks',
      merchant: null,
    });

    const result = await geminiService.parseExpense('snacks 100');
    expect(isParseError(result)).toBe(false);
    if (!isParseError(result)) {
      expect(result.amount).toBe(100);
    }
  });
});

// Keep TS happy — GoogleGenerativeAI is used for mock type reference
void (GoogleGenerativeAI as unknown);
