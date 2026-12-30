import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'on-first-retry',
    channel: 'chrome',
    headless: true,
  },
  projects: [
    {
      name: 'iphone-15',
      use: {
        ...devices['iPhone 15'],
        browserName: 'chromium',
        channel: 'chrome',
        viewport: { width: 390, height: 844 },
        hasTouch: true,
      },
    },
    {
      name: 'android-360',
      use: {
        viewport: { width: 360, height: 800 },
        hasTouch: true,
        isMobile: true,
        channel: 'chrome',
      },
    },
    {
      name: 'desktop-1366',
      use: {
        viewport: { width: 1366, height: 768 },
        channel: 'chrome',
      },
    },
  ],
  webServer: {
    command: 'pnpm preview --host 127.0.0.1 --port 4173',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 30000,
  },
});
