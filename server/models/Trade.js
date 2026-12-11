import mongoose from 'mongoose';

const tradeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    account: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true, index: true },
    symbol: { type: String, required: true, uppercase: true, trim: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    time: { type: String, default: '09:00' }, // HH:mm or HH:mm:ss
    direction: { type: String, enum: ['Long', 'Short'], default: 'Long' },
    entry: Number,
    exit: Number,
    pnl: { type: Number, required: true },
    grade: { type: String, default: '' },
    targetRR: { type: String, default: '' },
    actualRR: { type: String, default: '' },
    session: { type: String, default: '' },
    strategy: { type: String, default: '' },
    risk: Number,
    mindsetBefore: { type: String, default: '' },
    mindsetAfter: { type: String, default: '' },
    mistakes: { type: [String], default: [] },
    confluences: { type: [String], default: [] },
    keyLevels: { type: [String], default: [] },
    notes: { type: String, default: '' },
    screenshots: { type: [String], default: [] },
    source: { type: String, default: 'manual' },
    isSample: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('Trade', tradeSchema);
