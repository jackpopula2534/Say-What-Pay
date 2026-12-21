import { CURRENCIES } from './currencies';
import { toThb } from './format';
import type { Category, HistoryEntry } from './types';

const entryThb = (h: HistoryEntry): number => {
  const cur = CURRENCIES[h.currency];
  return cur ? toThb(h.amount, cur, h.rate) : 0;
};

const dayKey = (at: number): string => {
  const d = new Date(at);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export interface Summary {
  count: number;
  totalThb: number;
  byCurrency: { code: string; amount: number; thb: number }[];
  byCategory: { category: Category; thb: number; share: number }[];
  byDay: { day: string; thb: number }[]; // เรียงจากเก่าไปใหม่
  avgPerDayThb: number;
}

/** สรุปค่าใช้จ่ายจากประวัติ (รวมหลายสกุลเงินเป็นเงินบาทตามอัตรา ณ วันที่จ่าย) */
export function summarize(history: HistoryEntry[]): Summary {
  const totalThb = history.reduce((a, h) => a + entryThb(h), 0);
  const cur = new Map<string, { amount: number; thb: number }>();
  const cat = new Map<Category, number>();
  const day = new Map<string, number>();
  for (const h of history) {
    const thb = entryThb(h);
    const c = cur.get(h.currency) ?? { amount: 0, thb: 0 };
    cur.set(h.currency, { amount: c.amount + h.amount, thb: c.thb + thb });
    cat.set(h.category, (cat.get(h.category) ?? 0) + thb);
    day.set(dayKey(h.at), (day.get(dayKey(h.at)) ?? 0) + thb);
  }
  const byDay = [...day.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([d, thb]) => ({ day: d, thb }));
  return {
    count: history.length,
    totalThb,
    byCurrency: [...cur.entries()].map(([code, v]) => ({ code, ...v })),
    byCategory: [...cat.entries()].sort((a, b) => b[1] - a[1]).map(([category, thb]) => ({ category, thb, share: totalThb > 0 ? thb / totalThb : 0 })),
    byDay,
    avgPerDayThb: byDay.length > 0 ? totalThb / byDay.length : 0,
  };
}
