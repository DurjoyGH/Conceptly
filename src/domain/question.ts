import { z } from "zod";
import { CATEGORY_SLUGS } from "./category";
import { localizedTextSchema as text, type Localize } from "./localized";

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

export const questionSlugSchema = slug.max(80);

export const CODE_LANGUAGES = [
  "cpp",
  "sql",
  "javascript",
  "typescript",
  "json",
  "http",
  "yaml",
  "docker",
] as const;
export type CodeLanguage = (typeof CODE_LANGUAGES)[number];

/** Simulations that need their own component. Flow diagrams do not: they are plain data. */
export const VISUAL_IDS = [
  "binary-search",
  "bracket-stack",
  "payment-dispatch",
  "class-explosion",
  "base62-encoder",
  "retry-timeline",
  "sql-joins",
  "document-model",
  "jwt-inspector",
  "token-bucket",
  "idempotency-lab",
  "release-rollback",
] as const;
export type VisualId = (typeof VISUAL_IDS)[number];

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
] as const;
export type AnalogyScene = (typeof ANALOGY_SCENES)[number];

const flowStep = z.strictObject({
  title: text,
  text,
  /** Nodes lit during this step. */
  nodes: z.array(slug).min(1),
  /** Hops travelled during this step, in order. */
  hops: z.array(z.strictObject({ from: slug, to: slug })).default([]),
  /** A short literal shown next to the step, such as an HTTP line. */
  payload: z.string().optional(),
  tone: z.enum(["normal", "success", "error"]).default("normal"),
});

const flowBlock = z
  .strictObject({
    type: z.literal("flow"),
    title: text,
    nodes: z
      .array(
        z.strictObject({
          id: slug,
          label: text,
          detail: text,
          col: z.number().int().min(0).max(5),
          row: z.number().int().min(0).max(3),
        }),
      )
      .min(2),
    edges: z.array(z.strictObject({ from: slug, to: slug })),
    scenarios: z
      .array(z.strictObject({ id: slug, label: text, steps: z.array(flowStep).min(2) }))
      .min(1),
  })
  .superRefine((flow, ctx) => {
    const ids = new Set(flow.nodes.map((node) => node.id));
    const steps = flow.scenarios.flatMap((scenario) => scenario.steps);
    const used = [
      ...flow.edges.flatMap((edge) => [edge.from, edge.to]),
      ...steps.flatMap((step) => [
        ...step.nodes,
        ...step.hops.flatMap((hop) => [hop.from, hop.to]),
      ]),
    ];
    for (const id of new Set(used)) {
      if (!ids.has(id)) ctx.addIssue({ code: "custom", message: `Unknown flow node: ${id}` });
    }
  });

const blockSchema = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("text"), text }),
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
    scene: z.enum(ANALOGY_SCENES),
    title: text,
    text,
    /** Each pair links one part of the picture to one part of the concept. */
    pairs: z.array(z.strictObject({ real: text, concept: text, why: text })).length(3),
    limit: text,
  }),
  z.strictObject({ type: z.literal("visual"), id: z.enum(VISUAL_IDS), caption: text }),
  flowBlock,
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

/** Sections every problem-solving question must have, in this order. */
export const PROBLEM_SECTIONS = ["statement", "breakdown", "approach"] as const;

export const questionSchema = z
  .strictObject({
    slug: questionSlugSchema,
    /** Position in the whole question bank. */
    order: z.number().int().positive(),
    category: z.enum(CATEGORY_SLUGS),
    kind: z.enum(["concept", "problem"]),
    difficulty: z.enum(["junior", "mid"]),
    readingMinutes: z.number().int().positive(),
    title: text,
    prompt: text,
    /** The answer in a few sentences, as you would open with it in an interview. */
    shortAnswer: text,
    sections: z.array(sectionSchema).min(1),
    takeaways: z.array(text).min(3),
    solution: solutionSchema.optional(),
  })
  .superRefine((question, ctx) => {
    const ids = question.sections.map((section) => section.id);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({ code: "custom", message: "Section ids must be unique" });
    }
    if (question.kind !== "problem") return;
    if (!question.solution) {
      ctx.addIssue({ code: "custom", message: "A problem needs a C++ reference solution" });
    }
    PROBLEM_SECTIONS.forEach((id, index) => {
      if (ids[index] !== id) {
        ctx.addIssue({ code: "custom", message: `Problem section ${index + 1} must be "${id}"` });
      }
    });
  });

export type Question = z.infer<typeof questionSchema>;
export type QuestionInput = z.input<typeof questionSchema>;
export type Solution = z.infer<typeof solutionSchema>;

/** A question without its reference solution. This is the only shape pages and the API may expose. */
export type PublicQuestion = Omit<Question, "solution">;
export type QuestionSummary = Pick<
  Question,
  "slug" | "order" | "category" | "kind" | "difficulty" | "readingMinutes" | "title" | "prompt"
>;

export type LocalizedQuestion = Localize<PublicQuestion>;
export type LocalizedSummary = Localize<QuestionSummary>;
export type Block = LocalizedQuestion["sections"][number]["blocks"][number];
export type BlockOf<T extends Block["type"]> = Extract<Block, { type: T }>;
