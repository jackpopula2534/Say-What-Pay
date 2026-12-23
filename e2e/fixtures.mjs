// ข้อมูลตั้งต้นและตัวช่วยของชุดทดสอบ — ทุกเทสต์เริ่มจากข้อมูลจำลองชุดเดียวกัน และไม่เรียก API อัตราแลกเปลี่ยนจริง
import { expect, test as base } from '@playwright/test';

export const KEY = 'payabroad/v1';
const DAY = 86_400_000;

export function seed(now = Date.now()) {
  const entry = (i, category, amount, at, tripId, extra = {}) => ({ id: `e${i}`, at, currency: 'CNY', amount, paid: amount, changeExpected: 0, changeReceived: 0, rate: 5.1019, category, ...(tripId ? { tripId } : {}), ...extra });
  return {
    currencyCode: 'CNY',
    wallets: { CNY: { n100: 8, n50: 2, n20: 3, n10: 4, c1: 4 } },
    rates: {},
    mainTripId: 't1',
    trips: [
      { id: 't1', name: 'ทริปเซี่ยงไฮ้', currency: 'CNY', startAt: now - 2 * DAY, endAt: now + 2 * DAY, budgetThb: 10000, createdAt: now - 3 * DAY },
      { id: 't2', name: 'งานแฟร์เซี่ยงไฮ้ (บริษัท)', currency: 'CNY', startAt: now - DAY, endAt: now + DAY, createdAt: now - 2 * DAY },
      { id: 't3', name: 'ทริปโอซาก้า', currency: 'JPY', startAt: now - 70 * DAY, endAt: now - 66 * DAY, endedAt: now - 66 * DAY, budgetThb: 12000, createdAt: now - 80 * DAY },
    ],
    history: [
      entry(1, 'shopping', 37000, now - DAY, 't1', { tags: ['ของฝาก'], place: { name: 'ตลาดเถียนจื่อฝาง' } }),
      entry(2, 'food', 31200, now - DAY, 't1', { place: { name: 'ร้านบะหมี่หลานโจว' } }),
      entry(3, 'transport', 8700, now - 2 * DAY, 't1'),
      entry(4, 'other', 4000, now, 't1'),
      entry(5, 'food', 12000, now - DAY, 't2'),
      entry(6, 'food', 480000, now - 68 * DAY, 't3'),
      entry(7, 'shopping', 9000, now - 5 * DAY, null),
    ],
  };
}

/** ขนาดจอที่ต้องรองรับ (กว้าง × สูง) */
export const PHONES = [[320, 568], [360, 640], [375, 667], [390, 844], [430, 932]];
export const TABLETS = [[768, 1024], [834, 1194], [1024, 768], [1280, 800]];

export const test = base.extend({
  /** ข้อมูลที่จะใส่ก่อนเปิดแอป: object = ข้อมูลจำลอง, string = ค่าดิบ, null = ไม่มีข้อมูล (เปิดครั้งแรก) */
  stored: [undefined, { option: true }],
  /** ข้อผิดพลาดของหน้า (pageerror และ console.error) ที่เกิดระหว่างเทสต์ */
  problems: async ({ page }, use) => {
    const list = [];
    page.on('pageerror', (e) => list.push(`pageerror: ${e.message}`));
    page.on('console', (m) => { if (m.type() === 'error') list.push(`console: ${m.text()}`); });
    await use(list);
  },
  page: async ({ page, context, stored }, use) => {
    await context.route('**/api.frankfurter.dev/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ rate: 5.1019, date: '2026-12-22' }) }));
    const value = stored === undefined ? JSON.stringify(seed()) : typeof stored === 'string' ? stored : stored === null ? null : JSON.stringify(stored);
    // ใส่ข้อมูลครั้งเดียวต่อเทสต์ (การโหลดหน้าใหม่ในเทสต์เดียวกันต้องเห็นข้อมูลที่แอปบันทึกไว้)
    await context.addInitScript(([key, v]) => {
      if (sessionStorage.getItem('e2e-seeded')) return;
      sessionStorage.setItem('e2e-seeded', '1');
      if (v === null) localStorage.removeItem(key);
      else localStorage.setItem(key, v);
    }, [KEY, value]);
    await use(page);
  },
});

export { expect };

/** เปิดเส้นทางแล้วรอให้แอปพร้อม (หน้าเปิดแอปหายไป) */
export async function open(page, path, ready) {
  await page.goto(path);
  if (ready) await expect(ready(page)).toBeVisible({ timeout: 20_000 });
  else await page.waitForTimeout(2500);
}

export const saved = (page) => page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? 'null'), KEY);
export const overflowsX = (page) => page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
