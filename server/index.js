import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.js';
import settingsRoutes from './routes/settings.js';
import tasksRoutes from './routes/tasks.js';
import habitsRoutes from './routes/habits.js';
import goalsRoutes from './routes/goals.js';
import financeRoutes from './routes/finance.js';
import notesRoutes from './routes/notes.js';
import eventsRoutes from './routes/events.js';
import healthRoutes from './routes/health.js';
import focusRoutes from './routes/focusSessions.js';
import overviewRoutes from './routes/overview.js';

const isProd = process.env.NODE_ENV === 'production';

if (!process.env.JWT_SECRET?.trim()) {
  console.error('[LifeOS Startup Error] JWT_SECRET environment variable is required.');
  process.exit(1);
}

if (isProd && !process.env.MONGO_URI?.trim()) {
  console.error('[LifeOS Startup Error] MONGO_URI environment variable is required in production.');
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = (process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      return callback(Object.assign(new Error('Not allowed by CORS'), { status: 403 }));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));

app.get('/api/health-check', (_req, res) => {
  res.json({ success: true, status: 'ok', service: 'lifeos-api' });
});

app.use('/api/auth', authRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/tasks', tasksRoutes);
app.use('/api/habits', habitsRoutes);
app.use('/api/goals', goalsRoutes);
app.use('/api/finance', financeRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/focus-sessions', focusRoutes);
app.use('/api', overviewRoutes);

app.use((err, _req, res, _next) => {
  console.error('[LifeOS API Error]', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
  });
});

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`[LifeOS API] Server listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('[LifeOS Startup Error] Failed to initialize database:', err.message);
    process.exit(1);
  });
