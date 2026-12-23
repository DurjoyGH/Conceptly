import { afterEach, describe, expect, it, vi } from "vitest";
import { QUESTIONS } from "@/content/questions";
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
  const repository = createBundledQuestionRepository([...QUESTIONS].reverse());

  it("lists summaries in order", async () => {
    const list = await repository.list();
    expect(list.map((question) => question.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(list[0]).not.toHaveProperty("sections");
  });
  it("filters by category", async () => {
    const list = await repository.list({ category: "dsa" });
    expect(list.map((question) => question.slug)).toEqual(["binary-search", "valid-parentheses"]);
  });
  it("never includes the solution with the question", async () => {
    expect(await repository.findBySlug("binary-search")).not.toHaveProperty("solution");
    expect((await repository.findSolution("binary-search"))?.language).toBe("cpp");
  });
  it("returns null for unknown questions and for concepts without code", async () => {
    expect(await repository.findBySlug("nope")).toBeNull();
    expect(await repository.findSolution("sql-joins")).toBeNull();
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

  it("lists questions in the requested language", async () => {
    const response = await listRoute(new Request(`${url}?lang=bn&category=oop`));
    const { data } = await response.json();
    expect(data).toHaveLength(1);
    expect(data[0].title).toBe("Polymorphism, Inheritance ও Composition");
  });
  it.each(["?category=cooking", "?lang=fr", "?category[$ne]=x&lang[$gt]="])("handles bad input %s", async (query) => {
    const response = await listRoute(new Request(url + query));
    // Unknown keys are ignored. Bad values for known keys are refused.
    expect(response.status).toBe(query.includes("[") ? 200 : 400);
  });
  it("does not send the solution with a question", async () => {
    const response = await questionRoute(new Request(`${url}/binary-search`), withSlug("binary-search"));
    expect(response.status).toBe(200);
    expect(await response.text()).not.toContain("#include");
  });
  it("sends the solution from its own endpoint", async () => {
    const response = await solutionRoute(new Request(url), withSlug("binary-search"));
    const { data } = await response.json();
    expect(data.code).toContain("int binarySearch");
    expect(data.lines.length).toBeGreaterThan(10);
  });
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
