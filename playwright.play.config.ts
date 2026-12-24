import { defineConfig, devices } from "@playwright/test"

const url = "http://127.0.0.1:3000"

// Walks through the built site (never a dev server that is already up) and writes play-report/. Run it with `pnpm play`.
export default defineConfig({
  testDir: "./e2e/play",
  testMatch: /\.play\.ts$/,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  timeout: 120_000,
  reporter: "list",
  globalSetup: "./e2e/play/setup.ts",
  globalTeardown: "./e2e/play/teardown.ts",
  use: { baseURL: url },
  webServer: { command: "pnpm build && pnpm start --port 3000", url, reuseExistingServer: false, timeout: 180_000 },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
})
