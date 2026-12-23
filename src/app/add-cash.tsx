import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { fmt, fmtThb, parseAmountInput } from '../core/format';
import { totalOf } from '../core/planner';
import type { Counts } from '../core/types';
import { useStore } from '../state/store';
import { CashPreview } from '../ui/CashRow';
import { Button, Card, IconButton, Screen, SoftCard, T, Grid, TwoPane } from '../ui/kit';
import { useLayout, useTheme } from '../ui/theme';

/** เพิ่มเงินสดที่เพิ่งแลกมา: ใส่ยอดที่แลก (ไม่บังคับ) แล้วนับธนบัตร/เหรียญทีละชนิด */
export default function AddCash() {
  const t = useTheme();
  const { currency, rate, addCounts } = useStore();
  const [target, setTarget] = useState('');
  const [add, setAdd] = useState<Counts>({});
  const total = totalOf(add, currency);
  const targetMinor = parseAmountInput(target, currency);
  const diff = targetMinor === null ? null : targetMinor - total;
  const bump = (id: string, by: number) => setAdd((a) => ({ ...a, [id]: Math.max(0, Math.min(999, (a[id] ?? 0) + by)) }));

  const status =
    diff === null ? 'ใส่ยอดที่แลกมาเพื่อให้แอปช่วยตรวจว่านับครบ (ไม่บังคับ)'
    : diff > 0 ? `ยังขาด ${currency.code} ${fmt(diff, currency)}`
    : diff < 0 ? `นับเกินยอดที่แลกมา ${currency.code} ${fmt(-diff, currency)}`
    : 'นับครบตรงกับยอดที่แลกมา';

  const { wide, expanded } = useLayout();
  const summary = (
    <>
        <Card style={{ gap: 8 }}>
          <T size={14} color={t.ink2}>ยอดที่แลกมา ({currency.code})</T>
          <TextInput
            accessibilityLabel={`ยอดที่แลกมาเป็น ${currency.code}`}
            keyboardType="decimal-pad"
            value={target}
            onChangeText={setTarget}
            placeholder="เช่น 2000"
            placeholderTextColor={t.ink3}
            style={[styles.input, { borderColor: t.line, color: t.ink, backgroundColor: t.bg }]}
          />
        </Card>
        <SoftCard>
          <T size={13} color={t.ink2}>นับได้แล้ว</T>
          <T w={800} size={32}>{currency.code} {fmt(total, currency)}</T>
          <T w={600} size={15} color={t.brand}>≈ THB {fmtThb(total, currency, rate)}</T>
          <T w={600} size={14} color={diff !== null && diff !== 0 ? t.amber : t.ink2} style={{ marginTop: 6 }} accessibilityLiveRegion="polite">{status}</T>
        </SoftCard>
    </>
  );
  const rows = currency.denominations.map((d) => {
          const n = add[d.id] ?? 0;
          return (
            <Card key={d.id} style={styles.row}>
              <View style={styles.top}>
                <CashPreview denom={d} />
                <View style={{ flex: 1 }}>
                  <T w={600} size={15}>{d.name}</T>
                  <T size={13} color={t.ink3}>{d.hint}</T>
                </View>
                <IconButton tint name="minus" label={`ลด ${d.name}`} onPress={() => bump(d.id, -1)} />
                <T w={800} size={22} style={{ width: 40, textAlign: 'center' }}>{n}</T>
              </View>
              <View style={styles.quick}>
                {[1, 5, 10].map((by) => (
                  <Pressable key={by} accessibilityRole="button" accessibilityLabel={`เพิ่ม ${d.name} ${by} ${d.kind === 'note' ? 'ใบ' : 'เหรียญ'}`} onPress={() => bump(d.id, by)} style={[styles.quickBtn, { backgroundColor: t.brandT }]}>
                    <T w={700} size={16} color={t.brand}>+{by}</T>
                  </Pressable>
                ))}
              </View>
            </Card>
          );
        });
  const confirm = (
        <Button
          label={total > 0 ? `เพิ่มเข้ากระเป๋า ${currency.code} ${fmt(total, currency)}` : 'เพิ่มเข้ากระเป๋า'}
          icon="check"
          disabled={total === 0}
          onPress={() => {
            addCounts(add);
            router.back();
          }}
        />
  );

  if (wide) {
    return (
      <Screen title="เพิ่มเงินสด" titleIcon="note">
        <TwoPane
          leftWidth={expanded ? 360 : 300}
          leftScroll={false}
          left={
            <>
              {summary}
              <View style={{ flex: 1 }} />
              {confirm}
            </>
          }
          right={
            <>
              <T w={600} size={14} color={t.ink3}>นับทีละชนิด แตะ +1 / +5 / +10 ตามจำนวนใบหรือเหรียญ</T>
              <Grid columns={expanded ? 2 : 1} gap={12}>{rows}</Grid>
            </>
          }
        />
      </Screen>
    );
  }

  return (
    <Screen title="เพิ่มเงินสด" titleIcon="note">
      <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
        {summary}

        {rows}

        {confirm}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 20, paddingTop: 4, gap: 10 },
  input: { height: 52, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, fontFamily: 'Prompt_700Bold', fontSize: 22 },
  row: { gap: 8, padding: 10, borderRadius: 18 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  quick: { flexDirection: 'row', gap: 8 },
  quickBtn: { flex: 1, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
