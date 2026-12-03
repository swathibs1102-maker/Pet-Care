import mongoose from 'mongoose';

let storageMode = 'json-fallback';

export async function connectDatabase() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/pawhaven';
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500,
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
      `[DB] MongoDB not reachable at ${safeUri} (${err.message}). Using Express JSON-file store (server/data/db.json). Start mongod or update MONGO_URI in .env to use MongoDB.`
    );
  }
  return storageMode;
}

export function getStorageMode() {
  return storageMode;
}
