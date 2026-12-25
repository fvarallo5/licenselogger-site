import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { familiesReady } from "./pages.mjs";
import { startServer } from "./static-server.mjs";

const viewports = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
];

const paths = ["/"];
if (familiesReady()) {
  paths.push("/families");
} else {
  console.log("check:a11y skip /families until S03 adds families.html");
}

const server = await startServer();
const browser = await chromium.launch();
const context = await browser.newContext();
let failed = 0;
try {
  const page = await context.newPage();
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    for (const urlPath of paths) {
      const response = await page.goto(`${server.origin}${urlPath}`, { waitUntil: "networkidle" });
      const status = response ? response.status() : 0;
      if (status >= 400) {
        failed += 1;
        console.error(`a11y ${viewport.width} ${urlPath} returned HTTP ${status}`);
        continue;
      }
      const results = await new AxeBuilder({ page }).analyze();
      if (results.violations.length === 0) {
        console.log(`check:a11y ${viewport.width} ${urlPath} clean`);
        continue;
      }
      failed += results.violations.length;
      for (const violation of results.violations) {
        const nodes = violation.nodes.map((node) => node.target.join(" ")).join(", ");
        console.error(
          `a11y ${viewport.width} ${urlPath} ${violation.id} (${violation.impact}): ${violation.help} [${nodes}]`,
        );
      }
    }
  }
} finally {
  await browser.close();
  await server.close();
}
if (failed > 0) process.exit(1);
