import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Switch, TextInput, View } from 'react-native';
import { CURRENCIES, CURRENCY_LIST } from '../core/currencies';
import { currencySections, recentCurrencyCodes } from '../core/currencyPick';
import type { Currency } from '../core/types';
import { useStore } from '../state/store';
import { FieldLabel } from '../ui/details';
import { Button, Card, Icon, Screen, T } from '../ui/kit';
import { CountryFlag } from '../ui/CountryFlag';
import { CalendarSheet, RadioDot, Sheet } from '../ui/pickers';
import { useLayout, useTheme } from '../ui/theme';

const dateText = (at: number) => new Date(at).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' });

export default function TripNew() {
  const t = useTheme();
  const params = useLocalSearchParams<{ id?: string }>();
  const { trips, currency, mainTrip, createTrip, updateTrip, setMainTrip } = useStore();
  const { gutter } = useLayout();
  const editing = trips.find((x) => x.id === params.id) ?? null;
  const [name, setName] = useState(editing?.name ?? '');
  const [code, setCode] = useState(editing?.currency ?? currency.code);
  const [startAt, setStartAt] = useState(editing?.startAt ?? Date.now());
  const [endAt, setEndAt] = useState<number | undefined>(editing?.endAt);
  const [budget, setBudget] = useState(editing?.budgetThb ? String(editing.budgetThb) : '');
  const [main, setMain] = useState(editing ? mainTrip?.id === editing.id : true);
  const [cal, setCal] = useState<'start' | 'end' | null>(null);
  const [pick, setPick] = useState(false);
  const picked = CURRENCIES[code] ?? currency;
  const recent = useMemo(() => recentCurrencyCodes(trips, currency.code), [trips, currency.code]);
  const quick = recent.filter((c) => c !== code).slice(0, 3);
  const budgetNum = Number(budget.replace(/,/g, ''));
  const budgetOk = budget.trim() === '' || (Number.isFinite(budgetNum) && budgetNum > 0);
  const ok = name.trim().length > 0 && budgetOk;

  const save = () => {
    if (!ok) return;
    const input = { name: name.trim().slice(0, 40), currency: code, startAt, endAt, budgetThb: budget.trim() === '' ? undefined : budgetNum };
    if (editing) {
      updateTrip(editing.id, input);
      if (main && !editing.endedAt) setMainTrip(editing.id);
      else if (!main && mainTrip?.id === editing.id) setMainTrip(null);
    } else createTrip(input, main);
    router.back();
  };
  const input = { height: 56, borderRadius: 18, borderWidth: 1, borderColor: t.line, backgroundColor: t.bg, paddingHorizontal: 16, fontFamily: 'Prompt_600SemiBold', fontSize: 17, color: t.ink } as const;
  const dateButton = (label: string, value: string, onPress: () => void) => (
    <Pressable accessibilityRole="button" accessibilityLabel={`${label} ${value}`} onPress={onPress} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 60, paddingHorizontal: 14, borderRadius: 18, borderWidth: 1, borderColor: t.line, backgroundColor: t.bg }}>
      <Icon name="cal" size={20} color={t.brand} />
      <View style={{ flex: 1 }}>
        <T size={12} color={t.ink3}>{label}</T>
        <T w={600} size={15} numberOfLines={1}>{value}</T>
      </View>
    </Pressable>
  );

  return (
    <Screen title={editing ? 'แก้ไขทริป' : 'สร้างทริปใหม่'} titleIcon="plane" maxWidth={640}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: gutter, paddingTop: 4, gap: 12 }} keyboardShouldPersistTaps="handled">
          <Card style={{ gap: 12 }}>
            <FieldLabel label="ชื่อทริป" />
            <TextInput accessibilityLabel="ชื่อทริป" autoFocus={!editing} value={name} onChangeText={setName} maxLength={40} placeholder="เช่น ทริปเซี่ยงไฮ้" placeholderTextColor={t.ink3} returnKeyType="done" style={[input, { borderWidth: 2, borderColor: t.brand, backgroundColor: t.s1 }]} />
            <FieldLabel label="สกุลเงินหลักของทริป" />
            <Pressable accessibilityRole="button" accessibilityLabel={`สกุลเงินของทริป ${picked.nameTh} ${picked.code} แตะเพื่อเปลี่ยน`} onPress={() => setPick(true)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 68, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 18, borderWidth: 2, borderColor: t.brand, backgroundColor: pressed ? t.s2 : t.brandT })}>
              <CountryFlag country={picked.countryCode} width={40} />
              <View style={{ flex: 1 }}>
                <T w={700} size={17}>{picked.nameTh} · {picked.code}</T>
                <T size={13} color={t.ink2} numberOfLines={1}>{picked.unitTh}{picked.code === currency.code ? ' · ตามหน้าหลัก' : ''}</T>
              </View>
              <View style={{ height: 40, paddingHorizontal: 14, borderRadius: 20, backgroundColor: t.s1, justifyContent: 'center' }}>
                <T w={700} size={14} color={t.brand}>เปลี่ยน</T>
              </View>
            </Pressable>
            {(quick.length > 0 || code !== currency.code) && (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                {code !== currency.code && <QuickChip c={currency} label="หน้าหลัก" onPress={() => setCode(currency.code)} />}
                {quick.length > 0 && <T w={600} size={12} color={t.ink3}>ใช้ล่าสุด</T>}
                {quick.map((c) => CURRENCIES[c] && <QuickChip key={c} c={CURRENCIES[c]} onPress={() => setCode(c)} />)}
              </View>
            )}
            <FieldLabel label="วันเดินทาง" hint="วันสิ้นสุดไม่บังคับ" />
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {dateButton('เริ่ม', dateText(startAt), () => setCal('start'))}
              {dateButton('สิ้นสุด', endAt ? dateText(endAt) : 'ยังไม่กำหนด', () => setCal('end'))}
            </View>
            {endAt !== undefined && (
              <Pressable accessibilityRole="button" onPress={() => setEndAt(undefined)} hitSlop={8} style={{ alignSelf: 'flex-end', minHeight: 32, justifyContent: 'center' }}>
                <T w={600} size={14} color={t.brand}>ล้างวันสิ้นสุด</T>
              </Pressable>
            )}
            <FieldLabel label="งบประมาณ (THB)" hint="ไม่บังคับ" />
            <TextInput accessibilityLabel="งบประมาณเป็นเงินบาท" value={budget} onChangeText={setBudget} keyboardType="number-pad" placeholder="เช่น 10000" placeholderTextColor={t.ink3} returnKeyType="done" style={[input, !budgetOk && { borderColor: t.red }]} />
            {!budgetOk && <T size={13} color={t.red} accessibilityRole="alert">ใส่งบเป็นตัวเลขมากกว่า 0 หรือเว้นว่างไว้</T>}
            {!editing?.endedAt && (
              <Pressable accessibilityRole="switch" aria-checked={main} accessibilityState={{ checked: main }} onPress={() => setMain((v) => !v)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18, backgroundColor: t.brandT }}>
                <View style={{ flex: 1 }}>
                  <T w={700} size={15}>{editing ? 'ใช้เป็นทริปหลัก' : 'ตั้งเป็นทริปหลักทันที'}</T>
                  <T size={13} color={t.ink2}>รายจ่ายใหม่จะบันทึกลงทริปนี้อัตโนมัติ</T>
                </View>
                {/* แถวทั้งแถวเป็นสวิตช์อยู่แล้ว ตัวสวิตช์ด้านในจึงซ่อนจากโปรแกรมอ่านจอ (ไม่ซ้อนปุ่มในปุ่ม) */}
                <View pointerEvents="none" aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants"><Switch value={main} trackColor={{ true: t.brand, false: t.ink3 }} /></View>
              </Pressable>
            )}
          </Card>
        </ScrollView>
        <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: gutter, paddingTop: 10, paddingBottom: 8, borderTopWidth: 1, borderTopColor: t.line, backgroundColor: t.bg }}>
          <Button style={{ flex: 1 }} kind="secondary" label="ยกเลิก" onPress={() => router.back()} />
          <Button style={{ flex: 1.6 }} label={editing ? 'บันทึกการแก้ไข' : main ? 'สร้างทริปและเริ่มเลย' : 'สร้างทริป'} disabled={!ok} onPress={save} />
        </View>
      </KeyboardAvoidingView>
      <CurrencySheet visible={pick} onClose={() => setPick(false)} value={code} home={currency.code} recent={recent} onPick={setCode} />
      <CalendarSheet visible={cal === 'start'} onClose={() => setCal(null)} title="วันเริ่มทริป" value={startAt} onPick={(at) => { setStartAt(at); if (endAt !== undefined && endAt < at) setEndAt(undefined); }} />
      <CalendarSheet visible={cal === 'end'} onClose={() => setCal(null)} title="วันสิ้นสุดทริป" value={endAt ?? startAt} min={startAt} onPick={setEndAt} />
    </Screen>
  );
}

function QuickChip({ c, label, onPress }: { c: Currency; label?: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`ใช้ ${c.code} ${c.nameTh}`} onPress={onPress} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 8, height: 44, paddingHorizontal: 12, borderRadius: 22, borderWidth: 1, borderColor: t.line, backgroundColor: pressed ? t.s2 : t.s1 })}>
      <CountryFlag country={c.countryCode} width={24} />
      <T w={700} size={14}>{c.code}</T>
      <T size={13} color={t.ink2}>{label ?? c.nameTh}</T>
    </Pressable>
  );
}

/**
 * ตัวเลือกสกุลเงินของทริป รองรับรายการยาว: ช่องค้นหาตรึงด้านบน ปุ่มยืนยันตรึงด้านล่าง
 * ลำดับ: ประเทศที่เลือกในหน้าหลัก → ใช้ล่าสุด → ทุกประเทศเรียงตามชื่อ
 */
function CurrencySheet({ visible, onClose, value, home, recent, onPick }: { visible: boolean; onClose: () => void; value: string; home: string; recent: string[]; onPick: (code: string) => void }) {
  const t = useTheme();
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(value);
  const [seen, setSeen] = useState(false);
  if (visible !== seen) {
    setSeen(visible);
    if (visible) {
      setSel(value);
      setQ('');
    }
  }
  const sec = currencySections(CURRENCY_LIST, home, recent, q);
  const none = !sec.home && sec.recent.length === 0 && sec.all.length === 0;
  const row = (c: Currency) => {
    const on = c.code === sel;
    return (
      <Pressable key={c.code} accessibilityRole="radio" aria-checked={on} accessibilityState={{ checked: on }} accessibilityLabel={`${c.nameTh} ${c.unitTh} ${c.code}`} onPress={() => setSel(c.code)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 18, borderWidth: on ? 2 : 1, borderColor: on ? t.brand : t.line, backgroundColor: on ? t.brandT : pressed ? t.s2 : t.s1 })}>
        <CountryFlag country={c.countryCode} width={36} />
        <View style={{ flex: 1 }}>
          <T w={700} size={16}>{c.nameTh}</T>
          <T size={13} color={t.ink2}>{c.unitTh}</T>
        </View>
        <T w={700} size={15} color={on ? t.brand : t.ink2}>{c.code}</T>
        <RadioDot on={on} />
      </Pressable>
    );
  };
  const label = (text: string) => <T w={600} size={12} color={t.ink3} style={{ marginTop: 2 }}>{text}</T>;
  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title="เลือกสกุลเงินของทริป"
      header={
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, height: 48, borderRadius: 16, borderWidth: 1, borderColor: t.line, backgroundColor: t.s1, paddingHorizontal: 14 }}>
          <Icon name="search" size={18} color={t.ink3} />
          <TextInput accessibilityLabel="ค้นหาประเทศหรือสกุลเงิน" value={q} onChangeText={setQ} placeholder="ค้นหาประเทศหรือสกุลเงิน" placeholderTextColor={t.ink3} autoCapitalize="none" autoCorrect={false} returnKeyType="search" style={{ flex: 1, fontFamily: 'Prompt_400Regular', fontSize: 15, color: t.ink, padding: 0 }} />
          {q.length > 0 && (
            <Pressable accessibilityRole="button" accessibilityLabel="ล้างคำค้นหา" onPress={() => setQ('')} hitSlop={10}>
              <Icon name="close" size={18} color={t.ink3} />
            </Pressable>
          )}
        </View>
      }
      footer={<Button label={`ใช้ ${sel} เป็นสกุลเงินของทริป`} onPress={() => { onPick(sel); onClose(); }} />}>
      <View accessibilityRole="radiogroup" style={{ gap: 8 }}>
        {sec.home && label('ประเทศที่เลือกในหน้าหลัก')}
        {sec.home && row(sec.home)}
        {sec.recent.length > 0 && label('ใช้ล่าสุด')}
        {sec.recent.map(row)}
        {sec.all.length > 0 && label(q.trim() ? 'ผลการค้นหา' : 'ทุกประเทศ · เรียงตามชื่อ')}
        {sec.all.map(row)}
        {none && <T size={14} color={t.ink2} style={{ textAlign: 'center', paddingVertical: 20 }}>ไม่พบประเทศหรือสกุลเงินที่ตรงกับ “{q.trim()}”</T>}
      </View>
    </Sheet>
  );
}
