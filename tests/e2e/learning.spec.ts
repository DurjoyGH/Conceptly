import { expect, test, type Locator } from "@playwright/test";

/** Clicks until the page reacts. A click that lands before hydration does nothing. */
async function clickWhenReady(button: Locator, reaction: () => Promise<void>) {
  await expect(async () => {
    await button.click({ timeout: 1_000 });
    await reaction();
  }).toPass({ timeout: 10_000 });
}

const PROBLEM = "/en/questions/binary-search";

test("reaches a question from the landing page", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/en$/);
  await page.getByRole("link", { name: "Open the question bank" }).click();
  await page.getByRole("link", { name: "SQL joins", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "SQL joins" })).toBeVisible();
});

test("switches language on the same page and remembers it", async ({ page }) => {
  await page.goto(PROBLEM);
  await page.getByRole("link", { name: /বাংলা/ }).click();
  await expect(page).toHaveURL(/\/bn\/questions\/binary-search$/);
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
    .poll(() => page.evaluate(() => localStorage.getItem("conceptly:started:binary-search")))
    .not.toBeNull();

  await page.clock.runFor("09:50");
  await expect(solution.getByRole("timer")).toBeVisible();
  await expect(solution).not.toContainText("#include");
  expect(requests).toEqual([]);

  await page.clock.runFor("00:11");
  await expect(solution).toContainText("#include <iostream>");
  await expect(solution.getByRole("timer")).toHaveCount(0);
  await page.reload();
  await expect(solution).toContainText("#include <iostream>");
});

test("steps through a diagram with the keyboard", async ({ page }) => {
  await page.goto("/en/questions/jwt-authentication");
  const flow = page.getByRole("figure").filter({ hasText: "Follow the tokens" });
  await flow.getByRole("radio", { name: "Login" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(flow.getByText("Attach the access token")).toBeVisible();
  await flow.getByRole("button", { name: "Next" }).focus();
  await page.keyboard.press("Enter");
  await expect(flow.getByText("Authenticate: who is this?")).toBeVisible();
});

test("keeps a scenario picked before the page is interactive", async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/_next/static/**/*.js", async (route) => {
    await held;
    await route.continue();
  });
  await page.goto("/en/questions/jwt-authentication", { waitUntil: "commit" });
  const flow = page.getByRole("figure").filter({ hasText: "Follow the tokens" });
  await flow.getByRole("radio", { name: "Logout" }).focus();
  await page.keyboard.press("Space");
  await expect(flow.getByText("Send the password once")).toBeVisible();
  release();
  await expect(flow.getByText("Cancel the refresh token")).toBeVisible();
});

test("refills the token bucket over time", async ({ page }) => {
  await page.goto("/en/questions/api-rate-limiting-and-idempotency");
  await clickWhenReady(page.getByRole("button", { name: "Send 7 at once" }), () =>
    expect(page.getByRole("img", { name: "Tokens in the bucket: 0" })).toBeVisible({ timeout: 500 }),
  );
  await expect(page.getByRole("img", { name: "Tokens in the bucket: 1" })).toBeVisible({ timeout: 4_000 });
});

test("shows a localized 404 with the right status", async ({ page }) => {
  const response = await page.goto("/bn/questions/not-a-question");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "এই পাতাটি নেই" })).toBeVisible();
});

const PAGES = [
  "", "/categories", "/categories/dsa",
  ...[
    "binary-search", "valid-parentheses", "polymorphism-and-composition", "design-a-url-shortener",
    "design-a-notification-system", "sql-joins", "mongodb-embedding-vs-referencing",
    "jwt-authentication", "api-rate-limiting-and-idempotency", "cicd-and-production-deployment",
  ].map((slug) => `/questions/${slug}`),
];

for (const lang of ["en", "bn"]) {
  test(`every ${lang} page fits the screen without errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
    page.on("pageerror", (error) => errors.push(error.message));
    for (const path of PAGES) {
      await page.goto(`/${lang}${path}`);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, path).toBeLessThanOrEqual(0);
    }
    expect(errors).toEqual([]);
  });
}
