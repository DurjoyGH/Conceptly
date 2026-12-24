import { z } from "zod";
import { CATEGORY_SLUGS, QUESTIONS_PER_CATEGORY, TOTAL_QUESTIONS } from "./category";

/** Lowercase words joined by single hyphens. Used for every id that can appear in a URL. */
export const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

export const questionSlugSchema = slugSchema.max(80);

export const DIFFICULTIES = ["easy", "intermediate", "challenging"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

/** One question exactly as printed in the source document. The wording is never edited or translated. */
export const questionSchema = z.strictObject({
  slug: questionSlugSchema,
  /** Position in the whole bank, 1 to 300. */
  order: z.number().int().min(1).max(TOTAL_QUESTIONS),
  category: z.enum(CATEGORY_SLUGS),
  /** Position inside the category, 1 to 50. */
  number: z.number().int().min(1).max(QUESTIONS_PER_CATEGORY),
  /** Letter of the section inside the category. */
  section: z.string().regex(/^[A-F]$/),
  difficulty: z.enum(DIFFICULTIES),
  text: z.string().min(1),
  /** Sample input, limits and extra conditions printed under the question, if any. */
  details: z.string().min(1).nullable(),
});

export type Question = z.infer<typeof questionSchema>;
