import { Router } from 'express';
import Settings from '../models/Settings.js';

const router = Router();
const ALLOWED = ['theme', 'accent', 'lists', 'uiBlocks', 'dailyLossLimit', 'onboardingDone', 'demoBannerDismissed'];

router.get('/', async (req, res) => {
  const s = await Settings.findOneAndUpdate({ user: req.userId }, {}, { upsert: true, new: true, setDefaultsOnInsert: true });
  res.json(s);
});

router.patch('/', async (req, res) => {
  const update = Object.fromEntries(ALLOWED.filter((k) => req.body?.[k] !== undefined).map((k) => [k, req.body[k]]));
  const s = await Settings.findOneAndUpdate({ user: req.userId }, update, { upsert: true, new: true, setDefaultsOnInsert: true });
  res.json(s);
});

export default router;
