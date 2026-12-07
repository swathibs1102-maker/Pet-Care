import mongoose from 'mongoose';

let storageMode = 'json-fallback';

export async function connectDatabase() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/sanchu_petcare';
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });
    storageMode = 'mongodb';
    console.log(`[DB] Connected to MongoDB (${mongoose.connection.name})`);
  } catch (err) {
    storageMode = 'json-fallback';
    const safeUri = uri.replace(
      /(mongodb(?:\+srv)?:\/\/)[^@/]+@/i,
      '$1[credentials-redacted]@'
    );
    console.warn(
      `[DB] MongoDB not reachable at ${safeUri} (${err.message}). Using Express JSON-file store (backend/data/db.json).`
    );
  }
  return storageMode;
}

export function getStorageMode() {
  return storageMode;
}
