import "server-only";
import type { Answer } from "@/domain/answer";
import type { Question } from "@/domain/question";
import { toAnswerSummary, withoutSolution, type QuestionRepository } from "./question-repository";

export interface BundledContent {
  questions: readonly Question[];
  answers: readonly Answer[];
}

/** Serves the content that ships with the app. Used while no database is configured. */
export function createBundledQuestionRepository(load: () => Promise<BundledContent>): QuestionRepository {
  async function findAnswer(slug: string) {
    return (await load()).answers.find((answer) => answer.slug === slug);
  }

  return {
    async list(filter = {}) {
      const { questions, answers } = await load();
      const bySlug = new Map(answers.map((answer) => [answer.slug, answer]));
      return questions
        .filter((question) => !filter.category || question.category === filter.category)
        .toSorted((a, b) => a.order - b.order)
        .map((question) => {
          const answer = bySlug.get(question.slug);
          return { ...question, answer: answer ? toAnswerSummary(answer) : null };
        });
    },
    async findBySlug(slug) {
      const question = (await load()).questions.find((item) => item.slug === slug);
      if (!question) return null;
      const answer = await findAnswer(slug);
      return { ...question, answer: answer ? withoutSolution(answer) : null };
    },
    async findSolution(slug) {
      return (await findAnswer(slug))?.solution ?? null;
    },
  };
}
