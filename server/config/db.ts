import mongoose from 'mongoose';
import { env } from './env.ts';

export type StorageMode = 'mongodb' | 'embedded-store';

let activeStorageMode: StorageMode = 'embedded-store';
let connectedUri = '';

export function getStorageMode(): StorageMode {
  return activeStorageMode;
}

export function getConnectedUri(): string {
  return connectedUri;
}

export async function connectDatabase(options?: {
  forceEmbedded?: boolean;
}): Promise<StorageMode> {
  if (options?.forceEmbedded) {
    activeStorageMode = 'embedded-store';
    return activeStorageMode;
  }

  if (env.mongodbUri) {
    await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 5000,
    });
    activeStorageMode = 'mongodb';
    connectedUri = env.mongodbUri;
    console.log('[db] Connected to MongoDB via MONGODB_URI');
    return activeStorageMode;
  }

  // Attempt brief connection to local MongoDB if available; fall back cleanly in sandbox environments
  const localUri = 'mongodb://127.0.0.1:27017/trackline';
  try {
    await mongoose.connect(localUri, {
      serverSelectionTimeoutMS: 750,
    });
    activeStorageMode = 'mongodb';
    connectedUri = localUri;
    console.log('[db] Connected to local MongoDB instance');
    return activeStorageMode;
  } catch {
    await mongoose.disconnect().catch(() => undefined);
    activeStorageMode = 'embedded-store';
    connectedUri = '';
    console.log(
      '[db] MONGODB_URI not configured and no local mongod detected; using embedded persistent store (.data/trackline.json)'
    );
    return activeStorageMode;
  }
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
