import { expect, test } from "@playwright/test";
import { message, navLinks, site } from "../lib/content";

const videos = message.cards.flatMap((card) => (card.video ? [card.video] : []));

test("loads without errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: site.name })).toBeAttached();
  await page.waitForTimeout(1500);
  expect(errors).toEqual([]);
});

for (const { label, href } of navLinks) {
  test(`menu link "${label}" goes to its section`, async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Menu" }).click();
    await page.locator("#site-menu").getByRole("link", { name: label }).click();
    const top = () => page.locator(href).evaluate((el) => Math.abs(el.getBoundingClientRect().top) / innerHeight);
    await expect.poll(top, { message: `${href} should end up at the top of the screen` }).toBeLessThan(0.25);
  });
}

test("still shows the page when 3D graphics are unavailable", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type.startsWith("webgl") ? null : Reflect.apply(original, this, [type, ...rest]);
    } as typeof original;
  });
  await page.goto("/");
  await page.waitForTimeout(2500);
  await expect(page.getByRole("button", { name: "Menu" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Hall of Work" })).toBeVisible();
});

test("every card has its picture or video", async ({ request }) => {
  for (const card of message.cards) {
    const file = card.video ?? card.image;
    expect(file, `${card.caption} has no picture or video`).toBeTruthy();
    const response = await request.get(file!);
    expect(response.status(), `${card.caption}: ${file}`).toBe(200);
    expect(response.headers()["content-type"], file).toMatch(/^(image|video)\//);
  }
});

test("card videos play on screen and stop off screen", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "Playwright's Firefox and WebKit builds may lack the H.264 decoder");
  await page.goto("/");
  const first = page.locator(`video[src="${videos[0]}"]`);
  const paused = () => first.evaluate((video: HTMLVideoElement) => video.paused);
  await page.locator("#about").evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + scrollY));
  await expect.poll(paused).toBe(false);
  await expect.poll(() => first.evaluate((video: HTMLVideoElement) => video.currentTime)).toBeGreaterThan(0.2);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(paused).toBe(true);
});

test("videos stay still for people who prefer reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator("#about").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);
  const playing = await page.locator("video").evaluateAll((all) => all.filter((v) => !(v as HTMLVideoElement).paused).length);
  expect(playing).toBe(0);
});

test("nothing spills off the side of the screen", async ({ page }) => {
  await page.goto("/");
  const extra = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  await expect.poll(extra).toBeLessThanOrEqual(0);
});

for (const name of ["GitHub", "LinkedIn"]) {
  test(`${name} link goes to a profile, not the homepage`, async ({ page }) => {
    await page.goto("/");
    const href = await page.locator("footer").getByRole("link", { name }).getAttribute("href");
    expect(new URL(href!).pathname, `${href} is only the site's homepage`).not.toBe("/");
  });
}
