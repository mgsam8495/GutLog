import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:3189";
export default defineConfig({
  testMatch: "**/*.spec.ts",
  timeout: 60000,
  workers: 1,
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    command: process.env.DEV
      ? "npm run dev -- -p 3189"
      : "npm run start -- -p 3189",
    url: baseURL,
    timeout: 100000,
  },
});
