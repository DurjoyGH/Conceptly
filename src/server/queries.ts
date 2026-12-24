import "server-only";
import { cacheLife } from "next/cache";
import { CATEGORIES } from "@/content/categories";
import type { CodeLanguage, LocalizedQuestion, QuestionSummary } from "@/domain/answer";
import { type Category, type CategorySlug } from "@/domain/category";
import { localize, type Lang, type Localize } from "@/domain/localized";
import { highlightCode, type HighlightedLine } from "@/server/highlight";
import { getQuestionRepository } from "@/server/repositories";

export type CategoryOverview = Localize<Category> & {
  total: number;
  answered: number;
};

/** Questions keep their original English wording, so this list is the same in every language. */
export async function listQuestions(category?: CategorySlug): Promise<QuestionSummary[]> {
  "use cache";
  cacheLife("hours");
  return getQuestionRepository().list({ category });
}

export async function listCategories(lang: Lang): Promise<CategoryOverview[]> {
  "use cache";
  cacheLife("hours");
  const questions = await getQuestionRepository().list();
  return CATEGORIES.map((category) => {
    const own = questions.filter((question) => question.category === category.slug);
    return {
      ...localize(category, lang),
      total: own.length,
      answered: own.filter((question) => question.answer).length,
    };
  });
}

export async function getQuestion(slug: string, lang: Lang): Promise<LocalizedQuestion | null> {
  "use cache";
  cacheLife("hours");
  const question = await getQuestionRepository().findBySlug(slug);
  return question && { ...question, answer: question.answer && localize(question.answer, lang) };
}

export interface RevealedSolution {
  code: string;
  lines: HighlightedLine[];
  notes: string[];
}

export async function getSolution(slug: string, lang: Lang): Promise<RevealedSolution | null> {
  "use cache";
  cacheLife("hours");
  const solution = await getQuestionRepository().findSolution(slug);
  if (!solution) return null;
  return {
    code: solution.code,
    lines: await highlightCode(solution.code, solution.language),
    notes: localize(solution.notes, lang),
  };
}

export async function getHighlightedCode(code: string, language: CodeLanguage): Promise<HighlightedLine[]> {
  "use cache";
  cacheLife("max");
  return highlightCode(code, language);
}
