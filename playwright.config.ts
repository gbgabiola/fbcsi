import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/browser",
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  // The dev server compiles each route on its first visit, which can outlast
  // the default 5-second assertion timeout.
  expect: { timeout: 15000 },
  use: {
    baseURL: "http://127.0.0.1:3014",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    launchOptions: {
      executablePath:
        process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
    },
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    {
      name: "mobile",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 390, height: 844 },
        colorScheme: "dark",
      },
    },
  ],
  webServer: {
    command: "npm run dev -- --hostname 127.0.0.1 --port 3014",
    url: "http://127.0.0.1:3014/admin",
    reuseExistingServer: false,
    timeout: 120000,
    env: {
      NODE_ENV: "development",
      BROWSER_TEST: "true",
      DEV_ADMIN_BYPASS: "true",
      VERCEL: "",
      DATABASE_URL: "",
      NEON_AUTH_BASE_URL: "",
      NEON_AUTH_COOKIE_SECRET: "",
      NEON_ADMIN_USER_ID: "",
      TURNSTILE_SITE_KEY: "",
      TURNSTILE_SECRET_KEY: "",
    },
  },
});
