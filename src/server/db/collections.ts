import "server-only";
import type { Collection, Db } from "mongodb";
import type { Answer } from "@/domain/answer";
import type { Question } from "@/domain/question";

/**
 * Questions and answers are stored apart. The original wording can then never
 * be touched by an edit to an answer, and a question can exist before its
 * answer does.
 */
export interface ContentCollections {
  questions: Collection<Question>;
  answers: Collection<Answer>;
}

/** Optional fields that are not set stay out of the database. By default the driver would store them as null. */
const OPTIONS = { ignoreUndefined: true } as const;

export function contentCollections(db: Db): ContentCollections {
  return {
    questions: db.collection<Question>("questions", OPTIONS),
    answers: db.collection<Answer>("answers", OPTIONS),
  };
}
