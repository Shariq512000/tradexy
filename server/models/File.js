import mongoose from 'mongoose';

// Chart screenshots, stored in MongoDB so the API works on serverless hosts (no persistent disk).
const fileSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    contentType: { type: String, required: true },
    size: Number,
    data: { type: Buffer, required: true },
  },
  { timestamps: true }
);

export default mongoose.model('File', fileSchema);
