import "server-only";
import type { Collection } from "mongodb";
import { QUESTIONS } from "@/content/questions";
import type { Question } from "@/domain/question";

async function ensureIndexes(questions: Collection<Question>): Promise<void> {
  await questions.createIndexes([
    { key: { slug: 1 }, name: "slug_unique", unique: true },
    { key: { category: 1, order: 1 }, name: "category_order" },
  ]);
}

/**
 * Creates indexes and fills an empty collection with the bundled questions, so
 * a connection string is the only setup a new database needs. Upserts keep this
 * safe when several server instances start together.
 */
export async function prepareDatabase(questions: Collection<Question>): Promise<void> {
  await ensureIndexes(questions);
  if ((await questions.estimatedDocumentCount()) > 0) return;
  await questions.bulkWrite(
    QUESTIONS.map((question) => ({
      updateOne: {
        filter: { slug: question.slug },
        update: { $setOnInsert: question },
        upsert: true,
      },
    })),
  );
}

/** Overwrites stored questions with the bundled versions. Used by `npm run db:seed`. */
export async function syncBundledQuestions(questions: Collection<Question>): Promise<number> {
  await ensureIndexes(questions);
  const result = await questions.bulkWrite(
    QUESTIONS.map((question) => ({
      replaceOne: { filter: { slug: question.slug }, replacement: question, upsert: true },
    })),
  );
  return result.upsertedCount + result.matchedCount;
}
