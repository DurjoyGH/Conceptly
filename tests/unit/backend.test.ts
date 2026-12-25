import { afterEach, describe, expect, it, vi } from "vitest";
import { ANSWERS } from "@/content/answers";
import { QUESTIONS } from "@/content/bank";
import { localize } from "@/domain/localized";
import { negotiateLang } from "@/i18n/negotiate";
import { readEnv } from "@/server/env";
import { createBundledQuestionRepository } from "@/server/repositories/bundled-question-repository";

vi.mock("next/cache", () => ({ cacheLife: () => undefined }));

const { GET: listRoute } = await import("@/app/api/v1/questions/route");
const { GET: questionRoute } = await import("@/app/api/v1/questions/[slug]/route");
const { GET: solutionRoute } = await import("@/app/api/v1/questions/[slug]/solution/route");

afterEach(() => vi.unstubAllEnvs());

describe("bundled repository", () => {
  const repository = createBundledQuestionRepository(async () => ({
    questions: [...QUESTIONS].reverse(),
    answers: ANSWERS,
  }));

  it("lists all questions in order, with a summary of each answer", async () => {
    const list = await repository.list();
    expect(list.map((question) => question.order)).toEqual(QUESTIONS.map((question) => question.order));
    expect(list[0].answer).toEqual({ kind: "problem", readingMinutes: ANSWERS[0].readingMinutes });
  });
  it("filters by category", async () => {
    const list = await repository.list({ category: "system-design" });
    expect(list).toHaveLength(50);
    expect(list.every((question) => question.category === "system-design" && question.answer === null)).toBe(true);
  });
  it("never includes the solution with the question", async () => {
    expect((await repository.findBySlug("dsa-01"))?.answer).not.toHaveProperty("solution");
    expect((await repository.findSolution("dsa-01"))?.language).toBe("cpp");
  });
  it("returns null for unknown questions and for questions without code", async () => {
    expect(await repository.findBySlug("nope")).toBeNull();
    expect(await repository.findSolution("oop-01")).toBeNull();
  });
});

describe("localize", () => {
  it("keeps one language and leaves other values alone", () => {
    const source = { id: 7, title: { en: "Queue", bn: "সারি" }, items: [{ en: "a", bn: "ক" }] };
    expect(localize(source, "bn")).toEqual({ id: 7, title: "সারি", items: ["ক"] });
  });
});

describe("negotiateLang", () => {
  it("prefers a saved choice", () => expect(negotiateLang("en", "bn-BD,bn")).toBe("en"));
  it("follows the browser", () => expect(negotiateLang(undefined, "fr-FR,bn;q=0.8,en;q=0.5")).toBe("bn"));
  it("ignores an invalid cookie", () => expect(negotiateLang("../x", null)).toBe("en"));
});

describe("readEnv", () => {
  it("treats an empty connection string as not configured", () => {
    expect(readEnv({ MONGODB_URI: " " })).toEqual({ MONGODB_URI: undefined, MONGODB_DB: "conceptly" });
  });
  it("does not leak credentials in its error", () => {
    const read = () => readEnv({ MONGODB_URI: "postgres://admin:hunter2@db" });
    expect(read).toThrow(/MONGODB_URI/);
    expect(read).not.toThrow(/hunter2/);
  });
});

describe("API routes", () => {
  const url = "http://localhost/api/v1/questions";
  const withSlug = (slug: string) => ({ params: Promise.resolve({ slug }) });

  it("lists one category in the original wording", async () => {
    const response = await listRoute(new Request(`${url}?lang=bn&category=oop`));
    const { data } = await response.json();
    expect(data).toHaveLength(50);
    expect(data[1].text).toMatch(/^What is the difference between a class and an object\?/);
  });
  it("sends the answer in one language", async () => {
    const response = await questionRoute(new Request(`${url}/dsa-01?lang=bn`), withSlug("dsa-01"));
    const { data } = await response.json();
    expect(data.answer.shortAnswer).toMatch(/[\u0980-\u09FF]/);
    expect(data.answer.shortAnswer).not.toHaveProperty("en");
  });
  it("says plainly when a question has no answer yet", async () => {
    const response = await questionRoute(new Request(`${url}/system-design-01`), withSlug("system-design-01"));
    expect(response.status).toBe(200);
    expect((await response.json()).data.answer).toBeNull();
    expect((await solutionRoute(new Request(url), withSlug("oop-01"))).status).toBe(404);
  });
  it.each(["?category=cooking", "?lang=fr", "?category[$ne]=x&lang[$gt]="])("handles bad input %s", async (query) => {
    const response = await listRoute(new Request(url + query));
    // Unknown keys are ignored. Bad values for known keys are refused.
    expect(response.status).toBe(query.includes("[") ? 200 : 400);
  });
  it("does not send the solution with a question", async () => {
    const response = await questionRoute(new Request(`${url}/dsa-01`), withSlug("dsa-01"));
    expect(response.status).toBe(200);
    expect(await response.text()).not.toContain("#include");
  });
  it("sends the solution from its own endpoint", async () => {
    const response = await solutionRoute(new Request(url), withSlug("dsa-01"));
    const { data } = await response.json();
    expect(data.code).toContain("findPair");
    expect(data.lines.length).toBeGreaterThan(10);
    // The first call loads every code grammar, which is slow while other test files run.
  }, 20_000);
  it("answers 404 for unknown slugs and 400 for malformed ones", async () => {
    expect((await questionRoute(new Request(url), withSlug("unknown"))).status).toBe(404);
    expect((await questionRoute(new Request(url), withSlug("../../etc/passwd"))).status).toBe(400);
  });
  it("hides internal errors", async () => {
    vi.stubEnv("MONGODB_URI", "postgres://admin:hunter2@db");
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const response = await listRoute(new Request(url));
    expect(response.status).toBe(500);
    expect(await response.text()).not.toMatch(/MONGODB|hunter2/);
    log.mockRestore();
  });
});
