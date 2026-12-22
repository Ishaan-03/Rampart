import { defineConfig, devices } from "@playwright/test";
import { launchOptions } from "./scripts/lib/browser";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  workers: "100%",
  timeout: 12_000,
  expect: { timeout: 3_000 },
  forbidOnly: !!process.env.CI,
  reporter: [["line"]],
  use: { baseURL: "http://127.0.0.1:4173", launchOptions, trace: "off" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1360, height: 900 } } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: { command: "node scripts/serve.mjs", url: "http://127.0.0.1:4173", reuseExistingServer: !process.env.CI },
});
