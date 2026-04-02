import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { config } from '../config';
import type {
  ExpenseRow,
  CreateExpenseInput,
  UpdateExpenseInput,
} from '../types';

// ─── Singleton Connection ────────────────────────────────────────────────────

let db: Database.Database | null = null;

export function getDatabase(): Database.Database {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
}

/** Reset singleton — for use in tests only */
export function resetDatabase(): void {
  db = null;
}

// ─── Initialization ───────────────────────────────────────────────────────────

export function initDatabase(): void {
  const dbPath = path.resolve(config.database.path);
  const isMemory = config.database.path === ':memory:';

  if (!isMemory) {
    // Ensure the data directory exists for file-based databases
    const dbDir = path.dirname(dbPath);
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }
  }

  db = new Database(isMemory ? ':memory:' : dbPath);

  // Enable WAL mode for better performance (not supported on in-memory DBs)
  if (!isMemory) {
    db.pragma('journal_mode = WAL');
  }
  db.pragma('foreign_keys = ON');

  createTables(db);

  console.log(`✅ Database initialized at: ${isMemory ? ':memory:' : dbPath}`);
}

function createTables(database: Database.Database): void {
  database.exec(`
    CREATE TABLE IF NOT EXISTS expenses (
      id            INTEGER     PRIMARY KEY AUTOINCREMENT,
      amount        REAL        NOT NULL CHECK(amount > 0),
      currency      VARCHAR(3)  NOT NULL DEFAULT 'INR',
      category      VARCHAR(50) NOT NULL,
      description   TEXT        NOT NULL,
      merchant      VARCHAR(100),
      original_input TEXT       NOT NULL,
      created_at    TIMESTAMP   NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_expenses_created_at
      ON expenses(created_at DESC);

    CREATE INDEX IF NOT EXISTS idx_expenses_category
      ON expenses(category);
  `);
}

// ─── CRUD Operations ──────────────────────────────────────────────────────────

export function createExpense(input: CreateExpenseInput): ExpenseRow {
  const database = getDatabase();

  const stmt = database.prepare(`
    INSERT INTO expenses (amount, currency, category, description, merchant, original_input)
    VALUES (@amount, @currency, @category, @description, @merchant, @original_input)
  `);

  const result = stmt.run(input);

  const created = database
    .prepare('SELECT * FROM expenses WHERE id = ?')
    .get(result.lastInsertRowid) as ExpenseRow;

  return created;
}

export function getAllExpenses(): ExpenseRow[] {
  const database = getDatabase();

  return database
    .prepare('SELECT * FROM expenses ORDER BY created_at DESC')
    .all() as ExpenseRow[];
}

export function getExpenseById(id: number): ExpenseRow | undefined {
  const database = getDatabase();

  return database
    .prepare('SELECT * FROM expenses WHERE id = ?')
    .get(id) as ExpenseRow | undefined;
}

export function deleteExpense(id: number): boolean {
  const database = getDatabase();

  const result = database
    .prepare('DELETE FROM expenses WHERE id = ?')
    .run(id);

  return result.changes > 0;
}

export function updateExpense(
  id: number,
  input: UpdateExpenseInput
): ExpenseRow | null {
  const database = getDatabase();

  // Build dynamic SET clause only for provided fields
  const fields: string[] = [];
  const values: unknown[] = [];

  if (input.amount !== undefined) { fields.push('amount = ?'); values.push(input.amount); }
  if (input.currency !== undefined) { fields.push('currency = ?'); values.push(input.currency); }
  if (input.category !== undefined) { fields.push('category = ?'); values.push(input.category); }
  if (input.description !== undefined) { fields.push('description = ?'); values.push(input.description); }
  if (input.merchant !== undefined) { fields.push('merchant = ?'); values.push(input.merchant); }
  if (input.original_input !== undefined) { fields.push('original_input = ?'); values.push(input.original_input); }

  if (fields.length === 0) return null;

  values.push(id);
  const result = database
    .prepare(`UPDATE expenses SET ${fields.join(', ')} WHERE id = ?`)
    .run(...values);

  if (result.changes === 0) return null;

  return database
    .prepare('SELECT * FROM expenses WHERE id = ?')
    .get(id) as ExpenseRow;
}

export function getExpenseStats(): {
  total_count: number;
  total_amount: number;
  by_category: Array<{ category: string; count: number; total: number }>;
} {
  const database = getDatabase();

  const summary = database
    .prepare('SELECT COUNT(*) as total_count, SUM(amount) as total_amount FROM expenses')
    .get() as { total_count: number; total_amount: number };

  const byCategory = database
    .prepare(`
      SELECT category, COUNT(*) as count, SUM(amount) as total
      FROM expenses
      GROUP BY category
      ORDER BY total DESC
    `)
    .all() as Array<{ category: string; count: number; total: number }>;

  return {
    total_count: summary.total_count,
    total_amount: summary.total_amount ?? 0,
    by_category: byCategory,
  };
}
