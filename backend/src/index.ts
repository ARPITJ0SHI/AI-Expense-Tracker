import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { config } from './config';
import { initDatabase } from './database';
import expenseRoutes from './routes/expense.routes';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

// ─── Initialize Database ──────────────────────────────────────────────────────

initDatabase();

// ─── Create App ───────────────────────────────────────────────────────────────

const app = express();

// ─── Security & Logging ───────────────────────────────────────────────────────

app.use(helmet());
app.use(morgan(config.isDev ? 'dev' : 'combined'));

// ─── CORS ─────────────────────────────────────────────────────────────────────

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile apps, Postman, curl)
      if (!origin) return callback(null, true);
      if (config.cors.origins.includes(origin)) return callback(null, true);
      return callback(new Error(`CORS: Origin ${origin} not allowed.`));
    },
    methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// ─── Body Parser ──────────────────────────────────────────────────────────────

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// ─── Health Check ─────────────────────────────────────────────────────────────

app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    env: config.nodeEnv,
    version: '1.0.0',
  });
});

// ─── Routes ───────────────────────────────────────────────────────────────────

app.use('/api/expenses', expenseRoutes);

// ─── 404 & Error Handlers ─────────────────────────────────────────────────────

app.use(notFoundHandler);
app.use(errorHandler);

// ─── Start Server ─────────────────────────────────────────────────────────────

app.listen(config.port, () => {
  console.log(`🚀 Server running on http://localhost:${config.port}`);
  console.log(`🤖 Using Gemini model: ${config.gemini.model}`);
  console.log(`📦 Environment: ${config.nodeEnv}`);
});

export default app;
