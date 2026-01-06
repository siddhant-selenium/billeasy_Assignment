import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',

  timeout: 60_000,
  expect: { timeout: 10_000 },

  reporter: [['html', { outputFolder: 'reports', open: 'never' }]],

  use: {
    baseURL: 'https://www.saucedemo.com',

    // CI-friendly headless toggle
    headless: process.env.HEADLESS !== 'false',

    screenshot: 'only-on-failure',
    video: 'on',
    trace: 'on-first-retry',

    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },

  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,

  projects: [
    { name: 'Chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'Firefox', use: { ...devices['Desktop Firefox'] } },
  ],
});
