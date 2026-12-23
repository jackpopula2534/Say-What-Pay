import { expect, open, PHONES, saved, test } from './fixtures.mjs';

// จ่าย 285 จากกระเป๋าที่ไม่มีใบ 5: ต้องจ่าย 290 ได้ทอน 5
async function toChange(page) {
  await open(page, '/', (p) => p.getByRole('button', { name: 'พิมพ์ยอดเอง' }));
  await page.getByRole('button', { name: 'พิมพ์ยอดเอง' }).click();
  for (const key of ['2', '8', '5']) await page.getByRole('button', { name: key, exact: true }).last().click();
  await page.getByRole('button', { name: /ถัดไป/ }).last().click();
  await page.getByRole('button', { name: /ยืนยันยอด/ }).last().click();
  await page.getByRole('button', { name: /ฉันจ่ายเงินแล้ว/ }).last().click();
  await expect(page).toHaveURL(/change/);
}
const VAL = { n100: 10000, n50: 5000, n20: 2000, n10: 1000, n5: 500, n1: 100, c1: 100, c05: 50, c01: 10 };
const totalCny = (d) => Object.entries(d.wallets.CNY).reduce((s, [k, n]) => s + (VAL[k] ?? 0) * n, 0);
const tap = (page, name) => page.getByRole('button', { name: new RegExp(`^เพิ่ม ${name} `) }).last().click();

test('เงินทอน: ได้รับครบแตะเดียว กระเป๋าบวกชุดที่แอปประมาณ', async ({ page, problems }) => {
  await toChange(page);
  const before = await saved(page);
  await page.getByRole('button', { name: /ได้รับครบ/ }).last().click();
  await expect(page).toHaveURL(/success/);
  const after = await saved(page);
  expect(after.history[0]).toMatchObject({ amount: 28500, paid: 29000, changeExpected: 500, changeReceived: 500 });
  expect(after.history[0].changePending).toBeUndefined();
  expect(after.wallets.CNY.n5 ?? 0).toBe((before.wallets.CNY.n5 ?? 0) + 1);
  expect(totalCny(after)).toBe(totalCny(before) - 28500);
  expect(problems).toEqual([]);
});

test('เงินทอน: นับเหรียญที่ได้รับ 1×5 กระเป๋าได้เหรียญ 1 ห้าเหรียญ ไม่ใช่ใบ 5', async ({ page, problems }) => {
  await toChange(page);
  const before = await saved(page);
  await page.getByRole('button', { name: 'นับแบงค์ที่ได้รับ' }).last().click();
  await expect(page.getByText('ยังไม่ได้นับ').last()).toBeVisible();
  await tap(page, 'เหรียญ 1 หยวน');
  await expect(page.getByText(/ขาด CNY 4/).last()).toBeVisible();
  await expect(page.getByRole('button', { name: 'เล่นประโยคนี้ให้ผู้ขายฟัง' }).last()).toBeVisible();
  for (let i = 0; i < 4; i++) await tap(page, 'เหรียญ 1 หยวน');
  await expect(page.getByText('ครบพอดี').last()).toBeVisible();
  await page.getByRole('button', { name: /บันทึกเข้ากระเป๋า/ }).last().click();
  await expect(page).toHaveURL(/success/);
  const after = await saved(page);
  expect(after.history[0]).toMatchObject({ changeReceived: 500, changePieces: { c1: 5 } });
  expect(after.wallets.CNY.c1).toBe(before.wallets.CNY.c1 + 5);
  expect(after.wallets.CNY.n5 ?? 0).toBe(before.wallets.CNY.n5 ?? 0);
  await expect(page.getByText('กระเป๋าเงินอัปเดตแล้ว').last()).toBeVisible();
  expect(problems).toEqual([]);
});

test('เงินทอน: ทอนไม่ครบ บันทึกตามจริง แล้วแก้ย้อนหลังจากหน้าจ่ายสำเร็จ', async ({ page, problems }) => {
  await toChange(page);
  const before = await saved(page);
  await page.getByRole('button', { name: 'นับแบงค์ที่ได้รับ' }).last().click();
  for (let i = 0; i < 4; i++) await tap(page, 'เหรียญ 1 หยวน');
  await page.getByRole('button', { name: 'ลด เหรียญ 1 หยวน' }).last().click();
  await page.getByRole('button', { name: /บันทึกตามที่ได้รับจริง/ }).last().click();
  await expect(page).toHaveURL(/success/);
  let after = await saved(page);
  expect(after.history[0]).toMatchObject({ changeExpected: 500, changeReceived: 300, changePieces: { c1: 3 } });
  await expect(page.getByText(/เงินทอนที่ได้รับต่างจากที่ควรได้/).last()).toBeVisible();
  // แก้ย้อนหลัง: ได้เพิ่มอีก 2
  await page.getByRole('button', { name: 'แก้เงินทอนที่ได้รับ' }).last().click();
  await expect(page).toHaveURL(/change-count/);
  await tap(page, 'เหรียญ 1 หยวน');
  await tap(page, 'เหรียญ 1 หยวน');
  await page.getByRole('button', { name: /บันทึกเข้ากระเป๋า/ }).last().click();
  await expect(page).toHaveURL(/success/);
  after = await saved(page);
  expect(after.history[0]).toMatchObject({ changeReceived: 500, changePieces: { c1: 5 } });
  expect(after.wallets.CNY.c1).toBe(before.wallets.CNY.c1 + 5);
  expect(after.history.length).toBe(before.history.length + 1);
  expect(totalCny(after)).toBe(totalCny(before) - 28500);
  expect(problems).toEqual([]);
});

test('เงินทอน: ยังไม่ได้รับ → เตือนที่หน้าหลัก → ได้รับแล้วนับแบงค์ → แถบเตือนหาย', async ({ page, problems }) => {
  await toChange(page);
  const before = await saved(page);
  await page.getByRole('button', { name: /ยังไม่ได้รับเงินทอน/ }).last().click();
  await expect(page).toHaveURL(/success/);
  let after = await saved(page);
  expect(after.history[0]).toMatchObject({ changeExpected: 500, changeReceived: 0, changePending: true });
  expect(totalCny(after)).toBe(totalCny(before) - 29000);
  await page.getByRole('button', { name: 'ข้าม' }).last().click();
  await expect(page.getByText(/รอเงินทอน CNY 5/).last()).toBeVisible();
  await expect(page.getByText(/\+ 5\.00 รอเงินทอน/).last()).toBeVisible();
  await page.getByRole('button', { name: /ได้รับเงินทอนแล้ว/ }).last().click();
  await tap(page, 'ธนบัตร 5 หยวน');
  await page.getByRole('button', { name: /บันทึกเข้ากระเป๋า/ }).last().click();
  await expect(page.getByText(/รอเงินทอน CNY 5/)).toHaveCount(0);
  after = await saved(page);
  expect(after.history[0].changePending).toBeUndefined();
  expect(after.history[0]).toMatchObject({ changeReceived: 500, changePieces: { n5: 1 } });
  expect(after.wallets.CNY.n5 ?? 0).toBe((before.wallets.CNY.n5 ?? 0) + 1);
  expect(totalCny(after)).toBe(totalCny(before) - 28500);
  expect(problems).toEqual([]);
});

test('เงินทอน: รอทอนแล้วกด "ไม่ได้รับ" ปิดรายการ กระเป๋าไม่เพิ่ม', async ({ page }) => {
  await toChange(page);
  const before = await saved(page);
  await page.getByRole('button', { name: /ยังไม่ได้รับเงินทอน/ }).last().click();
  await page.getByRole('button', { name: 'ข้าม' }).last().click();
  await page.getByRole('button', { name: /ไม่ได้รับเงินทอน ปิดรายการนี้/ }).last().click();
  await expect(page.getByText(/รอเงินทอน CNY 5/)).toHaveCount(0);
  const after = await saved(page);
  expect(after.history[0]).toMatchObject({ changeReceived: 0, changePieces: {} });
  expect(after.history[0].changePending).toBeUndefined();
  expect(totalCny(after)).toBe(totalCny(before) - 29000);
});

test('หน้านับเงินทอนที่ไม่มีรายการ: แจ้งว่าไม่พบ', async ({ page }) => {
  await open(page, '/change-count', (p) => p.getByText('ไม่พบรายการที่ต้องนับเงินทอน'));
});

for (const [w, h] of PHONES) {
  test(`หน้าหลักขณะรอเงินทอน ${w}×${h}: ปุ่มไมค์ไม่ถูกแถบปุ่มล่างทับ และไม่ล้นแนวนอน`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await toChange(page);
    await page.getByRole('button', { name: /ยังไม่ได้รับเงินทอน/ }).last().click();
    await page.getByRole('button', { name: 'ข้าม' }).last().click();
    await expect(page.getByText(/รอ(เงิน)?ทอน CNY 5/).last()).toBeVisible();
    const mic = await page.getByRole('button', { name: /ฟังราคา/ }).last().boundingBox();
    const bar = await page.getByRole('button', { name: 'พิมพ์ยอดเอง' }).last().boundingBox();
    expect(mic.y + mic.height).toBeLessThanOrEqual(bar.y);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)).toBe(false);
  });
}
