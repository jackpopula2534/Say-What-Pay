import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { CATEGORIES, CATEGORY_LABEL } from '../../core/categories';
import { fmtBaht } from '../../core/format';
import { summarize } from '../../core/summary';
import { matchesQuery, tagStats } from '../../core/tags';
import { activeTrips, entriesOfTrip, NO_TRIP, tripDays, visibleTrips } from '../../core/trips';
import type { Category } from '../../core/types';
import { useStore } from '../../state/store';
import { SuggestTag } from '../../ui/details';
import { EntryRow } from '../../ui/EntryRow';
import { Button, Card, Icon, IconButton, Screen, SoftCard, T } from '../../ui/kit';
import { cardShadow, useLayout, useTheme } from '../../ui/theme';
import { StatusIcon, STATE_LABEL, TripActions, TripMenuSheet, tripProgress, tripState, TripSwitchSheet, UndoHideBar } from '../../ui/trips';
import { TripSummary } from '../../ui/TripSummary';

const ALL = 'all';
type Seg = 'overview' | 'list';

/**
 * แท็บ "ทริป" (ไฟล์ยังชื่อ history เพื่อคง route เดิมของแท็บ — รายการรายจ่ายทั้งหมดย้ายมาอยู่ใต้ "รายการ" ของแท็บนี้)
 * โครงหน้า 3 ส่วน: หัว (ตรึง: ตัวเลือกทริป + ภาพรวม/รายการ) → เนื้อหา (ส่วนเดียวที่เลื่อน) → แถบปุ่ม (ตรึงเหนือแถบเมนู)
 */
export default function TripTab() {
  const t = useTheme();
  const { history, trips, mainTrip } = useStore();
  const { wide, expanded, gutter } = useLayout();
  const [scope, setScope] = useState<string | null>(null);
  const [seg, setSeg] = useState<Seg>('overview');
  const [filter, setFilter] = useState<Category | 'all'>('all');
  const [tag, setTag] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [pick, setPick] = useState(false);
  const [menu, setMenu] = useState(false);
  const shownTrips = visibleTrips(trips);
  // ทริปที่กำลังดู: ที่ผู้ใช้เลือก (ถ้ายังมีอยู่และไม่ได้ซ่อน) ไม่งั้นใช้ทริปหลัก → ทริปที่กำลังเดินทาง → ทุกรายการ
  const fallback = mainTrip?.id ?? activeTrips(trips)[0]?.id ?? ALL;
  const view = scope !== null && (scope === ALL || scope === NO_TRIP || shownTrips.some((x) => x.id === scope)) ? scope : fallback;
  const trip = trips.find((x) => x.id === view) ?? null;
  const base = useMemo(() => (view === ALL ? history : entriesOfTrip(history, view, trips)), [history, view, trips]);
  const topTags = useMemo(() => tagStats(base).slice(0, 6).map((s) => s.tag), [base]);
  const activeTag = tag && topTags.includes(tag) ? tag : null;
  const shown = useMemo(() => base.filter((h) => (filter === 'all' || h.category === filter) && (!activeTag || (h.tags ?? []).includes(activeTag)) && matchesQuery(h, q)), [base, filter, activeTag, q]);
  const sum = useMemo(() => summarize(shown), [shown]);
  const now = Date.now();
  const narrowed = filter !== 'all' || !!activeTag || q.trim().length > 0;
  const state = trip ? tripState(trip, mainTrip?.id) : view === NO_TRIP ? 'loose' : 'all';
  const name = trip ? trip.name : view === NO_TRIP ? 'ยังไม่จัดทริป' : 'ทุกรายการ';
  const sub = trip ? `${STATE_LABEL[tripState(trip, mainTrip?.id)]}${trip.endedAt ? '' : ` · ${tripProgress(trip, now)}`}` : view === NO_TRIP ? 'รายจ่ายที่ยังไม่อยู่ในทริปใด' : 'รวมทุกทริป';
  const pickScope = (id: string) => {
    setScope(id);
    setTag(null);
  };

  const sheets = (
    <>
      <TripSwitchSheet visible={pick} onClose={() => setPick(false)} value={view} all={ALL} onPick={pickScope} />
      <TripMenuSheet trip={trip} visible={menu} onClose={() => setMenu(false)} onGone={() => setScope(null)} />
    </>
  );

  // ยังไม่มีทริปและยังไม่มีรายจ่าย: ชวนสร้างทริปแรก ปุ่มเดียวชัดเจน
  if (shownTrips.length === 0 && history.length === 0) {
    return (
      <Screen noHeader maxWidth={640}>
        <View style={{ paddingHorizontal: gutter, paddingTop: 8 }}>
          <T w={700} size={28} accessibilityRole="header">ทริป</T>
        </View>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: gutter, gap: 14 }}>
          <View style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: t.brandT, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="plane" size={44} color={t.brand} />
          </View>
          <T w={700} size={22} style={{ textAlign: 'center' }}>เริ่มทริปแรกของคุณ</T>
          <T size={15} color={t.ink2} style={{ textAlign: 'center', maxWidth: 320 }}>ตั้งชื่อทริปครั้งเดียว ทุกครั้งที่จ่ายเงิน รายจ่ายจะถูกบันทึกลงทริปให้เอง พร้อมสรุปยอดและงบที่เหลือ</T>
          {trips.length > 0 && (
            <Pressable accessibilityRole="button" onPress={() => router.push('/trips-hidden')} hitSlop={8} style={{ minHeight: 44, justifyContent: 'center' }}>
              <T w={600} size={14} color={t.brand}>ดูทริปที่ซ่อน · {trips.length}</T>
            </Pressable>
          )}
        </View>
        <View style={[styles.bar, { paddingHorizontal: gutter, borderTopColor: t.line, backgroundColor: t.bg }]}>
          <Button icon="plus" label="สร้างทริปแรก" onPress={() => router.push('/trip-new')} />
        </View>
      </Screen>
    );
  }

  const selector = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Pressable accessibilityRole="button" accessibilityLabel={`กำลังดู ${name} ${sub} แตะเพื่อเปลี่ยนทริป`} onPress={() => setPick(true)} style={({ pressed }) => [styles.pill, { flex: 1, backgroundColor: pressed ? t.s2 : t.s1, borderColor: t.line }, !t.dark && cardShadow]}>
        <StatusIcon state={state} />
        <View style={{ flex: 1 }}>
          <T w={700} size={17} numberOfLines={1}>{name}</T>
          <T size={13} color={t.ink2} numberOfLines={1}>{sub}</T>
        </View>
        <Icon name="down" size={22} color={t.ink2} />
      </Pressable>
      {trip && <IconButton name="more" label="ตัวเลือกเพิ่มเติมของทริป" tint onPress={() => setMenu(true)} />}
    </View>
  );
  const segControl = (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', gap: 4, padding: 4, borderRadius: 18, backgroundColor: t.s2 }}>
      {(['overview', 'list'] as Seg[]).map((id) => {
        const on = seg === id;
        return (
          <Pressable key={id} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => setSeg(id)} style={{ flex: 1, height: 44, borderRadius: 14, backgroundColor: on ? t.s1 : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
            <T w={on ? 700 : 500} size={15} color={on ? t.ink : t.ink2}>{id === 'overview' ? 'ภาพรวม' : `รายการ · ${base.length}`}</T>
          </Pressable>
        );
      })}
    </View>
  );
  const recent = base.slice(0, 5);
  const overview = (
    <>
      {trips.length === 0 && (
        <SoftCard style={{ gap: 10 }}>
          <T w={700} size={16}>ยังไม่มีทริป</T>
          <T size={14} color={t.ink2}>สร้างทริปเพื่อแยกรายจ่ายตามทริป ตั้งงบ และให้รายจ่ายใหม่บันทึกลงทริปเอง</T>
        </SoftCard>
      )}
      <TripSummary history={base} compact={wide} budgetThb={trip?.budgetThb} days={trip && (trip.endAt || trip.endedAt) ? tripDays(trip, now) : undefined} />
      {!wide && recent.length > 0 && (
        <Card style={{ paddingVertical: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 }}>
            <T w={700} size={15}>รายจ่ายล่าสุด</T>
            <Pressable accessibilityRole="button" onPress={() => setSeg('list')} hitSlop={10} style={{ minHeight: 44, justifyContent: 'center' }}>
              <T w={600} size={14} color={t.brand}>ดูทั้งหมด</T>
            </Pressable>
          </View>
          {recent.map((h, i) => <EntryRow key={h.id} item={h} tags={false} last={i === recent.length - 1} />)}
        </Card>
      )}
    </>
  );
  const filters: (Category | 'all')[] = ['all', ...CATEGORIES];
  const listHead = (
    <View style={{ gap: 10 }}>
      <View style={[styles.search, { backgroundColor: t.s1, borderColor: t.line }]}>
        <Icon name="search" size={18} color={t.ink3} />
        <TextInput accessibilityLabel="ค้นหาแท็ก สถานที่ หรือโน้ต" value={q} onChangeText={setQ} placeholder="ค้นหาแท็ก สถานที่ หรือโน้ต" placeholderTextColor={t.ink3} returnKeyType="search" autoCapitalize="none" style={{ flex: 1, fontFamily: 'Prompt_400Regular', fontSize: 15, color: t.ink, padding: 0 }} />
        {q.length > 0 && (
          <Pressable accessibilityRole="button" accessibilityLabel="ล้างคำค้นหา" onPress={() => setQ('')} hitSlop={10}>
            <Icon name="close" size={18} color={t.ink3} />
          </Pressable>
        )}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 8, alignItems: 'center' }} accessibilityRole="radiogroup">
        {filters.map((f) => {
          const on = filter === f;
          return (
            <Pressable key={f} accessibilityRole="radio" aria-checked={on} accessibilityState={{ checked: on }} hitSlop={{ top: 4, bottom: 4 }} onPress={() => setFilter(f)} style={[styles.chip, { backgroundColor: on ? t.neutral : t.s1, borderColor: on ? t.neutral : t.line }]}>
              <T w={600} size={14} color={on ? t.onNeutral : t.ink}>{f === 'all' ? 'ทั้งหมด' : CATEGORY_LABEL[f]}</T>
            </Pressable>
          );
        })}
        {topTags.map((x) => <SuggestTag key={x} label={x} on={activeTag === x} onPress={() => setTag(activeTag === x ? null : x)} />)}
      </ScrollView>
    </View>
  );
  const list = (
    <FlatList
      data={shown}
      keyExtractor={(h) => h.id}
      style={{ flex: 1 }}
      showsVerticalScrollIndicator={!wide}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingHorizontal: wide ? 0 : gutter, paddingBottom: 12 }}
      ListEmptyComponent={
        <T size={15} color={t.ink2} style={{ textAlign: 'center', marginTop: 32 }}>
          {history.length === 0 ? 'ยังไม่มีรายการ เมื่อยืนยันการจ่ายแล้วจะบันทึกไว้ที่นี่' : narrowed ? 'ไม่มีรายการที่ตรงกับตัวกรอง' : 'ยังไม่มีรายการในส่วนนี้'}
        </T>
      }
      renderItem={({ item, index }) => <EntryRow item={item} last={index === shown.length - 1} />}
    />
  );
  const totalRow = (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 44 }}>
      <T size={14} color={t.ink2}>{narrowed ? 'ตามตัวกรอง · ' : ''}{sum.count} รายการ</T>
      <T w={800} size={20}>THB {fmtBaht(sum.totalThb)}</T>
    </View>
  );
  const mainAction = trip && !trip.hiddenAt ? <TripActions trip={trip} count={base.length} /> : shownTrips.length === 0 ? <Button icon="plus" label="สร้างทริปใหม่" onPress={() => router.push('/trip-new')} /> : <Button kind="secondary" label="จัดการทริป" onPress={() => router.push('/trips')} />;

  if (wide) {
    return (
      <Screen noHeader maxWidth={1280}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: gutter, paddingTop: 12, paddingBottom: 12 }}>
          <T w={700} size={32} accessibilityRole="header" style={{ lineHeight: 44 }}>ทริป</T>
          <View style={{ flex: 1, maxWidth: 460 }}>{selector}</View>
        </View>
        <View style={{ flex: 1, flexDirection: 'row', gap: gutter, paddingHorizontal: gutter }}>
          <ScrollView style={{ width: expanded ? 420 : 320, flexGrow: 0, flexShrink: 0 }} contentContainerStyle={{ gap: 12, paddingBottom: gutter }} showsVerticalScrollIndicator={false}>{overview}</ScrollView>
          <View style={{ flex: 1, gap: 8 }}>
            {listHead}
            {list}
          </View>
        </View>
        {!expanded && <View style={{ paddingHorizontal: gutter, paddingBottom: 8 }}><UndoHideBar /></View>}
        <View style={[styles.bar, { flexDirection: 'row', alignItems: 'center', gap: gutter, paddingHorizontal: gutter, borderTopColor: t.line, backgroundColor: t.bg }]}>
          {/* ความกว้างยืดหดตามจอ: iPad แนวตั้งไม่มีที่พอสำหรับความกว้างคงที่ */}
          {expanded && <View style={{ flex: 1 }}><UndoHideBar /></View>}
          <View style={expanded ? { width: 300 } : { flex: 1, minWidth: 0 }}>{totalRow}</View>
          <View style={{ width: expanded ? 360 : 290, flexShrink: 0 }}>{mainAction}</View>
        </View>
        {sheets}
      </Screen>
    );
  }

  return (
    <Screen noHeader>
      <View style={{ paddingHorizontal: gutter, paddingTop: 8, paddingBottom: 10, gap: 10 }}>
        <T w={700} size={28} accessibilityRole="header">ทริป</T>
        {selector}
        {segControl}
        {seg === 'list' && listHead}
      </View>
      {seg === 'overview' ? <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: gutter, paddingBottom: 16, gap: 12 }}>{overview}</ScrollView> : list}
      <View style={[styles.bar, { paddingHorizontal: gutter, borderTopColor: t.line, backgroundColor: t.bg, gap: 10 }]}>
        <UndoHideBar />
        {seg === 'overview' ? mainAction : totalRow}
      </View>
      {sheets}
    </Screen>
  );
}

const styles = StyleSheet.create({
  bar: { paddingTop: 10, paddingBottom: 10, borderTopWidth: 1 },
  chip: { height: 40, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, justifyContent: 'center' },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 22, borderWidth: 1 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 48, borderRadius: 16, borderWidth: 1, paddingHorizontal: 14 },
});
