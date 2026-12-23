import type { Category, HistoryEntry } from './types';

export const MAX_TAGS = 5;
export const MAX_TAG_LENGTH = 20;
export const MAX_ATTACHMENTS = 4;

/** แท็กแนะนำตามหมวด */
export const SUGGESTED_TAGS: Record<Category, string[]> = {
  food: ['มื้อเช้า', 'มื้อเที่ยง', 'มื้อเย็น', 'กาแฟ', 'ขนม', 'สตรีทฟู้ด'],
  transport: ['รถไฟใต้ดิน', 'แท็กซี่', 'รถบัส', 'รถไฟ', 'เติมบัตร'],
  lodging: ['โรงแรม', 'โฮสเทล', 'มัดจำ', 'ค่าบริการ'],
  shopping: ['ของฝาก', 'เสื้อผ้า', 'ขนม', 'เครื่องสำอาง', 'ของใช้'],
  other: ['ค่าเข้าชม', 'ทิป', 'ซิมการ์ด', 'ยา'],
};

/** ตัดช่องว่าง เครื่องหมาย # และ @ นำหน้า และจำกัดความยาว */
export function normalizeTag(raw: string): string {
  return raw.replace(/^[#@\s]+/, '').replace(/\s+/g, ' ').trim().slice(0, MAX_TAG_LENGTH);
}

/** เพิ่มแท็ก: ไม่ซ้ำ (ไม่สนตัวพิมพ์) และไม่เกิน MAX_TAGS — คืน array เดิมถ้าเพิ่มไม่ได้ */
export function addTag(tags: string[], raw: string): string[] {
  const tag = normalizeTag(raw);
  if (!tag || tags.length >= MAX_TAGS) return tags;
  if (tags.some((x) => x.toLowerCase() === tag.toLowerCase())) return tags;
  return [...tags, tag];
}

export function removeTag(tags: string[], tag: string): string[] {
  return tags.filter((x) => x !== tag);
}

export interface TagStat {
  tag: string;
  count: number;
  lastAt: number;
}

/** สถิติแท็กจากประวัติ เรียงตามใช้บ่อย แล้วตามใช้ล่าสุด */
export function tagStats(history: HistoryEntry[]): TagStat[] {
  const m = new Map<string, TagStat>();
  for (const h of history) {
    for (const tag of h.tags ?? []) {
      const s = m.get(tag) ?? { tag, count: 0, lastAt: 0 };
      m.set(tag, { tag, count: s.count + 1, lastAt: Math.max(s.lastAt, h.at) });
    }
  }
  return [...m.values()].sort((a, b) => b.count - a.count || b.lastAt - a.lastAt);
}

/** แท็กที่เสนอให้แตะเพิ่ม: ตามหมวดก่อน แล้วตามที่ใช้บ่อย ไม่รวมที่เลือกแล้ว */
export function suggestTags(category: Category, selected: string[], history: HistoryEntry[], limit = 8): string[] {
  const taken = new Set(selected.map((x) => x.toLowerCase()));
  const out: string[] = [];
  for (const tag of [...SUGGESTED_TAGS[category], ...tagStats(history).map((s) => s.tag)]) {
    const key = tag.toLowerCase();
    if (taken.has(key)) continue;
    taken.add(key);
    out.push(tag);
    if (out.length >= limit) break;
  }
  return out;
}

/** เติมคำอัตโนมัติจากแท็กที่เคยใช้และแท็กแนะนำ */
export function completeTag(query: string, category: Category, selected: string[], history: HistoryEntry[], limit = 4): TagStat[] {
  const q = normalizeTag(query).toLowerCase();
  if (!q) return [];
  const taken = new Set(selected.map((x) => x.toLowerCase()));
  const stats = tagStats(history);
  const known = new Map(stats.map((s) => [s.tag.toLowerCase(), s] as const));
  for (const tag of SUGGESTED_TAGS[category]) if (!known.has(tag.toLowerCase())) known.set(tag.toLowerCase(), { tag, count: 0, lastAt: 0 });
  return [...known.values()].filter((s) => s.tag.toLowerCase().includes(q) && !taken.has(s.tag.toLowerCase())).slice(0, limit);
}

/** ค้นหารายการจากแท็ก สถานที่ และโน้ต */
export function matchesQuery(h: HistoryEntry, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [...(h.tags ?? []), h.note ?? '', h.place?.name ?? '', h.place?.detail ?? ''].some((x) => x.toLowerCase().includes(q));
}

/** ชื่อที่ใช้แสดงรายการ: โน้ต > สถานที่ > ชื่อหมวด */
export function entryTitle(h: HistoryEntry, categoryLabel: string): string {
  return h.note?.trim() || h.place?.name || categoryLabel;
}
