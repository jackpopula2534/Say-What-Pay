import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { fmt, fmtThb } from '../../core/format';
import { totalOf } from '../../core/planner';
import type { Denomination } from '../../core/types';
import { useStore } from '../../state/store';
import { CashPreview, CashTile } from '../../ui/CashRow';
import { CountryButton } from '../../ui/CountryFlag';
import { Button, Card, Grid, IconButton, PageTitle, Screen, SoftCard, T, TwoPane } from '../../ui/kit';
import { RATE_SOURCE_NAME } from '../../core/rates';
import { useRateLabel } from '../../ui/rateLabel';
import { useLayout, useTheme } from '../../ui/theme';

export default function Wallet() {
  const t = useTheme();
  const { wallet, currency, rate, rateMode, myRate, setCount, setRate, refreshRate, rateLoading } = useStore();
  const rateLabel = useRateLabel();
  const { wide, expanded, width, navWidth, gutter } = useLayout();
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
        {/* จอแคบกว่า 360: ย่อภาพธนบัตรให้ชื่อมีที่พอ */}
        <CashPreview denom={d} width={width < 360 ? 54 : 76} />
        <View style={{ flex: 1 }}>
          <T w={600} size={15} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>{d.short}</T>
          <T size={13} color={t.ink3} numberOfLines={1} adjustsFontSizeToFit>{currency.code} {fmt(n * d.value, currency)}</T>
        </View>
        <IconButton tint name="minus" label={`ลด ${d.name}`} onPress={() => setCount(d.id, n - 1)} />
        <T w={800} size={20} style={{ width: 32, textAlign: 'center' }}>{n}</T>
        <IconButton tint name="plus" label={`เพิ่ม ${d.name}`} onPress={() => setCount(d.id, n + 1)} />
      </Card>
    );
  };

  const rateCard = (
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
  );
  const summaryCard = (
    <SoftCard>
      <T size={13} color={t.ink2}>ยอดรวมเงินสด</T>
      <T w={800} size={36}>{currency.code} {fmt(total, currency)}</T>
      <T w={600} size={16} color={t.brand}>≈ THB {fmtThb(total, currency, rate)}</T>
      <T size={13} color={t.ink2} style={{ marginTop: 4 }}>
        ธนบัตร {count('note')} ใบ{coins.length > 0 ? ` · เหรียญ ${count('coin')} เหรียญ` : ''}
      </T>
    </SoftCard>
  );

  if (wide) {
    const leftWidth = expanded ? 360 : 300;
    const paneWidth = Math.min(width, 1280) - navWidth - gutter * 3 - leftWidth;
    const noteCols = paneWidth >= 620 ? 3 : 2;
    const coinCols = paneWidth >= 760 ? 4 : paneWidth >= 540 ? 3 : 2;
    const tile = (d: Denomination, cols: number) => {
      const n = wallet[d.id] ?? 0;
      return (
        <CashTile key={d.id} denom={d} width={(paneWidth - 12 * (cols - 1)) / cols}>
          <View style={{ alignItems: 'center' }}>
            <T w={600} size={15} numberOfLines={1}>{d.short}</T>
            <T size={13} color={t.ink3} numberOfLines={1} adjustsFontSizeToFit>{currency.code} {fmt(n * d.value, currency)}</T>
          </View>
          <View style={styles.stepper}>
            <IconButton tint name="minus" label={`ลด ${d.name}`} onPress={() => setCount(d.id, n - 1)} />
            <T w={800} size={24} style={{ minWidth: 36, textAlign: 'center', lineHeight: 32 }}>{n}</T>
            <IconButton tint name="plus" label={`เพิ่ม ${d.name}`} onPress={() => setCount(d.id, n + 1)} />
          </View>
        </CashTile>
      );
    };
    return (
      <Screen noHeader maxWidth={1280}>
        <View style={{ paddingHorizontal: gutter, paddingTop: 12, paddingBottom: 8 }}>
          <PageTitle title="กระเป๋าเงินสด" subtitle="บันทึกธนบัตรและเหรียญที่มีจริง เพื่อให้แอปแนะนำวิธีจ่ายได้ถูกต้อง" right={<CountryButton currency={currency} />} />
        </View>
        <TwoPane
          leftWidth={leftWidth}
          left={
            <>
              {summaryCard}
              <Button label="เพิ่มเงินสดที่แลกมา" icon="plus" onPress={() => router.push('/add-cash')} />
              {rateCard}
            </>
          }
          right={
            <>
              <T w={600} size={14} color={t.ink3}>ธนบัตร · แตะภาพเพื่อขยาย</T>
              <Grid columns={noteCols}>{notes.map((d) => tile(d, noteCols))}</Grid>
              {coins.length > 0 && (
                <>
                  <T w={600} size={14} color={t.ink3}>เหรียญ</T>
                  <Grid columns={coinCols}>{coins.map((d) => tile(d, coinCols))}</Grid>
                </>
              )}
              <T size={13} color={t.ink3} style={{ textAlign: 'center' }}>หลังยืนยันการจ่าย แอปจะหักเงินที่จ่ายและเพิ่มเงินทอนให้อัตโนมัติ</T>
            </>
          }
        />
      </Screen>
    );
  }

  return (
    <Screen noHeader>
      <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <T w={700} size={28} accessibilityRole="header" style={{ flexShrink: 1 }}>กระเป๋าเงินสด</T>
          <CountryButton currency={currency} />
        </View>
        {summaryCard}
        <Button label="เพิ่มเงินสดที่แลกมา" icon="plus" onPress={() => router.push('/add-cash')} />

        <T w={600} size={13} color={t.ink3}>ธนบัตร</T>
        {notes.map(row)}
        {coins.length > 0 && (
          <>
            <T w={600} size={13} color={t.ink3}>เหรียญ</T>
            {coins.map(row)}
          </>
        )}

        {rateCard}
        <T size={13} color={t.ink3} style={{ textAlign: 'center' }}>หลังยืนยันการจ่าย แอปจะหักเงินที่จ่ายและเพิ่มเงินทอนให้อัตโนมัติ</T>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 20, gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6, paddingHorizontal: 8, borderRadius: 18 },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  input: { height: 52, borderRadius: 14, borderWidth: 2, paddingHorizontal: 14, fontFamily: 'Prompt_700Bold', fontSize: 22 },
});
