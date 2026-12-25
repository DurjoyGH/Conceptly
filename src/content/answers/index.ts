import { answerSchema, type Answer, type AnswerInput } from "@/domain/answer";
import type { CategorySlug } from "@/domain/category";
import { questionSlug } from "../bank";
import { DSA_ANSWERS } from "./dsa";
import { OOP_ANSWERS } from "./oop";

const WORDS_PER_MINUTE = 180;

/** Counts the words of every English text in a content tree. */
function countWords(value: unknown): number {
  if (Array.isArray(value)) return value.reduce<number>((sum, item) => sum + countWords(item), 0);
  if (value === null || typeof value !== "object") return 0;
  if ("en" in value && typeof value.en === "string") return value.en.split(/\s+/).length;
  return Object.values(value).reduce<number>((sum, item) => sum + countWords(item), 0);
}

export function toAnswer(slug: string, input: AnswerInput): Answer {
  const readingMinutes = Math.max(1, Math.round(countWords(input) / WORDS_PER_MINUTE));
  return answerSchema.parse({ ...input, slug, readingMinutes });
}

function answersOf(category: CategorySlug, answers: Record<number, AnswerInput>): Answer[] {
  return Object.entries(answers).map(([number, input]) => toAnswer(questionSlug(category, Number(number)), input));
}

/** Every written answer, keyed to its question by slug. */
export const ANSWERS: readonly Answer[] = [...answersOf("dsa", DSA_ANSWERS), ...answersOf("oop", OOP_ANSWERS)];
