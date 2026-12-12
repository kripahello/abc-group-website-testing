import { defineConfig, devices } from '@playwright/test';
import { productionOrigin } from './tests/e2e/support/snapshot';

export default defineConfig({
  testDir: './tests/e2e',
  globalSetup: './tests/e2e/support/snapshot.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  workers: 2,
  reporter: [['html'], ['list']],
  use: {
    baseURL: productionOrigin,
    serviceWorkers: 'block',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox',  use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit',   use: { ...devices['Desktop Safari'] } },
    { name: 'Mobile Chrome', use: { ...devices['Pixel 5'] } },
  ],
});