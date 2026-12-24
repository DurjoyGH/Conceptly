import "server-only";
import { loadBundledContent } from "@/server/bundled-content";
import type { BundledContent } from "@/server/repositories/bundled-question-repository";
import type { ContentCollections } from "./collections";

export interface ImportOptions {
  /** Replaces stored answers with the bundled versions. Off by default, so edits made in the database survive. */
  replaceAnswers?: boolean;
}

export interface ImportReport {
  questionsAdded: number;
  questionsCorrected: number;
  answersAdded: number;
  answersReplaced: number;
}

async function ensureIndexes({ questions, answers }: ContentCollections): Promise<void> {
  await Promise.all([
    questions.createIndexes([
      { key: { slug: 1 }, name: "slug_unique", unique: true },
      { key: { order: 1 }, name: "order_unique", unique: true },
      { key: { category: 1, number: 1 }, name: "category_number_unique", unique: true },
    ]),
    answers.createIndexes([{ key: { slug: 1 }, name: "slug_unique", unique: true }]),
  ]);
}

/**
 * Brings the database in line with the bundled content. Safe to run again and
 * again: documents are matched by slug, so nothing is ever stored twice.
 * Question wording always follows the source document. Stored answers are left
 * alone unless `replaceAnswers` is set.
 */
export async function importContent(
  collections: ContentCollections,
  content: BundledContent,
  { replaceAnswers = false }: ImportOptions = {},
): Promise<ImportReport> {
  await ensureIndexes(collections);

  const questions = await collections.questions.bulkWrite(
    content.questions.map((question) => ({
      updateOne: { filter: { slug: question.slug }, update: { $set: question }, upsert: true },
    })),
  );
  if (content.answers.length === 0) {
    return { questionsAdded: questions.upsertedCount, questionsCorrected: questions.modifiedCount, answersAdded: 0, answersReplaced: 0 };
  }
  const answers = await collections.answers.bulkWrite(
    content.answers.map((answer) =>
      replaceAnswers
        ? { replaceOne: { filter: { slug: answer.slug }, replacement: answer, upsert: true } }
        : { updateOne: { filter: { slug: answer.slug }, update: { $setOnInsert: answer }, upsert: true } },
    ),
  );
  return {
    questionsAdded: questions.upsertedCount,
    questionsCorrected: questions.modifiedCount,
    answersAdded: answers.upsertedCount,
    answersReplaced: answers.modifiedCount,
  };
}

/** A new database needs nothing but a connection string: the first connection fills it. */
export async function fillEmptyDatabase(collections: ContentCollections): Promise<void> {
  if ((await collections.questions.estimatedDocumentCount()) > 0) return;
  await importContent(collections, await loadBundledContent());
}
