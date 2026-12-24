import { MongoClient } from "mongodb";
import { loadBundledContent } from "@/server/bundled-content";
import { contentCollections } from "@/server/db/collections";
import { importContent } from "@/server/db/import-content";
import { readEnv } from "@/server/env";

async function main() {
  const { MONGODB_URI, MONGODB_DB } = readEnv();
  if (!MONGODB_URI) throw new Error("Set MONGODB_URI before importing");

  const client = new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: 10_000 });
  try {
    const collections = contentCollections(client.db(MONGODB_DB));
    const replaceAnswers = process.argv.includes("--replace-answers");
    const report = await importContent(collections, await loadBundledContent(), { replaceAnswers });
    const [questions, answers] = await Promise.all([
      collections.questions.countDocuments(),
      collections.answers.countDocuments(),
    ]);
    console.log(`Database "${MONGODB_DB}" now holds ${questions} questions and ${answers} answers`);
    console.log(
      `Questions: ${report.questionsAdded} added, ${report.questionsCorrected} corrected. ` +
        `Answers: ${report.answersAdded} added, ${report.answersReplaced} replaced.`,
    );
  } finally {
    await client.close();
  }
}

main().catch((error: unknown) => {
  // The message only. A stack or cause could repeat the connection string.
  console.error(error instanceof Error ? error.message : "Import failed");
  process.exitCode = 1;
});
