import mongoose from 'mongoose';

let useMongo = false;

export async function connectDB() {
  const isProd = process.env.NODE_ENV === 'production';
  const uri = process.env.MONGO_URI?.trim();

  if (!uri) {
    if (isProd) {
      throw new Error('MONGO_URI environment variable is required in production.');
    }
    console.log('[LifeOS DB] MONGO_URI not set — using persistent local store (server/data/store.json).');
    useMongo = false;
    return false;
  }

  try {
    await mongoose.connect(uri);
    useMongo = true;
    console.log('[LifeOS DB] Connected to MongoDB Atlas via Mongoose.');
    return true;
  } catch (err) {
    console.error('[LifeOS DB] MongoDB connection failed:', err.message);
    if (isProd) {
      throw err;
    }
    console.log('[LifeOS DB] Falling back to persistent local store (server/data/store.json).');
    useMongo = false;
    return false;
  }
}

export function isMongoConnected() {
  return useMongo && mongoose.connection.readyState === 1;
}
