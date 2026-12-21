import type { ParsedPrice } from './parsePrice';

/**
 * แปลงประโยคบอกราคาภาษาเวียดนาม (ข้อความจากระบบ Speech-to-Text) เป็นจำนวนเงิน (ดอง)
 * เช่น "Tổng cộng 65.000 đồng." → 65000, "Năm mươi nghìn đồng" → 50000, "120k" → 120000
 */

const DIGIT_WORD: Record<string, number> = {
  không: 0,
  linh: 0,
  lẻ: 0,
  một: 1,
  mốt: 1,
  hai: 2,
  ba: 3,
  bốn: 4,
  tư: 4,
  năm: 5,
  lăm: 5,
  nhăm: 5,
  sáu: 6,
  bảy: 7,
  bẩy: 7,
  tám: 8,
  chín: 9,
};

function parseUnderThousand(tokens: string[]): number | null {
  if (tokens.length === 0) return null;
  let total = 0;
  let cur: number | null = null;
  let lastUnit = 0;
  let sawZero = false;

  for (const tok of tokens) {
    if (/^\d+$/.test(tok)) {
      cur = Number(tok);
      continue;
    }
    if (tok === 'trăm') {
      total += (cur ?? 1) * 100;
      lastUnit = 100;
      cur = null;
      sawZero = false;
    } else if (tok === 'mười') {
      total += 10;
      lastUnit = 10;
      cur = null;
      sawZero = false;
    } else if (tok === 'mươi') {
      total += (cur ?? 1) * 10;
      lastUnit = 10;
      cur = null;
      sawZero = false;
    } else if (tok === 'rưỡi') {
      if (lastUnit >= 100) total += 50;
      else if (lastUnit === 10) total += 5;
      else if (cur !== null) {
        total += cur + 0.5;
        cur = null;
      }
    } else if (tok in DIGIT_WORD) {
      const d = DIGIT_WORD[tok];
      if (tok === 'linh' || tok === 'lẻ' || d === 0) sawZero = true;
      else cur = d;
    } else {
      return null;
    }
  }

  if (cur !== null) {
    // ภาษาพูด: "một trăm hai" = 120, "hai trăm năm" = 250 (ถ้าไม่มีคำว่า linh/lẻ)
    total += lastUnit === 100 && !sawZero && cur < 10 ? cur * 10 : cur;
  }
  return total;
}

/** แปลงตัวเลขภาษาเวียดนามเป็นจำนวนเต็ม (เช่น "một trăm hai mươi nghìn" → 120000) */
export function parseVietnameseNumber(raw: string): number | null {
  const clean = raw
    .toLowerCase()
    .replace(/[.,]/g, (m, offset, str) => {
      // เก็บเฉพาะกรณีไม่ใช่ตัวคั่นหลักพัน เช่น 1.5 ล้าน; ส่วน 65.000 ให้ลบตัวคั่น
      const after = str.slice(offset + 1);
      return /^\d{3}(\D|$)/.test(after) ? '' : m;
    })
    .trim();

  if (!clean) return null;
  if (/^\d+$/.test(clean)) return Number(clean);

  const tokens = clean.split(/\s+/).filter(Boolean);
  let total = 0;
  let buf: string[] = [];
  let lastBigUnit = 0;

  for (const tok of tokens) {
    if (tok === 'triệu') {
      const part = buf.length ? parseUnderThousand(buf) : 1;
      if (part === null) return null;
      total += part * 1_000_000;
      buf = [];
      lastBigUnit = 1_000_000;
    } else if (tok === 'nghìn' || tok === 'ngàn' || tok === 'k' || tok === 'cành') {
      const part = buf.length ? parseUnderThousand(buf) : 1;
      if (part === null) return null;
      total += part * 1_000;
      buf = [];
      lastBigUnit = 1_000;
    } else if (tok === 'rưỡi' && buf.length === 0 && lastBigUnit > 0) {
      total += lastBigUnit / 2;
      lastBigUnit = 0;
    } else {
      buf.push(tok);
    }
  }

  if (buf.length > 0) {
    const rest = parseUnderThousand(buf);
    if (rest === null) return null;
    if (lastBigUnit === 1_000_000 && rest < 10) total += rest * 100_000;
    else if (lastBigUnit === 1_000_000 && rest < 100) total += rest * 10_000;
    else if (lastBigUnit === 1_000_000 && rest < 1000) total += rest * 1_000;
    else if (lastBigUnit === 1_000 && rest < 10) total += rest * 100;
    else total += rest;
  }

  return total > 0 ? Math.round(total) : null;
}

const VI_WORD = '(?:không|linh|lẻ|một|mốt|hai|ba|bốn|tư|năm|lăm|nhăm|sáu|bảy|bẩy|tám|chín|mười|mươi|trăm|nghìn|ngàn|triệu|rưỡi|cành)';

export function parsePriceVi(raw: string): ParsedPrice | null {
  const text = raw.trim().toLowerCase();
  const isTotal = /tổng\s*cộng|tất\s*cả|hết\b/.test(text);
  const unclear = /…|\.\.\.|\?|？/.test(text);

  // 1. ตัวเลขอารบิกพร้อมหน่วย เช่น "65.000 đồng", "120k", "50 nghìn", "1,5 triệu"
  const numWithUnit = /(\d{1,3}(?:[.,]\d{3})+|\d+(?:[.,]\d+)?)\s*(k|nghìn|ngàn|cành|triệu|đồng|vnd|đ)(?![a-zà-ỹ])/gi;
  const numMatches = [...text.matchAll(numWithUnit)];
  if (numMatches.length > 0) {
    const anchor = isTotal ? text.search(/tổng\s*cộng|tất\s*cả|hết\b/) : -1;
    const pick = (isTotal && numMatches.find((m) => (m.index ?? 0) >= anchor)) || numMatches[numMatches.length - 1];
    const numStr = pick[1];
    const unit = pick[2].toLowerCase();
    const isThousandsSep = /^\d{1,3}(?:[.,]\d{3})+$/.test(numStr);
    const val = isThousandsSep ? Number(numStr.replace(/[.,]/g, '')) : Number(numStr.replace(',', '.'));
    if (Number.isFinite(val) && val > 0) {
      let amount = val;
      if (unit === 'k' || unit === 'nghìn' || unit === 'ngàn' || unit === 'cành') amount = Math.round(val * 1000);
      else if (unit === 'triệu') amount = Math.round(val * 1_000_000);
      else amount = Math.round(val);
      return { amount, confidence: unclear ? 0.6 : 0.96, isTotal, matched: pick[0] };
    }
  }

  // 2. คำอ่านตัวเลขภาษาเวียดนามพร้อมหน่วย (เช่น "năm mươi nghìn đồng", "một trăm hai mươi ngàn")
  const wordRe = new RegExp(`((?:${VI_WORD}|\\d+)(?:\\s+(?:${VI_WORD}|\\d+))*)(?:\\s*(?:đồng|vnd|đ))?`, 'gi');
  const wordMatches = [...text.matchAll(wordRe)].filter((m) => /nghìn|ngàn|triệu|cành|đồng|vnd/.test(m[0]));
  if (wordMatches.length > 0) {
    const anchor = isTotal ? text.search(/tổng\s*cộng|tất\s*cả|hết\b/) : -1;
    const pick = (isTotal && wordMatches.find((m) => (m.index ?? 0) >= anchor)) || wordMatches[wordMatches.length - 1];
    const n = parseVietnameseNumber(pick[1]);
    if (n !== null && n > 0) {
      return { amount: n, confidence: unclear ? 0.6 : 0.94, isTotal, matched: pick[0].trim() };
    }
  }

  // 3. ตัวเลขล้วน (เช่น "65.000" หรือ "50000")
  const bare = text.match(/\d{1,3}(?:[.,]\d{3})+|\d+/);
  if (bare) {
    const n = Number(bare[0].replace(/[.,]/g, ''));
    if (Number.isFinite(n) && n > 0) {
      return { amount: Math.round(n), confidence: 0.55, isTotal, matched: bare[0] };
    }
  }

  return null;
}
