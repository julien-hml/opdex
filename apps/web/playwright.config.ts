import { defineConfig, devices } from "@playwright/test"
import { config } from "dotenv"

// Same .env as the Worker (apps/web/.env), then the repo root one.
config({ path: [".env", "../../.env"], quiet: true })

const PORT = 3000
const baseURL = `http://localhost:${PORT}`

export default defineConfig({
  testDir: ".",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "e2e",
      testMatch: "e2e/**/*.spec.ts",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      // `pnpm screenshots`: regenerates docs/screenshots/*.png for PRs.
      name: "screenshots",
      testMatch: "screenshots/**/*.spec.ts",
      fullyParallel: false,
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
        deviceScaleFactor: 1,
      },
    },
  ],
  webServer: {
    // CI tests the production build (workerd + Hyperdrive, like Cloudflare);
    // Locally the dev server is reused for speed.
    command: process.env.CI ? "pnpm build && pnpm preview" : "pnpm dev",
    url: `${baseURL}/api/health`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
