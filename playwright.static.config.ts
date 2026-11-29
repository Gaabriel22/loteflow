import { defineConfig, devices } from "@playwright/test"
import { firefox as fixedFirefox } from "playwright-firefox"
import base from "./playwright.config"

const smoke = [
  "**/home.spec.ts",
  "**/visual-identity.spec.ts",
  "**/publication.spec.ts",
  "**/csv-import.spec.ts",
  "**/xlsx-import.spec.ts",
]

export default defineConfig({
  ...base,
  use: { ...base.use, baseURL: "http://127.0.0.1:8787" },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
      metadata: { staticPreview: true },
    },
    {
      name: "firefox",
      testMatch: smoke,
      use: {
        ...devices["Desktop Firefox"],
        // O build 1572 cai ao combinar ARIA reflection e axe: microsoft/playwright#44135.
        launchOptions: { executablePath: fixedFirefox.executablePath() },
      },
      metadata: { staticPreview: true },
    },
    {
      name: "webkit",
      testMatch: smoke,
      use: { ...devices["Desktop Safari"] },
      metadata: { staticPreview: true },
    },
  ],
  webServer: {
    command: "npm run preview",
    url: "http://127.0.0.1:8787",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
