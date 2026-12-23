import "server-only";
import { cacheLife } from "next/cache";
import { CATEGORIES } from "@/content/categories";
import { QUESTIONS_PER_CATEGORY, type Category, type CategorySlug } from "@/domain/category";
import { localize, type Lang, type Localize } from "@/domain/localized";
import type { CodeLanguage, LocalizedQuestion, LocalizedSummary } from "@/domain/question";
import { highlightCode, type HighlightedLine } from "@/server/highlight";
import { getQuestionRepository } from "@/server/repositories";

export type CategoryOverview = Localize<Category> & { available: number; planned: number };

export async function listQuestions(lang: Lang, category?: CategorySlug): Promise<LocalizedSummary[]> {
  "use cache";
  cacheLife("hours");
  return localize(await getQuestionRepository().list({ category }), lang);
}

export async function listCategories(lang: Lang): Promise<CategoryOverview[]> {
  "use cache";
  cacheLife("hours");
  const questions = await getQuestionRepository().list();
  return CATEGORIES.map((category) => ({
    ...localize(category, lang),
    available: questions.filter((question) => question.category === category.slug).length,
    planned: QUESTIONS_PER_CATEGORY,
  }));
}

export async function getQuestion(slug: string, lang: Lang): Promise<LocalizedQuestion | null> {
  "use cache";
  cacheLife("hours");
  const question = await getQuestionRepository().findBySlug(slug);
  return question ? localize(question, lang) : null;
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
