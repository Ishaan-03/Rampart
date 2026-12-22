import { existsSync } from "node:fs";

/**
 * Cloud sessions ship one shared Chromium at a fixed path. Everywhere else (CI, laptop)
 * Playwright uses the browser installed by `npx playwright install chromium`.
 */
const SHARED = "/opt/pw-browsers/chromium";
export const launchOptions = existsSync(SHARED) ? { executablePath: SHARED } : {};
