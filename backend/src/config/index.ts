import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

interface Config {
  port: number;
  nodeEnv: string;
  isDev: boolean;
  isProd: boolean;
  gemini: {
    apiKey: string;
    model: string;
  };
  database: {
    path: string;
  };
  cors: {
    origins: string[];
  };
}

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const config: Config = {
  port: parseInt(process.env['PORT'] ?? '3000', 10),
  nodeEnv: process.env['NODE_ENV'] ?? 'development',
  isDev: (process.env['NODE_ENV'] ?? 'development') === 'development',
  isProd: process.env['NODE_ENV'] === 'production',

  gemini: {
    apiKey: requireEnv('GEMINI_API_KEY'),
    model: process.env['GEMINI_MODEL'] ?? 'gemini-1.5-flash',
  },

  database: {
    path: process.env['DB_PATH'] ?? './data/expenses.db',
  },

  cors: {
    origins: (process.env['CORS_ORIGINS'] ?? 'http://localhost:8081').split(','),
  },
};
