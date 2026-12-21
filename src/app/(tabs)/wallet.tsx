import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { fmt, fmtThb } from '../../core/format';
import { totalOf } from '../../core/planner';
import type { Denomination } from '../../core/types';
import { useStore } from '../../state/store';
import { CashPreview } from '../../ui/CashRow';
import { CountryButton } from '../../ui/CountryFlag';
import { Button, Card, IconButton, Screen, SoftCard, T } from '../../ui/kit';
import { RATE_SOURCE_NAME } from '../../core/rates';
import { useRateLabel } from '../../ui/rateLabel';
import { useTheme } from '../../ui/theme';

export default function Wallet() {
  const t = useTheme();
  const { wallet, currency, rate, rateMode, myRate, setCount, setRate, refreshRate, rateLoading } = useStore();
  const rateLabel = useRateLabel();
  const [refreshFailed, setRefreshFailed] = useState(false);
  const [rateText, setRateText] = useState(String(myRate));
  useEffect(() => setRateText(String(myRate)), [currency.code]); // eslint-disable-line react-hooks/exhaustive-deps
  const total = totalOf(wallet, currency);
  const notes = currency.denominations.filter((d) => d.kind === 'note');
  const coins = currency.denominations.filter((d) => d.kind === 'coin');
  const count = (kind: Denomination['kind']) => currency.denominations.filter((d) => d.kind === kind).reduce((a, d) => a + (wallet[d.id] ?? 0), 0);

  const row = (d: Denomination) => {
    const n = wallet[d.id] ?? 0;
    return (
      <Card key={d.id} style={styles.row}>
        <CashPreview denom={d} />
        <View style={{ flex: 1 }}>
          <T w={600} size={15}>{d.short}</T>
          <T size={13} color={t.ink3}>{currency.code} {fmt(n * d.value, currency)}</T>
        </View>
        <IconButton tint name="minus" label={`ลด ${d.name}`} onPress={() => setCount(d.id, n - 1)} />
        <T w={800} size={20} style={{ width: 32, textAlign: 'center' }}>{n}</T>
        <IconButton tint name="plus" label={`เพิ่ม ${d.name}`} onPress={() => setCount(d.id, n + 1)} />
      </Card>
    );
  };

  return (
    <Screen noHeader>
      <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <T w={700} size={28} accessibilityRole="header" style={{ flexShrink: 1 }}>กระเป๋าเงินสด</T>
          <CountryButton currency={currency} />
        </View>
        <SoftCard>
          <T size={13} color={t.ink2}>ยอดรวมเงินสด</T>
          <T w={800} size={36}>{currency.code} {fmt(total, currency)}</T>
          <T w={600} size={16} color={t.brand}>≈ THB {fmtThb(total, currency, rate)}</T>
          <T size={13} color={t.ink2} style={{ marginTop: 4 }}>
            ธนบัตร {count('note')} ใบ{coins.length > 0 ? ` · เหรียญ ${count('coin')} เหรียญ` : ''}
          </T>
        </SoftCard>
        <Button label="เพิ่มเงินสดที่แลกมา" icon="plus" onPress={() => router.push('/add-cash')} />

        <T w={600} size={13} color={t.ink3}>ธนบัตร</T>
        {notes.map(row)}
        {coins.length > 0 && (
          <>
            <T w={600} size={13} color={t.ink3}>เหรียญ</T>
            {coins.map(row)}
          </>
        )}

        <Card style={{ gap: 10 }}>
          <T w={700} size={15}>อัตราแลกเปลี่ยน</T>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Button style={{ flex: 1 }} kind={rateMode === 'auto' ? 'neutral' : 'secondary'} label="อัตราอ้างอิง" onPress={() => setRate('auto')} />
            <Button style={{ flex: 1 }} kind={rateMode === 'mine' ? 'neutral' : 'secondary'} label="อัตราของฉัน" onPress={() => setRate('mine', Number(rateText))} />
          </View>
          {rateMode === 'mine' ? (
            <>
              <T size={14} color={t.ink2}>THB ต่อ 1 {currency.code}</T>
              <TextInput
                accessibilityLabel={`อัตราแลกเปลี่ยน บาทต่อ 1 ${currency.code}`}
                keyboardType="decimal-pad"
                value={rateText}
                onChangeText={(v) => {
                  setRateText(v);
                  const n = Number(v);
                  if (n > 0) setRate('mine', n);
                }}
                style={[styles.input, { borderColor: t.brand, color: t.ink, backgroundColor: t.bg }]}
              />
            </>
          ) : (
            <>
              <T w={600} size={14} color={rateLabel.warn ? t.amber : t.ink}>{rateLabel.text}</T>
              <Button
                kind="secondary"
                icon="refresh"
                label={rateLoading ? 'กำลังอัปเดต…' : 'อัปเดตอัตราตอนนี้'}
                disabled={rateLoading}
                onPress={() => refreshRate().then((ok) => setRefreshFailed(!ok))}
              />
              {refreshFailed && <T size={13} color={t.amber} accessibilityLiveRegion="polite">อัปเดตไม่สำเร็จ ตรวจการเชื่อมต่ออินเทอร์เน็ต แอปจะใช้อัตราล่าสุดที่มีอยู่</T>}
              <T size={13} color={t.ink3}>อัตรากลางอ้างอิงรายวันจาก {RATE_SOURCE_NAME} ร้านแลกเงินมักให้เรทต่างจากนี้ ถ้าต้องการตัวเลขตรงกับเงินที่แลกมา ให้ใช้ “อัตราของฉัน”</T>
            </>
          )}
        </Card>
        <T size={13} color={t.ink3} style={{ textAlign: 'center' }}>หลังยืนยันการจ่าย แอปจะหักเงินที่จ่ายและเพิ่มเงินทอนให้อัตโนมัติ</T>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 20, gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6, paddingHorizontal: 8, borderRadius: 18 },
  input: { height: 52, borderRadius: 14, borderWidth: 2, paddingHorizontal: 14, fontFamily: 'Prompt_700Bold', fontSize: 22 },
});
