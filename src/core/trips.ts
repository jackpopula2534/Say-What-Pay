import type { HistoryEntry, Place, Trip } from './types';

export const NO_TRIP = 'none';
const DAY = 24 * 60 * 60 * 1000;

const startOfDay = (at: number): number => {
  const d = new Date(at);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

export type TripStatus = 'active' | 'ended';

/** ทริปจบเมื่อผู้ใช้กดจบ (วันสิ้นสุดเป็นแค่ข้อมูลประกอบ ไม่ปิดทริปเอง เพื่อไม่ให้รายจ่ายวันสุดท้ายหลุด) */
export function tripStatus(trip: Trip): TripStatus {
  return trip.endedAt ? 'ended' : 'active';
}

/** ทริปที่ไม่ได้ซ่อน (ใช้ในรายการทริปและตัวเลือกทุกที่) */
export function visibleTrips(trips: Trip[]): Trip[] {
  return trips.filter((t) => !t.hiddenAt);
}

export function hiddenTrips(trips: Trip[]): Trip[] {
  return trips.filter((t) => !!t.hiddenAt).sort((a, b) => (b.hiddenAt ?? 0) - (a.hiddenAt ?? 0));
}

/** ทริปที่รับรายจ่ายใหม่ได้: ยังไม่จบและไม่ได้ซ่อน */
export function activeTrips(trips: Trip[]): Trip[] {
  return trips.filter((t) => tripStatus(t) === 'active' && !t.hiddenAt);
}

/** ทริปหลักที่ใช้ได้จริง (ต้องมีอยู่ ยังไม่จบ และไม่ได้ซ่อน) */
export function resolveMainTrip(trips: Trip[], mainTripId: string | null | undefined): Trip | null {
  const t = trips.find((x) => x.id === mainTripId);
  return t && tripStatus(t) === 'active' && !t.hiddenAt ? t : null;
}

/** ซ่อนทริป: ถ้าเป็นทริปหลัก ทริปหลักย้ายไปทริปที่กำลังเดินทางอีกทริป (ถ้าไม่มีจะไม่มีทริปหลัก) */
export function hideTripIn(trips: Trip[], mainTripId: string | null, id: string, now: number): { trips: Trip[]; mainTripId: string | null } {
  const next = trips.map((t) => (t.id === id ? { ...t, hiddenAt: now } : t));
  return { trips: next, mainTripId: mainTripId === id ? activeTrips(next)[0]?.id ?? null : mainTripId };
}

/** แสดงทริปอีกครั้ง: ถ้าตอนนี้ไม่มีทริปหลักและทริปนี้ยังเดินทางอยู่ ให้กลับมาเป็นทริปหลัก */
export function unhideTripIn(trips: Trip[], mainTripId: string | null, id: string): { trips: Trip[]; mainTripId: string | null } {
  const next = trips.map((t) => (t.id === id ? { ...t, hiddenAt: undefined } : t));
  return { trips: next, mainTripId: resolveMainTrip(next, mainTripId) ? mainTripId : resolveMainTrip(next, id)?.id ?? mainTripId };
}

/**
 * ลบทริปถาวร
 *  - withEntries = false: เก็บรายจ่ายไว้ รายจ่ายของทริปย้ายไป "ยังไม่จัดทริป"
 *  - withEntries = true: ลบรายจ่ายของทริปด้วย (removed = รายการที่ถูกลบ ใช้ลบไฟล์แนบต่อ)
 */
export function deleteTripIn(trips: Trip[], history: HistoryEntry[], mainTripId: string | null, id: string, withEntries: boolean): { trips: Trip[]; history: HistoryEntry[]; mainTripId: string | null; removed: HistoryEntry[] } {
  const next = trips.filter((t) => t.id !== id);
  const removed = withEntries ? history.filter((h) => h.tripId === id) : [];
  const hist = withEntries ? history.filter((h) => h.tripId !== id) : history.map((h) => (h.tripId === id ? { ...h, tripId: undefined } : h));
  return { trips: next, history: hist, mainTripId: mainTripId === id ? activeTrips(next)[0]?.id ?? null : mainTripId, removed };
}

/** รายการของทริป (ใช้ NO_TRIP สำหรับรายการที่ยังไม่จัดทริป หรือทริปถูกลบไปแล้ว) */
export function entriesOfTrip(history: HistoryEntry[], tripId: string, trips: Trip[]): HistoryEntry[] {
  if (tripId === NO_TRIP) {
    const known = new Set(trips.map((t) => t.id));
    return history.filter((h) => !h.tripId || !known.has(h.tripId));
  }
  return history.filter((h) => h.tripId === tripId);
}

/** จำนวนวันของทริป (นับรวมวันแรกและวันสุดท้าย) — ไม่มีวันสิ้นสุดให้นับถึงวันที่จบหรือวันนี้ */
export function tripDays(trip: Trip, now: number): number {
  const end = trip.endAt ?? trip.endedAt ?? now;
  return Math.max(1, Math.round((startOfDay(end) - startOfDay(trip.startAt)) / DAY) + 1);
}

/** วันนี้เป็นวันที่เท่าไรของทริป (1 = วันแรก) — null ถ้ายังไม่เริ่มหรือเลยวันสิ้นสุดแล้ว */
export function tripDayNumber(trip: Trip, now: number): number | null {
  const n = Math.round((startOfDay(now) - startOfDay(trip.startAt)) / DAY) + 1;
  if (n < 1) return null;
  if (trip.endAt && n > tripDays(trip, now)) return null;
  return n;
}

/** สัดส่วนงบที่ใช้ไป 0–1 (เกินงบได้ค่ามากกว่า 1) — null ถ้าไม่ได้ตั้งงบ */
export function budgetUsed(trip: Trip, spentThb: number): number | null {
  return trip.budgetThb && trip.budgetThb > 0 ? spentThb / trip.budgetThb : null;
}

/** สถานที่ที่ใช้ล่าสุด ไม่ซ้ำชื่อ */
export function recentPlaces(history: HistoryEntry[], limit = 5): Place[] {
  const seen = new Set<string>();
  const out: Place[] = [];
  for (const h of [...history].sort((a, b) => b.at - a.at)) {
    if (!h.place || seen.has(h.place.name)) continue;
    seen.add(h.place.name);
    out.push(h.place);
    if (out.length >= limit) break;
  }
  return out;
}

/** "20–24 ธ.ค." / "20 ธ.ค. – 3 ม.ค." / "เริ่ม 20 ธ.ค." */
export function tripDateLabel(trip: Trip): string {
  const f = (at: number, withMonth = true) => new Date(at).toLocaleDateString('th-TH', withMonth ? { day: 'numeric', month: 'short' } : { day: 'numeric' });
  if (!trip.endAt) return `เริ่ม ${f(trip.startAt)}`;
  const a = new Date(trip.startAt);
  const b = new Date(trip.endAt);
  if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) return a.getDate() === b.getDate() ? f(trip.startAt) : `${f(trip.startAt, false)}–${f(trip.endAt)}`;
  return `${f(trip.startAt)} – ${f(trip.endAt)}`;
}

const MONTHS_EN = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

/** วันที่แบบอังกฤษสำหรับรูปแชร์: "20–24 DEC 2026" / "28 DEC 2026 – 3 JAN 2027" / "20 DEC 2026" */
export function dateRangeEn(startAt: number, endAt?: number): string {
  const a = new Date(startAt);
  const one = (d: Date) => `${d.getDate()} ${MONTHS_EN[d.getMonth()]} ${d.getFullYear()}`;
  if (!endAt) return one(a);
  const b = new Date(endAt);
  if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) return a.getDate() === b.getDate() ? one(a) : `${a.getDate()}–${one(b)}`;
  return `${one(a)} – ${one(b)}`;
}
