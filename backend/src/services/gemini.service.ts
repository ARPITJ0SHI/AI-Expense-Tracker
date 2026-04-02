import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';
import { config } from '../config';
import {
  type ParsedExpense,
  type ParseResult,
  EXPENSE_CATEGORIES,
  isParseError,
} from '../types';

// ─── System Prompt ────────────────────────────────────────────────────────────

const EXPENSE_SYSTEM_PROMPT = `You are an expert expense parser. Extract structured expense information from natural language input.

RULES:
1. Extract the amount as a number (no currency symbols, no commas)
2. Default currency is INR unless explicitly mentioned (USD, EUR, GBP, etc.)
3. Categorize into EXACTLY one of these categories:
   - Food & Dining (restaurants, cafes, food delivery, groceries, coffee, lunch, dinner, breakfast)
   - Transport (uber, ola, taxi, auto, fuel, petrol, parking, metro, bus, rickshaw)
   - Shopping (clothes, electronics, amazon, flipkart, meesho, shoes, accessories, gadgets)
   - Entertainment (movies, netflix, spotify, hotstar, games, concerts, events)
   - Bills & Utilities (electricity, water, internet, phone, recharge, gas, broadband)
   - Health (medicine, doctor, hospital, gym, pharmacy, dental, lab test)
   - Travel (flights, hotels, resorts, trips, holiday, booking, airbnb)
   - Other (anything that doesn't clearly fit the above categories)
4. Description should be a clean, concise summary (NOT the raw input - rephrase it professionally)
5. Merchant is the specific company/store/brand name if clearly mentioned, null otherwise
6. If amount is ambiguous (e.g. "a few hundred"), use the most reasonable interpretation
7. Indian context: "rupees", "rs", "/-" all mean INR

RESPOND ONLY WITH VALID JSON, no markdown fences, no other text:
{
  "amount": <number>,
  "currency": "<3-letter code>",
  "category": "<exact category from list>",
  "description": "<clean description>",
  "merchant": "<brand/store name or null>"
}

If the input clearly has no parseable amount or is complete gibberish, respond:
{
  "error": "Could not parse expense. Please include an amount.",
  "amount": null
}`;

// ─── Service Class ────────────────────────────────────────────────────────────

class GeminiExpenseService {
  private client: GoogleGenerativeAI;
  private model: GenerativeModel;

  constructor() {
    this.client = new GoogleGenerativeAI(config.gemini.apiKey);
    this.model = this.client.getGenerativeModel({
      model: config.gemini.model,
      generationConfig: {
        temperature: 0.1, // Low temp for deterministic parsing
        topP: 0.8,
        maxOutputTokens: 256,
      },
    });
  }

  async parseExpense(text: string): Promise<ParseResult> {
    const trimmed = text.trim();
    if (!trimmed) {
      return { error: 'Input cannot be empty.', amount: null };
    }

    const prompt = `${EXPENSE_SYSTEM_PROMPT}\n\nExpense input: "${trimmed}"`;

    // ── Step 1: call the AI ── (API/network errors wrapped here)
    let responseText: string;
    try {
      const result = await this.model.generateContent(prompt);
      responseText = result.response.text().trim();
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('API_KEY')) {
          throw new Error('Invalid Gemini API key. Please check your configuration.');
        }
        if (error.message.includes('QUOTA')) {
          throw new Error('Gemini API quota exceeded. Please try again later.');
        }
      }
      throw new Error('AI service temporarily unavailable. Please try again.');
    }

    // ── Step 2: parse / validate ── (parse errors propagate as-is)
    return this.parseAndValidateResponse(responseText);
  }

  private parseAndValidateResponse(responseText: string): ParseResult {
    // Clean up potential markdown fences just in case
    const cleaned = responseText
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim();

    let parsed: unknown;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      throw new Error('AI returned malformed response. Please try again.');
    }

    if (!parsed || typeof parsed !== 'object') {
      throw new Error('AI returned invalid response format.');
    }

    const obj = parsed as Record<string, unknown>;

    // Check for error response
    if ('error' in obj) {
      return {
        error: String(obj['error']),
        amount: null,
      };
    }

    // Validate required fields
    const { amount, currency, category, description, merchant } = obj;

    if (typeof amount !== 'number' || isNaN(amount) || amount <= 0) {
      return {
        error: 'Could not parse expense. Please include a valid amount.',
        amount: null,
      };
    }

    if (typeof description !== 'string' || !description.trim()) {
      return {
        error: 'Could not extract a description from your input.',
        amount: null,
      };
    }

    // Validate and normalize category
    const normalizedCategory = this.normalizeCategory(String(category ?? ''));

    return {
      amount: Math.round(amount * 100) / 100, // 2 decimal places
      currency: typeof currency === 'string' && currency.length === 3
        ? currency.toUpperCase()
        : 'INR',
      category: normalizedCategory,
      description: String(description).trim(),
      merchant: merchant && typeof merchant === 'string' && merchant !== 'null'
        ? merchant.trim()
        : null,
    };
  }

  private normalizeCategory(raw: string): ParsedExpense['category'] {
    const match = EXPENSE_CATEGORIES.find(
      (c) => c.toLowerCase() === raw.toLowerCase()
    );
    return match ?? 'Other';
  }
}

// ─── Singleton Export ─────────────────────────────────────────────────────────

export const geminiService = new GeminiExpenseService();

export async function parseExpense(text: string): Promise<ParseResult> {
  return geminiService.parseExpense(text);
}

export { isParseError };
