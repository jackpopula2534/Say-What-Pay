import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { fmt, fmtThb, parseAmountInput, toInputText } from '../core/format';
import { totalOf } from '../core/planner';
import { MAX_ATTACHMENTS } from '../core/tags';
import { speak } from '../core/tts';
import { useStore } from '../state/store';
import { Button, Card, Chip, Icon, IconButton, Screen, SoftCard, T, TwoPane } from '../ui/kit';
import { Keypad } from '../ui/Keypad';
import { currentPlace } from '../ui/media';
import { AttachSheet, PlaceSheet, TripSheet } from '../ui/pickers';
import { useRateLabel } from '../ui/rateLabel';
import { IconName, useLayout, useTheme } from '../ui/theme';

export default function Result() {
  const t = useTheme();
  const params = useLocalSearchParams<{ edit?: string }>();
  const { session, currency, rate, wallet, sessionTrip, updateSession, setMainTrip } = useStore();
  const [sheet, setSheet] = useState<'trip' | 'place' | 'attach' | null>(null);
  const inWallet = totalOf(wallet, currency);
  const rateLabel = useRateLabel();
  const { wide, expanded } = useLayout();
  const amount = session?.amount ?? 0;
  const [editing, setEditing] = useState(params.edit === '1' || amount === 0);
  const [draft, setDraft] = useState(amount > 0 ? toInputText(amount, currency) : '');
  const [confirmedLow, setConfirmedLow] = useState(false);
  const draftMinor = parseAmountInput(draft, currency);
  const low = !editing && !confirmedLow && session?.confidence !== undefined && session.confidence < 0.8;

  // ใส่สถานที่ให้อัตโนมัติเมื่อผู้ใช้อนุญาตตำแหน่งไว้แล้ว (ไม่ขอสิทธิ์เองตรงนี้ เพื่อไม่ขัดจังหวะการจ่ายเงิน)
  const hasSession = !!session;
  const placeUnset = session?.place === undefined;
  useEffect(() => {
    let alive = true;
    if (hasSession && placeUnset) {
      currentPlace(false).then((p) => {
        if (alive && p && p !== 'denied') updateSession({ place: p });
      });
    }
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasSession]);

  const save = () => {
    if (!draftMinor) return;
    updateSession({ amount: draftMinor, confidence: 1, heardTh: session?.heard ? session.heardTh : undefined });
    setEditing(false);
    setConfirmedLow(true);
  };

  const statusChip = (
    <>
          {!editing && (low ? <Chip tone="amber" icon="alert" label="ไม่แน่ใจในจำนวนเงิน กรุณายืนยัน" /> : <Chip icon="check" label={session?.heard && session.confidence !== undefined && session.confidence < 1 ? `มั่นใจ ${Math.round(session.confidence * 100)}% · ยอดสุทธิที่ต้องชำระ` : 'ยอดสุทธิที่ต้องชำระ'} />)}
    </>
  );
  const lowCard = (
    <>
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
    </>
  );
  const heardCard = (
    <>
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
                  speak(session.heard ?? '', currency.speechLang, { rate: 0.85 });
                }}
              />
            </Card>
          )}
    </>
  );
  // ขณะพิมพ์ยอด (iPad แสดงสรุปคู่กัน) ให้คิดจากยอดที่กำลังพิมพ์
  const shownAmount = editing ? draftMinor ?? 0 : amount;
  const short = inWallet - shownAmount;
  const tap = (icon: IconName, label: string, value: string, hint: string, onPress: () => void, last?: boolean) => (
    <Pressable accessibilityRole="button" accessibilityLabel={`${label} ${value} ${hint}`} onPress={onPress} style={[styles.tap, !last && { borderBottomWidth: 1, borderBottomColor: t.line }]}>
      <Icon name={icon} size={20} color={t.brand} />
      <View style={{ flex: 1 }}>
        <T size={12} color={t.ink3}>{label}</T>
        <T w={600} size={15} numberOfLines={1}>{value}</T>
      </View>
      <T w={600} size={14} color={t.brand}>{hint}</T>
    </Pressable>
  );
  const attached = session?.attachments?.length ?? 0;
  const detailCard = (
    <>
      <Card style={{ paddingVertical: 4 }}>
        <View style={[styles.detail, { borderBottomWidth: 1, borderBottomColor: t.line }]}>
          <T size={15} color={t.ink2}>เงินสดในกระเป๋า</T>
          <T w={700} size={15}>{currency.code} {fmt(inWallet, currency)}</T>
        </View>
        <View style={styles.detail}>
          <T size={15} color={t.ink2}>{short >= 0 ? 'หลังจ่ายจะเหลือ' : 'เงินในกระเป๋าไม่พอ ขาดอีก'}</T>
          <T w={700} size={15} color={short >= 0 ? t.ink : t.red}>{currency.code} {fmt(Math.abs(short), currency)}</T>
        </View>
      </Card>
      <Card style={{ paddingVertical: 4 }}>
        {tap('plane', sessionTrip ? 'บันทึกลงทริป' : 'ทริป', sessionTrip?.name ?? 'ยังไม่จัดทริป', 'เปลี่ยน', () => setSheet('trip'))}
        {tap('pin', 'สถานที่', session?.place ? `@${session.place.name}` : 'ยังไม่ระบุ', session?.place ? 'เปลี่ยน' : 'เพิ่ม', () => setSheet('place'))}
        {tap('clip', 'รูป / สลิป', attached > 0 ? `แนบแล้ว ${attached} ไฟล์` : 'ยังไม่ได้แนบ', attached >= MAX_ATTACHMENTS ? '' : 'แนบ', () => setSheet('attach'), true)}
      </Card>
    </>
  );
  const sheets = (
    <>
      <TripSheet visible={sheet === 'trip'} onClose={() => setSheet(null)} value={sessionTrip?.id ?? null} allowMain onPick={(id, makeMain) => { updateSession({ tripId: id }); if (makeMain && id) setMainTrip(id); }} />
      <PlaceSheet visible={sheet === 'place'} onClose={() => setSheet(null)} current={session?.place ?? undefined} onPick={(place) => updateSession({ place: place ?? null })} />
      <AttachSheet visible={sheet === 'attach'} onClose={() => setSheet(null)} count={attached} onAdd={(items) => updateSession({ attachments: [...(session?.attachments ?? []), ...items].slice(0, MAX_ATTACHMENTS) })} />
    </>
  );

  if (wide && editing) {
    return (
      <Screen title="ยอดที่ต้องจ่าย" titleIcon="note">
        <TwoPane
          leftWidth={expanded ? 420 : 340}
          left={
            <>
              <Card style={{ gap: 8 }}>
                <T size={14} color={t.ink2}>ใส่ยอดที่ต้องจ่าย</T>
                <View accessible accessibilityLabel={`ยอดที่ต้องจ่าย ${draft || '0'} ${currency.code}`} style={[styles.inputRow, { borderColor: t.brand }]}>
                  <T w={600} size={20} color={t.ink2}>{currency.code}</T>
                  <T w={800} size={40} color={draft ? t.ink : t.ink3} numberOfLines={1} adjustsFontSizeToFit style={{ flexShrink: 1 }}>{draft || (currency.decimals > 0 ? '0.00' : '0')}</T>
                  <View style={{ width: 2, height: 36, backgroundColor: t.brand }} />
                </View>
                <T size={14} color={t.ink3}>กดค้างที่ปุ่มลบเพื่อล้างยอดทั้งหมด</T>
              </Card>
              <Keypad value={draft} onChange={setDraft} decimals={currency.decimals} keyHeight={64} />
            </>
          }
          right={
            <>
              <SoftCard style={{ alignItems: 'center', paddingVertical: 28, gap: 2 }}>
                <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10 }}>
                  <T w={600} size={24} color={t.ink2}>{currency.code}</T>
                  <T w={800} size={expanded ? 84 : 64} style={{ lineHeight: expanded ? 100 : 78 }} color={draftMinor ? t.ink : t.ink3} adjustsFontSizeToFit numberOfLines={1}>{fmt(shownAmount, currency)}</T>
                </View>
                <T w={700} size={expanded ? 30 : 26}>≈ THB {draftMinor ? fmtThb(draftMinor, currency, rate) : '—'}</T>
                <T size={14} color={rateLabel.warn ? t.amber : t.ink3} style={{ marginTop: 6, textAlign: 'center' }}>{rateLabel.text}</T>
              </SoftCard>
              {detailCard}
              <View style={{ flex: 1 }} />
              <Button
                label="ยืนยันยอด · ดูวิธีหยิบเงิน"
                disabled={!draftMinor}
                onPress={() => {
                  save();
                  router.push('/cash');
                }}
              />
            </>
          }
        />
        {sheets}
      </Screen>
    );
  }

  if (wide && !editing) {
    return (
      <Screen title="ยอดที่ต้องจ่าย" titleIcon="note" right={<IconButton name="edit" label="แก้ไขยอดเงิน" onPress={() => setEditing(true)} />}>
        <TwoPane
          leftFlex={1.15}
          leftScroll={false}
          left={
            <SoftCard style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 6 }}>
              {statusChip}
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 12, marginTop: 12 }}>
                <T w={600} size={30} color={t.ink2}>{currency.code}</T>
                <T w={800} size={expanded ? 120 : 92} style={{ lineHeight: expanded ? 140 : 110 }} color={low ? t.amber : t.ink} adjustsFontSizeToFit numberOfLines={1}>
                  {fmt(amount, currency)}{low ? '?' : ''}
                </T>
              </View>
              <T w={700} size={expanded ? 40 : 34} style={{ lineHeight: expanded ? 52 : 44 }}>≈ THB {fmtThb(amount, currency, rate)}</T>
              <T size={15} color={rateLabel.warn ? t.amber : t.ink3} style={{ marginTop: 8, textAlign: 'center' }}>{rateLabel.text}</T>
            </SoftCard>
          }
          right={
            <>
              {lowCard}
              {heardCard}
              {!low && detailCard}
              <View style={{ flex: 1 }} />
              {!low && <Button label="ยืนยันยอด · ดูวิธีหยิบเงิน" onPress={() => router.push('/cash')} />}
            </>
          }
        />
        {sheets}
      </Screen>
    );
  }

  return (
    <Screen title="ยอดที่ต้องจ่าย" titleIcon="note" maxWidth={640} right={!editing ? <IconButton name="edit" label="แก้ไขยอดเงิน" onPress={() => setEditing(true)} /> : undefined}>
      <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
        {statusChip}

        {editing ? (
          <>
            <Card style={{ gap: 8 }}>
              <T size={14} color={t.ink2}>ใส่ยอดที่ต้องจ่าย</T>
              <View accessible accessibilityLabel={`ยอดที่ต้องจ่าย ${draft || '0'} ${currency.code}`} style={[styles.inputRow, { borderColor: t.brand }]}>
                <T w={600} size={20} color={t.ink2}>{currency.code}</T>
                <T w={800} size={40} color={draft ? t.ink : t.ink3} numberOfLines={1} adjustsFontSizeToFit style={{ flexShrink: 1 }}>{draft || (currency.decimals > 0 ? '0.00' : '0')}</T>
                <View style={{ width: 2, height: 36, backgroundColor: t.brand }} />
              </View>
              <T size={15} color={t.ink2}>≈ THB {draftMinor ? fmtThb(draftMinor, currency, rate) : '—'}</T>
              {draftMinor !== null && (
                <T w={600} size={14} color={draftMinor <= inWallet ? t.teal : t.amber}>
                  {draftMinor <= inWallet ? `ในกระเป๋ามี ${currency.code} ${fmt(inWallet, currency)} · พอจ่าย` : `ในกระเป๋ามี ${currency.code} ${fmt(inWallet, currency)} · ไม่พอ`}
                </T>
              )}
            </Card>
            <View style={{ flex: 1, minHeight: 4 }} />
            <Keypad value={draft} onChange={setDraft} decimals={currency.decimals} keyHeight={wide ? 64 : 58} />
            <Button label="ถัดไป · ตรวจยอด" disabled={!draftMinor} onPress={save} />
          </>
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

        {lowCard}
        {!editing && heardCard}
        {!editing && !low && (
          <>
            {detailCard}
            <View style={{ flex: 1 }} />
            <Button label="ยืนยันยอด · ดูวิธีหยิบเงิน" onPress={() => router.push('/cash')} />
          </>
        )}
      </ScrollView>
      {sheets}
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flexGrow: 1, padding: 20, paddingTop: 4, gap: 14 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 2, borderRadius: 16, paddingHorizontal: 14, height: 72 },
  detail: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 48 },
  tap: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60 },
});
