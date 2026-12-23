import { questionSchema, type Question, type QuestionInput } from "@/domain/question";
import { binarySearch } from "./binary-search";
import { cicdDeployment } from "./cicd-deployment";
import { jwtAuthentication } from "./jwt-authentication";
import { mongodbModeling } from "./mongodb-modeling";
import { notificationSystem } from "./notification-system";
import { polymorphism } from "./polymorphism";
import { rateLimitingIdempotency } from "./rate-limiting-idempotency";
import { sqlJoins } from "./sql-joins";
import { urlShortener } from "./url-shortener";
import { validParentheses } from "./valid-parentheses";

const BUNDLED: QuestionInput[] = [
  binarySearch,
  validParentheses,
  polymorphism,
  urlShortener,
  notificationSystem,
  sqlJoins,
  mongodbModeling,
  jwtAuthentication,
  rateLimitingIdempotency,
  cicdDeployment,
];

/** Parsed at startup, so a malformed question fails the build instead of a page. */
export const QUESTIONS: readonly Question[] = BUNDLED.map((question) => questionSchema.parse(question));
