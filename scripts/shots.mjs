import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";
import { reviewShotPages } from "./pages.mjs";
import { startServer } from "./static-server.mjs";

const widths = [1440, 390];
const outDir = path.resolve("shots");
fs.mkdirSync(outDir, { recursive: true });

async function revealAll(page) {
  await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = "auto";
    const reveals = [...document.querySelectorAll(".reveal")];
    for (const node of reveals) {
      node.scrollIntoView({ block: "center" });
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
    window.scrollTo(0, 0);
  });
}

async function shootForm(page, { url, selector, width, status, name, fill }) {
  await page.route("**/functions/v1/marketing-leads", (route) => {
    if (route.request().method() !== "POST") {
      route.continue();
      return;
    }
    const error = status === 429 ? "rate_limited" : "server_error";
    route.fulfill({
      status,
      contentType: "application/json",
      body: JSON.stringify(status === 200 ? { ok: true } : { ok: false, error }),
    });
  });
  const response = await page.goto(url, { waitUntil: "networkidle" });
  if (!response || response.status() >= 400) {
    throw new Error(`${url} returned ${response ? response.status() : "no response"}`);
  }
  const form = page.locator(selector);
  await form.scrollIntoViewIfNeeded();
  await fill(form);
  await form.locator('button[type="submit"]').click();
  await form.locator("[data-form-status]").filter({ hasText: /\S/ }).waitFor();
  const file = path.join(outDir, `${name}-${width}.png`);
  await form.screenshot({ path: file });
  console.log(path.relative(process.cwd(), file));
  await page.unroute("**/functions/v1/marketing-leads");
}

const server = await startServer();
const browser = await chromium.launch();
const context = await browser.newContext();
try {
  const page = await context.newPage();
  for (const width of widths) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    for (const entry of reviewShotPages()) {
      const response = await page.goto(`${server.origin}${entry.path}`, { waitUntil: "networkidle" });
      if (!response || response.status() >= 400) {
        throw new Error(`${entry.path} returned ${response ? response.status() : "no response"}`);
      }
      await revealAll(page);
      const file = path.join(outDir, `${entry.name}-${width}.png`);
      await page.screenshot({ path: file, fullPage: true });
      console.log(path.relative(process.cwd(), file));
    }

    await shootForm(page, {
      url: `${server.origin}/`,
      selector: 'form[data-kind="school_demo"]',
      width,
      status: 200,
      name: "home-demo-success",
      fill: async (form) => {
        await form.locator('input[name="name"]').fill("Jordan Lee");
        await form.locator('input[name="organization"]').fill("Lee Driving School");
        await form.locator('select[name="region"]').selectOption("TX");
        await form.locator('input[name="email"]').fill("owner@example.com");
        await form.locator('input[name="phone"]').fill("555-0100");
        await form.locator('input[name="instructor_count"]').fill("4");
      },
    });
    await shootForm(page, {
      url: `${server.origin}/`,
      selector: 'form[data-kind="school_demo"]',
      width,
      status: 500,
      name: "home-demo-error",
      fill: async (form) => {
        await form.locator('input[name="name"]').fill("Jordan Lee");
        await form.locator('input[name="organization"]').fill("Lee Driving School");
        await form.locator('select[name="region"]').selectOption("TX");
        await form.locator('input[name="email"]').fill("owner@example.com");
      },
    });
    await shootForm(page, {
      url: `${server.origin}/`,
      selector: 'form[data-kind="school_demo"]',
      width,
      status: 429,
      name: "home-demo-rate-limit",
      fill: async (form) => {
        await form.locator('input[name="name"]').fill("Jordan Lee");
        await form.locator('input[name="organization"]').fill("Lee Driving School");
        await form.locator('select[name="region"]').selectOption("TX");
        await form.locator('input[name="email"]').fill("owner@example.com");
      },
    });
    await shootForm(page, {
      url: `${server.origin}/families`,
      selector: 'form[data-kind="student_waitlist"]',
      width,
      status: 200,
      name: "families-waitlist-success",
      fill: async (form) => {
        await form.locator('input[name="email"]').fill("student@example.com");
      },
    });
    await shootForm(page, {
      url: `${server.origin}/families`,
      selector: 'form[data-kind="student_waitlist"]',
      width,
      status: 500,
      name: "families-waitlist-error",
      fill: async (form) => {
        await form.locator('input[name="email"]').fill("student@example.com");
      },
    });
  }
} finally {
  await browser.close();
  await server.close();
}
