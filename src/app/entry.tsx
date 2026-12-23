import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { CATEGORY_LABEL } from '../core/categories';
import { CURRENCIES } from '../core/currencies';
import { fmt, fmtThb } from '../core/format';
import { entryTitle } from '../core/tags';
import { useStore } from '../state/store';
import { CAT_ICON, catTone } from '../ui/category';
import { PendingChangeCard, WalletDeltaCard } from '../ui/ChangeCounter';
import { Details, DetailsForm, detailsOf } from '../ui/details';
import { Button, Card, Icon, Screen, SoftCard, T, TwoPane } from '../ui/kit';
import { openInMaps } from '../ui/media';
import { TripSheet } from '../ui/pickers';
import { useLayout, useTheme } from '../ui/theme';

/** รายละเอียดของรายจ่ายหนึ่งรายการ: ดูและแก้ไขหมวด แท็ก สถานที่ ไฟล์แนบ โน้ต และทริป */
export default function Entry() {
  const t = useTheme();
  const params = useLocalSearchParams<{ id?: string }>();
  const { history, currency, trips, updateEntry, resolveChange } = useStore();
  const { wide, expanded, gutter } = useLayout();
  const entry = history.find((h) => h.id === params.id) ?? null;
  const [draft, setDraft] = useState<Details | null>(() => (entry ? detailsOf(entry) : null));
  const [tripId, setTripId] = useState<string | null>(entry?.tripId ?? null);
  const [tripOpen, setTripOpen] = useState(false);

  if (!entry || !draft) {
    return (
      <Screen title="รายละเอียดรายการ" maxWidth={640}>
        <View style={{ padding: gutter }}>
          <Card flat style={{ backgroundColor: t.s2 }}><T size={15} color={t.ink2}>ไม่พบรายการนี้ อาจถูกลบไปแล้ว</T></Card>
        </View>
      </Screen>
    );
  }
  const cur = CURRENCIES[entry.currency] ?? currency;
  const d = new Date(entry.at);
  const [fg] = catTone(t)[draft.category];
  const trip = trips.find((x) => x.id === tripId) ?? null;
  const dirty = JSON.stringify({ ...draft, note: draft.note?.trim() || '' }) !== JSON.stringify(detailsOf(entry)) || (tripId ?? null) !== (entry.tripId ?? null);
  const save = () => {
    updateEntry(entry.id, { ...draft, note: draft.note?.trim() || undefined, tripId: tripId ?? undefined });
    router.back();
  };
  const countChange = () => router.push({ pathname: '/change-count', params: { entry: entry.id } });
  const line = (label: string, value: string, last?: boolean) => (
    <View style={[styles.line, !last && { borderBottomWidth: 1, borderBottomColor: t.line }]}>
      <T size={15} color={t.ink2}>{label}</T>
      <T w={700} size={15}>{value}</T>
    </View>
  );
  const summary = (
    <>
      <SoftCard style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: t.s1, alignItems: 'center', justifyContent: 'center' }}><Icon name={CAT_ICON[draft.category]} size={22} color={fg} /></View>
          <View style={{ flex: 1 }}>
            <T w={700} size={16} numberOfLines={2}>{entryTitle({ ...entry, ...draft }, CATEGORY_LABEL[draft.category])}</T>
            <T size={13} color={t.ink2}>{d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })} {d.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })} · {CATEGORY_LABEL[draft.category]} · เงินสด</T>
          </View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <T w={800} size={wide && expanded ? 36 : 28} style={{ lineHeight: wide && expanded ? 46 : 38 }}>{entry.currency} {fmt(entry.amount, cur)}</T>
          <T size={15} color={t.ink2}>≈ THB {fmtThb(entry.amount, cur, entry.rate)}</T>
        </View>
      </SoftCard>
      <Card style={{ paddingVertical: 2 }}>
        {line('จ่ายไป / รับเงินทอน', `${fmt(entry.paid, cur)} / ${entry.changePending ? `รอรับ ${fmt(entry.changeExpected, cur)}` : fmt(entry.changeReceived, cur)}`)}
        {line('อัตราที่ใช้', `1 ${entry.currency} = ${entry.rate.toFixed(4)} THB`, !entry.heard)}
        {entry.heard && line('ผู้ขายพูดว่า', entry.heard, true)}
      </Card>
      {entry.changePending ? (
        <PendingChangeCard entry={entry} onReceived={countChange} onNotReceived={() => resolveChange(entry.id, {})} />
      ) : entry.changeExpected > 0 ? (
        <WalletDeltaCard entry={entry} onEdit={countChange} />
      ) : null}
      <Pressable accessibilityRole="button" accessibilityLabel={`ทริป ${trip?.name ?? 'ยังไม่จัดทริป'} แตะเพื่อย้ายทริป`} onPress={() => setTripOpen(true)} style={[styles.row, { borderColor: t.line, backgroundColor: t.s1 }]}>
        <Icon name="plane" size={20} color={t.brand} />
        <View style={{ flex: 1 }}>
          <T size={12} color={t.ink3}>ทริป</T>
          <T w={600} size={15} numberOfLines={1}>{trip?.name ?? 'ยังไม่จัดทริป'}</T>
        </View>
        <T w={600} size={14} color={t.brand}>ย้าย</T>
      </Pressable>
      {draft.place && <Button kind="secondary" icon="pin" label="เปิดสถานที่ในแผนที่" onPress={() => draft.place && openInMaps(draft.place)} />}
    </>
  );
  const form = (
    <Card style={{ gap: 14, padding: wide ? 24 : 16 }}>
      <DetailsForm value={draft} onChange={(patch) => setDraft((x) => (x ? { ...x, ...patch } : x))} />
    </Card>
  );
  const sheet = <TripSheet visible={tripOpen} onClose={() => setTripOpen(false)} value={tripId} includeEnded title="ย้ายรายการนี้ไปทริปไหน" onPick={(id) => setTripId(id)} />;

  if (wide) {
    return (
      <Screen title="รายละเอียดรายการ" titleIcon="note">
        <TwoPane leftWidth={expanded ? 380 : 300} left={summary} right={<>{form}<View style={{ flex: 1 }} /><Button label="บันทึกการแก้ไข" disabled={!dirty} onPress={save} /></>} />
        {sheet}
      </Screen>
    );
  }
  return (
    <Screen title="รายละเอียดรายการ" titleIcon="note">
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 4, gap: 12 }} keyboardShouldPersistTaps="handled">
          {summary}
          {form}
        </ScrollView>
        <View style={{ paddingHorizontal: 20, paddingTop: 10, paddingBottom: 8, borderTopWidth: 1, borderTopColor: t.line }}>
          <Button label="บันทึกการแก้ไข" disabled={!dirty} onPress={save} />
        </View>
      </KeyboardAvoidingView>
      {sheet}
    </Screen>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 48, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
});
