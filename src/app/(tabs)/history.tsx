import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { CATEGORIES, CATEGORY_LABEL } from '../../core/categories';
import { CURRENCIES } from '../../core/currencies';
import { fmt, fmtBaht, fmtThb } from '../../core/format';
import { summarize } from '../../core/summary';
import type { Category } from '../../core/types';
import { useStore } from '../../state/store';
import { Button, Card, Icon, Screen, T } from '../../ui/kit';
import { IconName, useTheme } from '../../ui/theme';

const CAT_ICON: Record<Category, IconName> = { food: 'food', transport: 'train', shopping: 'bag', other: 'ticket' };

export default function History() {
  const t = useTheme();
  const { history, currency } = useStore();
  const [filter, setFilter] = useState<Category | 'all'>('all');
  const shown = useMemo(() => history.filter((h) => filter === 'all' || h.category === filter), [history, filter]);
  const sum = useMemo(() => summarize(shown), [shown]);
  const filters: (Category | 'all')[] = ['all', ...CATEGORIES];

  return (
    <Screen noHeader>
      <FlatList
        data={shown}
        keyExtractor={(h) => h.id}
        contentContainerStyle={styles.wrap}
        ListHeaderComponent={
          <View style={{ gap: 12, marginBottom: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <T w={700} size={28} accessibilityRole="header">ประวัติ</T>
              <Button kind="secondary" style={{ height: 40, borderRadius: 20 }} label="สรุปทริป" onPress={() => router.push('/trip')} />
            </View>
            <Card>
              <T size={13} color={t.ink3}>{filter === 'all' ? 'ใช้ไปทั้งหมด' : CATEGORY_LABEL[filter]} · {sum.count} รายการ</T>
              <T w={800} size={30}>THB {fmtBaht(sum.totalThb)}</T>
              {sum.byCurrency.map((c) => (
                <T key={c.code} size={15} color={t.ink2}>{c.code} {fmt(c.amount, CURRENCIES[c.code] ?? currency)}</T>
              ))}
            </Card>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} accessibilityRole="radiogroup">
              {filters.map((f) => {
                const on = filter === f;
                return (
                  <Pressable key={f} accessibilityRole="radio" accessibilityState={{ selected: on }} onPress={() => setFilter(f)} style={[styles.chip, { backgroundColor: on ? t.neutral : t.s1, borderColor: on ? t.neutral : t.line }]}>
                    <T w={600} size={14} color={on ? t.onNeutral : t.ink}>{f === 'all' ? 'ทั้งหมด' : CATEGORY_LABEL[f]}</T>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        }
        ListEmptyComponent={
          <T size={15} color={t.ink2} style={{ textAlign: 'center', marginTop: 32 }}>
            {history.length === 0 ? 'ยังไม่มีรายการ เมื่อยืนยันการจ่ายแล้วจะบันทึกไว้ที่นี่' : 'ไม่มีรายการในหมวดนี้'}
          </T>
        }
        renderItem={({ item }) => {
          const cur = CURRENCIES[item.currency] ?? currency;
          const d = new Date(item.at);
          const tone: Record<Category, [string, string]> = { food: [t.brand, t.brandT], transport: [t.teal, t.tealT], shopping: [t.amber, t.amberT], other: [t.ink2, t.s2] };
          const [fg, bg] = tone[item.category];
          return (
            <View style={[styles.item, { borderBottomColor: t.line }]}>
              <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={CAT_ICON[item.category]} size={20} color={fg} />
              </View>
              <View style={{ flex: 1 }}>
                <T w={600} size={15}>{CATEGORY_LABEL[item.category]}</T>
                <T size={13} color={t.ink3}>
                  {d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })} {d.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })} · จ่าย {fmt(item.paid, cur)} ทอน {fmt(item.changeReceived, cur)}
                </T>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <T w={700} size={16}>{item.currency} {fmt(item.amount, cur)}</T>
                <T size={13} color={t.ink3}>THB {fmtThb(item.amount, cur, item.rate)}</T>
              </View>
            </View>
          );
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 20, gap: 4 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1 },
  chip: { height: 40, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, justifyContent: 'center' },
});
