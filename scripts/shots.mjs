import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";
import { contentPages } from "./pages.mjs";
import { startServer } from "./static-server.mjs";

const widths = [1440, 390];
const outDir = path.resolve("shots");
fs.mkdirSync(outDir, { recursive: true });

const server = await startServer();
const browser = await chromium.launch();
const context = await browser.newContext();
try {
  const page = await context.newPage();
  for (const width of widths) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    for (const entry of contentPages()) {
      const response = await page.goto(`${server.origin}${entry.path}`, { waitUntil: "networkidle" });
      if (!response || response.status() >= 400) {
        throw new Error(`${entry.path} returned ${response ? response.status() : "no response"}`);
      }
      await page.evaluate(async () => {
        document.documentElement.style.scrollBehavior = "auto";
        const reveals = [...document.querySelectorAll(".reveal")];
        for (const node of reveals) {
          node.scrollIntoView({ block: "center" });
          await new Promise((resolve) => setTimeout(resolve, 60));
        }
        window.scrollTo(0, 0);
      });
      const file = path.join(outDir, `${entry.name}-${width}.png`);
      await page.screenshot({ path: file, fullPage: true });
      console.log(path.relative(process.cwd(), file));
    }
  }
} finally {
  await browser.close();
  await server.close();
}
