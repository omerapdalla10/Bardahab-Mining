import { readFileSync } from "node:fs";
import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { TOTP, NobleCryptoPlugin, ScureBase32Plugin } from "otplib";

const PAGES = ["/", "/about", "/our-business", "/our-business/gold", "/our-business/minerals", "/our-business/mining-development", "/minerals", "/operations", "/governance", "/contact", "/privacy", "/terms"];

for (const url of PAGES) {
  test(`${url} fits 320 to 1440 px and has no placeholder (AT-01, AT-12)`, async ({ page }) => {
    for (const width of [320, 768, 1024, 1280, 1440]) {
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

for (const url of [...PAGES, "/no-such-page"]) {
  test(`${url} passes the accessibility scan in light mode (AT-09)`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("theme", "light"));
    await page.goto(url);
    await page.waitForLoadState("networkidle");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });
}

test("the light/dark switch is remembered, and Partner With Us opens the form", async ({ page }) => {
  await page.goto("/");
  const html = page.locator("html");
  await page.getByRole("button", { name: "Switch light or dark mode" }).click();
  await expect(html).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Switch light or dark mode" }).click();
  await expect(html).toHaveAttribute("data-theme", "dark");
  // On a phone the button moves into the menu, so the header stays uncrowded.
  await page.setViewportSize({ width: 375, height: 800 });
  await expect(page.getByRole("banner").getByRole("link", { name: "Partner With Us" })).toBeHidden();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole("banner").getByRole("link", { name: "Partner With Us" }).click();
  await expect(page).toHaveURL(/\/contact\?area=partnership/);
});

test("page text shows with scripts off (AT-16)", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  for (const url of PAGES) {
    await page.goto(`http://localhost:3100${url}`);
    await expect(page.locator("main")).not.toBeEmpty();
    await expect(page.locator("h1")).toHaveCount(1);
  }
  await context.close();
});

test("the phone menu works by keyboard (NAV-02, ACC-02)", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/");
  const button = page.getByRole("button", { name: "Open menu" });
  await button.focus();
  await page.keyboard.press("Enter");
  await page.getByRole("navigation", { name: "Mobile" }).getByRole("link", { name: "About Us" }).press("Enter");
  await expect(page).toHaveURL(/\/about$/);
});

test("Our Business drop-down opens each division page (NAV-02, ACC-02)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const button = page.getByRole("navigation", { name: "Primary" }).getByRole("button", { name: "Our Business" });
  for (const name of ["Gold Trading & Refining", "Mineral Trading & Procurement", "Mining Development"]) {
    await page.goto("/");
    await button.focus();
    await page.keyboard.press("Enter");
    await page.getByRole("link", { name, exact: true }).first().press("Enter");
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  }
  await button.click();
  await page.keyboard.press("Escape");
  await expect(button).toHaveAttribute("aria-expanded", "false");
  expect((await page.goto("/our-business/no-such-division"))!.status()).toBe(404);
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
  test.slow(); // signs in, publishes and adds a project: close to the default limit
  const { email, password } = JSON.parse(readFileSync(path.join(__dirname, ".auth.json"), "utf8"));
  const headline = `Preview check ${testInfo.project.name}`;
  const headers = { Origin: "http://localhost:3100" };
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
  await visitor.goto("http://localhost:3100/about");
  await expect(visitor.locator("main")).not.toContainText(headline);
  await visitor.goto("http://localhost:3100/admin/preview/about");
  await expect(visitor).toHaveURL(/\/admin\/login/);

  await post("/admin/pages/about/publish");
  await expect(async () => {
    await visitor.goto("http://localhost:3100/about");
    await expect(visitor.locator("main")).toContainText(headline, { timeout: 1000 });
  }).toPass();

  // OPS-03: a project with an image, from the admin screen to the public page.
  const title = `Survey ${testInfo.project.name}`;
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    "base64",
  );
  const upload = await page.request.post("/api/admin/media", {
    headers,
    multipart: { title, altText: "Survey site", file: { name: "a.png", mimeType: "image/png", buffer: png } },
  });
  expect(upload.status()).toBe(201);

  await page.goto("/admin/projects");
  await page.getByLabel("Title").fill(title);
  await page.getByLabel("Status").fill("In Development");
  await page.getByLabel("Date").fill("2026-12-01");
  await page.getByLabel("Summary").fill("Early field survey.");
  await page.getByLabel("Image").selectOption({ label: title });
  await page.getByRole("button", { name: "Save draft" }).click();
  await page.getByRole("listitem").filter({ hasText: title }).getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("status")).toHaveText("Published.");

  await expect(async () => {
    await visitor.goto("http://localhost:3100/operations");
    await expect(visitor.getByRole("heading", { name: title })).toBeVisible({ timeout: 1000 });
  }).toPass();
  const image = visitor.getByRole("listitem").filter({ hasText: title }).getByRole("img");
  await image.scrollIntoViewIfNeeded();
  await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  await visitor.close();
});

test("wording, a picture and a new section edited on screen reach the website", async ({ page, browser }, testInfo) => {
  const { email, password } = JSON.parse(readFileSync(path.join(__dirname, ".auth.json"), "utf8"));
  const { secret } = JSON.parse(readFileSync(path.join(__dirname, ".totp.json"), "utf8"));
  const headers = { Origin: "http://localhost:3100" };
  const step = await (await page.request.post("/api/auth/login", { headers, data: { email, password } })).json();
  const code = await new TOTP({ crypto: new NobleCryptoPlugin(), base32: new ScureBase32Plugin(), secret }).generate();
  await page.request.post("/api/auth/login/verify", { headers, data: { challengeToken: step.challengeToken, code } });

  // Kept to put back afterwards: the other browser runs against the same database.
  const aboutBefore = (await (await page.request.get("/api/admin/pages/about")).json()).page.draft;
  const siteBefore = (await (await page.request.get("/api/admin/pages/site")).json()).page.draft;
  const label = `Menu ${testInfo.project.name}`;
  await page.goto("/admin/pages/site");
  await page.getByText("Menu names").click();
  await page.getByLabel("About", { exact: true }).fill(label);
  // Publish without saving first: what is on screen must go live.
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("status")).toContainText("Published");

  const heading = `Added ${testInfo.project.name}`;
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    "base64",
  );
  await page.goto("/admin/pages/about");
  await page.getByText("Pictures and labels").click();
  await page.getByRole("button", { name: "Add picture" }).click();
  await page.getByLabel("File to upload").setInputFiles({ name: "m.png", mimeType: "image/png", buffer: png });
  await page.getByLabel("Description of the upload").fill(heading);
  await page.getByRole("button", { name: "Upload and use" }).click();
  await expect(page.getByLabel("Picture description")).toHaveValue(heading);
  await page.getByLabel("Add a section").selectOption("richText");
  await page.locator("summary", { hasText: "New section" }).click();
  await page.getByLabel("Section heading (optional)").last().fill(heading);
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("status")).toContainText("Published");

  const visitor = await browser.newPage();
  await expect(async () => {
    await visitor.goto("http://localhost:3100/about");
    await expect(visitor.locator("footer")).toContainText(label, { timeout: 1000 });
    await expect(visitor.getByRole("img", { name: heading })).toBeVisible({ timeout: 1000 });
    await expect(visitor.getByRole("heading", { name: heading })).toBeVisible({ timeout: 1000 });
  }).toPass();

  for (const [slug, data] of [["about", aboutBefore], ["site", siteBefore]] as const) {
    expect((await page.request.patch(`/api/admin/pages/${slug}`, { headers, data })).status()).toBe(200);
    await page.request.post(`/api/admin/pages/${slug}/publish`, { headers });
  }
  await visitor.close();
});

test("the Somali button translates the site and is remembered", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "SO Soomaali" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Waxaan Dahabka");
  await page.goto("/about");
  await expect(page.locator("main")).toContainText("Hadafkeenna");
  await page.goto("/contact");
  await expect(page.getByLabel("Magaca oo buuxa")).toBeVisible();
  await page.getByRole("button", { name: "EN English" }).click();
  await expect(page.getByLabel("Full name")).toBeVisible();
});

for (const width of [320, 1280]) {
  test(`Somali pages fit ${width} px and pass the accessibility scan`, async ({ page, context }) => {
    await context.addCookies([{ name: "lang", value: "so", url: "http://localhost:3100" }]);
    await page.setViewportSize({ width, height: 800 });
    for (const url of ["/", "/our-business/gold", "/minerals", "/operations", "/governance", "/contact"]) {
      await page.goto(url);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), url).toBeLessThanOrEqual(0);
      expect((await new AxeBuilder({ page }).analyze()).violations, url).toEqual([]);
    }
  });
}

test("loading shapes show while the next page is fetched", async ({ page }) => {
  await page.goto("/");
  // Holds back the next page long enough to see what is shown meanwhile.
  await page.route("**/about*", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    await route.continue();
  });
  await page.getByRole("contentinfo").getByRole("link", { name: "About Us" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Loading" })).toBeVisible();
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.locator("main h1")).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "Loading" })).toHaveCount(0);
});
