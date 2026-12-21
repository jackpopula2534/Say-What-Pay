/**
 * อัตราแลกเปลี่ยนอ้างอิงจาก Frankfurter (frankfurter.dev) — API เปิด ไม่ต้องใช้ key
 * เป็นอัตรากลางอ้างอิงรายวันจากธนาคารกลาง ไม่ใช่เรทที่ร้านแลกเงินให้จริง
 */
export interface LiveRate {
  rate: number;
  fetchedAt: number; // เวลาที่แอปดึงข้อมูลสำเร็จ
  asOf?: string; // วันที่ของอัตราตามแหล่งข้อมูล (ถ้ามี)
}

const API = 'https://api.frankfurter.dev/v2/rate';
export const RATE_SOURCE_NAME = 'Frankfurter (frankfurter.dev)';
export const STALE_AFTER_MS = 24 * 60 * 60 * 1000;

/** อ่านผลลัพธ์จาก API แบบระวัง: ต้องมี rate เป็นตัวเลขบวก */
export function parseRateResponse(body: unknown, now: number): LiveRate | null {
  if (!body || typeof body !== 'object') return null;
  const b = body as Record<string, unknown>;
  const rate = typeof b.rate === 'number' ? b.rate : Number(b.rate);
  if (!Number.isFinite(rate) || rate <= 0) return null;
  return { rate, fetchedAt: now, asOf: typeof b.date === 'string' ? b.date : undefined };
}

export async function fetchRateToThb(code: string, timeoutMs = 8000): Promise<LiveRate | null> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${API}/${code}/THB`, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
    if (!res.ok) return null;
    return parseRateResponse(await res.json(), Date.now());
  } catch {
    return null; // ออฟไลน์หรือเรียกไม่สำเร็จ: ใช้อัตราล่าสุดที่เก็บไว้
  } finally {
    clearTimeout(timer);
  }
}

export type RateSource = 'mine' | 'live' | 'stale' | 'sample';

export function rateSourceOf(mode: 'auto' | 'mine', live: LiveRate | undefined, now: number): RateSource {
  if (mode === 'mine') return 'mine';
  if (!live) return 'sample';
  return now - live.fetchedAt > STALE_AFTER_MS ? 'stale' : 'live';
}
