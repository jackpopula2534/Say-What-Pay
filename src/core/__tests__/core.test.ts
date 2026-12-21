import { CNY, CURRENCY_LIST, JPY, VND } from '../currencies';
import { amountWordsTh, fmt, fmtThb, parseAmountInput, toInputText } from '../format';
import { summarize } from '../summary';
import { parseChineseNumber, parsePrice, parsePriceFor } from '../parsePrice';
import { parseJapaneseNumber, parsePriceJa } from '../parsePriceJa';
import { parsePriceVi, parseVietnameseNumber } from '../parsePriceVi';
import { parseRateResponse, rateSourceOf, STALE_AFTER_MS } from '../rates';
import { groupPhrases, PHRASE_GROUPS, PHRASES, searchPhrases } from '../phrases';
import { checkOfflineStatus, translateThai, translatorMode } from '../translate';
import { applyPayment, breakdown, planIdeal, planPayment, totalOf } from '../planner';

const wallet = { n100: 2, n50: 1, n20: 1, n10: 2, n5: 1, c1: 4, c05: 2, c01: 0 };

test.each(CURRENCY_LIST)('$code banknote art matches the currency and face value', (currency) => {
  for (const d of currency.denominations) {
    if (d.kind === 'note') {
      expect(d.artwork).toBe(`${currency.code}-${d.value / currency.minorPerUnit}`);
    }
  }
});

describe('planner', () => {
  test('wallet total', () => expect(totalOf(wallet, CNY)).toBe(30000));

  test('68.50 จ่ายพอดีตาม brief: 50 + 10 + 5 + 1×3 + 0.5', () => {
    const [best] = planPayment(6850, wallet, CNY);
    expect(best.kind).toBe('exact');
    expect(best.pieces).toEqual({ n50: 1, n10: 1, n5: 1, c1: 3, c05: 1 });
    expect(best.change).toBe(0);
  });

  test('จ่ายด้วยแบงก์ 100 ทอน 31.50', () => {
    const single = planPayment(6850, wallet, CNY).find((o) => o.kind === 'single')!;
    expect(single.pieces).toEqual({ n100: 1 });
    expect(single.change).toBe(3150);
    expect(single.changePieces).toEqual({ n20: 1, n10: 1, c1: 1, c05: 1 });
  });

  test('ธนบัตรล้วน 50 + 20 ทอน 1.50', () => {
    const notes = planPayment(6850, wallet, CNY).find((o) => o.kind === 'notes')!;
    expect(notes.pieces).toEqual({ n50: 1, n20: 1 });
    expect(notes.change).toBe(150);
  });

  test('ไม่แนะนำเงินที่ไม่มีในกระเป๋า', () => {
    const w = { ...wallet, n50: 0 };
    for (const o of planPayment(6850, w, CNY)) {
      expect(o.pieces.n50 ?? 0).toBe(0);
      for (const id of Object.keys(o.pieces)) expect(o.pieces[id]).toBeLessThanOrEqual((w as Record<string, number>)[id]);
      expect(o.paid).toBeGreaterThanOrEqual(6850);
    }
  });

  test('จ่ายพอดีไม่ได้ → เกินน้อยที่สุด', () => {
    const [best] = planPayment(6850, { n100: 1, n50: 1, n20: 1 }, CNY);
    expect(best.kind).toBe('closest');
    expect(best.paid).toBe(7000);
  });

  test('เงินไม่พอ / ยอดไม่ถูกต้อง → ไม่มีตัวเลือก', () => {
    expect(planPayment(50000, wallet, CNY)).toEqual([]);
    expect(planPayment(0, wallet, CNY)).toEqual([]);
    expect(planPayment(NaN, wallet, CNY)).toEqual([]);
  });

  test('ยอดที่มีเศษเฟิน (68.55) ยังได้คำแนะนำแบบจ่ายเกิน', () => {
    const [best] = planPayment(6855, { ...wallet, c01: 3 }, CNY);
    expect(best.paid).toBe(6860);
  });

  test('หลังจ่ายแบงก์ 100 และรับทอน 31.50 เหลือ 231.50', () => {
    const next = applyPayment(wallet, { n100: 1 }, 3150, CNY);
    expect(totalOf(next, CNY)).toBe(23150);
    expect(next.n100).toBe(1);
    expect(next.n20).toBe(2);
  });

  test('breakdown', () => expect(breakdown(3150, CNY)).toEqual({ n20: 1, n10: 1, c1: 1, c05: 1 }));

  test('planIdeal แสดงชุดธนบัตรตัวอย่างได้แม้ไม่มีเงินในกระเป๋า', () => {
    const ideal = planIdeal(6850, CNY)!;
    expect(ideal.kind).toBe('exact');
    expect(ideal.pieces).toEqual({ n50: 1, n10: 1, n5: 1, c1: 3, c05: 1 });
    expect(ideal.paid).toBe(6850);
    expect(ideal.change).toBe(0);

    const rounded = planIdeal(6855, CNY)!;
    expect(rounded.kind).toBe('closest');
    expect(rounded.paid).toBe(6860);
    expect(planIdeal(0, CNY)).toBeNull();
  });

  test('กระเป๋าใหญ่ยังคำนวณได้เร็ว', () => {
    const big = { n100: 50, n50: 20, n20: 20, n10: 20, n5: 20, c1: 30, c05: 20, c01: 20 };
    const t = Date.now();
    const [best] = planPayment(123450, big, CNY);
    expect(best.paid).toBe(123450);
    expect(Date.now() - t).toBeLessThan(1500);
  });
});

describe('parsePrice', () => {
  test.each([
    ['一共六十八块五。', 6850],
    ['六十八块五毛', 6850],
    ['二十五块', 2500],
    ['一百二十块', 12000],
    ['一百二', 12000],
    ['两块五', 250],
    ['三十元', 3000],
    ['68.5元', 6850],
    ['十二块三毛五', 1235],
    ['一千零五十块', 105000],
    ['五毛', 50],
    ['这个三十块，一共九十块', 9000],
  ])('%s → %d', (text, amount) => expect(parsePrice(text)?.amount).toBe(amount));

  test('ความมั่นใจ', () => {
    expect(parsePrice('一共六十八块五。')!.confidence).toBeGreaterThan(0.9);
    expect(parsePrice('一共六十八块……？')!.confidence).toBeLessThan(0.8);
    expect(parsePrice('六十八')!.confidence).toBeLessThan(0.8);
    expect(parsePrice('你好')).toBeNull();
  });

  test('ตัวเลขจีน', () => {
    expect(parseChineseNumber('十')).toBe(10);
    expect(parseChineseNumber('十五')).toBe(15);
    expect(parseChineseNumber('一百零五')).toBe(105);
    expect(parseChineseNumber('三千五')).toBe(3500);
  });
});

describe('format', () => {
  test('fmt', () => {
    expect(fmt(6850, CNY)).toBe('68.50');
    expect(fmtThb(6850, CNY, 4.75)).toBe('325.38');
    expect(amountWordsTh(6850, CNY)).toBe('68 หยวน 5 เจี่ยว');
    expect(amountWordsTh(2500, CNY)).toBe('25 หยวน');
  });
  test('parseAmountInput', () => {
    expect(parseAmountInput('68.5', CNY)).toBe(6850);
    expect(parseAmountInput('1,200', CNY)).toBe(120000);
    expect(parseAmountInput('abc', CNY)).toBeNull();
    expect(parseAmountInput('0', CNY)).toBeNull();
  });
});

describe('เยน (ไม่มีทศนิยม)', () => {
  const w = { n10000: 1, n5000: 1, n1000: 3, c500: 1, c100: 4, c50: 1, c10: 3, c5: 1, c1: 2 };
  test('จ่าย 1,280 เยนพอดี', () => {
    const [best] = planPayment(1280, w, JPY);
    expect(best.kind).toBe('exact');
    expect(best.pieces).toEqual({ n1000: 1, c100: 2, c50: 1, c10: 3 });
  });
  test('จ่ายด้วยแบงก์ 5,000 ทอน 3,720', () => {
    const o = planPayment(1280, { n5000: 1 }, JPY)[0];
    expect(o.change).toBe(3720);
    expect(o.changePieces).toEqual({ n1000: 3, c500: 1, c100: 2, c10: 2 });
  });
  test('รูปแบบตัวเลข', () => {
    expect(fmt(1280, JPY)).toBe('1,280');
    expect(toInputText(1280, JPY)).toBe('1280');
    expect(toInputText(6850, CNY)).toBe('68.50');
    expect(amountWordsTh(1280, JPY)).toBe('1,280 เยน');
    expect(parseAmountInput('1280', JPY)).toBe(1280);
    expect(parseAmountInput('12.5', JPY)).toBeNull();
    expect(parseAmountInput('0', CNY, true)).toBe(0);
  });
});

describe('summarize', () => {
  const at = (d: number, h = 12) => new Date(2026, 11, d, h).getTime();
  const base = { paid: 0, changeExpected: 0, changeReceived: 0 };
  const history = [
    { ...base, id: 'a', at: at(18), currency: 'CNY', amount: 6850, rate: 4.75, category: 'food' as const },
    { ...base, id: 'b', at: at(18, 15), currency: 'CNY', amount: 12000, rate: 4.75, category: 'shopping' as const },
    { ...base, id: 'c', at: at(17), currency: 'CNY', amount: 400, rate: 5, category: 'transport' as const },
    { ...base, id: 'd', at: at(17), currency: 'JPY', amount: 1000, rate: 0.22, category: 'food' as const },
  ];
  test('รวมหลายสกุลเงินเป็นบาทตามอัตราวันที่จ่าย', () => {
    const s = summarize(history);
    expect(s.count).toBe(4);
    expect(s.totalThb).toBeCloseTo(325.375 + 570 + 20 + 220, 5);
    expect(s.byDay.map((d) => d.day)).toEqual(['2026-12-17', '2026-12-18']);
    expect(s.byDay[0].thb).toBeCloseTo(240, 5);
    expect(s.byCategory[0].category).toBe('shopping');
    expect(s.byCategory.reduce((a, c) => a + c.share, 0)).toBeCloseTo(1, 5);
    expect(s.byCurrency.find((c) => c.code === 'CNY')!.amount).toBe(19250);
    expect(s.avgPerDayThb).toBeCloseTo(s.totalThb / 2, 5);
  });
  test('ประวัติว่าง', () => expect(summarize([]).totalThb).toBe(0));
});

describe('ข้อความจากระบบรู้จำเสียงจริง (จีน: ตัวเลขอารบิกปนตัวจีน)', () => {
  test.each([
    ['一共68.5元', 6850],
    ['68块5', 6850],
    ['一共六十八块五毛钱', 6850],
    ['总共 120 块', 12000],
    ['三十五块钱', 3500],
  ])('%s → %d', (text, amount) => expect(parsePrice(text)?.amount).toBe(amount));
});

describe('parsePriceJa', () => {
  test.each([
    ['全部で1,280円になります。', 1280],
    ['三百五十円です。', 350],
    ['2万5千円です。', 25000],
    ['千二百八十円', 1280],
    ['１２８０円', 1280],
    ['一万円', 10000],
    ['3万円', 30000],
    ['これは500円、合計で1500円です', 1500],
    ['百十円', 110],
  ])('%s → %d', (text, amount) => expect(parsePriceJa(text)?.amount).toBe(amount));

  test('ความมั่นใจและกรณีไม่พบราคา', () => {
    expect(parsePriceJa('1280円です')!.confidence).toBeGreaterThan(0.9);
    expect(parsePriceJa('千二百……円？')!.confidence).toBeLessThan(0.8);
    expect(parsePriceJa('1280')!.confidence).toBeLessThan(0.8);
    expect(parsePriceJa('（聞き取れません）')).toBeNull();
    expect(parseJapaneseNumber('二万三千四百五十六')).toBe(23456);
  });

  test('เลือกตัวแปลตามภาษา', () => {
    expect(parsePriceFor('ja-JP', '350円')!.amount).toBe(350);
    expect(parsePriceFor('zh-CN', '二十五块')!.amount).toBe(2500);
    expect(parsePriceFor('vi-VN', 'Tổng cộng 65.000 đồng')!.amount).toBe(65000);
  });
});

describe('ดองเวียดนาม (VND)', () => {
  const w = { n500000: 1, n200000: 1, n100000: 2, n50000: 2, n20000: 2, n10000: 2, n5000: 2, n2000: 2, n1000: 1 };
  test('จ่าย 65,000 ดองพอดี: 50,000 + 10,000 + 5,000', () => {
    const [best] = planPayment(65000, w, VND);
    expect(best.kind).toBe('exact');
    expect(best.pieces).toEqual({ n50000: 1, n10000: 1, n5000: 1 });
    expect(best.change).toBe(0);
  });
  test('จ่ายด้วยแบงก์ 200,000 ทอน 135,000', () => {
    const o = planPayment(65000, { n200000: 1 }, VND)[0];
    expect(o.change).toBe(135000);
    expect(o.changePieces).toEqual({ n100000: 1, n20000: 1, n10000: 1, n5000: 1 });
  });
  test('รูปแบบตัวเลขดอง', () => {
    expect(fmt(65000, VND)).toBe('65,000');
    expect(amountWordsTh(65000, VND)).toBe('65,000 ดอง');
    expect(fmtThb(100000, VND, 0.0013)).toBe('130.00');
    expect(parseAmountInput('65,000', VND)).toBe(65000);
    expect(parseAmountInput('65.5', VND)).toBeNull();
  });
  test.each([
    ['Tổng cộng 65.000 đồng.', 65000],
    ['120,000đ', 120000],
    ['50k', 50000],
    ['35 nghìn', 35000],
    ['năm mươi nghìn đồng', 50000],
    ['một trăm hai mươi ngàn', 120000],
    ['ba mươi lăm nghìn', 35000],
    ['một triệu hai', 1200000],
    ['hai trăm rưỡi nghìn', 250000],
  ])('parsePriceVi %s → %d', (text, amount) => expect(parsePriceVi(text)?.amount).toBe(amount));

  test('parseVietnameseNumber และกรณีไม่พบราคา', () => {
    expect(parseVietnameseNumber('một trăm năm mươi nghìn')).toBe(150000);
    expect(parsePriceVi('(Không nghe rõ)')).toBeNull();
  });
});

describe('rates', () => {
  test('อ่านผลลัพธ์จาก API', () => {
    expect(parseRateResponse({ base: 'CNY', quote: 'THB', date: '2026-12-18', rate: 4.61 }, 1000)).toEqual({ rate: 4.61, fetchedAt: 1000, asOf: '2026-12-18' });
    expect(parseRateResponse({ rate: '0.2134' }, 5)!.rate).toBeCloseTo(0.2134);
    expect(parseRateResponse({ rate: 0 }, 5)).toBeNull();
    expect(parseRateResponse({ message: 'not found' }, 5)).toBeNull();
    expect(parseRateResponse(null, 5)).toBeNull();
  });
  test('ที่มาของอัตรา', () => {
    const live = { rate: 4.6, fetchedAt: 1000 };
    expect(rateSourceOf('mine', live, 2000)).toBe('mine');
    expect(rateSourceOf('auto', undefined, 2000)).toBe('sample');
    expect(rateSourceOf('auto', live, 2000)).toBe('live');
    expect(rateSourceOf('auto', live, 1000 + STALE_AFTER_MS + 1)).toBe('stale');
  });
});

describe('phrases', () => {
  test.each(['zh-CN', 'ja-JP', 'vi-VN'])('ภาษา %s มีครบทุกกลุ่มและ id ไม่ซ้ำ', (lang) => {
    const list = PHRASES[lang];
    expect(new Set(list.map((p) => p.id)).size).toBe(list.length);
    expect(list.every((p) => p.readingTh.trim().length > 0)).toBe(true);
    expect(list.some((p) => p.id === 'again')).toBe(true);
    expect(list.some((p) => p.id === 'write')).toBe(true);

    const allSections = groupPhrases(list, 'all');
    expect(allSections.map((s) => s.group.id)).toEqual(PHRASE_GROUPS.map((g) => g.id));
    expect(allSections.reduce((sum, s) => sum + s.items.length, 0)).toBe(list.length);

    const foodOnly = groupPhrases(list, 'food');
    expect(foodOnly).toHaveLength(1);
    expect(foodOnly[0].group.id).toBe('food');
    expect(foodOnly[0].items.every((p) => p.group === 'food')).toBe(true);
  });

  test('ค้นหาคำศัพท์ใกล้เคียงจากภาษาไทย คำอ่านไทย และเจตนาที่พูด', () => {
    const zh = PHRASES['zh-CN'];
    const ja = PHRASES['ja-JP'];

    expect(searchPhrases(zh, 'สวัสดี')[0].phrase.id).toBe('hello');
    expect(searchPhrases(zh, 'หนีฮ่าว')[0].phrase.id).toBe('hello');
    expect(searchPhrases(ja, 'คอนนิจิวะ')[0].phrase.id).toBe('hello');
    expect(searchPhrases(PHRASES['vi-VN'], 'ซินจ่าว')[0].phrase.id).toBe('hello');

    const askPrice = searchPhrases(zh, 'ถามราคา').map((r) => r.phrase.id);
    expect(askPrice[0]).toBe('total');
    expect(askPrice).toContain('write');

    expect(searchPhrases(zh, 'เช็คบิล')[0].phrase.id).toBe('bill');
    expect(searchPhrases(zh, 'ไม่เผ็ด')[0].phrase.id).toBe('no_spicy');
    expect(searchPhrases(zh, 'เข้าห้องน้ำ')[0].phrase.id).toBe('restroom');
    expect(searchPhrases(zh, '   ')).toEqual([]);
  });
});

describe('translateThai (offline)', () => {
  test('ตรงกับประโยคสำเร็จรูป → คืนค่าทันทีพร้อมคำอ่านไทยโดยไม่ต้องเรียก native', async () => {
    const out = await translateThai('สวัสดี', 'zh-CN', null);
    expect(out.ok).toBe(true);
    if (out.ok) {
      expect(out.result.source).toBe('preset');
      expect(out.result.translated).toBe('你好。');
      expect(out.result.readingTh).toBe('หนี-ฮ่าว');
    }
  });

  test('ประโยคอิสระ → เรียก native offline translator', async () => {
    const fakeNative = {
      getStatus: async () => 'installed' as const,
      translate: async (text: string, src: string, dst: string) => `${src}->${dst}:${text}`,
    };
    expect(translatorMode(fakeNative)).toBe('device');
    expect(await checkOfflineStatus('ja-JP', fakeNative)).toBe('installed');

    const out = await translateThai('ไม่ใส่ผักชีนะครับ', 'ja-JP', fakeNative);
    expect(out.ok).toBe(true);
    if (out.ok) {
      expect(out.result.source).toBe('offline-device');
      expect(out.result.translated).toBe('th->ja-JP:ไม่ใส่ผักชีนะครับ');
    }
  });

  test('ไม่มี native module และไม่ตรง preset → คืน unavailable อย่างปลอดภัย', async () => {
    expect(translatorMode(null)).toBe('unavailable');
    expect(await checkOfflineStatus('vi-VN', null)).toBe('unavailable');
    expect(await translateThai('ขอช้อนส้อมเพิ่มสองชุด', 'vi-VN', null)).toEqual({ ok: false, error: 'unavailable' });
    expect(await translateThai('   ', 'zh-CN', null)).toEqual({ ok: false, error: 'empty' });
  });
});
