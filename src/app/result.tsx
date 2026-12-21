import { router, useLocalSearchParams } from 'expo-router';
import * as Speech from 'expo-speech';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { fmt, fmtThb, parseAmountInput, toInputText } from '../core/format';
import { useStore } from '../state/store';
import { Button, Card, Chip, IconButton, Screen, SoftCard, T } from '../ui/kit';
import { useRateLabel } from '../ui/rateLabel';
import { useTheme } from '../ui/theme';

export default function Result() {
  const t = useTheme();
  const params = useLocalSearchParams<{ edit?: string }>();
  const { session, currency, rate, updateSession } = useStore();
  const rateLabel = useRateLabel();
  const amount = session?.amount ?? 0;
  const [editing, setEditing] = useState(params.edit === '1' || amount === 0);
  const [draft, setDraft] = useState(amount > 0 ? toInputText(amount, currency) : '');
  const [confirmedLow, setConfirmedLow] = useState(false);
  const draftMinor = parseAmountInput(draft, currency);
  const low = !editing && !confirmedLow && session?.confidence !== undefined && session.confidence < 0.8;

  const save = () => {
    if (!draftMinor) return;
    updateSession({ amount: draftMinor, confidence: 1, heardTh: session?.heard ? session.heardTh : undefined });
    setEditing(false);
    setConfirmedLow(true);
  };

  return (
    <Screen title="ยอดที่ต้องจ่าย" titleIcon="note" right={!editing ? <IconButton name="edit" label="แก้ไขยอดเงิน" onPress={() => setEditing(true)} /> : undefined}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
          {!editing && (low ? <Chip tone="amber" icon="alert" label="ไม่แน่ใจในจำนวนเงิน กรุณายืนยัน" /> : <Chip icon="check" label={session?.heard && session.confidence !== undefined && session.confidence < 1 ? `มั่นใจ ${Math.round(session.confidence * 100)}% · ยอดสุทธิที่ต้องชำระ` : 'ยอดสุทธิที่ต้องชำระ'} />)}

          {editing ? (
            <Card style={{ gap: 12 }}>
              <T size={14} color={t.ink2}>ใส่ยอดที่ต้องจ่าย</T>
              <View style={[styles.inputRow, { borderColor: t.brand }]}>
                <T w={600} size={20} color={t.ink2}>{currency.code}</T>
                <TextInput
                  autoFocus
                  accessibilityLabel={`ยอดที่ต้องจ่ายเป็น ${currency.code}`}
                  keyboardType="decimal-pad"
                  value={draft}
                  onChangeText={setDraft}
                  placeholder={currency.decimals > 0 ? '0.00' : '0'}
                  placeholderTextColor={t.ink3}
                  style={[styles.input, { color: t.ink }]}
                />
              </View>
              <T size={15} color={t.ink2}>≈ THB {draftMinor ? fmtThb(draftMinor, currency, rate) : '—'}</T>
              <Button label="บันทึกยอดนี้" disabled={!draftMinor} onPress={save} />
            </Card>
          ) : (
            <SoftCard style={{ alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
                <T w={600} size={22} color={t.ink2}>{currency.code}</T>
                <T w={800} size={fmt(amount, currency).length > 6 ? 52 : 68} color={low ? t.amber : t.ink} adjustsFontSizeToFit numberOfLines={1}>
                  {fmt(amount, currency)}{low ? '?' : ''}
                </T>
              </View>
              <T w={700} size={26}>≈ THB {fmtThb(amount, currency, rate)}</T>
              <T size={13} color={rateLabel.warn ? t.amber : t.ink3} style={{ marginTop: 4, textAlign: 'center' }}>{rateLabel.text}</T>
            </SoftCard>
          )}

          {low && (
            <Card flat style={{ backgroundColor: t.amberT, gap: 10 }}>
              <T size={15}>ได้ยินไม่ชัด ตรวจยอดกับผู้ขายก่อน แล้วเลือกทางใดทางหนึ่ง</T>
              <Button kind="neutral" label={`ยอดถูกต้อง ${currency.code} ${fmt(amount, currency)}`} onPress={() => setConfirmedLow(true)} />
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Button style={{ flex: 1 }} kind="secondary" label="ฟังอีกครั้ง" onPress={() => router.replace('/listen')} />
                <Button style={{ flex: 1 }} kind="secondary" label="พิมพ์ยอดเอง" onPress={() => setEditing(true)} />
              </View>
            </Card>
          )}

          {session?.heard && (
            <Card style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
              <View style={{ flex: 1, gap: 4 }}>
                <T size={13} color={t.ink3}>ผู้ขายพูดว่า</T>
                <T w={600} size={22} accessibilityLanguage={currency.speechLang}>{session.heard}</T>
                {session.heardTh && <T size={16} color={t.ink2}>{session.heardTh}</T>}
              </View>
              <IconButton
                tint
                name="speaker"
                label="อ่านออกเสียงประโยคที่ได้ยินอีกครั้ง"
                onPress={() => {
                  Speech.stop().catch(() => undefined);
                  Speech.speak(session.heard ?? '', { language: currency.speechLang, rate: 0.85 });
                }}
              />
            </Card>
          )}

          {!editing && !low && (
            <>
              <Card style={{ paddingVertical: 4 }}>
                <View style={[styles.detail, { borderBottomWidth: 1, borderBottomColor: t.line }]}>
                  <T size={15} color={t.ink2}>ยอดสุทธิที่ต้องจ่าย</T>
                  <T w={700} size={15}>{currency.code} {fmt(amount, currency)}</T>
                </View>
                <View style={[styles.detail, { borderBottomWidth: 1, borderBottomColor: t.line }]}>
                  <T size={15} color={t.ink2}>ราคาต่อชิ้น / จำนวน</T>
                  <T size={15} color={t.ink3}>ไม่ได้ระบุ</T>
                </View>
                <View style={styles.detail}>
                  <T size={15} color={t.ink2}>ส่วนลด</T>
                  <T size={15} color={t.ink3}>ไม่ได้ระบุ</T>
                </View>
              </Card>
              <View style={{ flex: 1 }} />
              <Button label="ยืนยันยอด · ดูวิธีหยิบเงิน" onPress={() => router.push('/cash')} />
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flexGrow: 1, padding: 20, paddingTop: 4, gap: 14 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 2, borderRadius: 16, paddingHorizontal: 14, height: 72 },
  input: { flex: 1, fontFamily: 'Prompt_800ExtraBold', fontSize: 40, padding: 0 },
  detail: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 44 },
});
