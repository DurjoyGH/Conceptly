import { z } from "zod";
import { localizedTextSchema as text, type Localize } from "./localized";
import { questionSlugSchema, slugSchema as slug, type Question } from "./question";
import { visualSchema } from "./visual";

export const CODE_LANGUAGES = [
  "cpp",
  "sql",
  "javascript",
  "typescript",
  "java",
  "python",
  "json",
  "http",
  "yaml",
  "docker",
] as const;
export type CodeLanguage = (typeof CODE_LANGUAGES)[number];

export const ANALOGY_SCENES = [
  "dictionary",
  "plates",
  "wall-socket",
  "cloakroom",
  "sorting-office",
  "guest-list",
  "receipt",
  "wristband",
  "turnstile",
  "assembly-line",
  "blueprint",
  "cash-machine",
  "travel-adapter",
  "newsletter",
] as const;
export type AnalogyScene = (typeof ANALOGY_SCENES)[number];

/** Every kind of content an answer can hold. Each one is data that a component renders. */
const blockSchema = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("text"), text }),
  z.strictObject({ type: z.literal("heading"), text }),
  z.strictObject({
    type: z.literal("list"),
    ordered: z.boolean().default(false),
    items: z.array(text).min(1),
  }),
  z.strictObject({
    type: z.literal("steps"),
    items: z.array(z.strictObject({ title: text, text })).min(2),
  }),
  z.strictObject({
    type: z.literal("example"),
    title: text.optional(),
    /** Literal values. They are the same in both languages. */
    input: z.string().min(1),
    output: z.string().min(1),
    text,
  }),
  z.strictObject({
    type: z.literal("code"),
    language: z.enum(CODE_LANGUAGES),
    title: text,
    code: z.string().min(1),
  }),
  z.strictObject({
    type: z.literal("table"),
    caption: text,
    headers: z.array(text).min(2),
    rows: z.array(z.array(text).min(2)).min(1),
  }),
  z.strictObject({
    type: z.literal("complexity"),
    rows: z
      .array(
        z.strictObject({
          approach: text,
          time: z.string().min(1),
          space: z.string().min(1),
          why: text,
          /** Marks the approach this answer recommends. */
          chosen: z.boolean().default(false),
        }),
      )
      .min(1),
  }),
  z.strictObject({
    type: z.literal("note"),
    tone: z.enum(["tip", "warning"]),
    title: text,
    text,
  }),
  z.strictObject({
    type: z.literal("tradeoffs"),
    prosTitle: text,
    pros: z.array(text).min(1),
    consTitle: text,
    cons: z.array(text).min(1),
  }),
  z.strictObject({
    type: z.literal("analogy"),
    /** A line drawing. Leave it out when none of them fits. */
    scene: z.enum(ANALOGY_SCENES).optional(),
    title: text,
    text,
    /** Each pair links one part of the picture to one part of the concept. */
    pairs: z.array(z.strictObject({ real: text, concept: text, why: text })).length(3),
    limit: text,
  }),
  visualSchema,
]);

const sectionSchema = z.strictObject({
  id: slug,
  title: text,
  blocks: z.array(blockSchema).min(1),
});

export const solutionSchema = z.strictObject({
  language: z.literal("cpp"),
  code: z.string().min(1),
  notes: z.array(text).min(1),
});

const referenceSchema = z.strictObject({
  title: z.string().min(1),
  publisher: z.string().min(1),
  url: z.url({ protocol: /^https$/ }),
});

/** Sections every problem-solving answer starts with. The statement itself is the original question. */
export const PROBLEM_SECTIONS = ["breakdown", "approach"] as const;

export const answerSchema = z
  .strictObject({
    /** The question this answers. */
    slug: questionSlugSchema,
    kind: z.enum(["concept", "problem"]),
    readingMinutes: z.number().int().positive(),
    /** The answer in a few sentences, as you would open with it in an interview. */
    shortAnswer: text,
    sections: z.array(sectionSchema).min(1),
    takeaways: z.array(text).min(3).max(6),
    solution: solutionSchema.optional(),
    /** Sources that were read and checked while writing the answer. */
    references: z.array(referenceSchema).min(2),
  })
  .superRefine((answer, ctx) => {
    const ids = answer.sections.map((section) => section.id);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({ code: "custom", message: "Section ids must be unique" });
    }
    if (answer.kind !== "problem") return;
    if (!answer.solution) {
      ctx.addIssue({ code: "custom", message: "A problem needs a C++ reference solution" });
    }
    PROBLEM_SECTIONS.forEach((id, index) => {
      if (ids[index] !== id) {
        ctx.addIssue({ code: "custom", message: `Problem section ${index + 1} must be "${id}"` });
      }
    });
  });

export type Answer = z.infer<typeof answerSchema>;
/** What an author writes. The slug and reading time are worked out when the content loads. */
export type AnswerInput = Omit<z.input<typeof answerSchema>, "slug" | "readingMinutes">;
export type Solution = z.infer<typeof solutionSchema>;

/** An answer without its reference solution. This is the only shape pages and the API may expose. */
export type PublicAnswer = Omit<Answer, "solution">;
export type AnsweredQuestion = Question & { answer: PublicAnswer | null };

export type AnswerSummary = Pick<Answer, "kind" | "readingMinutes">;
/** A question as shown in lists. `answer` is null until one has been written. */
export type QuestionSummary = Question & { answer: AnswerSummary | null };

export type LocalizedQuestion = Question & { answer: Localize<PublicAnswer> | null };
export type Block = Localize<PublicAnswer>["sections"][number]["blocks"][number];
export type BlockOf<T extends Block["type"]> = Extract<Block, { type: T }>;
export type VisualBlock = BlockOf<"visual">;
export type VisualOf<T extends VisualBlock["component"]> = Extract<VisualBlock, { component: T }>;
