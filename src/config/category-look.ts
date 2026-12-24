import type { CategorySlug } from "@/domain/category";
import type { LocalizedText } from "@/domain/localized";

export interface CategoryLook {
  /** Fits on a book spine or a folder tab. */
  short: LocalizedText;
  /** Surface and ink. Every pair passes 4.5:1 in both themes. */
  tone: string;
}

/** How each category looks. The colors are all from the brand palette, so the drawing does most of the work. */
export const CATEGORY_LOOK: Record<CategorySlug, CategoryLook> = {
  dsa: { short: { en: "Algorithms", bn: "Algorithm" }, tone: "bg-brand text-on-brand" },
  oop: { short: { en: "Object-Oriented", bn: "Object-Oriented" }, tone: "bg-surface text-ink" },
  "system-design": { short: { en: "System Design", bn: "System Design" }, tone: "bg-teal text-on-deep" },
  "database-design": { short: { en: "Databases", bn: "Database" }, tone: "bg-brand-soft text-ink" },
  "web-security": { short: { en: "Web Security", bn: "Web Security" }, tone: "bg-deep text-on-deep" },
  "api-devops": { short: { en: "API & DevOps", bn: "API ও DevOps" }, tone: "bg-accent-soft text-ink" },
};
