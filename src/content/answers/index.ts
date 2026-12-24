import { answerSchema, type Answer, type AnswerInput } from "@/domain/answer";
import { questionSlug } from "../bank";
import { DSA_ANSWERS } from "./dsa";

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

/** Every written answer, keyed to its question by slug. */
export const ANSWERS: readonly Answer[] = Object.entries(DSA_ANSWERS).map(([number, input]) =>
  toAnswer(questionSlug("dsa", Number(number)), input),
);
