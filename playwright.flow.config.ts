import { defineConfig, devices } from "@playwright/test";

/**
 * Browser tests of the whole product against a REAL Next server and a REAL local Supabase (only Solana is mocked).
 * Run through scripts/e2e-api/flow.sh, which builds the app with the local Supabase variables and starts everything.
 */
const PORT = Number(process.env.E2E_FLOW_PORT ?? 3600);
// One client IP per run: the rate limiter is real here, and repeated runs must not share its window.
const RUN_IP = `198.51.100.${Math.floor(Math.random() * 250) + 1}-${Date.now()}`;

export default defineConfig({
  testDir: "tests/e2e-flow",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 90_000,
  reporter: "list",
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: "off",
    screenshot: "only-on-failure",
    extraHTTPHeaders: { "x-forwarded-for": RUN_IP },
  },
  projects: [
    // 390px: the X / Telegram in-app browser width the design is built for.
    { name: "mobile", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } },
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 900 } } },
  ],
});
