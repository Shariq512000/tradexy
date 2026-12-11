import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    theme: { type: String, default: 'zinc' },
    accent: { type: String, default: 'indigo' },
    lists: { type: mongoose.Schema.Types.Mixed, default: null }, // null => client defaults
    uiBlocks: { type: mongoose.Schema.Types.Mixed, default: null },
    dailyLossLimit: { type: Number, default: 0 },
    onboardingDone: { type: Boolean, default: false },
    demoBannerDismissed: { type: Boolean, default: false },
  },
  { timestamps: true, minimize: false }
);

export default mongoose.model('Settings', settingsSchema);
