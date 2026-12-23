import { readFileSync } from "node:fs";
import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { TOTP, NobleCryptoPlugin, ScureBase32Plugin } from "otplib";

const PAGES = ["/", "/about", "/our-business", "/minerals", "/operations", "/governance", "/contact", "/privacy", "/terms"];

for (const url of PAGES) {
  test(`${url} fits 320, 768 and 1440 px and has no placeholder (AT-01, AT-12)`, async ({ page }) => {
    for (const width of [320, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect((await page.goto(url))!.status()).toBe(200);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `sideways scrolling at ${width}px`).toBeLessThanOrEqual(0);
    }
    await expect(page.locator("body")).not.toContainText("[Insert");
  });
}

for (const url of [...PAGES, "/no-such-page", "/admin/login"]) {
  test(`${url} passes the automated accessibility scan (AT-09)`, async ({ page }) => {
    await page.goto(url);
    await page.waitForLoadState("networkidle");
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });
}

test("page text shows with scripts off (AT-16)", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  for (const url of PAGES) {
    await page.goto(`http://localhost:3000${url}`);
    await expect(page.locator("main")).not.toBeEmpty();
    await expect(page.locator("h1")).toHaveCount(1);
  }
  await context.close();
});

test("the phone menu works by keyboard (NAV-02, ACC-02)", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/");
  const button = page.locator("button[aria-controls]");
  await button.focus();
  await page.keyboard.press("Enter");
  await page.getByRole("navigation", { name: "Mobile" }).getByRole("link", { name: "About Us" }).press("Enter");
  await expect(page).toHaveURL(/\/about$/);
});

test("inquiry from a mineral category (AT-03, AT-04, MIN-04)", async ({ page }) => {
  await page.goto("/minerals");
  await page.getByRole("link", { name: "Inquire" }).first().click();
  await expect(page.getByLabel("Message")).toHaveValue(/Regarding: Precious Metals/);
  await page.getByRole("button", { name: "Submit" }).click();
  await expect(page.getByRole("alert").first()).toBeVisible();
  await page.getByLabel("Full name").fill("Browser Test");
  await page.getByLabel("Email address").fill("buyer@example.com");
  await page.getByLabel("Message").fill("Regarding: Precious Metals. Please send details.");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Submit" }).click();
  await expect(page.getByText(/BMC-\d{4}-\d{5}/)).toBeVisible();
});

test("edit, preview and publish a page (AT-06)", async ({ page, browser }, testInfo) => {
  const { email, password } = JSON.parse(readFileSync(path.join(__dirname, ".auth.json"), "utf8"));
  const headline = `Preview check ${testInfo.project.name}`;
  const headers = { Origin: "http://localhost:3000" };
  const post = async (url: string, data?: object) => (await page.request.post(`/api${url}`, { headers, data })).json();

  const step = await post("/auth/login", { email, password });
  // The second browser finds the authenticator already set up, so it reuses the saved secret.
  const secretFile = path.join(__dirname, ".totp.json");
  const secret = step.secretForManualEntry ?? JSON.parse(readFileSync(secretFile, "utf8")).secret;
  if (step.secretForManualEntry) (await import("node:fs")).writeFileSync(secretFile, JSON.stringify({ secret }));
  const code = await new TOTP({ crypto: new NobleCryptoPlugin(), base32: new ScureBase32Plugin(), secret }).generate();
  if (step.step === "totp_setup") await post("/auth/totp/setup/confirm", { setupToken: step.setupToken, code });
  else await post("/auth/login/verify", { challengeToken: step.challengeToken, code });

  const { page: doc } = await (await page.request.get("/api/admin/pages/about")).json();
  const draft = { ...doc.draft, seoTitle: headline };
  draft.sections[0] = { ...draft.sections[0], heading: headline, headline };
  expect((await page.request.patch("/api/admin/pages/about", { headers, data: draft })).status()).toBe(200);

  await page.goto("/admin/preview/about");
  await expect(page.locator("main")).toContainText(headline);

  const visitor = await browser.newPage();
  await visitor.goto("http://localhost:3000/about");
  await expect(visitor.locator("main")).not.toContainText(headline);
  await visitor.goto("http://localhost:3000/admin/preview/about");
  await expect(visitor).toHaveURL(/\/admin\/login/);

  await post("/admin/pages/about/publish");
  await expect(async () => {
    await visitor.goto("http://localhost:3000/about");
    await expect(visitor.locator("main")).toContainText(headline, { timeout: 1000 });
  }).toPass();
  await visitor.close();
});
