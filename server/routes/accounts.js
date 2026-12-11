import { Router } from 'express';
import Account from '../models/Account.js';
import Trade from '../models/Trade.js';

const router = Router();
const pick = ({ name, type, startingBalance, broker, login, server }) => ({ name, type, startingBalance, broker, login, server });

router.get('/', async (req, res) => {
  res.json(await Account.find({ user: req.userId }).sort({ createdAt: 1 }));
});

router.post('/', async (req, res) => {
  if (!req.body?.name?.trim()) return res.status(400).json({ message: 'Account name is required' });
  res.status(201).json(await Account.create({ ...pick(req.body), user: req.userId }));
});

router.put('/:id', async (req, res) => {
  const acc = await Account.findOneAndUpdate({ _id: req.params.id, user: req.userId }, pick(req.body), { new: true, runValidators: true });
  if (!acc) return res.status(404).json({ message: 'Account not found' });
  res.json(acc);
});

router.delete('/:id', async (req, res) => {
  const acc = await Account.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!acc) return res.status(404).json({ message: 'Account not found' });
  await Trade.deleteMany({ account: acc._id, user: req.userId });
  res.json({ ok: true });
});

export default router;
