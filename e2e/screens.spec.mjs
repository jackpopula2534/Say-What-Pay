import { expect, open, overflowsX, PHONES, TABLETS, test } from './fixtures.mjs';

const ROUTES = ['/', '/history', '/wallet', '/convo', '/trips', '/trips-hidden', '/trip?id=t1', '/trip-new', '/entry?id=e1', '/share?trip=t1', '/country', '/add-cash'];

for (const [width, height] of [...PHONES, ...TABLETS]) {
  test(`ทุกหน้า ${width}×${height}: ไม่มีข้อผิดพลาดและไม่ล้นแนวนอน`, async ({ page, problems }) => {
    test.slow();
    await page.setViewportSize({ width, height });
    for (const path of ROUTES) {
      await open(page, path);
      expect(await overflowsX(page), `${path} ล้นแนวนอน`).toBe(false);
    }
    expect(problems).toEqual([]);
  });
}

test('การเข้าถึง: ตัวเลือกแบบ radio และสวิตช์ทุกตัวประกาศสถานะเลือก', async ({ page }) => {
  for (const path of ['/history', '/trip-new', '/entry?id=e1', '/share?trip=t1', '/country', '/convo']) {
    await open(page, path);
    const missing = await page.evaluate(() => [...document.querySelectorAll('[role=radio],[role=switch],[role=checkbox]')].filter((e) => e.tagName !== 'INPUT' && !e.hasAttribute('aria-checked')).map((e) => (e.getAttribute('aria-label') || e.textContent || '').slice(0, 30)));
    expect(missing, path).toEqual([]);
  }
});

test.describe('โหมดมืด', () => {
  test.use({ colorScheme: 'dark' });
  test('หน้าหลักและแท็บทริปเปิดได้ พื้นหลังเป็นสีเข้ม', async ({ page, problems }) => {
    await open(page, '/', (p) => p.getByRole('button', { name: 'แตะเพื่อฟังราคา' }));
    const dark = await page.evaluate(() => {
      const hit = [...document.querySelectorAll('div')].map((d) => getComputedStyle(d).backgroundColor).find((c) => c !== 'rgba(0, 0, 0, 0)');
      const [r, g, b] = hit.match(/\d+/g).map(Number);
      return r + g + b < 200;
    });
    expect(dark).toBe(true);
    await open(page, '/history', (p) => p.getByRole('tab', { name: 'ภาพรวม' }));
    expect(problems).toEqual([]);
  });
});

test.describe('ดึงอัตราแลกเปลี่ยนไม่ได้', () => {
  test('ขึ้นแถบเตือนและใช้ค่าตัวอย่าง', async ({ page, context }) => {
    await context.route('**/api.frankfurter.dev/**', (r) => r.abort());
    await open(page, '/', (p) => p.getByText('ยังดึงอัตราจริงไม่ได้').first());
  });
});
