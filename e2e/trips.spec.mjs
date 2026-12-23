import { expect, open, overflowsX, saved, TABLETS, test } from './fixtures.mjs';

const overview = (page) => page.getByRole('tab', { name: 'ภาพรวม' });

test('แท็บทริป: จบทริปแล้วเลิกทำได้ ทริปหลักกลับเป็นค่าเดิม', async ({ page }) => {
  await open(page, '/history', overview);
  await page.getByRole('button', { name: 'จบทริป', exact: true }).click();
  let data = await saved(page);
  expect(data.trips.find((t) => t.id === 't1').endedAt).toBeTruthy();
  expect(data.mainTripId).toBe('t2');
  await page.getByRole('button', { name: 'เลิกทำการจบทริป' }).click();
  await expect(page.getByRole('button', { name: 'เลิกทำการจบทริป' })).toHaveCount(0);
  data = await saved(page);
  expect(data.trips.find((t) => t.id === 't1').endedAt).toBeFalsy();
  expect(data.mainTripId).toBe('t1');
});

test('แท็บทริป: สลับไปทริปที่จบแล้ว ซ่อน แล้วเลิกทำ', async ({ page }) => {
  await open(page, '/history', overview);
  await page.getByRole('button', { name: /แตะเพื่อเปลี่ยนทริป/ }).click();
  await page.getByRole('radio', { name: /ทริปโอซาก้า/ }).click();
  await page.getByRole('button', { name: 'ตัวเลือกเพิ่มเติมของทริป' }).first().click();
  await page.getByRole('button', { name: /^ซ่อนทริป/ }).click();
  expect((await saved(page)).trips.find((t) => t.id === 't3').hiddenAt).toBeTruthy();
  await page.getByRole('button', { name: 'เลิกทำการซ่อนทริป' }).click();
  await expect(page.getByRole('button', { name: 'เลิกทำการซ่อนทริป' })).toHaveCount(0);
  expect((await saved(page)).trips.find((t) => t.id === 't3').hiddenAt).toBeFalsy();
});

test('จัดการทริป: ซ่อน → หน้าทริปที่ซ่อน → ลบถาวรพร้อมรายจ่าย (ต้องติ๊กยืนยันก่อน)', async ({ page }) => {
  await open(page, '/trips', (p) => p.getByRole('button', { name: 'สร้างทริปใหม่' }));
  await page.getByRole('button', { name: /^ทริปโอซาก้า/ }).click();
  await page.getByRole('button', { name: 'ซ่อน', exact: true }).click();
  await page.getByRole('button', { name: /ทริปที่ซ่อน 1 ทริป/ }).click();
  await page.getByRole('button', { name: 'ลบถาวร', exact: true }).first().click();
  const confirm = page.getByRole('button', { name: 'ลบถาวร', exact: true }).last();
  await expect(confirm).toBeDisabled();
  await page.getByRole('button', { name: /ลบทริปพร้อมรายจ่ายทั้งหมด/ }).click();
  await page.getByRole('checkbox').click();
  await confirm.click();
  await expect(page.getByText('ไม่มีทริปที่ซ่อนอยู่')).toBeVisible();
  const data = await saved(page);
  expect(data.trips.map((t) => t.id)).toEqual(['t1', 't2']);
  expect(data.history.map((h) => h.id)).toEqual(['e1', 'e2', 'e3', 'e4', 'e5', 'e7']);
});

test('สร้างทริป: สกุลเงินตั้งต้นตามหน้าหลัก ค้นหาและเปลี่ยนได้ ทริปใหม่เป็นทริปหลัก', async ({ page }) => {
  await open(page, '/trip-new', (p) => p.getByLabel('ชื่อทริป'));
  await expect(page.getByRole('button', { name: /สกุลเงินของทริป จีน CNY/ })).toBeVisible();
  await page.getByRole('button', { name: /สกุลเงินของทริป/ }).click();
  await page.getByLabel('ค้นหาประเทศหรือสกุลเงิน').fill('เยน');
  await expect(page.getByRole('radio', { name: /จีน/ })).toHaveCount(0);
  await page.getByRole('radio', { name: /ญี่ปุ่น/ }).click();
  await page.getByRole('button', { name: 'ใช้ JPY เป็นสกุลเงินของทริป' }).click();
  await page.getByLabel('ชื่อทริป').fill('ทริปโตเกียว');
  await page.getByRole('button', { name: 'สร้างทริปและเริ่มเลย' }).click();
  await expect.poll(async () => (await saved(page)).trips[0].name).toBe('ทริปโตเกียว');
  const data = await saved(page);
  expect(data.trips[0].currency).toBe('JPY');
  expect(data.mainTripId).toBe(data.trips[0].id);
});

for (const [width, height] of TABLETS) {
  test(`แท็บทริป ${width}×${height}: ปุ่มในแถบล่างอยู่ในจอครบ`, async ({ page, problems }) => {
    await page.setViewportSize({ width, height });
    await open(page, '/history', (p) => p.getByRole('button', { name: 'จบทริป', exact: true }));
    for (const name of ['แชร์ทริป', 'จบทริป']) {
      const box = await page.getByRole('button', { name, exact: true }).boundingBox();
      expect(box.x + box.width, `ปุ่ม ${name}`).toBeLessThanOrEqual(width);
      expect(box.y + box.height).toBeLessThanOrEqual(height);
    }
    expect(await overflowsX(page)).toBe(false);
    expect(problems).toEqual([]);
  });
}
