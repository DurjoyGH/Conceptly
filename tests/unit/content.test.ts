import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CATEGORIES } from "@/content/categories";
import { QUESTIONS } from "@/content/questions";
import { CATEGORY_SLUGS } from "@/domain/category";
import { ANALOGY_SCENES, questionSchema, VISUAL_IDS } from "@/domain/question";

const blocks = QUESTIONS.flatMap((question) => question.sections.flatMap((section) => section.blocks));

/** Collects every `{ en, bn }` pair in a content tree. */
function localizedPairs(value: unknown): { en: string; bn: string }[] {
  if (Array.isArray(value)) return value.flatMap(localizedPairs);
  if (value === null || typeof value !== "object") return [];
  if ("en" in value && "bn" in value) return [value as { en: string; bn: string }];
  return Object.values(value).flatMap(localizedPairs);
}

const inlineCode = (text: string) => (text.match(/`[^`]+`/g) ?? []).sort();

describe("bundled questions", () => {
  it("has ten questions with unique slugs in order", () => {
    expect(QUESTIONS.map((question) => question.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(new Set(QUESTIONS.map((question) => question.slug)).size).toBe(10);
  });

  it("covers all six categories", () => {
    expect(new Set(QUESTIONS.map((question) => question.category))).toEqual(new Set(CATEGORY_SLUGS));
    expect(CATEGORIES.map((category) => category.slug)).toEqual([...CATEGORY_SLUGS]);
  });

  it("uses every simulation and every analogy scene", () => {
    const visuals = blocks.flatMap((block) => (block.type === "visual" ? [block.id] : []));
    const scenes = blocks.flatMap((block) => (block.type === "analogy" ? [block.scene] : []));
    expect(new Set(visuals)).toEqual(new Set(VISUAL_IDS));
    expect(new Set(scenes)).toEqual(new Set(ANALOGY_SCENES));
  });

  it.each(QUESTIONS.map((question) => [question.slug, question] as const))(
    "%s mentions the same code in both languages",
    (_slug, question) => {
      for (const { en, bn } of localizedPairs(question)) {
        expect(inlineCode(bn), `${en}\n${bn}`).toEqual(inlineCode(en));
      }
    },
  );

  it.each(QUESTIONS.map((question) => [question.slug, question] as const))(
    "%s has Bengali text for every explanation",
    (_slug, question) => {
      const missing = localizedPairs(question)
        // Short labels such as "O(n)" or "Load balancer" are standard terms in both languages.
        .filter(({ en }) => en.split(" ").length > 6)
        .filter(({ bn }) => !/[\u0980-\u09FF]/.test(bn));
      expect(missing).toEqual([]);
    },
  );
});

describe("question schema", () => {
  const problem = QUESTIONS[0];

  it("rejects a problem without a reference solution", () => {
    expect(questionSchema.safeParse({ ...problem, solution: undefined }).success).toBe(false);
  });
  it("rejects a problem that skips the breakdown", () => {
    const sections = problem.sections.filter((section) => section.id !== "breakdown");
    expect(questionSchema.safeParse({ ...problem, sections }).success).toBe(false);
  });
  it("rejects text that is missing a language", () => {
    expect(questionSchema.safeParse({ ...problem, title: { en: "Only English" } }).success).toBe(false);
  });
});

function hasCompiler(): boolean {
  try {
    execFileSync("g++", ["--version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

describe.skipIf(!hasCompiler())("C++ reference solutions", () => {
  const expected: Record<string, string> = {
    "binary-search": "3\n-1\n-1\n",
    "valid-parentheses": "true\nfalse\nfalse\n",
  };

  it.concurrent.each(QUESTIONS.filter((question) => question.solution))(
    "$slug compiles without warnings and prints the documented output",
    ({ slug, solution }) => {
      const folder = mkdtempSync(path.join(tmpdir(), "conceptly-"));
      try {
        const source = path.join(folder, "solution.cpp");
        const binary = path.join(folder, "solution");
        writeFileSync(source, solution?.code ?? "");
        execFileSync("g++", ["-std=c++17", "-Wall", "-Wextra", "-Werror", source, "-o", binary]);
        expect(execFileSync(binary, { encoding: "utf8" })).toBe(expected[slug]);
      } finally {
        rmSync(folder, { recursive: true, force: true });
      }
    },
    30_000,
  );
});
