import { router } from 'expo-router';
import * as Speech from 'expo-speech';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { fmt, fmtThb, parseAmountInput } from '../core/format';
import { wrongChangeSentence } from '../core/phrases';
import { useStore } from '../state/store';
import { CashStrip } from '../ui/CashRow';
import { Button, Card, Icon, IconButton, Screen, SoftCard, T } from '../ui/kit';
import { useTheme } from '../ui/theme';

export default function Change() {
  const t = useTheme();
  const { session, currency, rate, confirmPayment } = useStore();
  const [mismatch, setMismatch] = useState(false);
  const [received, setReceived] = useState('');
  const opt = session?.option;
  if (!session || !opt) {
    return (
      <Screen title="ตรวจเงินทอน">
        <View style={styles.wrap}><T size={15}>ไม่พบรายการที่กำลังจ่าย</T><Button label="กลับหน้าหลัก" onPress={() => router.dismissAll()} /></View>
      </Screen>
    );
  }
  const receivedMinor = parseAmountInput(received, currency, true);
  const diff = receivedMinor === null ? null : receivedMinor - opt.change;
  const diffText =
    diff === null ? 'ใส่จำนวนที่นับได้ แอปจะบอกส่วนต่างให้'
    : diff < 0 ? `ขาดไป ${currency.code} ${fmt(-diff, currency)} · แสดงประโยคด้านล่างให้ผู้ขายดู`
    : diff > 0 ? `ได้เกินมา ${currency.code} ${fmt(diff, currency)} · ควรคืนผู้ขาย`
    : 'ได้รับครบถ้วนแล้ว';

  const done = (amount: number) => {
    confirmPayment(opt, amount);
    router.replace('/success');
  };

  return (
    <Screen title="ตรวจเงินทอน" titleIcon="coins">
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
          <View style={{ alignSelf: 'center', height: 32, paddingHorizontal: 14, borderRadius: 16, backgroundColor: t.s1, justifyContent: 'center' }}>
            <T w={600} size={14}>คุณจ่าย {currency.code} {fmt(opt.paid, currency)} · ยอด {fmt(session.amount, currency)}</T>
          </View>
          <SoftCard style={{ alignItems: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Icon name="coins" size={20} color={t.brand} />
              <T size={15} color={t.ink2}>เงินทอนที่ควรได้รับ</T>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
              <T w={600} size={20} color={t.ink2}>{currency.code}</T>
              <T w={800} size={60}>{fmt(opt.change, currency)}</T>
            </View>
            <T w={600} size={22} color={t.ink2}>≈ THB {fmtThb(opt.change, currency, rate)}</T>
          </SoftCard>
          <Card style={{ gap: 12 }}>
            <T size={13} color={t.ink3}>ตัวอย่างชุดเงินทอน · ผู้ขายอาจให้ชุดอื่นที่รวมเท่ากัน</T>
            <CashStrip pieces={opt.changePieces} currency={currency} />
          </Card>

          {mismatch && (
            <Card flat style={{ backgroundColor: t.amberT, gap: 10 }}>
              <T w={600} size={14}>ได้รับเงินทอนจริง ({currency.code})</T>
              <TextInput
                autoFocus
                accessibilityLabel="จำนวนเงินทอนที่ได้รับจริง"
                keyboardType="decimal-pad"
                value={received}
                onChangeText={setReceived}
                placeholder="จำนวนที่นับได้"
                placeholderTextColor={t.ink3}
                style={[styles.input, { borderColor: t.line, backgroundColor: t.s1, color: t.ink }]}
              />
              <T w={600} size={14} color={t.amber} accessibilityLiveRegion="polite">{diffText}</T>
              <Card flat style={{ borderRadius: 16, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <T w={700} size={18} accessibilityLanguage={currency.speechLang}>{wrongChangeSentence(currency.speechLang, fmt(opt.change, currency))}</T>
                  <T size={13} color={t.ink2}>“เงินทอนไม่ถูกต้อง ควรเป็น {fmt(opt.change, currency)} {currency.unitTh}”</T>
                </View>
                <IconButton
                  tint
                  name="speaker"
                  label="เล่นประโยคนี้ให้ผู้ขายฟัง"
                  onPress={() => {
                    Speech.stop().catch(() => undefined);
                    Speech.speak(wrongChangeSentence(currency.speechLang, fmt(opt.change, currency)), { language: currency.speechLang, rate: 0.85 });
                  }}
                />
              </Card>
            </Card>
          )}

          <Button label={`ได้รับครบ ${currency.code} ${fmt(opt.change, currency)}`} icon="check" onPress={() => done(opt.change)} />
          {mismatch ? (
            <Button kind="secondary" label="บันทึกตามที่ได้รับจริง" disabled={receivedMinor === null} onPress={() => receivedMinor !== null && done(receivedMinor)} />
          ) : (
            <Button kind="secondary" label="จำนวนไม่ตรง" onPress={() => setMismatch(true)} />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flexGrow: 1, padding: 20, paddingTop: 4, gap: 14 },
  input: { height: 52, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, fontFamily: 'Prompt_700Bold', fontSize: 22 },
});
