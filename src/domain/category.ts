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

export interface Category {
  slug: CategorySlug;
  order: number;
  name: LocalizedText;
  description: LocalizedText;
}

/** Size of each category in the complete question bank. */
export const QUESTIONS_PER_CATEGORY = 50;
