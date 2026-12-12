import { defineConfig } from '@playwright/test';
import { productionOrigin } from './tests/e2e/support/snapshot';

export default defineConfig({
  testDir: './tests/production',
  workers: 1,
  retries: 0,
  reporter: 'list',
  outputDir: './test-results/production',
  use: { baseURL: productionOrigin },
});
