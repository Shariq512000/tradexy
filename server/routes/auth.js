import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Account from '../models/Account.js';
import Trade from '../models/Trade.js';
import Settings from '../models/Settings.js';
import auth from '../middleware/auth.js';
import { sampleTrades } from '../sampleData.js';

const router = Router();
const sign = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
const publicUser = (u) => ({ id: u._id, email: u.email, displayName: u.displayName });

router.post('/register', async (req, res) => {
  const { email, password, displayName } = req.body || {};
  if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });
  if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
  if (await User.findOne({ email: email.toLowerCase() })) return res.status(409).json({ message: 'An account with this email already exists' });

  const user = await User.create({ email, passwordHash: await bcrypt.hash(password, 10), displayName: displayName?.trim() || 'Trader' });
  await Settings.create({ user: user._id });
  // Seed a demo account with sample trades, like the original app's first-run experience.
  const demo = await Account.create({ user: user._id, name: 'Demo Account', type: 'demo', startingBalance: 10000, isSample: true });
  await Trade.insertMany(sampleTrades.map((t) => ({ ...t, user: user._id, account: demo._id })));

  res.status(201).json({ token: sign(user._id), user: publicUser(user) });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  const user = await User.findOne({ email: (email || '').toLowerCase() });
  if (!user || !(await bcrypt.compare(password || '', user.passwordHash))) return res.status(401).json({ message: 'Wrong email or password' });
  res.json({ token: sign(user._id), user: publicUser(user) });
});

router.get('/me', auth, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ user: publicUser(user) });
});

router.patch('/me', auth, async (req, res) => {
  const user = await User.findByIdAndUpdate(req.userId, { displayName: req.body.displayName?.trim() || 'Trader' }, { new: true });
  res.json({ user: publicUser(user) });
});

// "Clear All Local Data": wipe all accounts/trades/settings for this user.
router.delete('/me/data', auth, async (req, res) => {
  await Promise.all([Trade.deleteMany({ user: req.userId }), Account.deleteMany({ user: req.userId })]);
  await Settings.findOneAndUpdate({ user: req.userId }, { theme: 'zinc', accent: 'indigo', lists: null, uiBlocks: null, dailyLossLimit: 0 }, { upsert: true });
  res.json({ ok: true });
});

export default router;
