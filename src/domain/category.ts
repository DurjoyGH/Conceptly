import type { LocalizedText } from "./localized";

export const CATEGORY_SLUGS = [
  "dsa",
  "oop",
  "system-design",
  "database-design",
  "web-security",
  "api-devops",
] as const;

export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

/** A run of questions inside a category, such as numbers 1 to 35. */
export interface CategorySection {
  id: string;
  name: LocalizedText;
}

export interface Category {
  slug: CategorySlug;
  order: number;
  name: LocalizedText;
  description: LocalizedText;
  sections: readonly CategorySection[];
}

/** Size of each category in the complete question bank. */
export const QUESTIONS_PER_CATEGORY = 50;
export const TOTAL_QUESTIONS = CATEGORY_SLUGS.length * QUESTIONS_PER_CATEGORY;
