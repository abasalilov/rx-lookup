import { defineConfig, devices } from "@playwright/test";

// Not 3000, so the tests can run while `npm run dev` is up.
const PORT = 3200;
const baseURL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "./e2e",
  reporter: "list",
  use: { baseURL, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npm run build && npm run start -- -p ${PORT}`,
    url: baseURL,
    // Always test a fresh production build, never a server left running.
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
