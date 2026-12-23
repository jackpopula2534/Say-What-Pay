// ชุดทดสอบหน้าจอ (รันกับเวอร์ชันเว็บของแอป ไม่ใช่ iOS/Android จริง)
// ใช้: npm run e2e   ·   ครั้งแรกต้องรัน: npx playwright install chromium
import { defineConfig } from '@playwright/test';

const port = Number(process.env.E2E_PORT ?? 8099);

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.spec.mjs',
  timeout: 60_000,
  fullyParallel: true,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    viewport: { width: 390, height: 844 },
    locale: 'th-TH',
    timezoneId: 'Asia/Bangkok',
    // PW_CHANNEL=chrome ใช้ Chrome ที่ติดตั้งในเครื่องแทน Chromium ของ Playwright
    channel: process.env.PW_CHANNEL || undefined,
    launchOptions: { args: process.env.PW_NO_SANDBOX ? ['--no-sandbox'] : [] },
    screenshot: 'only-on-failure',
  },
  outputDir: 'e2e/.results',
  webServer: { command: 'node e2e/serve.mjs', url: `http://127.0.0.1:${port}`, reuseExistingServer: true, timeout: 30_000 },
});
