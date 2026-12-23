import type { HistoryEntry } from './types';

/** รายการที่บันทึกสถานที่ไว้แค่พิกัด (ตอนออฟไลน์) และยังรอเติมชื่อ — ใหม่สุดก่อน จำกัดจำนวนต่อรอบ */
export function pendingPlaceEntries(history: HistoryEntry[], limit = 5): HistoryEntry[] {
  return history
    .filter((h) => h.place?.pending && h.place.lat !== undefined && h.place.lng !== undefined)
    .sort((a, b) => b.at - a.at)
    .slice(0, limit);
}
