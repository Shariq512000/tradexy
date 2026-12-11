import mongoose from 'mongoose';

// Cached across serverless invocations so each warm function reuses one connection.
let pending = null;

export function connectDB() {
  if (mongoose.connection.readyState === 1) return Promise.resolve();
  if (!pending) {
    pending = (async () => {
      let uri = process.env.MONGO_URI;
      if (!uri) {
        if (process.env.NODE_ENV === 'production' || process.env.VERCEL) throw new Error('MONGO_URI is not set');
        // Dev fallback: throwaway in-memory MongoDB so the app runs before Atlas is configured.
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        const mem = await MongoMemoryServer.create();
        uri = mem.getUri('tradexy');
        console.warn('⚠️  MONGO_URI not set — using in-memory MongoDB (data is lost on restart).');
      }
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
      console.log('MongoDB connected');
    })().catch((e) => { pending = null; throw e; });
  }
  return pending;
}
