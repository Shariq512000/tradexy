import { Router } from 'express';
import Trade from '../models/Trade.js';
import Account from '../models/Account.js';

const router = Router();
const FIELDS = ['account', 'symbol', 'date', 'time', 'direction', 'entry', 'exit', 'pnl', 'grade', 'targetRR', 'actualRR', 'session', 'strategy', 'risk', 'mindsetBefore', 'mindsetAfter', 'mistakes', 'confluences', 'keyLevels', 'notes', 'screenshots', 'source'];
const pick = (b) => Object.fromEntries(FIELDS.filter((k) => b[k] !== undefined).map((k) => [k, b[k]]));

async function ownsAccount(userId, accountId) {
  return !!(await Account.exists({ _id: accountId, user: userId }));
}

router.get('/', async (req, res) => {
  const q = { user: req.userId };
  if (req.query.account) q.account = req.query.account;
  res.json(await Trade.find(q).sort({ date: -1, time: -1 }));
});

router.post('/', async (req, res) => {
  const data = pick(req.body || {});
  if (!(await ownsAccount(req.userId, data.account))) return res.status(400).json({ message: 'Choose a valid account' });
  res.status(201).json(await Trade.create({ ...data, user: req.userId }));
});

// Bulk import (MT5 / Tradovate / ProjectX / Tradexy CSV or JSON, parsed on the client).
router.post('/bulk', async (req, res) => {
  const { account, trades } = req.body || {};
  if (!Array.isArray(trades) || !trades.length) return res.status(400).json({ message: 'No trades to import' });
  if (!(await ownsAccount(req.userId, account))) return res.status(400).json({ message: 'Choose a valid account' });
  const docs = await Trade.insertMany(trades.map((t) => ({ ...pick(t), account, user: req.userId, source: t.source || 'import' })));
  res.status(201).json({ imported: docs.length });
});

router.put('/:id', async (req, res) => {
  const data = pick(req.body || {});
  if (data.account && !(await ownsAccount(req.userId, data.account))) return res.status(400).json({ message: 'Choose a valid account' });
  const t = await Trade.findOneAndUpdate({ _id: req.params.id, user: req.userId }, data, { new: true, runValidators: true });
  if (!t) return res.status(404).json({ message: 'Trade not found' });
  res.json(t);
});

router.delete('/samples', async (req, res) => {
  const r = await Trade.deleteMany({ user: req.userId, isSample: true });
  res.json({ deleted: r.deletedCount });
});

router.delete('/:id', async (req, res) => {
  const t = await Trade.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!t) return res.status(404).json({ message: 'Trade not found' });
  res.json({ ok: true });
});

export default router;
