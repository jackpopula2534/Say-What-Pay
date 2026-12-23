import { router } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { fmt, fmtThb } from '../core/format';
import { useStore } from '../state/store';
import { CashStrip } from '../ui/CashRow';
import { Button, Card, Icon, Screen, SoftCard, T, TwoPane } from '../ui/kit';
import { useLayout, useTheme } from '../ui/theme';

/** ตรวจเงินทอน: ทางลัด "ได้รับครบ" แตะเดียว หรือเลือกนับแบงค์ที่ได้รับ / ยังไม่ได้รับเงินทอน */
export default function Change() {
  const t = useTheme();
  const { wide, expanded } = useLayout();
  const { session, currency, rate, confirmPayment } = useStore();
  const opt = session?.option;
  if (!session || !opt) {
    return (
      <Screen title="ตรวจเงินทอน">
        <View style={styles.wrap}><T size={15}>ไม่พบรายการที่กำลังจ่าย</T><Button label="กลับหน้าหลัก" onPress={() => router.dismissAll()} /></View>
      </Screen>
    );
  }

  const full = () => {
    confirmPayment(opt, opt.change);
    router.replace('/success');
  };
  const later = () => {
    confirmPayment(opt, 0, { pending: true });
    router.replace('/success');
  };
  const paidLine = `คุณจ่าย ${currency.code} ${fmt(opt.paid, currency)} · ยอด ${fmt(session.amount, currency)}`;

  const laterRow = (
    <Pressable accessibilityRole="button" accessibilityLabel="ยังไม่ได้รับเงินทอน บันทึกไว้ก่อน แอปจะเตือนที่หน้าหลัก" onPress={later} style={({ pressed }) => [styles.later, { borderColor: t.ink3, backgroundColor: pressed ? t.s2 : 'transparent' }]}>
      <Icon name="clock" size={22} color={t.brand} />
      <View style={{ flex: 1 }}>
        <T w={700} size={15}>ยังไม่ได้รับเงินทอน</T>
        <T size={12} color={t.ink2}>บันทึกไว้ก่อน แอปจะเตือนที่หน้าหลัก</T>
      </View>
      <Icon name="right" size={18} color={t.ink3} />
    </Pressable>
  );
  const buttons = (
    <>
      <Button label={`ได้รับครบ ${currency.code} ${fmt(opt.change, currency)}`} icon="check" onPress={full} />
      <Button kind="secondary" icon="coins" label="นับแบงค์ที่ได้รับ" onPress={() => router.push('/change-count')} />
    </>
  );

  if (wide) {
    return (
      <Screen title="ตรวจเงินทอน" titleIcon="coins">
        <TwoPane
          leftFlex={1.15}
          left={
            <>
              <SoftCard style={{ alignItems: 'center', padding: 28, gap: 2 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Icon name="coins" size={24} color={t.brand} />
                  <T size={18} color={t.ink2}>เงินทอนที่ควรได้รับ</T>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10 }}>
                  <T w={600} size={26} color={t.ink2}>{currency.code}</T>
                  <T w={800} size={expanded ? 96 : 76} style={{ lineHeight: expanded ? 112 : 92 }} adjustsFontSizeToFit numberOfLines={1}>{fmt(opt.change, currency)}</T>
                </View>
                <T w={600} size={26} color={t.ink2}>≈ THB {fmtThb(opt.change, currency, rate)}</T>
                <T size={15} color={t.ink3} style={{ marginTop: 8 }}>{paidLine}</T>
              </SoftCard>
              <Card style={{ gap: 14, padding: 20 }}>
                <T size={14} color={t.ink3}>ตัวอย่างชุดเงินทอน · ผู้ขายอาจให้ชุดอื่นที่รวมเท่ากัน</T>
                <CashStrip pieces={opt.changePieces} currency={currency} size="lg" />
              </Card>
            </>
          }
          right={
            <>
              <Card style={{ gap: 6, padding: 20 }}>
                <T w={700} size={18}>นับเงินทอนแล้วตรงไหม?</T>
                <T size={15} color={t.ink2}>ถ้าได้ครบกดยืนยันได้เลย ถ้าผู้ขายทอนเป็นแบงค์ย่อยหรือทอนไม่ครบ ให้นับแบงค์ที่ได้รับ กระเป๋าเงินจะตรงกับเงินในมือ</T>
              </Card>
              {laterRow}
              <View style={{ flex: 1 }} />
              {buttons}
            </>
          }
        />
      </Screen>
    );
  }

  return (
    <Screen title="ตรวจเงินทอน" titleIcon="coins">
      <ScrollView contentContainerStyle={styles.wrap}>
        <View style={{ alignSelf: 'center', minHeight: 32, paddingHorizontal: 14, borderRadius: 16, backgroundColor: t.s1, justifyContent: 'center' }}>
          <T w={600} size={14}>{paidLine}</T>
        </View>
        <SoftCard style={{ alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Icon name="coins" size={20} color={t.brand} />
            <T size={15} color={t.ink2}>เงินทอนที่ควรได้รับ</T>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
            <T w={600} size={20} color={t.ink2}>{currency.code}</T>
            <T w={800} size={60} adjustsFontSizeToFit numberOfLines={1}>{fmt(opt.change, currency)}</T>
          </View>
          <T w={600} size={22} color={t.ink2}>≈ THB {fmtThb(opt.change, currency, rate)}</T>
        </SoftCard>
        <Card style={{ gap: 12 }}>
          <T size={13} color={t.ink3}>ตัวอย่างชุดเงินทอน · ผู้ขายอาจให้ชุดอื่นที่รวมเท่ากัน</T>
          <CashStrip pieces={opt.changePieces} currency={currency} />
        </Card>
        {laterRow}
      </ScrollView>
      <View style={[styles.bar, { backgroundColor: t.bg, borderTopColor: t.line }]}>{buttons}</View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flexGrow: 1, padding: 20, paddingTop: 4, gap: 14 },
  later: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderStyle: 'dashed' },
  bar: { gap: 10, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 8, borderTopWidth: 1 },
});
