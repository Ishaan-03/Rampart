import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const CASE = "/cases/fictional-breach/";
const PLAYBOOK = "/playbooks/fictional-role-review/";
const STORY = "/wire/fictional-login-flaw/";
const PAGES = ["/", "/cases/", "/playbooks/", CASE, PLAYBOOK, "/wire/", STORY, "/wire/digests/2024-w09/", "/explore/", "/explore/theme/identity/", "/equivalents/", "/search/", "/status/", "/about/"];
/** A missing page also passes many checks, so every visit must be a real one. */
const visit = async (page: Page, url: string) => expect((await page.goto(url))?.status(), url).toBe(200);
const setTheme = (theme: string) => `try { localStorage.setItem("theme", "${theme}") } catch {}`;

for (const theme of ["dark", "light", "night"])
  for (const url of PAGES)
    test(`${url} is accessible in ${theme} and fits the screen`, async ({ page }) => {
      await page.addInitScript(setTheme(theme));
      await visit(page, url);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.html.slice(0, 140)}`)).toEqual([]);
      // clientWidth, because innerWidth grows with a page that is too wide on an emulated phone.
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });

test("a story shows its trust label, sources and updates", async ({ page }) => {
  await visit(page, STORY);
  const article = page.getByRole("article");
  for (const text of ["Official", "In CISA KEV", "The vendor added a second fix.", "First seen 2024-03-01 06:00 UTC"]) await expect(article.getByText(text).first()).toBeVisible();
  await expect(article.getByRole("link", { name: "Fictional report 1" })).toHaveAttribute("href", "https://www.example.com/report-1");
});

test("the title is on screen without scrolling", async ({ page }) => {
  for (const url of [CASE, PLAYBOOK]) {
    await visit(page, url);
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport({ ratio: 1 });
  }
});

test("the saved theme is set before first paint", async ({ page }) => {
  await page.addInitScript(setTheme("night"));
  await page.addInitScript(() => {
    new MutationObserver((_, o) => {
      if (!document.body) return;
      (window as any).themeAtBody = document.documentElement.dataset.theme;
      (window as any).seen = true;
      requestAnimationFrame(() => { (window as any).themeAtPaint = document.documentElement.dataset.theme; });
      o.disconnect();
    }).observe(document, { childList: true, subtree: true });
  });
  await visit(page, CASE);
  await expect.poll(() => page.evaluate(() => (window as any).themeAtPaint)).toBe("night");
});

test("the toggle changes the page and its diagrams, and survives a reload", async ({ page }) => {
  await visit(page, CASE);
  await page.getByLabel("Theme").selectOption("night");
  await expect(page.locator('.diagram [data-for="night"]').first()).toBeVisible();
  await expect(page.locator('.diagram [data-for="light"]').first()).toBeHidden();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "night");
});

test("the theme menu stays closed until it can work", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(CASE);
  await expect(page.getByLabel("Theme")).toBeDisabled();
  await context.close();
});

test("no drill appears inside a reading page", async ({ page }) => {
  for (const url of [CASE, PLAYBOOK]) {
    await visit(page, url);
    await expect(page.locator("[data-drill]")).toHaveCount(0);
    await expect(page.getByRole("link", { name: /Practise this page/ })).toHaveCount(1);
  }
});

test("citations lead to the source list", async ({ page }) => {
  await visit(page, CASE);
  await page.locator("article").getByRole("link", { name: "Source 2" }).first().click();
  await expect(page.locator("#source-s2")).toBeInViewport();
});

test("print uses the light theme without navigation", async ({ page }) => {
  await page.addInitScript(setTheme("dark"));
  await visit(page, CASE);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("header")).toBeHidden();
  await expect(page.locator('.diagram [data-for="light"]').first()).toBeVisible();
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)).toBe("rgb(255, 255, 255)");
});

test("search finds a page and shows its title", async ({ page }) => {
  await visit(page, "/search/");
  await page.getByRole("searchbox").fill("hotel master key");
  await expect(page.getByRole("link", { name: /Fictional breach/ })).toBeVisible();
});

test("every link on the main pages leads somewhere", async ({ page, request }, info) => {
  test.skip(info.project.name === "phone", "same links as on desktop");
  const found = new Set<string>();
  for (const url of PAGES) {
    await visit(page, url);
    for (const href of await page.locator("a[href^='/']").evaluateAll((a) => a.map((x) => (x as HTMLAnchorElement).pathname))) found.add(href);
  }
  const broken: string[] = [];
  for (const href of found) if ((await request.get(href)).status() !== 200) broken.push(href);
  expect(broken).toEqual([]);
});
