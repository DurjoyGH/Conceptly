import "server-only";
import { MongoClient, type Collection } from "mongodb";
import type { Question } from "@/domain/question";
import { readEnv } from "@/server/env";
import { prepareDatabase } from "./prepare";

export const QUESTIONS_COLLECTION = "questions";

// Kept on globalThis so hot reloads and repeated imports share one connection pool.
const store = globalThis as typeof globalThis & {
  conceptlyQuestions?: Promise<Collection<Question>>;
};

async function connect(uri: string, dbName: string): Promise<Collection<Question>> {
  const client = new MongoClient(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5_000,
  });
  try {
    await client.connect();
    const questions = client.db(dbName).collection<Question>(QUESTIONS_COLLECTION);
    await prepareDatabase(questions);
    return questions;
  } catch (error) {
    await client.close();
    throw error;
  }
}

export function getQuestionsCollection(): Promise<Collection<Question>> {
  const { MONGODB_URI, MONGODB_DB } = readEnv();
  if (!MONGODB_URI) throw new Error("MONGODB_URI is not set");

  store.conceptlyQuestions ??= connect(MONGODB_URI, MONGODB_DB).catch((error: unknown) => {
    // Forget the failed attempt so the next request can try again.
    store.conceptlyQuestions = undefined;
    throw error;
  });
  return store.conceptlyQuestions;
}
