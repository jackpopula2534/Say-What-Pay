import { parsePriceJa } from './parsePriceJa';
import { parsePriceKo } from './parsePriceKo';
import { parsePriceVi } from './parsePriceVi';

/**
 * แปลงประโยคบอกราคาภาษาจีน (ข้อความจากระบบ Speech-to-Text) เป็นจำนวนเงิน
 * เช่น "一共六十八块五。" → 68.50 หยวน
 * คืนค่าเป็นหน่วยเฟิน (1 หยวน = 100)
 */
export interface ParsedPrice {
  amount: number;
  confidence: number; // 0..1
  isTotal: boolean; // มีคำว่า 一共 / 总共 / 合计
  matched: string;
}

const DIGIT: Record<string, number> = { 零: 0, 〇: 0, 一: 1, 二: 2, 两: 2, 兩: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
const UNIT: Record<string, number> = { 十: 10, 百: 100, 千: 1000 };
const NUM = '0-9零〇一二两兩三四五六七八九十百千';

export function parseChineseNumber(text: string): number | null {
  if (!text) return null;
  if (/^\d+(\.\d+)?$/.test(text)) return Number(text);
  let total = 0;
  let cur: number | null = null;
  let lastUnit = 0;
  let sawZero = false;
  for (const ch of text) {
    if (ch in DIGIT) {
      if (DIGIT[ch] === 0) sawZero = true;
      cur = DIGIT[ch];
    } else if (ch in UNIT) {
      total += (cur ?? 1) * UNIT[ch];
      lastUnit = UNIT[ch];
      cur = null;
      sawZero = false;
    } else if (/\d/.test(ch)) {
      cur = (cur ?? 0) * 10 + Number(ch);
    } else {
      return null;
    }
  }
  if (cur !== null) {
    // ภาษาพูด: 一百二 = 120, 三千五 = 3500
    total += lastUnit >= 100 && !sawZero ? cur * (lastUnit / 10) : cur;
  }
  return total;
}

const one = (s: string | undefined): number => {
  if (!s) return 0;
  if (s === '半') return 5;
  const n = parseChineseNumber(s);
  return n === null ? 0 : n;
};

export function parsePrice(raw: string): ParsedPrice | null {
  const text = raw.replace(/\s+/g, '');
  const isTotal = /一共|总共|總共|合计|合計/.test(text);
  const unclear = /…|\.\.\.|\?|？/.test(text);
  const full = new RegExp(`([${NUM}]+(?:\\.\\d+)?)(?:块|塊|元|圆)(?:钱|錢)?([${NUM}半])?(?:毛|角)?([${NUM}])?(?:分)?`, 'g');
  const matches = [...text.matchAll(full)];
  if (matches.length > 0) {
    const anchor = isTotal ? text.search(/一共|总共|總共|合计|合計/) : -1;
    const pick = (isTotal && matches.find((m) => (m.index ?? 0) >= anchor)) || matches[matches.length - 1];
    const yuan = parseChineseNumber(pick[1]);
    if (yuan === null) return null;
    const amount = Math.round(yuan * 100) + one(pick[2]) * 10 + one(pick[3]);
    return { amount, confidence: unclear ? 0.6 : 0.96, isTotal, matched: pick[0] };
  }
  const jiao = text.match(new RegExp(`([${NUM}])(?:毛|角)([${NUM}])?(?:分)?`));
  if (jiao) {
    return { amount: one(jiao[1]) * 10 + one(jiao[2]), confidence: unclear ? 0.55 : 0.9, isTotal, matched: jiao[0] };
  }
  const bare = text.match(new RegExp(`[${NUM}]+(?:\\.\\d+)?`));
  if (bare) {
    const n = parseChineseNumber(bare[0]);
    if (n !== null && n > 0) return { amount: Math.round(n * 100), confidence: 0.5, isTotal, matched: bare[0] };
  }
  return null;
}

/** เลือกตัวแปลราคาตามภาษาที่ฟัง (BCP 47) */
export function parsePriceFor(lang: string, text: string): ParsedPrice | null {
  if (lang.startsWith('ja')) return parsePriceJa(text);
  if (lang.startsWith('ko')) return parsePriceKo(text);
  if (lang.startsWith('vi')) return parsePriceVi(text);
  return parsePrice(text);
}
