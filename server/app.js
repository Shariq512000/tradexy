import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './db.js';
import auth from './middleware/auth.js';
import authRoutes from './routes/auth.js';
import accountRoutes from './routes/accounts.js';
import tradeRoutes from './routes/trades.js';
import settingsRoutes from './routes/settings.js';
import uploadRoutes from './routes/uploads.js';

if (!process.env.JWT_SECRET) {
  if (process.env.NODE_ENV === 'production' || process.env.VERCEL) throw new Error('JWT_SECRET is not set');
  process.env.JWT_SECRET = 'dev-only-secret';
}

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || true }));
app.use(express.json({ limit: '4mb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
// Make sure MongoDB is connected before any DB route runs (needed for cold serverless starts).
app.use('/api', async (_req, _res, next) => { await connectDB(); next(); });
app.use('/api/auth', authRoutes);
app.use('/api/accounts', auth, accountRoutes);
app.use('/api/trades', auth, tradeRoutes);
app.use('/api/settings', auth, settingsRoutes);
app.use('/api/files', uploadRoutes);
app.use('/api', (_req, res) => res.status(404).json({ message: 'Not found' }));

app.use((err, _req, res, _next) => {
  console.error(err);
  const status = err.name === 'ValidationError' || err.name === 'CastError' || err.name === 'MulterError' ? 400 : 500;
  res.status(status).json({ message: err.message || 'Server error' });
});

export default app;
