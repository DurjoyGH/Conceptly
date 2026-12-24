import "server-only";
import { MongoClient } from "mongodb";
import { readEnv } from "@/server/env";
import { contentCollections, type ContentCollections } from "./collections";
import { fillEmptyDatabase } from "./import-content";

// Kept on globalThis so hot reloads and repeated imports share one connection pool.
const store = globalThis as typeof globalThis & { conceptlyContent?: Promise<ContentCollections> };

async function connect(uri: string, dbName: string): Promise<ContentCollections> {
  const client = new MongoClient(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10_000,
  });
  try {
    await client.connect();
    const collections = contentCollections(client.db(dbName));
    await fillEmptyDatabase(collections);
    return collections;
  } catch (error) {
    await client.close();
    throw error;
  }
}

export function getCollections(): Promise<ContentCollections> {
  const { MONGODB_URI, MONGODB_DB } = readEnv();
  if (!MONGODB_URI) throw new Error("MONGODB_URI is not set");

  store.conceptlyContent ??= connect(MONGODB_URI, MONGODB_DB).catch((error: unknown) => {
    // Forget the failed attempt so the next request can try again.
    store.conceptlyContent = undefined;
    throw error;
  });
  return store.conceptlyContent;
}
