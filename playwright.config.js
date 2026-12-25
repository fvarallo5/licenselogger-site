import { defineConfig } from "@playwright/test";

const port = process.env.SITE_PORT || "4173";

export default defineConfig({
  testDir: "tests",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: "line",
  use: {
    baseURL: `http://127.0.0.1:${port}`,
  },
  webServer: {
    command: "node scripts/static-server.mjs",
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: !process.env.CI,
    timeout: 15000,
  },
});
