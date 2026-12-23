import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { CATEGORY_LABEL } from '../core/categories';
import { CURRENCIES } from '../core/currencies';
import { fmt, fmtBaht } from '../core/format';
import { summarize } from '../core/summary';
import type { HistoryEntry } from '../core/types';
import { catColor } from './category';
import { useStore } from '../state/store';
import { Card, SoftCard, T } from './kit';
import { useTheme } from './theme';

/** การ์ดสรุปค่าใช้จ่าย: ยอดรวม, สัดส่วนตามหมวด, กราฟรายวัน — ใช้ทั้งหน้าสรุปทริปและแผงด้านข้างของหน้าประวัติบน iPad */
export function TripSummary({ history, compact, budgetThb, days: totalDays }: { history: HistoryEntry[]; compact?: boolean; budgetThb?: number; days?: number }) {
  const t = useTheme();
  const { currency } = useStore();
  const s = useMemo(() => summarize(history), [history]);
  const colors = catColor(t);
  const days = s.byDay.slice(-7);
  const maxDay = Math.max(1, ...days.map((d) => d.thb));
  const dayLabel = (key: string) => {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('th-TH', { weekday: 'short', day: 'numeric' });
  };

  if (s.count === 0) {
    return (
      <Card flat style={{ backgroundColor: t.s2, alignItems: 'center', paddingVertical: 28 }}>
        <T size={15} color={t.ink2} style={{ textAlign: 'center' }}>ยังไม่มีรายจ่ายในส่วนนี้ สรุปจะแสดงเมื่อมีการจ่ายเงิน</T>
      </Card>
    );
  }

  return (
    <>
      <SoftCard>
        <T size={13} color={t.ink2}>ใช้ไปทั้งหมด · {s.count} รายการ · {s.byDay.length} วัน</T>
        <T w={800} size={compact ? 32 : 36} style={{ lineHeight: compact ? 42 : 48 }}>THB {fmtBaht(s.totalThb)}</T>
        {s.byCurrency.map((c) => (
          <T key={c.code} w={600} size={16} color={t.brand}>{c.code} {fmt(c.amount, CURRENCIES[c.code] ?? currency)}</T>
        ))}
        <T size={13} color={t.ink2} style={{ marginTop: 4 }}>เฉลี่ยวันละ ≈ THB {fmtBaht(totalDays ? s.totalThb / totalDays : s.avgPerDayThb)}</T>
        {budgetThb !== undefined && budgetThb > 0 && (
          <View style={{ marginTop: 10, gap: 4 }}>
            <View accessible accessibilityRole="progressbar" accessibilityLabel={`ใช้งบไปแล้ว ${Math.round((s.totalThb / budgetThb) * 100)} เปอร์เซ็นต์`} style={{ height: 10, borderRadius: 5, backgroundColor: t.s1, overflow: 'hidden' }}>
              <View style={{ width: `${Math.min(100, (s.totalThb / budgetThb) * 100)}%`, height: '100%', borderRadius: 5, backgroundColor: s.totalThb > budgetThb ? t.red : t.brand }} />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <T size={13} color={t.ink2}>ใช้ไป {Math.round((s.totalThb / budgetThb) * 100)}% ของงบ</T>
              <T size={13} color={s.totalThb > budgetThb ? t.red : t.ink2}>{s.totalThb > budgetThb ? `เกินงบ THB ${fmtBaht(s.totalThb - budgetThb)}` : `เหลือ THB ${fmtBaht(budgetThb - s.totalThb)}`}</T>
            </View>
          </View>
        )}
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
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'hidden', gap: 2 },
  catRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', height: 150 },
  col: { alignItems: 'center', justifyContent: 'flex-end', gap: 6, flex: 1 },
});
