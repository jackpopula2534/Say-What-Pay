import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { fmt, fmtThb } from '../core/format';
import { planIdeal, planPayment, totalOf } from '../core/planner';
import { useStore } from '../state/store';
import { CashRows } from '../ui/CashRow';
import { Button, Card, Chip, Icon, Screen, SoftCard, T, TwoPane } from '../ui/kit';
import { useLayout, useTheme } from '../ui/theme';

export default function Cash() {
  const t = useTheme();
  const { session, wallet, currency, rate, updateSession, confirmPayment } = useStore();
  const amount = session?.amount ?? 0;
  const options = useMemo(() => planPayment(amount, wallet, currency), [amount, wallet, currency]);
  const best = options[0];
  const ideal = useMemo(() => (best ? null : planIdeal(amount, currency)), [best, amount, currency]);
  const walletTotal = useMemo(() => totalOf(wallet, currency), [wallet, currency]);

  const paid = () => {
    if (!best) return;
    updateSession({ option: best });
    if (best.change > 0) router.push('/change');
    else {
      confirmPayment(best, 0);
      router.replace('/success');
    }
  };

  const shown = best ?? ideal;
  const { wide, expanded } = useLayout();

  if (wide && shown) {
    return (
      <Screen title="หยิบเงินตามนี้" titleIcon="coins">
        <TwoPane
          leftWidth={expanded ? 380 : 280}
          leftScroll={false}
          left={
            <>
              <SoftCard style={{ gap: 4, padding: 24 }}>
                <T size={15} color={t.ink2}>ยอดที่ต้องจ่าย</T>
                <T w={800} size={expanded ? 52 : 42} style={{ lineHeight: expanded ? 64 : 54 }} adjustsFontSizeToFit numberOfLines={1}>{currency.code} {fmt(amount, currency)}</T>
                <T w={600} size={20} color={t.ink2}>≈ THB {fmtThb(amount, currency, rate)}</T>
                <View style={{ alignSelf: 'flex-start', marginTop: 10 }}>
                  {best ? <Chip tone={best.change > 0 ? 'amber' : 'brand'} label={best.change > 0 ? `รอทอน ${fmt(best.change, currency)}` : 'จ่ายพอดี ไม่ต้องรอทอน'} /> : <Chip tone="amber" label="ตัวอย่างการหยิบ" />}
                </View>
              </SoftCard>
              {!best && (
                <Card flat style={{ backgroundColor: t.amberT, padding: 14, borderRadius: 18 }}>
                  <View style={styles.notice}>
                    <Icon name="alert" size={20} color={t.amber} />
                    <View style={{ flex: 1, gap: 2 }}>
                      <T w={700} size={14} color={t.amber}>เงินสดในกระเป๋าไม่พอ (มี {currency.code} {fmt(walletTotal, currency)})</T>
                      <T size={13} color={t.amber}>แสดงตัวอย่างธนบัตรและเหรียญที่ใช้จ่ายยอดนี้ไว้ให้ดูหรือศึกษา</T>
                    </View>
                  </View>
                </Card>
              )}
              <Card style={{ gap: 6 }}>
                <View style={styles.sumRow}><T size={15} color={t.ink2}>จำนวนที่ต้องหยิบ</T><T w={700} size={17}>{shown.pieceCount} ชิ้น</T></View>
                <View style={[styles.sumRow, { borderTopWidth: 1, borderTopColor: t.line }]}><T size={15} color={t.ink2}>รวมที่ยื่นให้ผู้ขาย</T><T w={700} size={17}>{currency.code} {fmt(shown.paid, currency)}</T></View>
              </Card>
              <View style={{ flex: 1 }} />
              {best ? (
                <>
                  {options.length > 1 && <Button kind="secondary" label="ไม่มีเงินตามนี้? ดูทางเลือกอื่น" onPress={() => router.push('/alt')} />}
                  <Button label="ฉันจ่ายเงินแล้ว" icon="check" onPress={paid} />
                </>
              ) : (
                <Button kind="neutral" label="เพิ่มเงินสดในกระเป๋า" onPress={() => router.push('/add-cash')} />
              )}
            </>
          }
          right={
            <>
              <T w={600} size={14} color={t.ink3}>แตะภาพเพื่อขยายให้เห็นชัด</T>
              <CashRows pieces={shown.pieces} currency={currency} size="lg" />
            </>
          }
        />
      </Screen>
    );
  }

  return (
    <Screen title="หยิบเงินตามนี้" titleIcon="coins">
      <View style={styles.wrap}>
        <View style={styles.head}>
          <View>
            <T w={800} size={32}>{currency.code} {fmt(amount, currency)}</T>
            <T size={16} color={t.ink2}>≈ THB {fmtThb(amount, currency, rate)}</T>
          </View>
          {best ? (
            <Chip tone={best.change > 0 ? 'amber' : 'brand'} label={best.change > 0 ? `รอทอน ${fmt(best.change, currency)}` : 'จ่ายพอดี'} />
          ) : (
            ideal && <Chip tone="amber" label="ตัวอย่างการหยิบ" />
          )}
        </View>

        {shown ? (
          <>
            {!best && (
              <Card flat style={{ backgroundColor: t.amberT, padding: 12, borderRadius: 16 }}>
                <View style={styles.notice}>
                  <Icon name="alert" size={20} color={t.amber} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <T w={700} size={14} color={t.amber}>เงินสดในกระเป๋าไม่พอ (มี {currency.code} {fmt(walletTotal, currency)})</T>
                    <T size={13} color={t.amber}>แสดงตัวอย่างธนบัตรและเหรียญที่ใช้จ่ายยอดนี้ไว้ให้ดูหรือศึกษา</T>
                  </View>
                </View>
              </Card>
            )}
            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 8 }}>
              <CashRows pieces={shown.pieces} currency={currency} />
            </ScrollView>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <T size={14} color={t.ink2}>รวม {shown.pieceCount} ชิ้น · แตะภาพเพื่อขยาย</T>
              <T size={14} color={t.ink2}>= {currency.code} {fmt(shown.paid, currency)}</T>
            </View>
            {best ? (
              <>
                {options.length > 1 && <Button kind="secondary" label="ไม่มีเงินตามนี้? ดูทางเลือกอื่น" onPress={() => router.push('/alt')} />}
                <Button label="ฉันจ่ายเงินแล้ว" icon="check" onPress={paid} />
              </>
            ) : (
              <Button kind="neutral" label="เพิ่มเงินสดในกระเป๋า" onPress={() => router.push('/add-cash')} />
            )}
          </>
        ) : (
          <Card flat style={{ backgroundColor: t.redT, gap: 12 }}>
            <T w={700} size={18}>ไม่พบยอดที่ต้องจ่าย</T>
            <T size={15} color={t.ink2}>กลับไปกรอกหรือฟังราคาใหม่อีกครั้ง</T>
            <Button kind="neutral" label="เพิ่มเงินสด" onPress={() => router.push('/add-cash')} />
          </Card>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: 20, paddingBottom: 20, gap: 12 },
  head: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 },
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  sumRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 },
});
