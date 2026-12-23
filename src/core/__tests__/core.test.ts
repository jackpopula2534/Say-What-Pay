import { CNY, CURRENCY_LIST, JPY, VND } from '../currencies';
import { amountWordsTh, fmt, fmtThb, parseAmountInput, toInputText } from '../format';
import { summarize } from '../summary';
import { parseChineseNumber, parsePrice, parsePriceFor } from '../parsePrice';
import { parseJapaneseNumber, parsePriceJa } from '../parsePriceJa';
import { parsePriceVi, parseVietnameseNumber } from '../parsePriceVi';
import { parseRateResponse, rateSourceOf, STALE_AFTER_MS } from '../rates';
import { groupPhrases, PHRASE_GROUPS, PHRASES, searchPhrases } from '../phrases';
import { checkOfflineStatus, translateThai, translatorMode } from '../translate';
import { applyPayment, applyPaymentPieces, breakdown, changeDiff, changePiecesOf, mergeCounts, pendingChangeTotal, planIdeal, planPayment, replaceChange, totalOf } from '../planner';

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
  test.each(['zh-CN', 'ja-JP', 'ko-KR', 'vi-VN'])('ภาษา %s มีครบทุกกลุ่มและ id ไม่ซ้ำ', (lang) => {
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

import { addTag, completeTag, entryTitle, matchesQuery, MAX_TAGS, normalizeTag, suggestTags, tagStats } from '../tags';
import { activeTrips, budgetUsed, entriesOfTrip, NO_TRIP, recentPlaces, resolveMainTrip, tripDayNumber, tripDays } from '../trips';
import { CATEGORIES, CATEGORY_LABEL } from '../categories';
import type { HistoryEntry, Trip } from '../types';

const entry = (over: Partial<HistoryEntry>): HistoryEntry => ({ id: 'x', at: 0, currency: 'CNY', amount: 1000, paid: 1000, changeExpected: 0, changeReceived: 0, rate: 5, category: 'food', ...over });
const day = (d: number, h = 12) => new Date(2026, 11, d, h).getTime();
const trip = (over: Partial<Trip>): Trip => ({ id: 't1', name: 'ทริปเซี่ยงไฮ้', currency: 'CNY', startAt: day(20), createdAt: day(19), ...over });

describe('หมวดค่าใช้จ่าย', () => {
  test('มี 5 หมวด รวมที่พัก และมีชื่อครบทุกหมวด', () => {
    expect(CATEGORIES).toEqual(['food', 'transport', 'lodging', 'shopping', 'other']);
    for (const c of CATEGORIES) expect(CATEGORY_LABEL[c]).toBeTruthy();
    expect(CATEGORY_LABEL.lodging).toBe('ที่พัก');
  });
});

describe('แท็ก', () => {
  test('normalizeTag ตัด # @ ช่องว่าง และจำกัด 20 ตัวอักษร', () => {
    expect(normalizeTag('  #ของฝาก ')).toBe('ของฝาก');
    expect(normalizeTag('@ชา   เขียว')).toBe('ชา เขียว');
    expect(normalizeTag('a'.repeat(30))).toHaveLength(20);
  });
  test('addTag ไม่ซ้ำ ไม่รับค่าว่าง และไม่เกินจำนวนสูงสุด', () => {
    expect(addTag(['ชา'], 'ชา')).toEqual(['ชา']);
    expect(addTag(['Tea'], 'tea')).toEqual(['Tea']);
    expect(addTag(['ชา'], '   ')).toEqual(['ชา']);
    expect(addTag(['ชา'], 'ขนม')).toEqual(['ชา', 'ขนม']);
    const full = Array.from({ length: MAX_TAGS }, (_, i) => `t${i}`);
    expect(addTag(full, 'ใหม่')).toBe(full);
  });
  const hist = [
    entry({ id: 'a', at: 3, tags: ['ของฝาก', 'ชา'], note: 'ร้านชาหน้าปากซอย', place: { name: 'ถนนหนานจิง' } }),
    entry({ id: 'b', at: 2, tags: ['ของฝาก'] }),
    entry({ id: 'c', at: 1, tags: ['กาแฟ'] }),
  ];
  test('tagStats เรียงตามใช้บ่อย', () => {
    expect(tagStats(hist).map((s) => [s.tag, s.count])).toEqual([['ของฝาก', 2], ['ชา', 1], ['กาแฟ', 1]]);
  });
  test('suggestTags เอาตามหมวดก่อน ไม่รวมที่เลือกแล้ว และไม่ซ้ำ', () => {
    const s = suggestTags('shopping', ['ของฝาก'], hist, 20);
    expect(s[0]).toBe('เสื้อผ้า');
    expect(s).not.toContain('ของฝาก');
    expect(s).toContain('กาแฟ');
    expect(new Set(s).size).toBe(s.length);
  });
  test('completeTag หาแท็กที่มีคำที่พิมพ์ ทั้งจากประวัติและแท็กแนะนำ', () => {
    expect(completeTag('กา', 'food', [], hist).map((s) => s.tag)).toEqual(['กาแฟ']);
    expect(completeTag('กา', 'food', ['กาแฟ'], hist)).toEqual([]);
    expect(completeTag('มื้อ', 'food', [], []).map((s) => s.tag)).toContain('มื้อเช้า');
    expect(completeTag('', 'food', [], hist)).toEqual([]);
  });
  test('matchesQuery ค้นจากแท็ก โน้ต และสถานที่', () => {
    expect(matchesQuery(hist[0], 'หนานจิง')).toBe(true);
    expect(matchesQuery(hist[0], 'ปากซอย')).toBe(true);
    expect(matchesQuery(hist[0], 'ชา')).toBe(true);
    expect(matchesQuery(hist[1], 'ชา')).toBe(false);
    expect(matchesQuery(hist[1], '  ')).toBe(true);
  });
  test('entryTitle ใช้โน้ต แล้วสถานที่ แล้วชื่อหมวด', () => {
    expect(entryTitle(hist[0], 'อาหาร')).toBe('ร้านชาหน้าปากซอย');
    expect(entryTitle(entry({ place: { name: 'เดอะบันด์' } }), 'อาหาร')).toBe('เดอะบันด์');
    expect(entryTitle(entry({ note: '  ' }), 'อาหาร')).toBe('อาหาร');
  });
});

describe('ทริป', () => {
  const trips = [trip({}), trip({ id: 't2', name: 'งานแฟร์' }), trip({ id: 't3', name: 'โอซาก้า', endedAt: day(1) })];
  test('activeTrips ไม่รวมทริปที่จบแล้ว', () => {
    expect(activeTrips(trips).map((t) => t.id)).toEqual(['t1', 't2']);
  });
  test('resolveMainTrip คืน null ถ้าทริปหลักจบแล้วหรือไม่มีอยู่', () => {
    expect(resolveMainTrip(trips, 't2')?.name).toBe('งานแฟร์');
    expect(resolveMainTrip(trips, 't3')).toBeNull();
    expect(resolveMainTrip(trips, 'zzz')).toBeNull();
    expect(resolveMainTrip(trips, null)).toBeNull();
  });
  test('entriesOfTrip แยกรายการตามทริป และรายการที่ยังไม่จัดทริป (รวมทริปที่หาไม่เจอ)', () => {
    const hist = [entry({ id: 'a', tripId: 't1' }), entry({ id: 'b', tripId: 't2' }), entry({ id: 'c' }), entry({ id: 'd', tripId: 'deleted' })];
    expect(entriesOfTrip(hist, 't1', trips).map((h) => h.id)).toEqual(['a']);
    expect(entriesOfTrip(hist, NO_TRIP, trips).map((h) => h.id)).toEqual(['c', 'd']);
  });
  test('tripDays และ tripDayNumber', () => {
    const t = trip({ endAt: day(24) });
    expect(tripDays(t, day(22))).toBe(5);
    expect(tripDayNumber(t, day(20, 1))).toBe(1);
    expect(tripDayNumber(t, day(22, 23))).toBe(3);
    expect(tripDayNumber(t, day(19))).toBeNull();
    expect(tripDayNumber(t, day(25))).toBeNull();
    expect(tripDays(trip({}), day(22))).toBe(3);
    expect(tripDayNumber(trip({}), day(30))).toBe(11);
  });
  test('budgetUsed', () => {
    expect(budgetUsed(trip({ budgetThb: 10000 }), 4127.44)).toBeCloseTo(0.412744);
    expect(budgetUsed(trip({}), 100)).toBeNull();
    expect(budgetUsed(trip({ budgetThb: 1000 }), 1500)).toBe(1.5);
  });
  test('recentPlaces เรียงจากล่าสุด ไม่ซ้ำ', () => {
    const hist = [entry({ at: 1, place: { name: 'A' } }), entry({ at: 3, place: { name: 'B' } }), entry({ at: 2, place: { name: 'A' } }), entry({ at: 4 })];
    expect(recentPlaces(hist).map((p) => p.name)).toEqual(['B', 'A']);
  });
});

import { keypadPress } from '../keypad';

describe('แป้นตัวเลข', () => {
  const type = (keys: string[], decimals: number) => keys.reduce((v, k) => keypadPress(v, k, decimals), '');
  test('พิมพ์ยอดมีทศนิยม และจำกัดจำนวนหลักทศนิยม', () => {
    expect(type(['2', '5', '0'], 2)).toBe('250');
    expect(type(['6', '8', '.', '5', '0', '9'], 2)).toBe('68.50');
    expect(type(['.', '5'], 2)).toBe('0.5');
    expect(type(['1', '.', '.', '2'], 2)).toBe('1.2');
  });
  test('สกุลเงินไม่มีทศนิยมกดจุดไม่ได้ และไม่มีศูนย์นำหน้า', () => {
    expect(type(['1', '2', '.', '0', '0'], 0)).toBe('1200');
    expect(type(['0', '0', '7'], 0)).toBe('7');
  });
  test('ลบทีละตัว และจำกัดความยาว', () => {
    expect(keypadPress('68.5', 'del', 2)).toBe('68.');
    expect(keypadPress('', 'del', 2)).toBe('');
    expect(type(Array(12).fill('9'), 0)).toBe('999999999');
  });
});

import { FONT_IDS, FONT_SETS, fontFamily } from '../shareFonts';

describe('ฟอนต์ของรูปแชร์', () => {
  test('ข้อความทั่วไปใช้ฟอนต์ body และหัวข้อใช้ฟอนต์ title', () => {
    expect(fontFamily('prompt', 800, false, 'THB 4,127.44')).toBe('Prompt_800ExtraBold');
    expect(fontFamily('charm', 400, false, 'ทริปเซี่ยงไฮ้')).toBe('Sarabun_400Regular');
    expect(fontFamily('charm', 700, true, 'Shanghai')).toBe('Charm_700Bold');
  });
  test('หัวข้อภาษาอังกฤษล้วนใช้ Playfair แต่มีอักษรไทยใช้ Trirong (Playfair ไม่มีอักษรไทย)', () => {
    expect(fontFamily('trirong', 500, true, 'Shanghai')).toBe('PlayfairDisplay_500Medium');
    expect(fontFamily('trirong', 500, true, 'ทริปเซี่ยงไฮ้')).toBe('Trirong_500Medium');
    expect(fontFamily('trirong', 500, true, 'THB 4,127.44')).toBe('PlayfairDisplay_500Medium');
  });
  test('ทุกชุดฟอนต์มีครบทุกน้ำหนัก', () => {
    for (const id of FONT_IDS) for (const w of [400, 500, 600, 700, 800] as const) {
      expect(FONT_SETS[id].body[w]).toBeTruthy();
      expect(FONT_SETS[id].title[w]).toBeTruthy();
    }
  });
});

import { pendingPlaceEntries } from '../places';

describe('สถานที่ที่รอเติมชื่อ', () => {
  test('เลือกเฉพาะรายการที่มีพิกัดและยัง pending เรียงใหม่สุดก่อน และจำกัดจำนวน', () => {
    const hist = [
      entry({ id: 'a', at: 1, place: { name: 'พิกัด 1, 2', lat: 1, lng: 2, pending: true } }),
      entry({ id: 'b', at: 3, place: { name: 'ถนนหนานจิง', lat: 1, lng: 2 } }),
      entry({ id: 'c', at: 2, place: { name: 'พิกัด 3, 4', lat: 3, lng: 4, pending: true } }),
      entry({ id: 'd', at: 4, place: { name: 'พิมพ์เอง', pending: true } }),
      entry({ id: 'e', at: 5 }),
    ];
    expect(pendingPlaceEntries(hist).map((h) => h.id)).toEqual(['c', 'a']);
    expect(pendingPlaceEntries(hist, 1).map((h) => h.id)).toEqual(['c']);
  });
});

import { currencySections, matchesCurrency, recentCurrencyCodes } from '../currencyPick';
import { addSticker, defaultStickers, HOLIDAY_IDS, isHolidaySeason, MAX_STICKER, MAX_STICKERS, MIN_STICKER, moveSticker, resizeSticker, rotateSticker, STICKER_KEYS, STICKER_NAME } from '../holiday';
import { activeTrips as activeTrips2, dateRangeEn, deleteTripIn, hiddenTrips, hideTripIn, resolveMainTrip as resolveMain2, unhideTripIn, visibleTrips } from '../trips';
import type { Trip as Trip2 } from '../types';

const trip2 = (p: Partial<Trip2> & { id: string }): Trip2 => ({ name: p.id, currency: 'CNY', startAt: 0, createdAt: 0, ...p });

describe('ซ่อนและลบทริป', () => {
  const trips = [trip2({ id: 'a' }), trip2({ id: 'b' }), trip2({ id: 'c', endedAt: 5 })];
  test('ทริปที่ซ่อนไม่อยู่ในรายการ ตัวเลือก และเป็นทริปหลักไม่ได้', () => {
    const r = hideTripIn(trips, 'b', 'a', 10);
    expect(visibleTrips(r.trips).map((t) => t.id)).toEqual(['b', 'c']);
    expect(hiddenTrips(r.trips).map((t) => t.id)).toEqual(['a']);
    expect(activeTrips2(r.trips).map((t) => t.id)).toEqual(['b']);
    expect(r.mainTripId).toBe('b');
    expect(resolveMain2(r.trips, 'a')).toBeNull();
  });
  test('ซ่อนทริปหลัก: ทริปหลักย้ายไปทริปที่กำลังเดินทางอีกทริป ถ้าไม่มีจะไม่มีทริปหลัก', () => {
    expect(hideTripIn(trips, 'a', 'a', 10).mainTripId).toBe('b');
    const one = [trip2({ id: 'a' }), trip2({ id: 'c', endedAt: 5 })];
    expect(hideTripIn(one, 'a', 'a', 10).mainTripId).toBeNull();
  });
  test('แสดงอีกครั้ง: กลับมาเป็นทริปหลักเฉพาะเมื่อไม่มีทริปหลักและทริปยังเดินทางอยู่', () => {
    const hidden = hideTripIn([trip2({ id: 'a' })], 'a', 'a', 10);
    expect(unhideTripIn(hidden.trips, hidden.mainTripId, 'a').mainTripId).toBe('a');
    const two = hideTripIn(trips, 'a', 'a', 10);
    expect(unhideTripIn(two.trips, two.mainTripId, 'a').mainTripId).toBe('b');
    const ended = hideTripIn([trip2({ id: 'c', endedAt: 5 })], null, 'c', 10);
    expect(unhideTripIn(ended.trips, null, 'c').mainTripId).toBeNull();
    expect(unhideTripIn(ended.trips, null, 'c').trips[0].hiddenAt).toBeUndefined();
  });
  test('ลบเฉพาะทริป: รายจ่ายยังอยู่ครบและย้ายไปยังไม่จัดทริป', () => {
    const hist = [entry({ id: '1', tripId: 'a' }), entry({ id: '2', tripId: 'b' }), entry({ id: '3' })];
    const r = deleteTripIn(trips, hist, 'a', 'a', false);
    expect(r.trips.map((t) => t.id)).toEqual(['b', 'c']);
    expect(r.history.map((h) => [h.id, h.tripId])).toEqual([['1', undefined], ['2', 'b'], ['3', undefined]]);
    expect(r.removed).toEqual([]);
    expect(r.mainTripId).toBe('b');
  });
  test('ลบทริปพร้อมรายจ่าย: ลบเฉพาะรายจ่ายของทริปนั้น และคืนรายการที่ถูกลบ', () => {
    const hist = [entry({ id: '1', tripId: 'a' }), entry({ id: '2', tripId: 'b' }), entry({ id: '3' })];
    const r = deleteTripIn(trips, hist, 'b', 'a', true);
    expect(r.history.map((h) => h.id)).toEqual(['2', '3']);
    expect(r.removed.map((h) => h.id)).toEqual(['1']);
    expect(r.mainTripId).toBe('b');
  });
});

describe('ตัวเลือกสกุลเงินของทริป', () => {
  test('สกุลเงินของหน้าหลักขึ้นก่อน ตามด้วยที่ใช้ล่าสุด แล้วที่เหลือเรียงตามชื่อ ไม่ซ้ำกัน', () => {
    const s = currencySections(CURRENCY_LIST, 'CNY', ['JPY', 'VND']);
    expect(s.home?.code).toBe('CNY');
    expect(s.recent.map((c) => c.code)).toEqual(['JPY', 'VND']);
    expect(s.all.map((c) => c.code).sort()).toEqual(['KRW', 'SGD', 'USD']);
    const codes = [s.home!.code, ...s.recent.map((c) => c.code), ...s.all.map((c) => c.code)];
    expect(new Set(codes).size).toBe(CURRENCY_LIST.length);
  });
  test('ค้นหาได้ทั้งรหัส ชื่อประเทศ และชื่อหน่วยเงิน', () => {
    expect(currencySections(CURRENCY_LIST, 'CNY', [], 'jp').all.map((c) => c.code)).toEqual(['JPY']);
    expect(currencySections(CURRENCY_LIST, 'CNY', [], 'jp').home).toBeNull();
    expect(matchesCurrency(CURRENCY_LIST[0], 'จีน')).toBe(true);
    expect(matchesCurrency(CURRENCY_LIST[0], 'หยวน')).toBe(true);
    expect(matchesCurrency(CURRENCY_LIST[0], 'เยน')).toBe(false);
  });
  test('ใช้ล่าสุดมาจากทริปใหม่สุดก่อน ไม่รวมสกุลเงินของหน้าหลัก', () => {
    const ts = [trip2({ id: 'a', currency: 'JPY', createdAt: 1 }), trip2({ id: 'b', currency: 'CNY', createdAt: 2 }), trip2({ id: 'c', currency: 'VND', createdAt: 3 }), trip2({ id: 'd', currency: 'JPY', createdAt: 4 })];
    expect(recentCurrencyCodes(ts, 'CNY')).toEqual(['JPY', 'VND']);
  });
});

describe('แม่แบบเทศกาลและสติกเกอร์', () => {
  test('มีสติกเกอร์ 24 ชิ้น ทุกชิ้นมีชื่อ', () => {
    expect(STICKER_KEYS.length).toBe(24);
    for (const k of STICKER_KEYS) expect(STICKER_NAME[k]).toBeTruthy();
  });
  test('แม่แบบเทศกาลทั้ง 6 มีสติกเกอร์ตั้งต้นที่ id ไม่ซ้ำ แม่แบบอื่นไม่มี', () => {
    for (const id of HOLIDAY_IDS) {
      const list = defaultStickers(id);
      expect(list.length).toBeGreaterThan(0);
      expect(new Set(list.map((s) => s.id)).size).toBe(list.length);
      for (const s of list) expect(STICKER_KEYS).toContain(s.key);
    }
    expect(defaultStickers('postcard')).toEqual([]);
  });
  test('ตำแหน่งตั้งต้นแปลงจากมุมซ้ายบนเป็นจุดกึ่งกลาง', () => {
    const bow = defaultStickers('evergreen').find((s) => s.key === 'bow-red')!;
    expect([bow.x, bow.y, bow.size]).toEqual([180, 320, 116]);
  });
  test('การ์ดเตี้ย (4:5, 1:1): ย่อตามสัดส่วน ยึดขอบเดิม อยู่ในการ์ด และตัดชิ้นกลางการ์ดออก', () => {
    for (const id of HOLIDAY_IDS) for (const h of [450, 360]) {
      const list = defaultStickers(id, h);
      expect(list.length).toBeGreaterThan(0);
      for (const s of list) {
        expect(s.y).toBeLessThanOrEqual(h);
        expect(s.x).toBeGreaterThanOrEqual(-s.size / 2);
        expect(s.x).toBeLessThanOrEqual(360 + s.size / 2);
        if (!s.back) expect(s.x <= 100 || s.x >= 260).toBe(true);
      }
    }
    expect(defaultStickers('evergreen', 450).some((s) => s.key === 'bow-red')).toBe(false);
    const full = defaultStickers('evergreen', 640).find((s) => s.id === 'evergreen-6')!;
    const short = defaultStickers('evergreen', 320).find((s) => s.id === 'evergreen-6')!;
    expect(short.size).toBe(full.size / 2);
    expect(360 - short.x - short.size / 2).toBeCloseTo((360 - full.x - full.size / 2) / 2);
  });
  test('ย้ายไม่ให้จุดกึ่งกลางหลุดการ์ด ย่อ/ขยายอยู่ในช่วง หมุนวนครบรอบ', () => {
    const s = defaultStickers('gift')[0];
    expect(moveSticker(s, -50, 900, 640)).toMatchObject({ x: 0, y: 640 });
    expect(resizeSticker(s, 0.01).size).toBe(MIN_STICKER);
    expect(resizeSticker(s, 100).size).toBe(MAX_STICKER);
    expect(rotateSticker({ ...s, rot: 350 }, 15).rot).toBe(5);
    expect(rotateSticker({ ...s, rot: 0 }, -15).rot).toBe(345);
  });
  test('เพิ่มสติกเกอร์กลางการ์ด และไม่เกินจำนวนสูงสุด', () => {
    let list = addSticker([], 'snowflake', 640, 'x');
    expect(list[0]).toMatchObject({ x: 180, y: 320, key: 'snowflake' });
    for (let i = 0; i < 40; i++) list = addSticker(list, 'snowflake', 640, `n${i}`);
    expect(list.length).toBe(MAX_STICKERS);
  });
  test('ช่วงเทศกาล 1 ธ.ค. – 10 ม.ค.', () => {
    expect(isHolidaySeason(new Date(2026, 11, 1).getTime())).toBe(true);
    expect(isHolidaySeason(new Date(2027, 0, 10).getTime())).toBe(true);
    expect(isHolidaySeason(new Date(2027, 0, 11).getTime())).toBe(false);
    expect(isHolidaySeason(new Date(2026, 10, 30).getTime())).toBe(false);
  });
  test('วันที่แบบอังกฤษของรูปแชร์', () => {
    expect(dateRangeEn(new Date(2026, 11, 20).getTime(), new Date(2026, 11, 24).getTime())).toBe('20–24 DEC 2026');
    expect(dateRangeEn(new Date(2026, 11, 28).getTime(), new Date(2027, 0, 3).getTime())).toBe('28 DEC 2026 – 3 JAN 2027');
    expect(dateRangeEn(new Date(2026, 11, 20).getTime())).toBe('20 DEC 2026');
  });
});

describe('เงินทอนตามแบงค์ที่นับจริง', () => {
  const w = { n100: 8, n50: 2 };
  test('ทอนเป็นแบงค์ย่อย 20+20+10 แทนใบ 50: กระเป๋าได้ใบที่รับจริง', () => {
    const next = applyPaymentPieces(w, { n100: 3 }, { n20: 2, n10: 1 });
    expect(next).toEqual({ n100: 5, n50: 2, n20: 2, n10: 1 });
    expect(totalOf(next, CNY)).toBe(totalOf(w, CNY) - 30000 + 5000);
  });
  test('ยังไม่ได้ทอน: หักเฉพาะเงินที่จ่าย', () => {
    expect(applyPaymentPieces(w, { n100: 3 }, {})).toEqual({ n100: 5, n50: 2 });
  });
  test('mergeCounts ไม่ติดลบและตัดศูนย์ทิ้ง', () => {
    expect(mergeCounts({ n10: 1 }, { n10: 3, n5: 1 }, -1)).toEqual({});
    expect(mergeCounts({ n10: 1 }, { n10: 2 })).toEqual({ n10: 3 });
  });
  test('แก้เงินทอนย้อนหลัง: ถอนชุดเดิม ใส่ชุดใหม่ ยอดรวมเปลี่ยนตามส่วนต่าง', () => {
    const after = applyPaymentPieces(w, { n100: 3 }, { n50: 1 });
    const fixed = replaceChange(after, { n50: 1 }, { n20: 2, n5: 1 });
    expect(fixed).toEqual({ n100: 5, n50: 2, n20: 2, n5: 1 });
    expect(totalOf(fixed, CNY)).toBe(totalOf(after, CNY) - 500);
  });
  test('changePiecesOf: ใช้ที่นับจริง / ประมาณจากยอด / รอทอน = ว่าง', () => {
    expect(changePiecesOf({ changeReceived: 5000, changePieces: { n20: 2, n10: 1 } }, CNY)).toEqual({ n20: 2, n10: 1 });
    expect(changePiecesOf({ changeReceived: 5000 }, CNY)).toEqual({ n50: 1 });
    expect(changePiecesOf({ changeReceived: 0, changePending: true }, CNY)).toEqual({});
  });
  test('รับเงินทอนที่ค้างไว้: จากว่างเป็นชุดที่นับได้', () => {
    const after = applyPaymentPieces(w, { n100: 3 }, {});
    expect(replaceChange(after, {}, { n50: 1 })).toEqual({ n100: 5, n50: 3 });
  });
  test('pendingChangeTotal นับเฉพาะรายการที่รอและสกุลเงินตรงกัน', () => {
    const h = [{ currency: 'CNY', changeExpected: 5000, changePending: true }, { currency: 'CNY', changeExpected: 900 }, { currency: 'JPY', changeExpected: 700, changePending: true }];
    expect(pendingChangeTotal(h, 'CNY')).toBe(5000);
  });
  test('changeDiff', () => {
    expect(changeDiff(0, 5000)).toEqual({ state: 'none', diff: 5000 });
    expect(changeDiff(5000, 5000)).toEqual({ state: 'exact', diff: 0 });
    expect(changeDiff(4500, 5000)).toEqual({ state: 'short', diff: 500 });
    expect(changeDiff(6000, 5000)).toEqual({ state: 'over', diff: 1000 });
  });
});
