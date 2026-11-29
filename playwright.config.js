import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  workers: 2,
  reporter: "list",
  use: {
    baseURL: process.env.E2E_URL || "http://127.0.0.1:4173",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "desktop",
      use: {
        ...devices["Desktop Chrome"],
        channel: process.env.CI ? undefined : "chrome",
      },
    },
    {
      name: "mobile",
      use: {
        ...devices["iPhone 13"],
        defaultBrowserType: "chromium",
        channel: process.env.CI ? undefined : "chrome",
      },
    },
    { name: "android", use: { ...devices["Pixel 7"], channel: process.env.CI ? undefined : "chrome" } },
    ...(process.env.CI ? [{ name: "webkit-iphone", use: { ...devices["iPhone 13"], defaultBrowserType: "webkit" } }] : []),
  ],
  webServer: process.env.E2E_URL
    ? undefined
    : {
        command: "npm run preview",
        url: "http://127.0.0.1:4173/voicedecisionjournal/",
        reuseExistingServer: !process.env.CI,
      },
});
