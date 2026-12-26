import fs from "node:fs";
import { test, expect } from "@playwright/test";
import { familiesReady, overflowPages } from "../scripts/pages.mjs";

async function overflowPx(page) {
  return page.evaluate(() => {
    const root = document.documentElement;
    return root.scrollWidth - root.clientWidth;
  });
}

test("reduced motion runs no transition or animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const entry of overflowPages()) {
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
  for (const entry of overflowPages()) {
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
  const privacy = fs.readFileSync("privacy.html", "utf8");
  expect(privacy).toContain("Supabase");
  expect(privacy).toContain("Resend");
  expect(privacy).toContain("support@licenselogger.com");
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

const LEADS_URL = "https://nqfjudwncistygsmcgrq.supabase.co/functions/v1/marketing-leads";

function mockLeads(page, status, body, onRequest) {
  return page.route("**/functions/v1/marketing-leads", async (route) => {
    if (route.request().method() !== "POST") {
      await route.continue();
      return;
    }
    const wait = onRequest ? onRequest(route.request()) : null;
    if (wait) await wait;
    await route.fulfill({
      status,
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  });
}

test("demo and waitlist forms post the contract and show success, errors, and validation", async ({ page }) => {
  await page.goto("/");
  const demo = page.locator('form[data-kind="school_demo"]');
  await expect(demo).toHaveCount(1);
  await expect(demo).toHaveAttribute("data-endpoint", LEADS_URL);

  let calls = 0;
  await mockLeads(page, 200, { ok: true }, () => { calls += 1; });
  await demo.locator('input[name="name"]').fill("Jordan Lee");
  await demo.locator('input[name="organization"]').fill("Lee Driving School");
  await demo.locator('select[name="region"]').selectOption("TX");
  await demo.locator('input[name="email"]').fill("not-an-email");
  await demo.locator('input[name="phone"]').fill("555-0100");
  await demo.locator('input[name="instructor_count"]').fill("4");
  await demo.locator('button[type="submit"]').click();
  await expect(demo.locator('[data-error-for="email"]')).toContainText(/email/i);
  expect(calls).toBe(0);
  await page.unroute("**/functions/v1/marketing-leads");

  let demoRequest;
  let releaseDemo;
  const demoGate = new Promise((resolve) => { releaseDemo = resolve; });
  await mockLeads(page, 200, { ok: true }, (request) => {
    demoRequest = request;
    return demoGate;
  });
  await demo.locator('input[name="email"]').fill("owner@example.com");
  const demoSubmit = demo.locator('button[type="submit"]').click();
  await expect(demo.locator('button[type="submit"]')).toBeDisabled();
  releaseDemo();
  await demoSubmit;
  await expect(demo.locator("[data-form-status]")).toContainText(/received|thank|saved|sent/i);
  expect(demoRequest.method()).toBe("POST");
  expect(demoRequest.url()).toBe(LEADS_URL);
  expect(demoRequest.headers()["content-type"]).toContain("application/json");
  expect(demoRequest.headers().authorization).toBeUndefined();
  expect(demoRequest.headers().apikey).toBeUndefined();
  const demoBody = demoRequest.postDataJSON();
  expect(demoBody).toEqual({
    site: "licenselogger",
    kind: "school_demo",
    email: "owner@example.com",
    name: "Jordan Lee",
    organization: "Lee Driving School",
    region: "TX",
    phone: "555-0100",
    details: { instructor_count: 4 },
    notes: "",
    source_url: page.url(),
    company_website: "",
  });
  await expect(demo.locator('button[type="submit"]')).toBeEnabled();
  await page.unroute("**/functions/v1/marketing-leads");

  await mockLeads(page, 500, { ok: false, error: "server_error" });
  await demo.locator('button[type="submit"]').click();
  await expect(demo.locator("[data-form-status]")).toContainText(/try again|could not|error/i);
  await page.unroute("**/functions/v1/marketing-leads");

  await mockLeads(page, 429, { ok: false, error: "rate_limited" });
  await demo.locator('button[type="submit"]').click();
  await expect(demo.locator("[data-form-status]")).toContainText(/please try again in a few minutes/i);
  await page.unroute("**/functions/v1/marketing-leads");

  await page.goto("/families");
  const waitlist = page.locator('form[data-kind="student_waitlist"]');
  await expect(waitlist).toHaveCount(1);
  await expect(waitlist).toHaveAttribute("data-endpoint", LEADS_URL);

  calls = 0;
  await mockLeads(page, 200, { ok: true }, () => { calls += 1; });
  await waitlist.locator('input[name="email"]').fill("not-an-email");
  await waitlist.locator('button[type="submit"]').click();
  await expect(waitlist.locator('[data-error-for="email"]')).toContainText(/email/i);
  expect(calls).toBe(0);
  await page.unroute("**/functions/v1/marketing-leads");

  let waitlistBody;
  await mockLeads(page, 200, { ok: true }, (request) => {
    waitlistBody = request.postDataJSON();
    expect(request.url()).toBe(LEADS_URL);
  });
  await waitlist.locator('input[name="email"]').fill("student@example.com");
  await waitlist.locator('button[type="submit"]').click();
  await expect(waitlist.locator("[data-form-status]")).toContainText(/received|thank|saved|sent/i);
  expect(waitlistBody).toEqual({
    site: "licenselogger",
    kind: "student_waitlist",
    email: "student@example.com",
    name: "",
    organization: "",
    region: "",
    phone: "",
    details: {},
    notes: "",
    source_url: page.url(),
    company_website: "",
  });
  await page.unroute("**/functions/v1/marketing-leads");

  await mockLeads(page, 500, { ok: false, error: "server_error" });
  await waitlist.locator('button[type="submit"]').click();
  await expect(waitlist.locator("[data-form-status]")).toContainText(/try again|could not|error/i);
  await page.unroute("**/functions/v1/marketing-leads");

  await mockLeads(page, 429, { ok: false, error: "rate_limited" });
  await waitlist.locator('button[type="submit"]').click();
  await expect(waitlist.locator("[data-form-status]")).toContainText(/please try again in a few minutes/i);
});

test("sample-school screens switch by click and keyboard with no autoplay", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const tabs = page.getByRole("tab");
  await expect(tabs).toHaveCount(4);
  await expect(page.locator("#shot-panel-today")).toBeVisible();
  await expect(page.locator("#shot-panel-schedule")).toBeHidden();
  await page.waitForTimeout(1200);
  await expect(page.locator("#shot-panel-today")).toBeVisible();
  await tabs.nth(1).click();
  await expect(page.locator("#shot-panel-schedule")).toBeVisible();
  await expect(page.locator("#shot-panel-today")).toBeHidden();
  await tabs.nth(1).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#shot-panel-students")).toBeVisible();
  await page.keyboard.press("End");
  await expect(page.locator("#shot-panel-sign-offs")).toBeVisible();
  await page.keyboard.press("Home");
  await expect(page.locator("#shot-panel-today")).toBeVisible();
});

test("state picker shows reconciled hours from the canonical export", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#stateSelect option")).toHaveCount(51);
  await expect(page.locator("#stName")).toHaveText("Texas");
  await expect(page.locator("#stPractice")).toHaveText("30");
  await expect(page.locator("#stNight")).toHaveText("10");
  await expect(page.locator("#stHold")).toHaveText("—");
  await expect(page.locator("#stNote")).toContainText("no listed permit hold");

  await page.locator("#stateSelect").selectOption("AR");
  await expect(page.locator("#stPractice")).toHaveText("—");
  await expect(page.locator("#stNight")).toHaveText("—");

  await page.locator("#stateSelect").selectOption("MS");
  await expect(page.locator("#stPractice")).toHaveText("—");

  await page.locator("#stateSelect").selectOption("HI");
  await expect(page.locator("#stPractice")).toHaveText("—");
  await expect(page.locator("#stNight")).toHaveText("—");

  await page.locator("#stateSelect").selectOption("AK");
  await expect(page.locator("#stPractice")).toHaveText("40");
  await expect(page.locator("#stNight")).toHaveText("—");

  await page.locator("#stateSelect").selectOption("IA");
  await expect(page.locator("#stPractice")).toHaveText("30");

  await page.locator("#stateSelect").selectOption("OR");
  await expect(page.locator("#stPractice")).toHaveText("100");

  await page.locator("#stateSelect").selectOption("CT");
  await expect(page.locator("#stNight")).toHaveText("5");
});

test("supervised driving log is free to print and linked from the site", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/templates/supervised-driving-log");
  await expect(page).toHaveTitle("Free Supervised Driving Log Template | LicenseLogger");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://licenselogger.com/templates/supervised-driving-log",
  );
  await expect(page.locator("h1")).toHaveText("Free Supervised Driving Log Template");
  await expect(page.locator('input[type="email"]')).toHaveCount(0);
  await expect(page.locator("#printLog")).toHaveText("Print or save as PDF");
  await expect(page.locator(".log-table tbody tr")).toHaveCount(15);
  await expect(page.locator(".log-table tfoot")).toContainText("Totals");
  await expect(page.locator("#state-forms tbody tr").first()).toBeVisible();

  const csv = await page.request.get("/assets/templates/supervised-driving-log.csv");
  expect(csv.ok()).toBeTruthy();
  expect(csv.headers()["content-type"]).toContain("text/csv");
  const body = (await csv.text()).replace(/^\uFEFF/, "");
  const lines = body.split(/\r?\n/).filter((line) => line.length > 0);
  expect(lines[0]).toBe("Date,Start Time,End Time,Total Minutes,Day or Night,Miles,Skills Practiced,Supervisor Name,Supervisor Signature");
  expect(lines).toHaveLength(16);
  expect(body).not.toMatch(/(^|\n)\s*[=+\-@]/);

  await page.emulateMedia({ media: "print" });
  await page.goto("/templates/supervised-driving-log");
  await expect(page.locator("header")).toBeHidden();
  await expect(page.locator("footer")).toBeHidden();
  await expect(page.locator("#printLog")).toBeHidden();
  await expect(page.getByRole("heading", { name: "Find Your State's Own Form" })).toBeHidden();
  await expect(page.locator(".log-table")).toBeVisible();
  await expect(page.locator(".log-table tbody tr")).toHaveCount(15);

  await page.emulateMedia({ media: "screen" });
  await page.goto("/state-driving-hours/new-jersey");
  await expect(page.locator("main").getByRole("link", { name: "Free Supervised Driving Log Template" })).toBeVisible();
  await page.goto("/families");
  await expect(page.locator("main").getByRole("link", { name: "Free Supervised Driving Log Template" })).toBeVisible();
  await expect(page.locator("footer").getByRole("link", { name: "Driving Log Template" })).toBeVisible();
  await page.goto("/");
  await expect(page.locator("footer").getByRole("link", { name: "Driving Log Template" })).toBeVisible();
});
