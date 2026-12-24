import { defineConfig } from "@playwright/test";
import fs from "node:fs";

// Use a preinstalled Chromium when one is provided; otherwise Playwright's own download.
const exe = process.env.CHROMIUM_PATH ?? (fs.existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);
const PORT = 3917;

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 30_000,
  fullyParallel: true,
  reporter: [["list"]],
  use: { baseURL: process.env.BASE_URL ?? `http://localhost:${PORT}`, trace: "off" },
  // Tests run against the production build with the in-memory inquiry backend.
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: `npx next start -p ${PORT}`,
        url: `http://localhost:${PORT}`,
        reuseExistingServer: true,
        env: { INQUIRY_TEST_MODE: "1" },
      },
  projects: [{ name: "chromium", use: { browserName: "chromium", launchOptions: exe ? { executablePath: exe } : {} } }],
});
