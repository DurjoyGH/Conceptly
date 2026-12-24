import "server-only";
import type { BundledContent } from "./repositories/bundled-question-repository";

/** Loads the content files on demand. A server that reads from MongoDB rarely needs them. */
export async function loadBundledContent(): Promise<BundledContent> {
  const [{ QUESTIONS }, { ANSWERS }] = await Promise.all([
    import("@/content/bank"),
    import("@/content/answers"),
  ]);
  return { questions: QUESTIONS, answers: ANSWERS };
}
