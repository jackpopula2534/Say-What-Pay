import { useEffect, useRef } from 'react';
import { pendingPlaceEntries } from '../core/places';
import { useStore } from '../state/store';
import { nameOfPosition } from './media';

/**
 * เติมชื่อสถานที่ให้รายการที่บันทึกไว้แค่พิกัดตอนออฟไลน์
 * ทำงานเมื่อเปิดแอปและเมื่อดึงอัตราแลกเปลี่ยนสำเร็จ (สัญญาณว่ามีเน็ตแล้ว) รอบละไม่เกิน 5 รายการ
 * ถ้าผู้ใช้แก้ชื่อสถานที่เองไปแล้ว (pending หายไป) จะไม่ถูกเขียนทับ
 */
export function usePlaceBackfill(): void {
  const { ready, history, liveRate, updateEntry } = useStore();
  const busy = useRef(false);
  const fetchedAt = liveRate?.fetchedAt;
  useEffect(() => {
    if (!ready || busy.current) return;
    const todo = pendingPlaceEntries(history);
    if (todo.length === 0) return;
    busy.current = true;
    (async () => {
      for (const h of todo) {
        const p = h.place;
        if (!p || p.lat === undefined || p.lng === undefined) continue;
        const named = await nameOfPosition(p.lat, p.lng);
        if (!named) break; // ยังไม่มีเน็ต หยุดรอบนี้
        updateEntry(h.id, { place: { ...named, lat: p.lat, lng: p.lng } });
      }
      busy.current = false;
    })();
    // ไม่ใส่ history ใน deps เพื่อไม่ให้วนเรียกทุกครั้งที่ประวัติเปลี่ยน
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, fetchedAt]);
}
