import fs from "node:fs";
import { test, expect } from "@playwright/test";
import { contentPages, familiesReady } from "../scripts/pages.mjs";

async function overflowPx(page) {
  return page.evaluate(() => {
    const root = document.documentElement;
    return root.scrollWidth - root.clientWidth;
  });
}

test("reduced motion runs no transition or animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const entry of contentPages()) {
    await page.goto(entry.path);
    const card = page.locator(".card, .lift").first();
    if (await card.count()) await card.hover();
    const problems = await page.evaluate(() => {
      const found = [];
      const visit = (el, pseudo) => {
        const style = getComputedStyle(el, pseudo);
        if (pseudo && (style.content === "none" || style.content === "normal")) return;
        const label = `${el.tagName.toLowerCase()}${pseudo || ""}`;
        if (style.animationName !== "none") found.push(`${label} animation ${style.animationName}`);
        const durations = style.transitionDuration.split(",").map((part) => parseFloat(part) || 0);
        if (style.transitionProperty !== "none" && durations.some((ms) => ms > 0)) {
          found.push(`${label} transition ${style.transitionProperty}`);
        }
      };
      if (getComputedStyle(document.documentElement).scrollBehavior !== "auto") {
        found.push("html scroll-behavior");
      }
      for (const el of document.querySelectorAll("*")) {
        visit(el);
        visit(el, "::before");
        visit(el, "::after");
        for (const anim of el.getAnimations()) {
          if (anim.playState === "running") found.push(`${el.tagName.toLowerCase()} running`);
        }
      }
      return found.slice(0, 8);
    });
    expect(problems, entry.path).toEqual([]);
  }
});

test("no horizontal overflow at 390", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const entry of contentPages()) {
    const response = await page.goto(entry.path);
    expect(response?.status(), entry.path).toBeLessThan(400);
    const extra = await overflowPx(page);
    expect(extra, `${entry.path} scrollWidth - clientWidth`).toBeLessThanOrEqual(1);
  }
  if (!familiesReady()) {
    console.log("overflow skip /families until S03 adds families.html");
  }
});

function boxesOverlap(a, b) {
  const width = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
  const height = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
  return width > 1 && height > 1;
}

test("hero headline, lead, and demo button sit in the first screen at 390", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  async function bottom(locator) {
    const box = await locator.boundingBox();
    expect(box, locator.toString()).toBeTruthy();
    return box.y + box.height;
  }
  expect(await bottom(page.locator("h1"))).toBeLessThanOrEqual(844);
  expect(await bottom(page.locator(".hero-lead"))).toBeLessThanOrEqual(844);
  expect(await bottom(page.locator(".hero-actions .btn-primary"))).toBeLessThanOrEqual(844);
  expect(await bottom(page.getByRole("link", { name: "Book a demo", exact: true }).first())).toBeLessThanOrEqual(844);
});

test("privacy and terms omit the speed rule and banned product words", () => {
  const banned = /mph|honesty|board|plan|portal|seat|DMV/i;
  const distanceRule = /miles per hour|0\.5 miles/i;
  for (const file of ["privacy.html", "terms.html"]) {
    const html = fs.readFileSync(file, "utf8");
    expect(html, file).not.toMatch(banned);
    expect(html, file).not.toMatch(distanceRule);
  }
  const terms = fs.readFileSync("terms.html", "utf8");
  expect(terms).toContain("your state's licensing agency");
  expect(terms).toMatch(/every minute behind the wheel counts/i);
});

test("hero picture has no overlap at 1024, 1280, and 1440", async ({ page }) => {
  await page.goto("/");
  const picture = page.locator("[data-hero-picture]");
  if ((await picture.count()) === 0) {
    test.skip(true, "S02 has not marked the hero picture with data-hero-picture yet");
  }
  for (const width of [1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const parts = picture.locator("[data-hero-part]");
    const count = await parts.count();
    expect(count, "hero parts").toBeGreaterThan(1);
    const boxes = [];
    for (let i = 0; i < count; i += 1) {
      const box = await parts.nth(i).boundingBox();
      expect(box, `part ${i}`).toBeTruthy();
      boxes.push(box);
    }
    for (let i = 0; i < boxes.length; i += 1) {
      for (let j = i + 1; j < boxes.length; j += 1) {
        expect(boxesOverlap(boxes[i], boxes[j]), `${width}px parts ${i} and ${j}`).toBe(false);
      }
    }
  }
});

async function submitAndRead(page, form, status, body) {
  await page.route("**/functions/v1/marketing-leads", (route) => {
    if (route.request().method() !== "POST") {
      route.continue();
      return;
    }
    route.fulfill({
      status,
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  });
  await form.locator('button[type="submit"]').click();
}

test("demo and waitlist forms show success and error against a mock", async ({ page }) => {
  await page.goto("/");
  const demo = page.locator('form[data-kind="school_demo"]');
  if ((await demo.count()) === 0) {
    test.skip(true, "S04 has not added the demo and waitlist forms yet");
  }
  await demo.locator('input[name="name"]').fill("Jordan Lee");
  await demo.locator('input[name="organization"]').fill("Lee Driving School");
  await demo.locator('select[name="region"]').selectOption("TX");
  await demo.locator('input[name="email"]').fill("owner@example.com");
  await submitAndRead(page, demo, 200, { ok: true });
  await expect(demo.locator("[data-form-status]")).toContainText(/received|thank|saved|sent/i);
  await page.unroute("**/functions/v1/marketing-leads");

  await submitAndRead(page, demo, 500, { ok: false, error: "server_error" });
  await expect(demo.locator("[data-form-status]")).toContainText(/try again|could not|error/i);

  if (!familiesReady()) return;
  await page.goto("/families");
  const waitlist = page.locator('form[data-kind="student_waitlist"]');
  await expect(waitlist).toHaveCount(1);
  await waitlist.locator('input[name="email"]').fill("student@example.com");
  await page.unroute("**/functions/v1/marketing-leads");
  await submitAndRead(page, waitlist, 200, { ok: true });
  await expect(waitlist.locator("[data-form-status]")).toContainText(/received|thank|saved|sent/i);
});
