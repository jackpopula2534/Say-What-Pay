import { router } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { fmt, fmtThb } from '../core/format';
import { totalOf } from '../core/planner';
import { useStore } from '../state/store';
import { PendingChangeCard, WalletDeltaCard } from '../ui/ChangeCounter';
import { Details, DetailsForm, detailsOf } from '../ui/details';
import { Button, Card, Icon, Screen, SoftCard, T, TwoPane } from '../ui/kit';
import { TripSheet } from '../ui/pickers';
import { useLayout, useTheme } from '../ui/theme';

export default function Success() {
  const t = useTheme();
  const { lastEntry, wallet, currency, rate, trips, updateEntry, setMainTrip, clearSession, resolveChange } = useStore();
  const { wide, expanded } = useLayout();
  const remain = totalOf(wallet, currency);
  const [draft, setDraft] = useState<Details | null>(() => (lastEntry ? detailsOf(lastEntry) : null));
  const [tripId, setTripId] = useState<string | null>(lastEntry?.tripId ?? null);
  const [tripOpen, setTripOpen] = useState(false);
  const trip = trips.find((x) => x.id === tripId) ?? null;

  const leave = (to: '/' | '/wallet') => {
    clearSession();
    router.dismissAll();
    router.navigate(to);
  };
  const save = (to: '/' | '/wallet') => {
    if (lastEntry && draft) updateEntry(lastEntry.id, { ...draft, note: draft.note?.trim() || undefined, tripId: tripId ?? undefined });
    leave(to);
  };

  const line = (label: string, value: string, last?: boolean) => (
    <View style={[styles.line, !last && { borderBottomWidth: 1, borderBottomColor: t.line }]}>
      <T size={15} color={t.ink2}>{label}</T>
      <T w={700} size={16}>{value}</T>
    </View>
  );
  const countChange = () => lastEntry && router.push({ pathname: '/change-count', params: { entry: lastEntry.id } });
  const mismatch = lastEntry && (lastEntry.changePending ? (
    <PendingChangeCard entry={lastEntry} onReceived={countChange} onNotReceived={() => resolveChange(lastEntry.id, {})} />
  ) : (
    <WalletDeltaCard entry={lastEntry} onEdit={lastEntry.changeExpected > 0 ? countChange : undefined} />
  ));
  const tripRow = lastEntry && (
    <Pressable accessibilityRole="button" accessibilityLabel={`บันทึกลงทริป ${trip?.name ?? 'ยังไม่จัดทริป'} แตะเพื่อเปลี่ยน`} onPress={() => setTripOpen(true)} style={[styles.tripRow, { borderColor: t.line, backgroundColor: t.s1 }]}>
      <Icon name="plane" size={20} color={t.brand} />
      <View style={{ flex: 1 }}>
        <T size={12} color={t.ink3}>บันทึกลงทริป</T>
        <T w={600} size={15} numberOfLines={1}>{trip?.name ?? 'ยังไม่จัดทริป'}</T>
      </View>
      <T w={600} size={14} color={t.brand}>เปลี่ยน</T>
    </Pressable>
  );
  const form = lastEntry && draft && (
    <Card style={{ gap: 14, padding: wide ? 24 : 16 }}>
      <View style={wide ? { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 } : undefined}>
        <T w={700} size={wide ? 20 : 16}>รายละเอียดค่าใช้จ่าย</T>
        <T size={13} color={t.ink3}>ไม่บังคับ · แก้ทีหลังได้จากแท็บทริป</T>
      </View>
      <DetailsForm value={draft} onChange={(patch) => setDraft((d) => (d ? { ...d, ...patch } : d))} />
    </Card>
  );
  const sheet = (
    <TripSheet visible={tripOpen} onClose={() => setTripOpen(false)} value={tripId} allowMain onPick={(id, makeMain) => { setTripId(id); if (makeMain && id) setMainTrip(id); }} />
  );

  // เปิดหน้านี้โดยไม่มีรายการที่กำลังจ่าย (เช่น เปิดจากลิงก์ตรงหรือรีเฟรช): ไม่แสดงผลลัพธ์ที่ไม่เป็นจริง พากลับหน้าหลัก
  if (!lastEntry) {
    return (
      <Screen title="ชำระเงิน" maxWidth={640}>
        <View style={{ padding: 20, gap: 12 }}>
          <Card flat style={{ backgroundColor: t.s2 }}><T size={15} color={t.ink2}>ไม่พบรายการที่เพิ่งจ่าย กลับไปเริ่มจากหน้าหลักอีกครั้ง</T></Card>
          <Button label="กลับหน้าหลัก" onPress={() => { router.dismissAll(); router.navigate('/'); }} />
        </View>
      </Screen>
    );
  }

  if (wide) {
    return (
      <Screen noHeader>
        <View style={{ height: 12 }} />
        <TwoPane
          leftWidth={expanded ? 380 : 300}
          left={
            <>
              <SoftCard style={{ padding: expanded ? 28 : 22, gap: 4 }}>
                <View style={[styles.check, { backgroundColor: t.s1, marginBottom: 8 }]}><Icon name="check" size={30} color={t.brand} stroke={2.6} /></View>
                <T w={700} size={expanded ? 26 : 22} accessibilityRole="header">ชำระเงินเรียบร้อย</T>
                <T size={14} color={t.ink2}>บันทึกรายจ่าย และอัปเดตเงินในกระเป๋าแล้ว</T>
                {lastEntry && (
                  <>
                    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10, marginTop: 14 }}>
                      <T w={600} size={expanded ? 24 : 20} color={t.ink2}>{currency.code}</T>
                      <T w={800} size={expanded ? 64 : 48} style={{ lineHeight: expanded ? 78 : 60 }} adjustsFontSizeToFit numberOfLines={1}>{fmt(lastEntry.amount, currency)}</T>
                    </View>
                    <T w={600} size={expanded ? 24 : 20} color={t.ink2}>≈ THB {fmtThb(lastEntry.amount, currency, lastEntry.rate)}</T>
                  </>
                )}
              </SoftCard>
              {lastEntry && (
                <Card style={{ paddingVertical: 4 }}>
                  {line('จ่ายไป', `${currency.code} ${fmt(lastEntry.paid, currency)}`)}
                  {line('รับเงินทอน', lastEntry.changePending ? `รอรับ ${currency.code} ${fmt(lastEntry.changeExpected, currency)}` : `${currency.code} ${fmt(lastEntry.changeReceived, currency)}`)}
                  {line('เงินสดคงเหลือ', `${currency.code} ${fmt(remain, currency)}`, true)}
                </Card>
              )}
              {mismatch}
              {tripRow}
            </>
          }
          right={
            <>
              {form}
              <View style={{ flex: 1 }} />
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <Button style={{ width: 120 }} kind="secondary" label="ข้าม" onPress={() => leave('/')} />
                <Button style={{ width: 170 }} kind="secondary" label="ดูกระเป๋าเงิน" onPress={() => save('/wallet')} />
                <Button style={{ flex: 1 }} label="บันทึกรายละเอียด" onPress={() => save('/')} />
              </View>
            </>
          }
        />
        {sheet}
      </Screen>
    );
  }

  return (
    <Screen noHeader>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={[styles.check, { backgroundColor: t.brandT }]}><Icon name="check" size={26} color={t.brand} stroke={2.6} /></View>
            <View style={{ flex: 1 }}>
              <T w={700} size={20} accessibilityRole="header">ชำระเงินเรียบร้อย</T>
              {lastEntry && <T size={14} color={t.ink2}>{currency.code} {fmt(lastEntry.amount, currency)} · ≈ THB {fmtThb(lastEntry.amount, currency, lastEntry.rate)}</T>}
            </View>
          </View>
          {lastEntry && (
            <T size={13} color={t.ink3}>จ่าย {fmt(lastEntry.paid, currency)} · {lastEntry.changePending ? `รอทอน ${fmt(lastEntry.changeExpected, currency)}` : `ทอน ${fmt(lastEntry.changeReceived, currency)}`} · เงินสดคงเหลือ {currency.code} {fmt(remain, currency)} (≈ THB {fmtThb(remain, currency, rate)})</T>
          )}
          {mismatch}
          {form}
          {tripRow}
          <View style={{ flex: 1 }} />
        </ScrollView>
        <View style={[styles.bar, { backgroundColor: t.bg, borderTopColor: t.line }]}>
          <Button style={{ width: 104 }} kind="secondary" label="ข้าม" onPress={() => leave('/')} />
          <Button style={{ flex: 1 }} label="บันทึกรายละเอียด" onPress={() => save('/')} />
        </View>
      </KeyboardAvoidingView>
      {sheet}
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flexGrow: 1, padding: 20, paddingTop: 16, gap: 12 },
  check: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 48, gap: 12 },
  tripRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  bar: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 8, borderTopWidth: 1 },
});
