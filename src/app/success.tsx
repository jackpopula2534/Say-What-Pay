import { router } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { CATEGORIES, CATEGORY_LABEL } from '../core/categories';
import { fmt, fmtThb } from '../core/format';
import { totalOf } from '../core/planner';
import { useStore } from '../state/store';
import { Button, Card, Icon, Screen, SoftCard, T } from '../ui/kit';
import { useTheme } from '../ui/theme';

export default function Success() {
  const t = useTheme();
  const { lastEntry, wallet, currency, rate, setLastCategory, clearSession } = useStore();
  const remain = totalOf(wallet, currency);

  const leave = (to: '/' | '/wallet') => {
    clearSession();
    router.dismissAll();
    router.navigate(to);
  };

  const line = (label: string, value: string, last?: boolean) => (
    <View style={[styles.line, !last && { borderBottomWidth: 1, borderBottomColor: t.line }]}>
      <T size={15} color={t.ink2}>{label}</T>
      <T w={700} size={16}>{value}</T>
    </View>
  );

  return (
    <Screen noHeader>
      <ScrollView contentContainerStyle={styles.wrap}>
        <View style={{ alignItems: 'center', gap: 8 }}>
          <View style={[styles.check, { backgroundColor: t.brandT }]}><Icon name="check" size={40} color={t.brand} stroke={2.4} /></View>
          <T w={700} size={26} accessibilityRole="header">ชำระเงินเรียบร้อย</T>
          <T size={15} color={t.ink2}>บันทึกในประวัติ และอัปเดตเงินในกระเป๋าแล้ว</T>
        </View>
        {lastEntry && (
          <>
            <Card style={{ paddingVertical: 4 }}>
              {line('ยอดชำระ', `${currency.code} ${fmt(lastEntry.amount, currency)} (≈ THB ${fmtThb(lastEntry.amount, currency, lastEntry.rate)})`)}
              {line('จ่ายไป', `${currency.code} ${fmt(lastEntry.paid, currency)}`)}
              {line('รับเงินทอน', `${currency.code} ${fmt(lastEntry.changeReceived, currency)}`, true)}
            </Card>
            {lastEntry.changeReceived !== lastEntry.changeExpected && (
              <Card flat style={{ backgroundColor: t.amberT }}>
                <T size={14} color={t.amber}>เงินทอนที่ได้รับต่างจากที่ควรได้ {currency.code} {fmt(Math.abs(lastEntry.changeReceived - lastEntry.changeExpected), currency)} กระเป๋าถูกปรับตามจำนวนที่ได้รับจริง</T>
              </Card>
            )}
            <Card style={{ gap: 10 }}>
              <T size={13} color={t.ink3}>หมวดค่าใช้จ่าย</T>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }} accessibilityRole="radiogroup">
                {CATEGORIES.map((c) => {
                  const on = lastEntry.category === c;
                  return (
                    <Pressable key={c} accessibilityRole="radio" accessibilityState={{ selected: on }} onPress={() => setLastCategory(c)} style={[styles.cat, { backgroundColor: on ? t.neutral : t.s1, borderColor: on ? t.neutral : t.line }]}>
                      <T w={600} size={14} color={on ? t.onNeutral : t.ink}>{CATEGORY_LABEL[c]}</T>
                    </Pressable>
                  );
                })}
              </View>
            </Card>
          </>
        )}
        <SoftCard style={styles.remain}>
          <T size={14} color={t.ink2}>เงินสดคงเหลือ</T>
          <View style={{ alignItems: 'flex-end' }}>
            <T w={700} size={22}>{currency.code} {fmt(remain, currency)}</T>
            <T size={14} color={t.brand}>≈ THB {fmtThb(remain, currency, rate)}</T>
          </View>
        </SoftCard>
        <View style={{ flex: 1 }} />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button style={{ flex: 1 }} kind="secondary" label="ดูกระเป๋าเงิน" onPress={() => leave('/wallet')} />
          <Button style={{ flex: 1 }} kind="neutral" label="เสร็จสิ้น" onPress={() => leave('/')} />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flexGrow: 1, padding: 20, paddingTop: 24, gap: 14 },
  check: { width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center' },
  line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 48, gap: 12 },
  cat: { height: 40, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, justifyContent: 'center' },
  remain: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
