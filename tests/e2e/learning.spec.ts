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
  // Next.js keeps the previous page hidden, and it can hold a link with the same name.
  // Waiting for each new page makes sure the visible link is the one clicked.
  await expect(page.getByRole("heading", { level: 1, name: "Question bank" })).toBeVisible();
  await page.getByRole("link", { name: "Data Structures, Algorithms & Problem Solving" }).click();
  await expect(page.getByRole("heading", { level: 1, name: /^Data Structures/ })).toBeVisible();
  await page.getByRole("link", { name: /^Given two strings, determine whether one can be formed/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: /^Given two strings/ })).toBeVisible();
  await expect(page).toHaveURL(/\/en\/questions\/dsa-02$/);
});

test("turns the tangled tree into a search the reader can follow", async ({ page }) => {
  await page.goto("/en");
  await expect(page.getByRole("heading", { level: 1, name: "From Confusion to Clarity." })).toBeVisible();
  const slider = page.getByRole("slider", { name: "How clearly the tree is drawn" });
  await expect(slider).toHaveValue("100", { timeout: 10_000 });
  await expect(page.getByText("35 → 60 → 48 → 53")).toBeVisible();

  await page.getByRole("button", { name: "Find 12" }).click();
  await expect(page.getByText("35 → 17 → 9 → 12")).toBeVisible();
  await slider.fill("0");
  await expect(page.getByText("Where is 12?")).toBeVisible();
});

test("opens each idea with the arrow keys", async ({ page }) => {
  await page.goto("/en");
  const tabs = page.getByRole("tab");
  await clickWhenReady(tabs.nth(1), () => expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true", { timeout: 500 }));
  await expect(page.getByRole("tabpanel")).toContainText("This line never changes");
  await tabs.nth(1).press("ArrowRight");
  await expect(tabs.nth(2)).toBeFocused();
  await expect(page.getByRole("tabpanel")).toContainText("Break the SMS provider");
  await tabs.nth(2).press("ArrowLeft");
  await expect(page.getByRole("tab", { selected: true })).toHaveText(/Polymorphism/);
});

test("opens one category at a time and links into its sections", async ({ page }) => {
  await page.goto("/en/categories");
  const security = page.getByRole("button", { name: "Web Security" });
  await clickWhenReady(security, () => expect(security).toHaveAttribute("aria-expanded", "true", { timeout: 500 }));
  await expect(page.getByRole("button", { name: "Algorithms" })).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("link", { name: "Data Structures, Algorithms & Problem Solving" })).toBeHidden();
  await page.getByRole("link", { name: /^Browser Security/ }).click();
  await expect(page).toHaveURL(/\/en\/categories\/web-security#section-/);
  await expect(page.getByRole("heading", { level: 2, name: "Browser Security" })).toBeInViewport();
});

test("switches the question collection and starts its row again", async ({ page }) => {
  await page.goto("/en/categories");
  const row = page.getByRole("group", { name: "Good places to start" });
  const cards = row.getByRole("listitem");
  await expect(cards).toHaveCount(8);
  await cards.last().scrollIntoViewIfNeeded();
  await expect(async () => {
    await page.getByText("Challenging problems").click({ timeout: 1_000 });
    await expect(cards.first()).toContainText("Challenging", { timeout: 500 });
  }).toPass({ timeout: 10_000 });
  await expect(cards.first()).toBeInViewport();
});

test("filters a category by difficulty", async ({ page }) => {
  await page.goto("/en/categories/dsa");
  await expect(page.getByText("Showing 50 of 50 questions")).toBeVisible();
  await expect(async () => {
    await page.getByRole("radio", { name: /^Challenging/ }).check({ force: true, timeout: 1_000 });
    await expect(page.getByText("Showing 10 of 50 questions")).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 10_000 });
  await expect(page.getByRole("link", { name: /^Given an array of integers and a target value/ })).toHaveCount(0);
  await page.getByRole("radio", { name: /^All/ }).check({ force: true });
  await expect(page.getByRole("link", { name: /^Given an array of integers and a target value/ })).toBeVisible();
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
  // The first request after a server start connects to the database and loads the highlighter.
  await expect(solution).toContainText("#include <unordered_map>", { timeout: 20_000 });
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

test("shows a concept answer without a waiting time, and steps through its class diagram", async ({ page }) => {
  await page.goto("/en/questions/oop-06");
  await expect(page.getByRole("timer")).toHaveCount(0);
  await expect(page.locator("#solution")).toHaveCount(0);
  const diagram = page.locator("figure").filter({ hasText: "One call, and a new class joins later" });
  const shown = diagram.locator("[data-box]");
  await expect(shown).toHaveCount(4);
  const next = diagram.getByRole("button", { name: "Next" });
  await expect(async () => {
    await next.press("Enter", { timeout: 1_000 });
    await expect(currentStep(page)).toContainText("With a CSV object", { timeout: 500 });
  }).toPass({ timeout: 10_000 });
  await next.press("Enter");
  await next.press("Enter");
  await expect(shown).toHaveCount(5);
  await expect(diagram.getByText("ExcelExporter → Exporter: implements")).toBeAttached();
});

test("explains references in memory in Bengali", async ({ page }) => {
  await page.goto("/bn/questions/oop-14");
  const memory = page.locator("figure").filter({ hasText: "Cart দুটি, list কয়টি?" });
  await clickWhenReady(memory.getByText("Deep copy", { exact: true }), () =>
    expect(memory.getByRole("radio", { name: "Deep copy" })).toBeChecked({ timeout: 500 }),
  );
  await expect(currentStep(page)).toContainText("শুরুটা একই");
  await expect(memory.locator('[data-box="list1"]')).toBeVisible();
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
  await page.goto("/en/questions/system-design-01");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("What is the difference between functional and");
  await expect(page.getByRole("heading", { name: "This answer is not written yet" })).toBeVisible();
  await expect(page.getByRole("timer")).toHaveCount(0);
});

test("shows a localized 404 with the right status", async ({ page }) => {
  const response = await page.goto("/bn/questions/not-a-question");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "এই পাতাটি নেই" })).toBeVisible();
});

const CATEGORY_PAGES = ["dsa", "oop", "system-design", "database-design", "web-security", "api-devops"];
const answered = (category: string, from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, index) => `/questions/${category}-${String(from + index).padStart(2, "0")}`);
const GROUPS = {
  "overview pages": ["", "/categories", ...CATEGORY_PAGES.map((slug) => `/categories/${slug}`), "/questions/api-devops-50"],
  "DSA answers 1 to 17": answered("dsa", 1, 17),
  "DSA answers 18 to 34": answered("dsa", 18, 34),
  "DSA answers 35 to 50": answered("dsa", 35, 50),
  "OOP answers 1 to 17": answered("oop", 1, 17),
  "OOP answers 18 to 34": answered("oop", 18, 34),
  "OOP answers 35 to 50": answered("oop", 35, 50),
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
        // A phone zooms out to fit a page that is too wide, so window.innerWidth would hide the problem.
        const width = await page.evaluate(() => document.documentElement.scrollWidth);
        expect(width, path).toBeLessThanOrEqual(page.viewportSize()?.width ?? 0);
      }
      expect(errors).toEqual([]);
    });
  }
}
