import mongoose from 'mongoose';
// Reuse the connection during Next.js development and API requests.
const cache = globalThis.__airwellMongoose ?? (globalThis.__airwellMongoose = { conn: null, promise: null });

export async function connectDB() {
  if (!process.env.MONGODB_URI)
    throw new Error('Database is not configured');
  if (cache.conn)
    return cache.conn;
  if (!cache.promise) {
    cache.promise = mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000, maxPoolSize: 10, bufferCommands: false });
  }
  try {
    cache.conn = await cache.promise;
    return cache.conn;
  }
catch (e) {
    cache.promise = null;
    throw e;
  }
}
