import { z } from "zod";
import { CATEGORY_SLUGS, QUESTIONS_PER_CATEGORY, type CategorySlug } from "@/domain/category";
import { questionSchema, type Question } from "@/domain/question";
import apiDevops from "./api-devops.json";
import databaseDesign from "./database-design.json";
import dsa from "./dsa.json";
import oop from "./oop.json";
import systemDesign from "./system-design.json";
import webSecurity from "./web-security.json";

type SourceQuestion = Pick<Question, "number" | "section" | "text" | "details"> & { difficulty: string };

/**
 * The original 300 interview questions, extracted from
 * Software_Engineering_Technical_Interview_Preparation.pdf. Do not edit the wording.
 */
const SOURCE: Record<CategorySlug, SourceQuestion[]> = {
  dsa,
  oop,
  "system-design": systemDesign,
  "database-design": databaseDesign,
  "web-security": webSecurity,
  "api-devops": apiDevops,
};

/** A question's permanent address: its category and its printed number, such as "dsa-07". */
export function questionSlug(category: CategorySlug, number: number): string {
  return `${category}-${String(number).padStart(2, "0")}`;
}

export const QUESTIONS: readonly Question[] = z.array(questionSchema).parse(
  CATEGORY_SLUGS.flatMap((category, index) =>
    SOURCE[category].map((question) => ({
      ...question,
      category,
      slug: questionSlug(category, question.number),
      order: index * QUESTIONS_PER_CATEGORY + question.number,
    })),
  ),
);
