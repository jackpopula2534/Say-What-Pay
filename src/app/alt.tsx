import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { fmt, fmtThb } from '../core/format';
import { planPayment } from '../core/planner';
import type { PayOption } from '../core/types';
import { useStore } from '../state/store';
import { CashStrip } from '../ui/CashRow';
import { Button, Card, Screen, T, TwoPane } from '../ui/kit';
import { cardShadow, useLayout, useTheme } from '../ui/theme';

export default function Alt() {
  const t = useTheme();
  const { session, wallet, currency, rate, updateSession, confirmPayment } = useStore();
  const amount = session?.amount ?? 0;
  const options = useMemo(() => planPayment(amount, wallet, currency), [amount, wallet, currency]);
  const [index, setIndex] = useState(0);
  const sel: PayOption | undefined = options[Math.min(index, options.length - 1)];

  const title = (o: PayOption) => {
    if (o.kind === 'exact') return 'จ่ายพอดี';
    if (o.kind === 'single') return `แบงก์ ${fmt(o.paid, currency).replace(/\.0+$/, '')} ใบเดียว`;
    return o.kind === 'notes' ? 'ใช้ธนบัตรล้วน' : 'จ่ายเกินน้อยที่สุด';
  };
  const desc = (o: PayOption) => (o.change > 0 ? `${o.pieceCount} ชิ้น · ทอน ${fmt(o.change, currency)}` : `${o.pieceCount} ชิ้น · ไม่ต้องรอเงินทอน`);

  const use = () => {
    if (!sel) return;
    updateSession({ option: sel });
    if (sel.change > 0) router.push('/change');
    else {
      confirmPayment(sel, 0);
      router.replace('/success');
    }
  };

  const { wide, expanded } = useLayout();
  const optionList = (
    <>
        {options.map((o, i) => {
          const on = sel === o;
          return (
            <Pressable
              key={o.kind}
              accessibilityRole="radio" aria-checked={on}
              accessibilityState={{ checked: on }}
              onPress={() => setIndex(i)}
              style={[styles.option, { backgroundColor: t.s1, borderColor: on ? t.brand : 'transparent' }, !t.dark && cardShadow]}>
              <View style={[styles.radio, { borderColor: on ? t.brand : t.line }]}>{on && <View style={[styles.dot, { backgroundColor: t.brand }]} />}</View>
              <View style={{ flex: 1 }}>
                <T w={700} size={17}>{title(o)}</T>
                <T size={14} color={t.ink2}>{desc(o)}</T>
              </View>
              {i === 0 && <T w={700} size={12} color={t.brand}>แนะนำ</T>}
            </Pressable>
          );
        })}
    </>
  );
  const detail = (
    <>
        {sel && (
          <Card style={{ gap: 12 }}>
            <T size={13} color={t.ink3}>ยื่นให้ผู้ขาย</T>
            <CashStrip pieces={sel.pieces} currency={currency} size={wide ? 'lg' : 'md'} />
            {sel.change > 0 ? (
              <>
                <View style={{ height: 1, backgroundColor: t.line }} />
                <View style={styles.changeRow}>
                  <T size={15} color={t.ink2}>เงินทอนที่ควรได้</T>
                  <View style={{ alignItems: 'flex-end' }}>
                    <T w={800} size={28}>{currency.code} {fmt(sel.change, currency)}</T>
                    <T size={15} color={t.ink2}>≈ THB {fmtThb(sel.change, currency, rate)}</T>
                  </View>
                </View>
                <T size={13} color={t.ink3}>ตัวอย่างเงินทอน</T>
                <CashStrip pieces={sel.changePieces} currency={currency} size={wide ? 'lg' : 'md'} />
              </>
            ) : (
              <T w={600} size={15} color={t.brand}>พอดี ไม่ต้องรอเงินทอน</T>
            )}
          </Card>
        )}
    </>
  );

  // เปิดหน้านี้โดยไม่มีรายการที่กำลังจ่าย (เช่น เปิดจากลิงก์ตรงหรือรีเฟรช): ไม่แสดงผลลัพธ์ที่ไม่เป็นจริง พากลับหน้าหลัก
  if (!session || amount <= 0) {
    return (
      <Screen title="ทางเลือกการจ่าย" maxWidth={640}>
        <View style={{ padding: 20, gap: 12 }}>
          <Card flat style={{ backgroundColor: t.s2 }}><T size={15} color={t.ink2}>ไม่พบยอดที่ต้องจ่าย กลับไปเริ่มจากหน้าหลักอีกครั้ง</T></Card>
          <Button label="กลับหน้าหลัก" onPress={() => { router.dismissAll(); router.navigate('/'); }} />
        </View>
      </Screen>
    );
  }

  if (wide) {
    return (
      <Screen title="ทางเลือกการจ่าย" titleIcon="note">
        <TwoPane
          leftWidth={expanded ? 400 : 310}
          left={
            <>
              <T size={15} color={t.ink2}>ยอด {currency.code} {fmt(amount, currency)} · คำนวณจากเงินในกระเป๋าคุณ</T>
              <View accessibilityRole="radiogroup" style={{ gap: 12 }}>{optionList}</View>
            </>
          }
          rightScroll={false}
          right={
            <>
              <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 12 }} showsVerticalScrollIndicator={false}>{detail}</ScrollView>
              <Button label="ใช้วิธีนี้" disabled={!sel} onPress={use} />
            </>
          }
        />
      </Screen>
    );
  }

  return (
    <Screen title="ทางเลือกการจ่าย" titleIcon="note">
      <ScrollView contentContainerStyle={styles.wrap}>
        <T size={15} color={t.ink2}>ยอด {currency.code} {fmt(amount, currency)} · คำนวณจากเงินในกระเป๋าคุณ</T>
        {optionList}
        {detail}
        <Button label="ใช้วิธีนี้" disabled={!sel} onPress={use} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flexGrow: 1, padding: 20, paddingTop: 4, gap: 12 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 18, borderWidth: 2 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5 },
  changeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
