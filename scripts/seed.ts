import { MongoClient } from "mongodb";
import type { Question } from "@/domain/question";
import { QUESTIONS_COLLECTION } from "@/server/db/client";
import { syncBundledQuestions } from "@/server/db/prepare";
import { readEnv } from "@/server/env";

async function main() {
  const { MONGODB_URI, MONGODB_DB } = readEnv();
  if (!MONGODB_URI) throw new Error("Set MONGODB_URI before seeding");

  const client = new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: 5_000 });
  try {
    const collection = client.db(MONGODB_DB).collection<Question>(QUESTIONS_COLLECTION);
    const count = await syncBundledQuestions(collection);
    console.log(`Synced ${count} questions to "${MONGODB_DB}"`);
  } finally {
    await client.close();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
