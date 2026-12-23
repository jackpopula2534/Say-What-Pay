import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { hiddenTrips, NO_TRIP, visibleTrips } from '../core/trips';
import type { Trip } from '../core/types';
import { useStore } from '../state/store';
import { Button, Card, Icon, Screen, T, TwoPane } from '../ui/kit';
import { useLayout, useTheme } from '../ui/theme';
import { StatusIcon, TripMenuSheet, TripRow, TripState, TripView, UndoHideBar, useTripTotals } from '../ui/trips';

/**
 * จัดการทริป: แถวกระชับ ไอคอนบอกสถานะ แตะแถวเพื่อเปิดตัวเลือก (เปิดได้ทีละแถว)
 * โครงหน้า: หัว (ตรึง) → รายการ (เลื่อน) → แถบปุ่ม "สร้างทริปใหม่" (ตรึง)
 */
export default function Trips() {
  const t = useTheme();
  const { trips, mainTrip } = useStore();
  const { wide, expanded, gutter } = useLayout();
  const totals = useTripTotals();
  const shown = visibleTrips(trips);
  const active = [...shown.filter((x) => x.id === mainTrip?.id), ...shown.filter((x) => !x.endedAt && x.id !== mainTrip?.id)];
  const ended = shown.filter((x) => x.endedAt);
  const hidden = hiddenTrips(trips);
  const loose = totals(NO_TRIP);
  const [open, setOpen] = useState<string | null>(null);
  const [menu, setMenu] = useState<Trip | null>(null);
  const openId = open !== null && (open === NO_TRIP || shown.some((x) => x.id === open)) ? open : null;
  // ทริปที่แสดงทางขวาบน iPad: แถวที่เปิดอยู่ ไม่งั้นใช้ทริปหลัก
  const sel = openId ?? mainTrip?.id ?? active[0]?.id ?? shown[0]?.id ?? NO_TRIP;
  const legend = (state: TripState) => (
    <View key={state} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <StatusIcon state={state} size={22} />
      <T size={12} color={t.ink2}>{state === 'main' ? 'ทริปหลัก' : state === 'live' ? 'กำลังเดินทาง' : 'จบแล้ว'}</T>
    </View>
  );
  const row = (trip: Trip) => <TripRow key={trip.id} trip={trip} open={openId === trip.id} onToggle={() => setOpen(openId === trip.id ? null : trip.id)} onMore={() => setMenu(trip)} />;

  const list = (
    <>
      {shown.length === 0 ? (
        <Card flat style={{ backgroundColor: t.s2, gap: 6, paddingVertical: 20 }}>
          <T w={700} size={17}>{hidden.length > 0 ? 'ทริปทั้งหมดถูกซ่อนอยู่' : 'ยังไม่มีทริป'}</T>
          <T size={14} color={t.ink2}>สร้างทริปแล้วตั้งเป็นทริปหลัก รายจ่ายทุกครั้งจะบันทึกลงทริปนั้นให้อัตโนมัติ</T>
        </Card>
      ) : (
        <View accessible accessibilityLabel="ความหมายของไอคอนสถานะ ดาวคือทริปหลัก เครื่องบินคือกำลังเดินทาง เครื่องหมายถูกคือจบแล้ว" style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 6 }}>
          {(['main', 'live', 'done'] as TripState[]).map(legend)}
        </View>
      )}
      {active.map(row)}
      {active.length > 0 && !mainTrip && <T size={13} color={t.amber}>ยังไม่มีทริปหลัก รายจ่ายใหม่จะอยู่ใน “ยังไม่จัดทริป” จนกว่าจะตั้งทริปหลัก</T>}
      {ended.map(row)}
      {loose.count > 0 && (
        <Pressable accessibilityRole="button" accessibilityLabel={`ยังไม่จัดทริป ${loose.count} รายการ`} onPress={() => (wide ? setOpen(NO_TRIP) : router.push({ pathname: '/trip', params: { id: NO_TRIP } }))} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 68, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 20, borderWidth: wide && sel === NO_TRIP ? 2 : 1, borderStyle: 'dashed', borderColor: wide && sel === NO_TRIP ? t.brand : t.line, backgroundColor: pressed ? t.s2 : 'transparent' })}>
          <StatusIcon state="loose" />
          <View style={{ flex: 1 }}>
            <T w={700} size={16}>ยังไม่จัดทริป</T>
            <T size={13} color={t.ink2}>{loose.count} รายการ</T>
          </View>
          <T w={700} size={15}>THB {Math.round(loose.thb).toLocaleString('en-US')}</T>
          <Icon name="right" size={20} color={t.ink3} />
        </Pressable>
      )}
      {hidden.length > 0 && (
        <Pressable accessibilityRole="button" accessibilityLabel={`ทริปที่ซ่อน ${hidden.length} ทริป แสดงอีกครั้งหรือลบถาวรได้`} onPress={() => router.push('/trips-hidden')} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52, paddingHorizontal: 12, borderRadius: 16, backgroundColor: pressed ? t.s2 : 'transparent' })}>
          <Icon name="eyeOff" size={20} color={t.ink2} />
          <T w={600} size={15} color={t.ink2} style={{ flex: 1 }}>ทริปที่ซ่อน · {hidden.length}</T>
          <Icon name="right" size={18} color={t.ink3} />
        </Pressable>
      )}
    </>
  );
  const bar = (
    <View style={{ gap: 10 }}>
      <UndoHideBar />
      <Button icon="plus" label="สร้างทริปใหม่" onPress={() => router.push('/trip-new')} />
    </View>
  );
  const sheet = <TripMenuSheet trip={menu} visible={!!menu} onClose={() => setMenu(null)} />;

  if (wide) {
    return (
      <Screen title="จัดการทริป" titleIcon="plane" maxWidth={1280}>
        <TwoPane leftWidth={expanded ? 420 : 340} leftScroll={false} left={<><ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 10, paddingBottom: 8 }} showsVerticalScrollIndicator={false}>{list}</ScrollView>{bar}</>} right={<TripView tripId={sel} compact actions />} />
        {sheet}
      </Screen>
    );
  }
  return (
    <Screen title="จัดการทริป" titleIcon="plane">
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: gutter, paddingTop: 4, gap: 10 }}>{list}</ScrollView>
      <View style={{ paddingHorizontal: gutter, paddingTop: 10, paddingBottom: 8, borderTopWidth: 1, borderTopColor: t.line, backgroundColor: t.bg }}>{bar}</View>
      {sheet}
    </Screen>
  );
}
