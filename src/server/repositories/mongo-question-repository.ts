import "server-only";
import type { z } from "zod";
import { answerSchema, type AnswerSummary } from "@/domain/answer";
import { questionSchema } from "@/domain/question";
import type { ContentCollections } from "@/server/db/collections";
import { toAnswerSummary, withoutSolution, type QuestionRepository } from "./question-repository";

const WITHOUT_ID = { projection: { _id: 0 } } as const;

/** Documents are checked on the way out, so the UI never renders data of an unknown shape. */
function parseStored<T>(schema: z.ZodType<T>, document: unknown, name: string): T {
  const result = schema.safeParse(document);
  if (!result.success) throw new Error(`Stored ${name} is invalid`, { cause: result.error });
  return result.data;
}

export function createMongoQuestionRepository(
  getCollections: () => Promise<ContentCollections>,
): QuestionRepository {
  async function findAnswer(slug: string) {
    const { answers } = await getCollections();
    const document = await answers.findOne({ slug }, WITHOUT_ID);
    return document ? parseStored(answerSchema, document, `answer "${slug}"`) : null;
  }

  return {
    async list(filter = {}) {
      const { questions, answers } = await getCollections();
      const [stored, summaries] = await Promise.all([
        questions
          .find(filter.category ? { category: filter.category } : {}, WITHOUT_ID)
          .sort({ order: 1 })
          .toArray(),
        answers
          .find()
          .project<AnswerSummary & { slug: string }>({ _id: 0, slug: 1, kind: 1, readingMinutes: 1 })
          .toArray(),
      ]);
      const bySlug = new Map(summaries.map((summary) => [summary.slug, toAnswerSummary(summary)]));
      return stored.map((question) => ({
        ...parseStored(questionSchema, question, `question "${question.slug}"`),
        answer: bySlug.get(question.slug) ?? null,
      }));
    },
    async findBySlug(slug) {
      const { questions } = await getCollections();
      const [document, answer] = await Promise.all([questions.findOne({ slug }, WITHOUT_ID), findAnswer(slug)]);
      if (!document) return null;
      const question = parseStored(questionSchema, document, `question "${slug}"`);
      return { ...question, answer: answer && withoutSolution(answer) };
    },
    async findSolution(slug) {
      return (await findAnswer(slug))?.solution ?? null;
    },
  };
}
