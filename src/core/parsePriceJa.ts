import type { ParsedPrice } from './parsePrice';

/**
 * แปลงประโยคบอกราคาภาษาญี่ปุ่นเป็นจำนวนเงินเยน
 * รองรับ "1,280円です", "全部で千二百八十円になります", "2万5千円", "三百五十円"
 */
const KANJI: Record<string, number> = { 〇: 0, 零: 0, 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
const SMALL: Record<string, number> = { 十: 10, 百: 100, 千: 1000 };
const NUM = '0-9０-９,，〇零一二三四五六七八九十百千万';

const toHalf = (s: string) => s.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/[,，]/g, '');

/** ส่วนที่ต่ำกว่า 10,000 เช่น "千二百八十", "5千", "1280" */
function parseSection(text: string): number | null {
  if (text === '') return 0;
  if (/^\d+$/.test(text)) return Number(text);
  let total = 0;
  let cur: number | null = null;
  for (const ch of text) {
    if (ch in KANJI) cur = (cur ?? 0) * 10 + KANJI[ch];
    else if (/\d/.test(ch)) cur = (cur ?? 0) * 10 + Number(ch);
    else if (ch in SMALL) {
      total += (cur ?? 1) * SMALL[ch];
      cur = null;
    } else return null;
  }
  return total + (cur ?? 0);
}

export function parseJapaneseNumber(raw: string): number | null {
  const text = toHalf(raw);
  if (!text) return null;
  const parts = text.split('万');
  if (parts.length > 2) return null;
  if (parts.length === 2) {
    const high = parseSection(parts[0]);
    const low = parseSection(parts[1]);
    if (high === null || low === null || parts[0] === '') return null;
    return high * 10000 + low;
  }
  return parseSection(text);
}

export function parsePriceJa(raw: string): ParsedPrice | null {
  const text = raw.replace(/\s+/g, '');
  const isTotal = /全部で|合計|お会計|会計/.test(text);
  const unclear = /…|\.\.\.|\?|？/.test(text);
  const matches = [...text.matchAll(new RegExp(`([${NUM}]+)(?:円|えん|¥)`, 'g'))];
  if (matches.length > 0) {
    const anchor = isTotal ? text.search(/全部で|合計|お会計|会計/) : -1;
    const pick = (isTotal && matches.find((m) => (m.index ?? 0) >= anchor)) || matches[matches.length - 1];
    const n = parseJapaneseNumber(pick[1]);
    if (n !== null && n > 0) return { amount: n, confidence: unclear ? 0.6 : 0.96, isTotal, matched: pick[0] };
  }
  const bare = text.match(new RegExp(`[${NUM}]+`));
  if (bare) {
    const n = parseJapaneseNumber(bare[0]);
    if (n !== null && n > 0) return { amount: n, confidence: 0.5, isTotal, matched: bare[0] };
  }
  return null;
}
