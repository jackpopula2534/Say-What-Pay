import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { fmt } from '../core/format';
import { CURRENCIES } from '../core/currencies';
import { changeDiff, changePiecesOf, totalOf } from '../core/planner';
import type { Counts } from '../core/types';
import { useStore } from '../state/store';
import { ChangeCompare, ChangeGrid, piecesText, WrongChangeCard } from '../ui/ChangeCounter';
import { Button, Card, Icon, Screen, T, TwoPane } from '../ui/kit';
import { useLayout, useTheme } from '../ui/theme';

/**
 * นับเงินทอนที่ได้รับจริงเป็นธนบัตร/เหรียญ
 *  - ไม่มี entry: กำลังจ่าย (ใช้ session) บันทึกแล้วไปหน้าจ่ายสำเร็จ
 *  - มี entry: รับเงินทอนที่ค้างไว้ หรือแก้เงินทอนของรายการเดิม แล้วย้อนกลับ
 */
export default function ChangeCount() {
  const t = useTheme();
  const { wide } = useLayout();
  const { entry: entryId } = useLocalSearchParams<{ entry?: string }>();
  const { session, currency, history, confirmPayment, resolveChange } = useStore();
  const entry = entryId ? history.find((h) => h.id === entryId) ?? null : null;
  const cur = entry ? CURRENCIES[entry.currency] ?? currency : currency;
  const opt = session?.option;
  const expected = entry ? entry.changeExpected : opt?.change ?? 0;
  // แก้รายการเดิมที่เคยนับไว้: เริ่มจากชุดเดิม นอกนั้นเริ่มจากศูนย์ให้ผู้ใช้นับเอง
  const [pieces, setPieces] = useState<Counts>(() => (entry && !entry.changePending && entry.changePieces ? changePiecesOf(entry, cur) : {}));

  const missing = entryId ? !entry : !session || !opt;
  if (missing) {
    return (
      <Screen title="นับเงินทอนที่ได้รับ" maxWidth={680}>
        <View style={{ padding: 20, gap: 12 }}>
          <Card flat style={{ backgroundColor: t.s2 }}><T size={15} color={t.ink2}>ไม่พบรายการที่ต้องนับเงินทอน</T></Card>
          <Button label="กลับหน้าหลัก" onPress={() => { router.dismissAll(); router.navigate('/'); }} />
        </View>
      </Screen>
    );
  }

  const got = totalOf(pieces, cur);
  const { state, diff } = changeDiff(got, expected);
  const save = () => {
    if (entry) {
      resolveChange(entry.id, pieces);
      router.back();
    } else if (opt) {
      confirmPayment(opt, got, { pieces });
      router.replace('/success');
    }
  };
  const label = state === 'exact' ? `บันทึกเข้ากระเป๋า ${cur.code} ${fmt(got, cur)}` : state === 'none' ? 'แตะแบงค์ที่ได้รับก่อน' : `บันทึกตามที่ได้รับจริง ${cur.code} ${fmt(got, cur)}`;
  const note =
    state === 'short' ? `ขาดไป ${cur.code} ${fmt(diff, cur)} · กระเป๋าจะปรับตามที่ได้รับจริง`
    : state === 'over' ? `ได้เกินมา ${cur.code} ${fmt(diff, cur)} · ควรคืนผู้ขาย`
    : null;

  const grid = (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
        <T w={700} size={16}>แตะแบงค์ที่ได้รับ</T>
        <T size={12} color={t.ink3}>แตะ = เพิ่ม 1 · ปุ่ม − = ลด</T>
      </View>
      <ChangeGrid pieces={pieces} onChange={setPieces} currency={cur} columns={wide ? 4 : 3} />
    </>
  );
  const info = (
    <>
      {got > 0 && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Icon name="wallet" size={18} color={t.brand} />
          <T size={13} color={t.ink2} style={{ flex: 1 }}>จะเพิ่มเข้ากระเป๋า: {piecesText(pieces, cur)}</T>
        </View>
      )}
      {state === 'short' && <WrongChangeCard expected={expected} currency={cur} />}
    </>
  );
  const bar = (
    <View style={[styles.bar, { backgroundColor: t.bg, borderTopColor: t.line }]}>
      <Button label={label} icon={state === 'exact' ? 'check' : undefined} disabled={state === 'none'} onPress={save} />
      {note && <T size={12} color={t.amber} style={{ textAlign: 'center' }} accessibilityLiveRegion="polite">{note}</T>}
    </View>
  );

  if (wide) {
    return (
      <Screen title="นับเงินทอนที่ได้รับ" titleIcon="coins">
        <TwoPane
          leftFlex={1.2}
          left={<Card style={{ gap: 6, padding: 20 }}>{grid}</Card>}
          right={
            <>
              <ChangeCompare pieces={pieces} expected={expected} currency={cur} />
              {info}
              <View style={{ flex: 1 }} />
              <Button label={label} icon={state === 'exact' ? 'check' : undefined} disabled={state === 'none'} onPress={save} />
              {note && <T size={13} color={t.amber} style={{ textAlign: 'center' }} accessibilityLiveRegion="polite">{note}</T>}
            </>
          }
        />
      </Screen>
    );
  }

  return (
    <Screen title="นับเงินทอนที่ได้รับ" titleIcon="coins">
      <ScrollView contentContainerStyle={styles.wrap}>
        <ChangeCompare pieces={pieces} expected={expected} currency={cur} />
        {grid}
        {info}
      </ScrollView>
      {bar}
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flexGrow: 1, padding: 20, paddingTop: 4, gap: 12 },
  bar: { gap: 6, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 8, borderTopWidth: 1 },
});
