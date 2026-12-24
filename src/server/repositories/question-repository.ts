import type { AnsweredQuestion, Answer, AnswerSummary, PublicAnswer, QuestionSummary, Solution } from "@/domain/answer";
import type { CategorySlug } from "@/domain/category";

export interface QuestionFilter {
  category?: CategorySlug;
}

/** Everything the app may ask of its question store, whatever that store is. */
export interface QuestionRepository {
  list(filter?: QuestionFilter): Promise<QuestionSummary[]>;
  findBySlug(slug: string): Promise<AnsweredQuestion | null>;
  findSolution(slug: string): Promise<Solution | null>;
}

export function toAnswerSummary({ kind, readingMinutes }: AnswerSummary): AnswerSummary {
  return { kind, readingMinutes };
}

export function withoutSolution(answer: Answer): PublicAnswer {
  const copy = { ...answer };
  delete copy.solution;
  return copy;
}
