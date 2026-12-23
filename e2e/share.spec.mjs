import { expect, open, test } from './fixtures.mjs';

const TEMPLATES = ['โปสต์การ์ด', 'กลาส', 'บัตรโดยสาร', 'ไนต์โกลด์', 'วัยรุ่น', 'มีคลาส', 'เท่ทันสมัย', 'ธรรมชาติ', 'โพลารอยด์', 'โมเสก', 'ฟิล์ม', 'ซุ้มโค้ง', 'เอเวอร์กรีน', 'การ์ดหิมะ', 'ของขวัญ', 'เคานต์ดาวน์', 'นีออน', 'ความทรงจำ'];
const ready = (page) => page.getByRole('radio', { name: /^แม่แบบ โปสต์การ์ด ใช้/ });
const tab = (page, name) => page.getByRole('tab', { name, exact: true });
const pick = (page, name) => page.getByRole('radio', { name: new RegExp(`^แม่แบบ ${name} ใช้`) });
const status = (page) => page.getByText(/กำลังแก้|แตะส่วนในรูป|แตะสติกเกอร์/).first();

test('แต่งรูป: เลือกแม่แบบได้ครบ 18 แบบโดยไม่มีข้อผิดพลาด', async ({ page, problems }) => {
  test.slow();
  await open(page, '/share?trip=t1', ready);
  for (const name of TEMPLATES) {
    await pick(page, name).scrollIntoViewIfNeeded();
    await pick(page, name).click();
    await expect(pick(page, name)).toHaveAttribute('aria-checked', 'true');
  }
  expect(problems).toEqual([]);
});

test('แต่งรูป: ส่วนสรุปท้ายรูปเปิดเป็นค่าเริ่มต้น ปิดแล้วรูปสั้นลง และเลือกรูปแบบได้ทุกแม่แบบ', async ({ page }) => {
  await open(page, '/share?trip=t1', ready);
  await page.getByRole('radio', { name: 'เทศกาล' }).click();
  await pick(page, 'เอเวอร์กรีน').click();
  await expect(page.getByText('สรุปค่าใช้จ่าย').first()).toBeVisible();
  await tab(page, 'ขนาด').click();
  const long = await page.getByText(/รูปที่แชร์ 1080 × \d+/).innerText();
  expect(Number(long.match(/× (\d+)/)[1])).toBeGreaterThan(1920);
  await tab(page, 'สรุป').click();
  for (const style of ['รายการ', 'ฟอง', 'แถบสี']) await expect(page.getByRole('radio', { name: style, exact: true })).toBeEnabled();
  await page.getByRole('switch', { name: /ต่อสรุปท้ายรูป/ }).click();
  await tab(page, 'ขนาด').click();
  await expect(page.getByText('รูปที่แชร์ 1080 × 1920 พิกเซล')).toBeVisible();
});

test('แต่งรูป: แม่แบบเทศกาลใช้ได้ทั้ง 3 ขนาด', async ({ page, problems }) => {
  await open(page, '/share?trip=t1', ready);
  await tab(page, 'สรุป').click();
  await page.getByRole('switch', { name: /ต่อสรุปท้ายรูป/ }).click();
  await tab(page, 'แม่แบบ').click();
  await pick(page, 'นีออน').scrollIntoViewIfNeeded();
  await pick(page, 'นีออน').click();
  await tab(page, 'ขนาด').click();
  for (const [name, size] of [['โพสต์ 4:5', '1080 × 1350'], ['จัตุรัส 1:1', '1080 × 1080'], ['สตอรี่ 9:16', '1080 × 1920']]) {
    await page.getByRole('radio', { name }).click();
    await expect(page.getByText(`รูปที่แชร์ ${size} พิกเซล`)).toBeVisible();
  }
  expect(problems).toEqual([]);
});

test('แต่งรูป: วางสติกเกอร์ ลากย้าย แล้วลบ', async ({ page }) => {
  await open(page, '/share?trip=t1', ready);
  await tab(page, 'สติกเกอร์').click();
  await page.getByRole('button', { name: 'วางสติกเกอร์ กล่องของขวัญ' }).click();
  const handle = page.getByRole('button', { name: 'สติกเกอร์ กล่องของขวัญ ลากเพื่อย้าย' });
  const a = await handle.boundingBox();
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(a.x + a.width / 2 + 30, a.y + a.height / 2 - 60, { steps: 6 });
  await page.mouse.up();
  const b = await handle.boundingBox();
  expect(Math.round(b.x - a.x)).toBe(30);
  expect(Math.round(b.y - a.y)).toBe(-60);
  await page.getByRole('button', { name: 'ลบ', exact: true }).click();
  await expect(handle).toHaveCount(0);
});

test('แต่งรูป: แตะส่วนในรูปตัวอย่างแล้วไปแท็บของส่วนนั้น และข้อความแชร์ขึ้นในรูป', async ({ page }) => {
  await open(page, '/share?trip=t1', ready);
  await page.getByText(/^THB 4,127/).first().click();
  await expect(status(page)).toHaveText('กำลังแก้: ส่วนสรุป');
  await tab(page, 'ข้อความ').click();
  await page.getByLabel('ข้อความแชร์').fill('ทริปนี้คุ้มมาก');
  await expect(page.getByText('“ทริปนี้คุ้มมาก”')).toBeVisible();
});
