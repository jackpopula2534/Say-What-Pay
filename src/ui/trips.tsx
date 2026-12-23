import { router } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { fmtBaht } from '../core/format';
import { summarize } from '../core/summary';
import { activeTrips, entriesOfTrip, NO_TRIP, tripDateLabel, tripDayNumber, tripDays, visibleTrips } from '../core/trips';
import type { Trip } from '../core/types';
import { useStore } from '../state/store';
import { Button, Icon, IconButton, T } from './kit';
import { deleteAttachmentFiles } from './media';
import { OptionRow, RadioDot, Sheet } from './pickers';
import { IconName, useTheme } from './theme';
import { TripSummary } from './TripSummary';

export function Badge({ label, kind }: { label: string; kind: 'main' | 'live' | 'done' }) {
  const t = useTheme();
  const bg = kind === 'main' ? t.brand : kind === 'live' ? t.tealT : t.s2;
  const fg = kind === 'main' ? t.onBrand : kind === 'live' ? t.teal : t.ink2;
  return (
    <View style={{ height: 24, paddingHorizontal: 10, borderRadius: 12, backgroundColor: bg, justifyContent: 'center' }}>
      <T w={700} size={12} color={fg}>{label}</T>
    </View>
  );
}

export type TripState = 'main' | 'live' | 'done' | 'hidden';
export const STATE_LABEL: Record<TripState, string> = { main: 'ทริปหลัก', live: 'กำลังเดินทาง', done: 'จบแล้ว', hidden: 'ซ่อนอยู่' };
const STATE_ICON: Record<TripState, IconName> = { main: 'star', live: 'plane', done: 'check', hidden: 'eyeOff' };

export function tripState(trip: Trip, mainId: string | undefined): TripState {
  return trip.hiddenAt ? 'hidden' : trip.endedAt ? 'done' : trip.id === mainId ? 'main' : 'live';
}

/** ไอคอนวงกลมบอกสถานะทริป: ดาวพื้นน้ำเงิน = ทริปหลัก, เครื่องบินพื้นเขียวอมฟ้า = กำลังเดินทาง, เครื่องหมายถูกพื้นเทา = จบแล้ว */
export function StatusIcon({ state, size = 44 }: { state: TripState | 'all' | 'loose'; size?: number }) {
  const t = useTheme();
  const bg = state === 'main' ? t.brand : state === 'live' ? t.tealT : state === 'all' || state === 'loose' ? t.brandT : t.s2;
  const fg = state === 'main' ? t.onBrand : state === 'live' ? t.teal : state === 'all' || state === 'loose' ? t.brand : t.ink2;
  const icon: IconName = state === 'all' ? 'grid' : state === 'loose' ? 'tag' : STATE_ICON[state];
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon} size={Math.round(size * 0.46)} color={fg} stroke={2.2} />
    </View>
  );
}

export function tripMeta(trip: Trip, now: number): string {
  const day = trip.endedAt ? null : tripDayNumber(trip, now);
  const total = trip.endAt ? tripDays(trip, now) : null;
  return [tripDateLabel(trip), day ? (total ? `วันที่ ${day} จาก ${total}` : `วันที่ ${day}`) : null].filter(Boolean).join(' · ');
}

/** "วันที่ 3 จาก 5" / "วันที่ 3" / "จบแล้ว" */
export function tripProgress(trip: Trip, now: number): string {
  if (trip.endedAt) return 'จบแล้ว';
  const day = tripDayNumber(trip, now);
  if (!day) return tripDateLabel(trip);
  return trip.endAt ? `วันที่ ${day} จาก ${tripDays(trip, now)}` : `วันที่ ${day}`;
}

/** ยอดรวมสั้น ๆ ของทริป สำหรับแถวในรายการ */
export function useTripTotals() {
  const { trips, history } = useStore();
  return useMemo(() => {
    const m = new Map<string, { count: number; thb: number }>();
    for (const id of [...trips.map((x) => x.id), NO_TRIP]) {
      const s = summarize(entriesOfTrip(history, id, trips));
      m.set(id, { count: s.count, thb: s.totalThb });
    }
    return (id: string) => m.get(id) ?? { count: 0, thb: 0 };
  }, [trips, history]);
}

export const totalLabel = (x: { count: number; thb: number }) => `${x.count} รายการ · THB ${fmtBaht(x.thb)}`;
const shortBaht = (thb: number) => `THB ${Math.round(thb).toLocaleString('en-US')}`;

/** แถบปุ่มหลักของทริป ไม่เกิน 2 ปุ่ม: แชร์ + จบทริป (หรือเปิดอีกครั้ง) */
export function TripActions({ trip, count }: { trip: Trip; count: number }) {
  const { endTrip, reopenTrip } = useStore();
  return (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      <Button style={{ flex: 1.3 }} icon="share" label="แชร์ทริป" disabled={count === 0} onPress={() => router.push({ pathname: '/share', params: { trip: trip.id } })} />
      {trip.endedAt ? <Button style={{ flex: 1 }} kind="secondary" label="เปิดอีกครั้ง" onPress={() => reopenTrip(trip.id)} /> : <Button style={{ flex: 1 }} kind="secondary" label="จบทริป" onPress={() => endTrip(trip.id)} />}
    </View>
  );
}

/** ปุ่มไอคอนพร้อมชื่อ ในแถวตัวเลือกของทริป */
function RowAction({ icon, label, onPress, tone, disabled }: { icon: IconName; label: string; onPress: () => void; tone?: string; disabled?: boolean }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress} style={({ pressed }) => ({ flex: 1, height: 60, borderRadius: 16, backgroundColor: pressed ? t.s2 : t.s1, borderWidth: 1, borderColor: t.line, alignItems: 'center', justifyContent: 'center', gap: 3, opacity: disabled ? 0.4 : 1 })}>
      <Icon name={icon} size={20} color={tone ?? t.brand} />
      <T w={600} size={12} color={tone ?? t.ink} numberOfLines={1}>{label}</T>
    </Pressable>
  );
}

/**
 * แถวทริปแบบกระชับในหน้าจัดการทริป: ไอคอนบอกสถานะ ชื่อ ยอด
 * แตะแถวเพื่อเปิดตัวเลือก 4 ปุ่มตามสถานะของทริป (เปิดได้ทีละแถว)
 */
export function TripRow({ trip, open, selected, onToggle, onMore }: { trip: Trip; open: boolean; selected?: boolean; onToggle: () => void; onMore: () => void }) {
  const t = useTheme();
  const { mainTrip, setMainTrip, endTrip, reopenTrip, hideTrip } = useStore();
  const totals = useTripTotals();
  const state = tripState(trip, mainTrip?.id);
  const x = totals(trip.id);
  const now = Date.now();
  const day = trip.endedAt ? null : tripDayNumber(trip, now);
  const meta = [day ? (trip.endAt ? `วันที่ ${day}/${tripDays(trip, now)}` : `วันที่ ${day}`) : null, `${x.count} รายการ`].filter(Boolean).join(' · ');
  return (
    <View style={{ borderRadius: 20, borderWidth: open || selected ? 2 : 1, borderColor: open || selected ? t.brand : t.line, backgroundColor: open ? t.brandT : t.s1, overflow: 'hidden' }}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={`${trip.name} ${STATE_LABEL[state]} ${meta} ${shortBaht(x.thb)} แตะเพื่อ${open ? 'ปิด' : 'เปิด'}ตัวเลือก`} onPress={onToggle} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 68, paddingVertical: 10, paddingHorizontal: 12, backgroundColor: pressed && !open ? t.s2 : 'transparent' })}>
        <StatusIcon state={state} />
        <View style={{ flex: 1 }}>
          <T w={700} size={16} numberOfLines={1}>{trip.name}</T>
          <T size={13} color={t.ink2} numberOfLines={1}><T w={600} size={13} color={state === 'main' ? t.brand : state === 'live' ? t.teal : t.ink2}>{STATE_LABEL[state]}</T> · {meta}</T>
        </View>
        <T w={700} size={15} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={{ maxWidth: '38%' }}>{shortBaht(x.thb)}</T>
        <Icon name={open ? 'up' : 'down'} size={20} color={t.ink3} />
      </Pressable>
      {open && (
        <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 10, paddingBottom: 10 }}>
          <RowAction icon="chart" label="ดูสรุป" onPress={() => router.push({ pathname: '/trip', params: { id: trip.id } })} />
          <RowAction icon="share" label="แชร์" disabled={x.count === 0} onPress={() => router.push({ pathname: '/share', params: { trip: trip.id } })} />
          {state === 'main' && <RowAction icon="flag" label="จบทริป" onPress={() => endTrip(trip.id)} />}
          {state === 'live' && <RowAction icon="star" label="ตั้งเป็นหลัก" onPress={() => setMainTrip(trip.id)} />}
          {state === 'done' && <RowAction icon="refresh" label="เปิดอีกครั้ง" onPress={() => reopenTrip(trip.id)} />}
          {state === 'done' ? <RowAction icon="eyeOff" label="ซ่อน" onPress={() => hideTrip(trip.id)} /> : <RowAction icon="more" label="เพิ่มเติม" onPress={onMore} />}
        </View>
      )}
    </View>
  );
}

/**
 * เมนูของทริป (ปุ่ม ⋯): แก้ไข ตั้งเป็นหลัก จบ/เปิดอีกครั้ง ซ่อน ลบถาวร
 * การลบถาวรอยู่ในแผ่นเดียวกัน: เลือกว่าจะเก็บหรือลบรายจ่าย แล้วต้องติ๊กยืนยันก่อนปุ่มลบจะกดได้
 *  start = 'delete' เปิดมาที่ขั้นยืนยันลบเลย (ใช้ในหน้าทริปที่ซ่อน)
 */
export function TripMenuSheet({ trip, visible, onClose, onGone, start = 'menu' }: { trip: Trip | null; visible: boolean; onClose: () => void; onGone?: () => void; start?: 'menu' | 'delete' }) {
  const t = useTheme();
  const { history, trips, mainTrip, setMainTrip, endTrip, reopenTrip, hideTrip, unhideTrip, deleteTrip } = useStore();
  const [mode, setMode] = useState<'menu' | 'delete'>(start);
  const [withEntries, setWithEntries] = useState(false);
  const [sure, setSure] = useState(false);
  useEffect(() => {
    if (visible) {
      setMode(start);
      setWithEntries(false);
      setSure(false);
    }
  }, [visible, start, trip?.id]);
  const stats = useMemo(() => (trip ? summarize(entriesOfTrip(history, trip.id, trips)) : null), [trip, history, trips]);
  if (!trip || !stats) return null;
  const state = tripState(trip, mainTrip?.id);
  const count = stats.count;
  const act = (fn: () => void, gone?: boolean) => () => {
    fn();
    onClose();
    if (gone) onGone?.();
  };
  const remove = () => {
    const removed = deleteTrip(trip.id, withEntries && count > 0);
    void deleteAttachmentFiles(removed.flatMap((h) => h.attachments ?? []));
    onClose();
    onGone?.();
  };

  if (mode === 'delete') {
    return (
      <Sheet
        visible={visible}
        onClose={onClose}
        title={`ลบ “${trip.name}” ถาวร?`}
        subtitle={count > 0 ? `ทริปนี้มีรายจ่าย ${count} รายการ` : 'ทริปนี้ยังไม่มีรายจ่าย'}
        footer={
          <View style={{ gap: 10 }}>
            <Pressable accessibilityRole="checkbox" aria-checked={sure} accessibilityState={{ checked: sure }} onPress={() => setSure((v) => !v)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 }}>
              <View style={{ width: 28, height: 28, borderRadius: 8, borderWidth: 2, borderColor: sure ? t.red : t.ink3, backgroundColor: sure ? t.red : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                {sure && <Icon name="check" size={18} color="#FFFFFF" stroke={3} />}
              </View>
              <T w={600} size={15} style={{ flex: 1 }}>เข้าใจแล้วว่ากู้คืนไม่ได้</T>
            </Pressable>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button style={{ flex: 1 }} kind="secondary" label="ยกเลิก" onPress={onClose} />
              <Button style={{ flex: 1, backgroundColor: t.red }} icon="trash" label="ลบถาวร" disabled={!sure} onPress={remove} />
            </View>
          </View>
        }>
        {count > 0 && (
          <>
            <OptionRow title="ลบเฉพาะทริป เก็บรายจ่ายไว้" subtitle={`รายจ่าย ${count} รายการย้ายไปอยู่ “ยังไม่จัดทริป”`} selected={!withEntries} onPress={() => setWithEntries(false)} right={<RadioDot on={!withEntries} />} />
            <OptionRow title="ลบทริปพร้อมรายจ่ายทั้งหมด" subtitle={`ลบรายจ่าย ${count} รายการ รูปและสลิปที่แนบ เงินในกระเป๋าไม่เปลี่ยน`} selected={withEntries} onPress={() => setWithEntries(true)} right={<RadioDot on={withEntries} />} />
          </>
        )}
      </Sheet>
    );
  }
  return (
    <Sheet visible={visible} onClose={onClose} title={trip.name} subtitle={`${STATE_LABEL[state]} · ${count} รายการ · THB ${fmtBaht(stats.totalThb)}`}>
      <OptionRow icon="edit" title="แก้ไขทริป" subtitle="ชื่อ วันที่ งบประมาณ" onPress={act(() => router.push({ pathname: '/trip-new', params: { id: trip.id } }))} />
      {state === 'live' && <OptionRow icon="star" title="ตั้งเป็นทริปหลัก" subtitle="รายจ่ายใหม่จะบันทึกลงทริปนี้" onPress={act(() => setMainTrip(trip.id))} />}
      {state === 'hidden' ? (
        <OptionRow icon="eye" title="แสดงทริปอีกครั้ง" subtitle="กลับมาอยู่ในรายการทริปและตัวเลือก" onPress={act(() => unhideTrip(trip.id))} />
      ) : (
        <>
          {trip.endedAt ? <OptionRow icon="refresh" title="เปิดทริปอีกครั้ง" subtitle="กลับมารับรายจ่ายใหม่ได้" onPress={act(() => reopenTrip(trip.id))} /> : <OptionRow icon="flag" title="จบทริปนี้" subtitle="ไม่รับรายจ่ายใหม่ ยังดูสรุปและเปิดกลับมาใช้ได้" onPress={act(() => endTrip(trip.id))} />}
          <OptionRow icon="eyeOff" title="ซ่อนทริป" subtitle="ไม่แสดงในรายการและตัวเลือก กู้กลับได้" onPress={act(() => hideTrip(trip.id), true)} />
        </>
      )}
      <OptionRow icon="trash" tone={t.red} title="ลบทริปถาวร" subtitle="กู้คืนไม่ได้" onPress={() => setMode('delete')} />
    </Sheet>
  );
}

/** แถบแจ้งหลังซ่อนทริปหรือจบทริป พร้อมปุ่มเลิกทำ หายเองใน 6 วินาที (แสดงการกระทำล่าสุดอย่างเดียว) */
export function UndoHideBar() {
  const t = useTheme();
  const { lastHidden, unhideTrip, clearLastHidden, lastEnded, undoEndTrip, clearLastEnded } = useStore();
  useEffect(() => {
    if (!lastHidden) return;
    const timer = setTimeout(clearLastHidden, 6000);
    return () => clearTimeout(timer);
  }, [lastHidden, clearLastHidden]);
  useEffect(() => {
    if (!lastEnded) return;
    const timer = setTimeout(clearLastEnded, 6000);
    return () => clearTimeout(timer);
  }, [lastEnded, clearLastEnded]);
  const item = lastHidden ? { icon: 'eyeOff' as IconName, text: `ซ่อน “${lastHidden.name}” แล้ว`, label: 'เลิกทำการซ่อนทริป', undo: () => unhideTrip(lastHidden.id) } : lastEnded ? { icon: 'flag' as IconName, text: `จบ “${lastEnded.name}” แล้ว`, label: 'เลิกทำการจบทริป', undo: undoEndTrip } : null;
  if (!item) return null;
  return (
    <View accessibilityRole="alert" style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52, paddingLeft: 16, paddingRight: 6, borderRadius: 16, backgroundColor: t.neutral }}>
      <Icon name={item.icon} size={18} color={t.onNeutral} />
      <T w={600} size={14} color={t.onNeutral} numberOfLines={1} style={{ flex: 1 }}>{item.text}</T>
      <Pressable accessibilityRole="button" accessibilityLabel={item.label} onPress={item.undo} hitSlop={6} style={{ height: 44, paddingHorizontal: 14, justifyContent: 'center' }}>
        <T w={700} size={15} color={t.sun}>เลิกทำ</T>
      </Pressable>
    </View>
  );
}

/**
 * แผ่นสลับทริปของแท็บทริป: รายการเลื่อนได้ ปุ่มจัดการและสร้างทริปตรึงอยู่ล่างแผ่น
 * เลือกทริปที่กำลังเดินทาง = ตั้งเป็นทริปหลักด้วย (รายจ่ายใหม่ลงทริปนั้น) · ทริปที่จบแล้วเป็นการเปิดดูอย่างเดียว
 */
export function TripSwitchSheet({ visible, onClose, value, onPick, all }: { visible: boolean; onClose: () => void; value: string; onPick: (id: string) => void; all: string }) {
  const t = useTheme();
  const { trips, history, mainTrip, setMainTrip } = useStore();
  const totals = useTripTotals();
  const now = Date.now();
  const shown = visibleTrips(trips);
  const list = [...shown.filter((x) => !x.endedAt), ...shown.filter((x) => x.endedAt)];
  const loose = totals(NO_TRIP);
  const row = (id: string, state: TripState | 'all' | 'loose', title: string, sub: string, thb: number, onPress: () => void) => {
    const on = value === id;
    return (
      <Pressable key={id} accessibilityRole="radio" aria-checked={on} accessibilityState={{ checked: on }} accessibilityLabel={`${title} ${sub}`} onPress={onPress} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 68, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 20, borderWidth: on ? 2 : 1, borderColor: on ? t.brand : t.line, backgroundColor: on ? t.brandT : pressed ? t.s2 : t.s1 })}>
        <StatusIcon state={state} />
        <View style={{ flex: 1 }}>
          <T w={700} size={16} numberOfLines={1}>{title}</T>
          <T size={13} color={t.ink2} numberOfLines={1}>{sub}</T>
        </View>
        <T w={700} size={14}>{shortBaht(thb)}</T>
        {on && <Icon name="check" size={20} color={t.brand} stroke={2.6} />}
      </Pressable>
    );
  };
  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title="เลือกทริป"
      subtitle={activeTrips(trips).length > 0 ? 'ทริปที่กำลังเดินทางที่เลือกจะเป็นทริปหลัก รายจ่ายใหม่ลงทริปนี้' : undefined}
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button style={{ flex: 1 }} kind="secondary" label="จัดการทริป" onPress={() => { onClose(); router.push('/trips'); }} />
          <Button style={{ flex: 1 }} icon="plus" label="สร้างทริปใหม่" onPress={() => { onClose(); router.push('/trip-new'); }} />
        </View>
      }>
      <View accessibilityRole="radiogroup" style={{ gap: 10 }}>
        {list.map((x) => {
          const s = totals(x.id);
          return row(x.id, tripState(x, mainTrip?.id), x.name, [x.endedAt ? 'จบแล้ว' : tripMeta(x, now), `${s.count} รายการ`].join(' · '), s.thb, () => { if (!x.endedAt) setMainTrip(x.id); onPick(x.id); onClose(); });
        })}
        {loose.count > 0 && row(NO_TRIP, 'loose', 'ยังไม่จัดทริป', `${loose.count} รายการ · รายจ่ายที่ยังไม่อยู่ในทริปใด`, loose.thb, () => { onPick(NO_TRIP); onClose(); })}
        {history.length > 0 && row(all, 'all', 'ทุกรายการ', `${history.length} รายการ · รวมทุกทริป`, summarize(history).totalThb, () => { onPick(all); onClose(); })}
      </View>
    </Sheet>
  );
}

/** สรุปของทริปหนึ่ง (หรือกลุ่ม "ยังไม่จัดทริป") — ใช้ในหน้า /trip และแผงขวาของหน้าจัดการทริปบน iPad */
export function TripView({ tripId, compact, actions }: { tripId: string; compact?: boolean; actions?: boolean }) {
  const t = useTheme();
  const { trips, history, mainTrip } = useStore();
  const trip = trips.find((x) => x.id === tripId) ?? null;
  const list = useMemo(() => entriesOfTrip(history, trip ? trip.id : NO_TRIP, trips), [history, trip, trips]);
  const [menu, setMenu] = useState(false);
  const now = Date.now();
  const state = trip ? tripState(trip, mainTrip?.id) : null;
  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
        <View style={{ flex: 1, gap: 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <T w={700} size={24} accessibilityRole="header" style={{ flexShrink: 1 }}>{trip ? trip.name : 'ยังไม่จัดทริป'}</T>
            {state && <Badge kind={state === 'main' ? 'main' : state === 'live' ? 'live' : 'done'} label={STATE_LABEL[state]} />}
          </View>
          <T size={14} color={t.ink2}>{trip ? `${tripMeta(trip, now)} · สกุลเงิน ${trip.currency}` : 'รายจ่ายที่ยังไม่ได้อยู่ในทริปใด เปิดรายการเพื่อย้ายเข้าทริปได้'}</T>
        </View>
        {trip && actions && <IconButton name="more" label="ตัวเลือกเพิ่มเติมของทริป" tint onPress={() => setMenu(true)} />}
      </View>
      {trip && actions && <TripActions trip={trip} count={list.length} />}
      <TripSummary history={list} compact={compact} budgetThb={trip?.budgetThb} days={trip && (trip.endAt || trip.endedAt) ? tripDays(trip, now) : undefined} />
      <TripMenuSheet trip={trip} visible={menu} onClose={() => setMenu(false)} />
    </>
  );
}
