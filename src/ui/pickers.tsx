import { router } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Switch, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fmtBaht } from '../core/format';
import { summarize } from '../core/summary';
import { MAX_ATTACHMENTS } from '../core/tags';
import { activeTrips, entriesOfTrip, recentPlaces, tripDateLabel, visibleTrips } from '../core/trips';
import type { Attachment, Place, Trip } from '../core/types';
import { useStore } from '../state/store';
import { Button, Icon, IconButton, T } from './kit';
import { currentPlace, pickDocument, pickFromCamera, pickFromLibrary, PickResult } from './media';
import { IconName, useLayout, useTheme } from './theme';

/** แผ่นเลื่อนขึ้นจากล่าง (มือถือ) หรือหน้าต่างกลางจอ (iPad) */
/** header = ส่วนที่ตรึงไว้เหนือรายการ (เช่น ช่องค้นหา) · footer = ปุ่มของแผ่น ตรึงอยู่ล่างเสมอ รายการตรงกลางเท่านั้นที่เลื่อน */
export function Sheet({ visible, onClose, title, subtitle, children, footer, header }: { visible: boolean; onClose: () => void; title: string; subtitle?: string; children: React.ReactNode; footer?: React.ReactNode; header?: React.ReactNode }) {
  const t = useTheme();
  const { wide, height } = useLayout();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType={wide ? 'fade' : 'slide'} onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: wide ? 'center' : 'flex-end', alignItems: wide ? 'center' : 'stretch', backgroundColor: 'rgba(22,26,58,0.45)' }}>
        <Pressable accessibilityLabel="ปิด" onPress={onClose} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
        <View accessibilityViewIsModal style={[{ backgroundColor: t.bg, maxHeight: height * 0.88, paddingHorizontal: 20, paddingTop: 10, gap: 10 }, wide ? { width: 560, borderRadius: 28, paddingBottom: 24 } : { borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingBottom: Math.max(insets.bottom, 12) + 12 }]}>
          {!wide && <View style={{ alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: t.line }} />}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: 4 }}>
            <View style={{ flex: 1 }}>
              <T w={700} size={20} accessibilityRole="header">{title}</T>
              {subtitle && <T size={14} color={t.ink2}>{subtitle}</T>}
            </View>
            <IconButton name="close" label="ปิด" onPress={onClose} />
          </View>
          {header}
          <ScrollView style={{ flexGrow: 0, flexShrink: 1 }} contentContainerStyle={{ gap: 10, paddingBottom: 4 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
          {footer}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/** แถวตัวเลือกขนาดใหญ่ กดได้ทั้งแถว */
export function OptionRow({ icon, title, subtitle, onPress, right, tone, dashed, selected, disabled }: { icon?: IconName; title: string; subtitle?: string; onPress: () => void; right?: React.ReactNode; tone?: string; dashed?: boolean; selected?: boolean; disabled?: boolean }) {
  const t = useTheme();
  const c = tone ?? t.brand;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected, disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 20, borderWidth: selected ? 2 : 1, borderStyle: dashed ? 'dashed' : 'solid', borderColor: selected ? t.brand : t.line, backgroundColor: selected ? t.brandT : dashed ? 'transparent' : pressed ? t.s2 : t.s1, opacity: disabled ? 0.45 : 1 })}>
      {icon && (
        <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: t.brandT, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={icon} size={22} color={c} />
        </View>
      )}
      <View style={{ flex: 1 }}>
        <T w={600} size={16} color={dashed ? c : t.ink}>{title}</T>
        {subtitle && <T size={13} color={t.ink2}>{subtitle}</T>}
      </View>
      {right}
    </Pressable>
  );
}

export function RadioDot({ on }: { on: boolean }) {
  const t = useTheme();
  return (
    <View style={{ width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: on ? t.brand : t.ink3, alignItems: 'center', justifyContent: 'center' }}>
      {on && <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: t.brand }} />}
    </View>
  );
}

/** แผ่นเลือกวิธีแนบไฟล์: ถ่ายรูป / คลังรูป / ไฟล์ */
export function AttachSheet({ visible, onClose, count, onAdd }: { visible: boolean; onClose: () => void; count: number; onAdd: (items: Attachment[]) => void }) {
  const t = useTheme();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const left = MAX_ATTACHMENTS - count;
  const run = async (fn: () => Promise<PickResult>) => {
    setBusy(true);
    setMsg(null);
    try {
      const r = await fn();
      if (r.denied) setMsg('ยังไม่ได้อนุญาตให้ใช้กล้อง เปิดสิทธิ์ได้ในการตั้งค่าของเครื่อง');
      else if (r.items.length > 0) {
        onAdd(r.items.slice(0, left));
        onClose();
      }
    } catch {
      setMsg('แนบไฟล์ไม่สำเร็จ ลองอีกครั้ง');
    }
    setBusy(false);
  };
  return (
    <Sheet visible={visible} onClose={onClose} title="แนบรูปหรือสลิป" subtitle={`แนบแล้ว ${count} / ${MAX_ATTACHMENTS} ไฟล์`}>
      <OptionRow icon="camera" title="ถ่ายรูปบิลหรือสลิป" subtitle="เปิดกล้องแล้วแนบทันที" disabled={busy || left <= 0} onPress={() => run(pickFromCamera)} />
      <OptionRow icon="image" title="เลือกจากคลังรูปภาพ" subtitle={left > 1 ? `เลือกได้อีก ${left} รูป` : 'เลือกได้อีก 1 รูป'} disabled={busy || left <= 0} onPress={() => run(() => pickFromLibrary(left))} />
      <OptionRow icon="file" title="เลือกไฟล์" subtitle="PDF หรือรูปภาพ" disabled={busy || left <= 0} onPress={() => run(pickDocument)} />
      {busy && <ActivityIndicator color={t.brand} />}
      {msg && <T size={14} color={t.amber} accessibilityRole="alert">{msg}</T>}
      <T size={13} color={t.ink3}>ไฟล์เก็บในเครื่องนี้เท่านั้น ไม่ถูกอัปโหลดไปที่ไหน</T>
    </Sheet>
  );
}

/** เลือกสถานที่: ตำแหน่งปัจจุบัน / ที่ใช้ล่าสุด / พิมพ์ชื่อเอง */
export function PlaceSheet({ visible, onClose, current, onPick }: { visible: boolean; onClose: () => void; current?: Place; onPick: (p: Place | undefined) => void }) {
  const t = useTheme();
  const { history } = useStore();
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const recent = useMemo(() => recentPlaces(history, 6), [history]);
  const query = q.trim();
  const shown = recent.filter((p) => !query || p.name.toLowerCase().includes(query.toLowerCase()));
  useEffect(() => {
    if (visible) {
      setQ('');
      setMsg(null);
    }
  }, [visible]);
  const pick = (p: Place | undefined) => {
    onPick(p);
    onClose();
  };
  const useCurrent = async () => {
    setBusy(true);
    setMsg(null);
    const p = await currentPlace(true);
    setBusy(false);
    if (p === 'denied') setMsg('ยังไม่ได้อนุญาตให้ใช้ตำแหน่ง พิมพ์ชื่อสถานที่เองได้ หรือเปิดสิทธิ์ในการตั้งค่าของเครื่อง');
    else if (!p) setMsg('หาตำแหน่งไม่ได้ในตอนนี้ ลองอีกครั้งหรือพิมพ์ชื่อสถานที่เอง');
    else pick(p);
  };
  return (
    <Sheet visible={visible} onClose={onClose} title="เลือกสถานที่" subtitle="บอกว่าจ่ายเงินที่ไหน">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, height: 52, borderRadius: 18, borderWidth: 2, borderColor: t.brand, backgroundColor: t.s1, paddingHorizontal: 14 }}>
        <T w={700} size={18} color={t.brand}>@</T>
        <TextInput accessibilityLabel="พิมพ์ชื่อสถานที่" value={q} onChangeText={setQ} placeholder="พิมพ์ชื่อร้านหรือสถานที่" placeholderTextColor={t.ink3} returnKeyType="done" onSubmitEditing={() => query && pick({ name: query.slice(0, 60), lat: current?.lat, lng: current?.lng })} style={{ flex: 1, fontFamily: 'Prompt_400Regular', fontSize: 16, color: t.ink, padding: 0 }} />
      </View>
      {query.length > 0 && <OptionRow icon="plus" dashed title={`ใช้ชื่อ “${query}”`} subtitle="พิมพ์เองได้ ไม่ต้องมีเน็ต" onPress={() => pick({ name: query.slice(0, 60), lat: current?.lat, lng: current?.lng })} />}
      <OptionRow icon="locate" title="ใช้ตำแหน่งปัจจุบัน" subtitle="หาชื่อสถานที่จาก GPS ของเครื่อง" disabled={busy} right={busy ? <ActivityIndicator color={t.brand} /> : undefined} onPress={useCurrent} />
      {msg && <T size={14} color={t.amber} accessibilityRole="alert">{msg}</T>}
      {shown.length > 0 && <T w={600} size={12} color={t.ink3}>ใช้ล่าสุด</T>}
      {shown.map((p) => (
        <OptionRow key={p.name} icon="clock" tone={t.ink2} title={p.name} subtitle={p.detail} selected={current?.name === p.name} onPress={() => pick(p)} />
      ))}
      {current && <OptionRow icon="trash" tone={t.red} title="ไม่ระบุสถานที่" subtitle={`ลบ “${current.name}” ออกจากรายการนี้`} onPress={() => pick(undefined)} />}
    </Sheet>
  );
}

/** เลือกทริป: value = id ทริป หรือ null (ไม่ลงทริป) */
export function TripSheet({ visible, onClose, value, onPick, title = 'บันทึกรายจ่ายนี้ลงทริปไหน', includeEnded, allowMain }: { visible: boolean; onClose: () => void; value: string | null; onPick: (id: string | null, makeMain: boolean) => void; title?: string; includeEnded?: boolean; allowMain?: boolean }) {
  const t = useTheme();
  const { trips, history, mainTrip } = useStore();
  const [sel, setSel] = useState<string | null>(value);
  const [makeMain, setMakeMain] = useState(false);
  useEffect(() => {
    if (visible) {
      setSel(value);
      setMakeMain(false);
    }
  }, [visible, value]);
  // ทริปที่ซ่อนไม่ขึ้นในตัวเลือก ยกเว้นทริปที่รายการนี้อยู่ในตอนนี้ (จะได้เห็นว่าอยู่ทริปไหน)
  const list: Trip[] = [...(includeEnded ? visibleTrips(trips) : activeTrips(trips)), ...trips.filter((x) => x.hiddenAt && x.id === value)];
  const canMain = allowMain && sel !== null && sel !== mainTrip?.id && activeTrips(trips).some((x) => x.id === sel);
  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title={title}
      subtitle={includeEnded ? undefined : 'แสดงเฉพาะทริปที่กำลังเดินทาง'}
      footer={
        <View style={{ gap: 8 }}>
          {canMain && (
            <Pressable accessibilityRole="switch" aria-checked={makeMain} accessibilityState={{ checked: makeMain }} onPress={() => setMakeMain((v) => !v)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 }}>
              <T w={600} size={15} style={{ flex: 1 }}>ใช้ทริปที่เลือกเป็นทริปหลักต่อไป</T>
              <Switch value={makeMain} onValueChange={setMakeMain} trackColor={{ true: t.brand, false: t.ink3 }} />
            </Pressable>
          )}
          <Button label="ใช้ทริปนี้" onPress={() => { onPick(sel, makeMain && !!canMain); onClose(); }} />
        </View>
      }>
      {list.map((trip) => {
        const s = summarize(entriesOfTrip(history, trip.id, trips));
        return (
          <OptionRow key={trip.id} title={trip.name} subtitle={`${trip.hiddenAt ? 'ซ่อนอยู่ · ' : trip.id === mainTrip?.id ? 'ทริปหลัก · ' : trip.endedAt ? 'จบแล้ว · ' : ''}${tripDateLabel(trip)} · ${s.count} รายการ · THB ${fmtBaht(s.totalThb)}`} selected={sel === trip.id} onPress={() => setSel(trip.id)} right={<RadioDot on={sel === trip.id} />} />
        );
      })}
      <OptionRow title="ไม่ลงทริป" subtitle="เก็บไว้ใน “ยังไม่จัดทริป” ย้ายเข้าทริปทีหลังได้" selected={sel === null} onPress={() => setSel(null)} right={<RadioDot on={sel === null} />} />
      <OptionRow icon="plus" dashed title="สร้างทริปใหม่" subtitle="ตั้งชื่อแล้วใช้ได้ทันที" onPress={() => { onClose(); router.push('/trip-new'); }} />
    </Sheet>
  );
}

const WEEK = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];

/** ปฏิทินเลือกวัน (ไม่พึ่งไลบรารีเพิ่ม) */
export function CalendarSheet({ visible, onClose, value, onPick, title, min }: { visible: boolean; onClose: () => void; value: number; onPick: (at: number) => void; title: string; min?: number }) {
  const t = useTheme();
  const [month, setMonth] = useState(() => new Date(value));
  useEffect(() => {
    if (visible) setMonth(new Date(value));
  }, [visible, value]);
  const y = month.getFullYear();
  const m = month.getMonth();
  const first = new Date(y, m, 1).getDay();
  const days = new Date(y, m + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7 !== 0) cells.push(null);
  const same = (d: number, at: number) => {
    const x = new Date(at);
    return x.getFullYear() === y && x.getMonth() === m && x.getDate() === d;
  };
  const minDay = min !== undefined ? new Date(new Date(min).setHours(0, 0, 0, 0)).getTime() : undefined;
  return (
    <Sheet visible={visible} onClose={onClose} title={title}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <IconButton name="back" label="เดือนก่อนหน้า" onPress={() => setMonth(new Date(y, m - 1, 1))} />
        <T w={700} size={17}>{month.toLocaleDateString('th-TH', { month: 'long', year: 'numeric' })}</T>
        <IconButton name="right" label="เดือนถัดไป" onPress={() => setMonth(new Date(y, m + 1, 1))} />
      </View>
      <View style={{ flexDirection: 'row' }}>
        {WEEK.map((w) => <T key={w} size={12} color={t.ink3} style={{ flex: 1, textAlign: 'center' }}>{w}</T>)}
      </View>
      {Array.from({ length: cells.length / 7 }, (_, r) => (
        <View key={r} style={{ flexDirection: 'row' }}>
          {cells.slice(r * 7, r * 7 + 7).map((d, i) => {
            if (d === null) return <View key={i} style={{ flex: 1, height: 48 }} />;
            const at = new Date(y, m, d, 12).getTime();
            const off = minDay !== undefined && at < minDay;
            const on = same(d, value);
            const today = same(d, Date.now());
            return (
              <Pressable key={i} accessibilityRole="button" accessibilityLabel={new Date(at).toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' })} accessibilityState={{ selected: on, disabled: off }} disabled={off} onPress={() => { onPick(at); onClose(); }} style={{ flex: 1, height: 48, alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? t.brand : 'transparent', borderWidth: today && !on ? 1 : 0, borderColor: t.brand }}>
                  <T w={on ? 700 : 500} size={16} color={on ? t.onBrand : off ? t.ink3 : t.ink} style={{ opacity: off ? 0.45 : 1 }}>{d}</T>
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </Sheet>
  );
}
