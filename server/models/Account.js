import mongoose from 'mongoose';

const accountSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ['demo', 'mt5', 'futures'], default: 'demo' },
    startingBalance: { type: Number, default: 10000 },
    broker: { type: String, default: '' },
    login: { type: String, default: '' },
    server: { type: String, default: '' },
    isSample: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('Account', accountSchema);
