import { expect, test, type Locator, type Page } from "@playwright/test";

/** Clicks until the page reacts. A click that lands before hydration does nothing. */
async function clickWhenReady(button: Locator, reaction: () => Promise<void>) {
  await expect(async () => {
    await button.click({ timeout: 1_000 });
    await reaction();
  }).toPass({ timeout: 10_000 });
}

const PROBLEM = "/en/questions/dsa-01";

test("reaches a question from the landing page", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/en$/);
  await page.getByRole("link", { name: "Open the question bank" }).click();
  await page.getByRole("link", { name: "Data Structures, Algorithms & Problem Solving" }).click();
  await page.getByRole("link", { name: /^Given two strings, determine whether one can be formed/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: /^Given two strings/ })).toBeVisible();
  await expect(page).toHaveURL(/\/en\/questions\/dsa-02$/);
});

test("switches language on the same page and remembers it", async ({ page }) => {
  await page.goto(PROBLEM);
  await page.getByRole("link", { name: /বাংলা/ }).click();
  await expect(page).toHaveURL(/\/bn\/questions\/dsa-01$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "bn");
  await expect(page.getByRole("heading", { name: "সমস্যাটি ভেঙে দেখি" })).toBeVisible();

  await page.goto("/");
  await expect(page).toHaveURL(/\/bn$/);
});

test("keeps the chosen theme after a reload and a language change", async ({ page }) => {
  await page.goto("/en");
  await clickWhenReady(page.getByRole("button", { name: "Use dark theme" }), () =>
    expect(page.locator("html")).toHaveAttribute("data-theme", "dark", { timeout: 500 }),
  );
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("link", { name: /বাংলা/ }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "bn");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("opens the C++ solution only after ten minutes", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/solution")) requests.push(request.url());
  });
  await page.clock.install();
  await page.goto(PROBLEM);
  const solution = page.locator("#solution");
  // The countdown begins when the page becomes interactive.
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("conceptly:started:dsa-01")))
    .not.toBeNull();

  await page.clock.runFor("09:50");
  await expect(solution.getByRole("timer")).toBeVisible();
  await expect(solution).not.toContainText("#include");
  expect(requests).toEqual([]);

  await page.clock.runFor("00:11");
  await expect(solution).toContainText("#include <unordered_map>");
  await expect(solution.getByRole("timer")).toHaveCount(0);
  await page.reload();
  await expect(solution).toContainText("#include <unordered_map>");
});

/** The step on screen. Hidden copies of the other steps only reserve room. */
const currentStep = (page: Page) => page.locator("[data-current-step]").first();

test("steps through a trace with the keyboard", async ({ page }) => {
  await page.goto(PROBLEM);
  const next = page.getByRole("button", { name: "Next" }).first();
  await expect(currentStep(page)).toContainText("Nothing seen yet");
  await expect(async () => {
    await next.press("Enter", { timeout: 1_000 });
    await expect(currentStep(page)).not.toContainText("Nothing seen yet", { timeout: 500 });
  }).toPass({ timeout: 10_000 });
  for (let step = 0; step < 4; step += 1) await next.press("Enter");
  await expect(currentStep(page)).toContainText("The answer is [2, 3]");
});

test("keeps a scenario picked before the page is interactive", async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/_next/static/**/*.js", async (route) => {
    await held;
    await route.continue();
  });
  await page.goto(PROBLEM, { waitUntil: "commit" });
  await page.getByRole("radio", { name: "Negative numbers" }).focus();
  await page.keyboard.press("Space");
  await expect(currentStep(page)).toContainText("add up to 8");
  release();
  await expect(currentStep(page)).toContainText("add up to -1");
});

test("shows an unanswered question without inventing an answer", async ({ page }) => {
  await page.goto("/en/questions/oop-01");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("What problems does object-oriented programming");
  await expect(page.getByRole("heading", { name: "This answer is not written yet" })).toBeVisible();
  await expect(page.getByRole("timer")).toHaveCount(0);
});

test("shows a localized 404 with the right status", async ({ page }) => {
  const response = await page.goto("/bn/questions/not-a-question");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "এই পাতাটি নেই" })).toBeVisible();
});

const CATEGORY_PAGES = ["dsa", "oop", "system-design", "database-design", "web-security", "api-devops"];
const answered = Array.from({ length: 50 }, (_, index) => `/questions/dsa-${String(index + 1).padStart(2, "0")}`);
const GROUPS = {
  "overview pages": ["", "/categories", ...CATEGORY_PAGES.map((slug) => `/categories/${slug}`), "/questions/api-devops-50"],
  "answers 1 to 17": answered.slice(0, 17),
  "answers 18 to 34": answered.slice(17, 34),
  "answers 35 to 50": answered.slice(34),
};

for (const lang of ["en", "bn"]) {
  for (const [name, paths] of Object.entries(GROUPS)) {
    test(`${lang} ${name} fit the screen without errors`, async ({ page }) => {
      const errors: string[] = [];
      page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
      page.on("pageerror", (error) => errors.push(error.message));
      for (const path of paths) {
        const response = await page.goto(`/${lang}${path}`);
        expect(response?.status(), path).toBe(200);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, path).toBeLessThanOrEqual(0);
      }
      expect(errors).toEqual([]);
    });
  }
}
