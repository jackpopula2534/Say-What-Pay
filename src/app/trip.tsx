import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { CATEGORY_LABEL } from '../core/categories';
import { CURRENCIES } from '../core/currencies';
import { fmt, fmtBaht } from '../core/format';
import { summarize } from '../core/summary';
import type { Category } from '../core/types';
import { useStore } from '../state/store';
import { Card, Screen, SoftCard, T } from '../ui/kit';
import { useTheme } from '../ui/theme';

export default function Trip() {
  const t = useTheme();
  const { history, currency } = useStore();
  const s = useMemo(() => summarize(history), [history]);
  const colors: Record<Category, string> = { food: t.brand, shopping: t.sun, transport: t.teal, other: t.ink3 };
  const days = s.byDay.slice(-7);
  const maxDay = Math.max(1, ...days.map((d) => d.thb));
  const dayLabel = (key: string) => {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('th-TH', { weekday: 'short', day: 'numeric' });
  };

  return (
    <Screen title="สรุปทริป" titleIcon="plane">
      <ScrollView contentContainerStyle={styles.wrap}>
        {s.count === 0 ? (
          <T size={15} color={t.ink2} style={{ textAlign: 'center', marginTop: 32 }}>ยังไม่มีรายจ่าย สรุปจะแสดงเมื่อมีการจ่ายเงินครั้งแรก</T>
        ) : (
          <>
            <SoftCard>
              <T size={13} color={t.ink2}>ใช้ไปทั้งหมด · {s.count} รายการ · {s.byDay.length} วัน</T>
              <T w={800} size={36}>THB {fmtBaht(s.totalThb)}</T>
              {s.byCurrency.map((c) => (
                <T key={c.code} w={600} size={16} color={t.brand}>{c.code} {fmt(c.amount, CURRENCIES[c.code] ?? currency)}</T>
              ))}
              <T size={13} color={t.ink2} style={{ marginTop: 4 }}>เฉลี่ยวันละ ≈ THB {fmtBaht(s.avgPerDayThb)}</T>
            </SoftCard>

            <Card style={{ gap: 12 }}>
              <T w={700} size={15}>แยกตามหมวด</T>
              <View
                accessible
                accessibilityRole="image"
                accessibilityLabel={`สัดส่วนค่าใช้จ่าย ${s.byCategory.map((c) => `${CATEGORY_LABEL[c.category]} ${(c.share * 100).toFixed(1)}%`).join(' ')}`}
                style={styles.bar}>
                {s.byCategory.map((c) => <View key={c.category} style={{ flex: Math.max(c.share, 0.01), backgroundColor: colors[c.category] }} />)}
              </View>
              {s.byCategory.map((c) => (
                <View key={c.category} style={styles.catRow}>
                  <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: colors[c.category] }} />
                  <T size={14} style={{ flex: 1 }}>{CATEGORY_LABEL[c.category]} <T size={14} color={t.ink3}>{(c.share * 100).toFixed(1)}%</T></T>
                  <T w={700} size={14}>THB {fmtBaht(c.thb)}</T>
                </View>
              ))}
            </Card>

            <Card style={{ gap: 12 }}>
              <T w={700} size={15}>รายวัน (THB){s.byDay.length > 7 ? ' · 7 วันล่าสุด' : ''}</T>
              <View style={styles.chart}>
                {days.map((d, i) => (
                  <View key={d.day} style={styles.col} accessible accessibilityLabel={`${dayLabel(d.day)} ${fmtBaht(d.thb)} บาท`}>
                    <T w={700} size={11}>{Math.round(d.thb).toLocaleString('en-US')}</T>
                    <View style={{ width: 28, height: Math.max(4, Math.round((d.thb / maxDay) * 100)), borderRadius: 8, backgroundColor: i === days.length - 1 ? t.brand : t.wave }} />
                    <T size={11} color={t.ink3}>{dayLabel(d.day)}</T>
                  </View>
                ))}
              </View>
            </Card>
            <T size={13} color={t.ink3} style={{ textAlign: 'center' }}>ยอดเงินบาทคิดจากอัตราแลกเปลี่ยนที่ใช้ ณ ตอนจ่ายแต่ละรายการ</T>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 20, paddingTop: 4, gap: 12 },
  bar: { flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'hidden', gap: 2 },
  catRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', height: 150 },
  col: { alignItems: 'center', justifyContent: 'flex-end', gap: 6, flex: 1 },
});
