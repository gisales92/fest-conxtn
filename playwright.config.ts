import { defineConfig, devices } from "@playwright/test";

// The API tests talk to the Express server directly. The end-to-end tests go
// through the React dev server, which proxies /api to the Express server.
const API_URL = process.env.API_URL || "http://localhost:5000";
const APP_URL = process.env.APP_URL || "http://localhost:3000";

// `npm run test:api` sets API_ONLY so the React dev server isn't started for nothing.
const apiOnly = !!process.env.API_ONLY;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI
    ? [["github"], ["html", { open: "never" }]]
    : [["list"], ["html", { open: "never" }]],
  use: {
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "api",
      testDir: "./tests/api",
      use: { baseURL: API_URL },
    },
    {
      name: "e2e",
      testDir: "./tests/e2e",
      use: {
        ...devices["Desktop Chrome"],
        baseURL: APP_URL,
        screenshot: "only-on-failure",
      },
    },
  ],
  webServer: [
    {
      // needs a migrated and seeded database: `npm run db:setup`
      command: "node ./bin/www",
      url: `${API_URL}/api/genres`,
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
      env: { NODE_ENV: "development" },
    },
    ...(apiOnly
      ? []
      : [
          {
            command: "npm start --prefix frontend",
            url: APP_URL,
            reuseExistingServer: !process.env.CI,
            timeout: 180_000,
            env: { BROWSER: "none" },
          },
        ]),
  ],
});
