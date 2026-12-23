import { expect, open, saved, test } from './fixtures.mjs';

test('จ่ายเงิน: พิมพ์ยอด 250 → ยืนยัน → บันทึก 1 รายการ แม้กดปุ่มจ่ายซ้ำ', async ({ page, problems }) => {
  await open(page, '/', (p) => p.getByRole('button', { name: 'พิมพ์ยอดเอง' }));
  const before = await saved(page);
  await page.getByRole('button', { name: 'พิมพ์ยอดเอง' }).click();
  for (const key of ['2', '5', '0']) await page.getByRole('button', { name: key, exact: true }).last().click();
  await page.getByRole('button', { name: /ถัดไป/ }).last().click();
  await page.getByRole('button', { name: /ยืนยันยอด/ }).last().click();
  await page.getByRole('button', { name: /ฉันจ่ายเงินแล้ว/ }).last().dblclick();
  await expect(page).toHaveURL(/success/);
  const after = await saved(page);
  expect(after.history.length).toBe(before.history.length + 1);
  expect(after.history[0]).toMatchObject({ amount: 25000, currency: 'CNY', tripId: 't1' });
  // จ่าย 250 จากกระเป๋า: ธนบัตร 100 สองใบ และ 50 หนึ่งใบ
  expect(after.wallets.CNY).toMatchObject({ n100: 6, n50: 1 });
  expect(problems).toEqual([]);
});

for (const path of ['/success', '/alt']) {
  test(`${path} ที่ไม่มีรายการกำลังจ่าย: ไม่แสดงผลลัพธ์ที่ไม่จริง มีปุ่มกลับหน้าหลัก`, async ({ page }) => {
    await open(page, path, (p) => p.getByRole('button', { name: 'กลับหน้าหลัก' }));
    await expect(page.getByText('ชำระเงินเรียบร้อย')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'ใช้วิธีนี้' })).toHaveCount(0);
  });
}

test('รายการที่ไม่มีอยู่: แจ้งว่าไม่พบ', async ({ page }) => {
  await open(page, '/entry?id=nope', (p) => p.getByText('ไม่พบรายการนี้'));
});
