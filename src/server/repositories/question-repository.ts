import type { CategorySlug } from "@/domain/category";
import type { PublicQuestion, Question, QuestionSummary, Solution } from "@/domain/question";

export interface QuestionFilter {
  category?: CategorySlug;
}

/** Everything the app may ask of its question store, whatever that store is. */
export interface QuestionRepository {
  list(filter?: QuestionFilter): Promise<QuestionSummary[]>;
  findBySlug(slug: string): Promise<PublicQuestion | null>;
  findSolution(slug: string): Promise<Solution | null>;
}

export function toSummary(question: QuestionSummary): QuestionSummary {
  const { slug, order, category, kind, difficulty, readingMinutes, title, prompt } = question;
  return { slug, order, category, kind, difficulty, readingMinutes, title, prompt };
}

export function withoutSolution(question: Question): PublicQuestion {
  const copy = { ...question };
  delete copy.solution;
  return copy;
}
