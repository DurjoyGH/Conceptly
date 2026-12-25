import { execFile } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { describe, expect, it } from "vitest";
import { ANSWERS, toAnswer } from "@/content/answers";
import { QUESTIONS } from "@/content/bank";
import { CATEGORIES } from "@/content/categories";
import { answerSchema, type AnswerInput } from "@/domain/answer";
import { CATEGORY_SLUGS } from "@/domain/category";

const WRITTEN_CATEGORIES = ["dsa", "oop"];
const CPP_FOLDER = path.resolve("tests/cpp");
const slugs = WRITTEN_CATEGORIES.flatMap((category) =>
  readdirSync(path.resolve("src/content/answers", category))
    .filter((file) => /^\d\d\.ts$/.test(file))
    .map((file) => `${category}-${file.slice(0, 2)}`),
);

async function loadAnswer(slug: string) {
  const [category, number] = slug.split("-");
  const file = (await import(`../../src/content/answers/${category}/${number}.ts`)) as { answer: AnswerInput };
  return toAnswer(slug, file.answer);
}

describe("question bank", () => {
  it("holds 300 different questions in their printed order", () => {
    expect(QUESTIONS.map((question) => question.order)).toEqual(Array.from({ length: 300 }, (_, index) => index + 1));
    expect(new Set(QUESTIONS.map((question) => question.slug)).size).toBe(300);
    expect(new Set(QUESTIONS.map((question) => question.text)).size).toBe(300);
  });

  it.each(CATEGORIES.map((category) => [category.slug, category] as const))(
    "%s has questions 1 to 50, in sections that follow each other",
    (slug, category) => {
      const own = QUESTIONS.filter((question) => question.category === slug);
      expect(own.map((question) => question.number)).toEqual(Array.from({ length: 50 }, (_, index) => index + 1));
      const sections = own.map((question) => question.section);
      expect(sections).toEqual(sections.toSorted());
      expect([...new Set(sections)]).toEqual(category.sections.map((section) => section.id));
    },
  );

  it("keeps the categories in order", () => {
    expect(CATEGORIES.map((category) => category.slug)).toEqual([...CATEGORY_SLUGS]);
  });
});

/** Collects every `{ en, bn }` pair in a content tree. */
function localizedPairs(value: unknown): { en: string; bn: string }[] {
  if (Array.isArray(value)) return value.flatMap(localizedPairs);
  if (value === null || typeof value !== "object") return [];
  if ("en" in value && "bn" in value) return [value as { en: string; bn: string }];
  return Object.values(value).flatMap(localizedPairs);
}

const inlineCode = (text: string) => [...new Set(text.match(/`[^`]+`/g))].sort();

describe("written answers", () => {
  it("are complete for the first two categories, and absent elsewhere", () => {
    const expected = QUESTIONS.filter((question) => WRITTEN_CATEGORIES.includes(question.category)).map((question) => question.slug);
    expect(ANSWERS.map((answer) => answer.slug)).toEqual(expected);
  });

  it("treat only questions 1 to 35 of data structures and algorithms as timed problems", () => {
    expect(ANSWERS.filter((answer) => answer.kind === "problem").map((answer) => answer.slug)).toEqual(
      QUESTIONS.filter((question) => question.category === "dsa" && question.section === "A").map(({ slug }) => slug),
    );
  });

  describe.each(slugs)("%s", (slug) => {
    it("matches the answer schema", async () => {
      expect((await loadAnswer(slug)).slug).toBe(slug);
    });

    it("mentions the same code in both languages", async () => {
      for (const { en, bn } of localizedPairs(await loadAnswer(slug))) {
        expect(inlineCode(bn), `${en}\n${bn}`).toEqual(inlineCode(en));
      }
    });

    it("explains everything in Bengali too", async () => {
      const missing = localizedPairs(await loadAnswer(slug))
        // Short labels such as "O(n)" or "Load balancer" are standard terms in both languages.
        .filter(({ en }) => en.split(" ").length > 6)
        .filter(({ bn }) => !/[\u0980-\u09FF]/.test(bn));
      expect(missing).toEqual([]);
    });
  });
});

describe("answer schema", () => {
  const problem = ANSWERS[0];

  it("rejects a problem without a reference solution", () => {
    expect(answerSchema.safeParse({ ...problem, solution: undefined }).success).toBe(false);
  });
  it("rejects a problem that skips the breakdown", () => {
    const sections = problem.sections.filter((section) => section.id !== "breakdown");
    expect(answerSchema.safeParse({ ...problem, sections }).success).toBe(false);
  });
  it("rejects text that is missing a language", () => {
    expect(answerSchema.safeParse({ ...problem, shortAnswer: { en: "Only English" } }).success).toBe(false);
  });
  it("rejects a visual that names an unknown component", () => {
    const visual = { type: "visual", component: "script", code: "alert(1)" };
    const sections = [...problem.sections, { id: "extra", title: { en: "x", bn: "x" }, blocks: [visual] }];
    expect(answerSchema.safeParse({ ...problem, sections }).success).toBe(false);
  });
});

const run = promisify(execFile);
const hasCompiler = await run("g++", ["--version"]).then(
  () => true,
  () => false,
);

async function compileAndRun(folder: string, source: string, flags: string[] = []): Promise<string> {
  const binary = path.join(folder, path.basename(source, ".cpp"));
  await run("g++", ["-std=c++17", "-O1", "-Wall", "-Wextra", "-Werror", ...flags, source, "-o", binary]);
  return (await run(binary)).stdout;
}

describe.skipIf(!hasCompiler)("C++ reference solutions", () => {
  it.concurrent.each(slugs.filter((slug) => slug.startsWith("dsa-") && Number(slug.slice(4)) <= 35))(
    "%s prints the documented output and agrees with a brute-force check",
    async (slug) => {
      const { solution } = await loadAnswer(slug);
      const folder = mkdtempSync(path.join(tmpdir(), "conceptly-"));
      try {
        const source = path.join(folder, "solution.cpp");
        writeFileSync(source, solution?.code ?? "");
        const test = path.join(CPP_FOLDER, `${slug}.cpp`);
        expect(existsSync(test), `${slug} needs ${test}`).toBe(true);
        const [output] = await Promise.all([
          compileAndRun(folder, source),
          compileAndRun(folder, test, [`-DSOLUTION="${source}"`, "-fsanitize=undefined,address"]),
        ]);
        expect(output).toBe(readFileSync(path.join(CPP_FOLDER, `${slug}.out`), "utf8"));
      } finally {
        rmSync(folder, { recursive: true, force: true });
      }
    },
    90_000,
  );
});
