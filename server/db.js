import mongoose from 'mongoose';

export async function connectDB() {
  let uri = process.env.MONGO_URI;
  if (!uri) {
    if (process.env.NODE_ENV === 'production') throw new Error('MONGO_URI is not set');
    // Dev fallback: throwaway in-memory MongoDB so the app runs before Atlas is configured.
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const mem = await MongoMemoryServer.create();
    uri = mem.getUri('tradexy');
    console.warn('⚠️  MONGO_URI not set — using in-memory MongoDB (data is lost on restart).');
  }
  await mongoose.connect(uri);
  console.log('MongoDB connected');
}
