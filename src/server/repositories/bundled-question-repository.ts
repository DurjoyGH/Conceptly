import "server-only";
import type { Question } from "@/domain/question";
import { toSummary, withoutSolution, type QuestionRepository } from "./question-repository";

/** Serves questions that ship with the app. Used while no database is configured. */
export function createBundledQuestionRepository(
  questions: readonly Question[],
): QuestionRepository {
  const ordered = [...questions].sort((a, b) => a.order - b.order);
  const bySlug = new Map(ordered.map((question) => [question.slug, question]));

  return {
    async list(filter = {}) {
      return ordered
        .filter((question) => !filter.category || question.category === filter.category)
        .map(toSummary);
    },
    async findBySlug(slug) {
      const question = bySlug.get(slug);
      return question ? withoutSolution(question) : null;
    },
    async findSolution(slug) {
      return bySlug.get(slug)?.solution ?? null;
    },
  };
}
