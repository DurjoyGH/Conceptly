import "server-only";
import type { Collection } from "mongodb";
import { questionSchema, type Question, type QuestionSummary } from "@/domain/question";
import { toSummary, withoutSolution, type QuestionRepository } from "./question-repository";

const SUMMARY_FIELDS = {
  _id: 0,
  slug: 1,
  order: 1,
  category: 1,
  kind: 1,
  difficulty: 1,
  readingMinutes: 1,
  title: 1,
  prompt: 1,
} as const;

/** Reads questions from MongoDB and validates each document before it reaches the UI. */
export function createMongoQuestionRepository(
  getCollection: () => Promise<Collection<Question>>,
): QuestionRepository {
  async function findOne(slug: string): Promise<Question | null> {
    const questions = await getCollection();
    const document = await questions.findOne({ slug }, { projection: { _id: 0 } });
    if (!document) return null;
    const result = questionSchema.safeParse(document);
    if (!result.success) {
      throw new Error(`Stored question "${slug}" is invalid`, { cause: result.error });
    }
    return result.data;
  }

  return {
    async list(filter = {}) {
      const questions = await getCollection();
      const summaries = await questions
        .find(filter.category ? { category: filter.category } : {})
        .project<QuestionSummary>(SUMMARY_FIELDS)
        .sort({ order: 1 })
        .toArray();
      return summaries.map(toSummary);
    },
    async findBySlug(slug) {
      const question = await findOne(slug);
      return question ? withoutSolution(question) : null;
    },
    async findSolution(slug) {
      return (await findOne(slug))?.solution ?? null;
    },
  };
}
