import type { Currency, Trip } from './types';

export interface CurrencySections {
  /** สกุลเงินของประเทศที่เลือกในหน้าหลัก ขึ้นก่อนเสมอ (null เมื่อคำค้นหาไม่ตรง) */
  home: Currency | null;
  /** ใช้ล่าสุดในทริปก่อนหน้า ไม่ซ้ำกับ home */
  recent: Currency[];
  /** ที่เหลือทั้งหมด เรียงตามชื่อประเทศ */
  all: Currency[];
}

/** สกุลเงินที่ใช้ในทริปล่าสุด (ใหม่สุดก่อน ไม่ซ้ำ ไม่รวมสกุลเงินของหน้าหลัก) */
export function recentCurrencyCodes(trips: Trip[], homeCode: string, limit = 3): string[] {
  const out: string[] = [];
  for (const t of [...trips].sort((a, b) => b.createdAt - a.createdAt)) {
    if (t.currency === homeCode || out.includes(t.currency)) continue;
    out.push(t.currency);
    if (out.length >= limit) break;
  }
  return out;
}

const norm = (s: string) => s.trim().toLowerCase();

export function matchesCurrency(c: Currency, query: string): boolean {
  const q = norm(query);
  if (!q) return true;
  return [c.code, c.nameTh, c.unitTh, c.countryCode, c.symbol].some((x) => norm(x).includes(q));
}

/** จัดกลุ่มสกุลเงินสำหรับตัวเลือก: ประเทศในหน้าหลัก → ใช้ล่าสุด → ทุกประเทศเรียงตามชื่อ */
export function currencySections(list: Currency[], homeCode: string, recentCodes: string[], query = ''): CurrencySections {
  const hit = list.filter((c) => matchesCurrency(c, query));
  const home = hit.find((c) => c.code === homeCode) ?? null;
  const recent = recentCodes.map((code) => hit.find((c) => c.code === code)).filter((c): c is Currency => !!c && c.code !== homeCode);
  const used = new Set([homeCode, ...recent.map((c) => c.code)]);
  const all = hit.filter((c) => !used.has(c.code)).sort((a, b) => a.nameTh.localeCompare(b.nameTh, 'th'));
  return { home, recent, all };
}
