import "server-only";
import { QUESTIONS } from "@/content/questions";
import { getQuestionsCollection } from "@/server/db/client";
import { readEnv } from "@/server/env";
import { createBundledQuestionRepository } from "./bundled-question-repository";
import { createMongoQuestionRepository } from "./mongo-question-repository";
import type { QuestionRepository } from "./question-repository";

/** The single place that decides where questions come from. */
export function getQuestionRepository(): QuestionRepository {
  return readEnv().MONGODB_URI
    ? createMongoQuestionRepository(getQuestionsCollection)
    : createBundledQuestionRepository(QUESTIONS);
}
