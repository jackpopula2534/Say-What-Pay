import { expect, open, overflowsX, PHONES, test } from './fixtures.mjs';

const mic = (page) => page.getByRole('button', { name: 'แตะเพื่อฟังราคา' });

for (const [width, height] of PHONES) {
  test(`หน้าหลัก ${width}×${height}: ปุ่มไมค์เห็นครบ ไม่ถูกแถบปุ่มล่างทับ`, async ({ page, problems }) => {
    await page.setViewportSize({ width, height });
    await open(page, '/', mic);
    const m = await mic(page).boundingBox();
    const bar = await page.getByRole('button', { name: 'คุยกับผู้ขาย' }).boundingBox();
    expect(m.y + m.height, 'ขอบล่างของปุ่มไมค์ต้องอยู่เหนือแถบปุ่ม').toBeLessThanOrEqual(bar.y - 4);
    expect(m.y).toBeGreaterThan(0);
    expect(await overflowsX(page)).toBe(false);
    expect(problems).toEqual([]);
  });
}

test('หน้าหลัก: การ์ดทริปแสดงทริปหลักและพาไปแท็บทริป', async ({ page }) => {
  await open(page, '/', mic);
  await page.getByRole('button', { name: /ทริปหลัก ทริปเซี่ยงไฮ้/ }).click();
  await expect(page.getByRole('tab', { name: 'ภาพรวม' })).toBeVisible();
});

test('หน้าหลัก: ปุ่มเพิ่มเงินสดแยกจากการ์ดกระเป๋า (ไม่ซ้อนปุ่มในปุ่ม)', async ({ page }) => {
  await open(page, '/', mic);
  const nested = await page.evaluate(() => [...document.querySelectorAll('[role=button]')].filter((b) => b.querySelector('[role=button]')).length);
  expect(nested).toBe(0);
  await page.getByRole('button', { name: 'เพิ่มเงินสดที่แลกมา' }).click();
  await expect(page).toHaveURL(/add-cash/);
});

test.describe('เปิดครั้งแรก', () => {
  test.use({ stored: null });
  test('ไม่มีข้อมูล: หน้าหลักและแท็บทริปแสดงสถานะว่าง', async ({ page, problems }) => {
    await open(page, '/', mic);
    await expect(page.getByText('เริ่มทริปของคุณ')).toBeVisible();
    await open(page, '/history', (p) => p.getByText('เริ่มทริปแรกของคุณ'));
    await expect(page.getByRole('button', { name: 'สร้างทริปแรก' })).toBeVisible();
    expect(problems).toEqual([]);
  });
});

test.describe('ข้อมูลที่บันทึกไว้เสีย', () => {
  test.use({ stored: '{not json' });
  test('เก็บสำเนาข้อมูลเดิมไว้และแจ้งผู้ใช้ ไม่เขียนทับเงียบ ๆ', async ({ page }) => {
    await open(page, '/', mic);
    await expect(page.getByText('เปิดข้อมูลเดิมไม่ได้')).toBeVisible();
    const keys = await page.evaluate(() => Object.keys(localStorage));
    const backup = keys.find((k) => k.startsWith('payabroad/v1:corrupt-'));
    expect(backup, 'ต้องมี key สำรอง').toBeTruthy();
    expect(await page.evaluate((k) => localStorage.getItem(k), backup)).toBe('{not json');
  });
});
