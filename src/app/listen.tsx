import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Linking, Platform, Pressable, StyleSheet, View } from 'react-native';
import { amountWordsTh } from '../core/format';
import { ListenError, ListenHandle, listenerMode, startListening } from '../core/listening';
import { parsePriceFor } from '../core/parsePrice';
import { PHRASES } from '../core/phrases';
import { useStore } from '../state/store';
import { Button, Card, Chip, Icon, Screen, T } from '../ui/kit';
import { useTheme } from '../ui/theme';

const BARS = [18, 34, 52, 40, 70, 90, 60, 44, 80, 96, 72, 50, 30, 64, 88, 58, 40, 76, 92, 66, 46, 28];

const ERROR_TEXT: Record<ListenError | 'no-price', { title: string; body: string }> = {
  'no-price': { title: 'ไม่พบราคาในสิ่งที่ได้ยิน', body: 'แอปได้ยินเสียงพูด แต่จับตัวเลขราคาไม่ได้ ยังไม่มีการคำนวณหรือบันทึกใด ๆ' },
  'no-speech': { title: 'ฟังราคาไม่ชัด', body: 'เสียงรอบข้างดังเกินไป หรือผู้ขายอยู่ไกลไมค์ ยังไม่มีการคำนวณหรือบันทึกใด ๆ' },
  permission: { title: 'ยังไม่ได้อนุญาตให้ใช้ไมโครโฟน', body: 'แอปต้องใช้ไมโครโฟนและการรู้จำเสียงเพื่อฟังราคา เปิดสิทธิ์ได้ในการตั้งค่าของเครื่อง หรือพิมพ์ยอดเองแทน' },
  'unsupported-language': { title: 'เครื่องนี้ยังฟังภาษานี้ไม่ได้', body: 'ระบบรู้จำเสียงของเครื่องไม่รองรับภาษานี้ หรือยังไม่ได้ดาวน์โหลดชุดภาษา ใช้พิมพ์ยอดเองแทนได้' },
  network: { title: 'เชื่อมต่อไม่ได้', body: 'การฟังเสียงบนเครื่องนี้ต้องใช้อินเทอร์เน็ต ตรวจการเชื่อมต่อ หรือพิมพ์ยอดเองแทน' },
  unavailable: { title: 'ใช้การฟังเสียงไม่ได้', body: 'ระบบรู้จำเสียงของเครื่องไม่พร้อมใช้งานตอนนี้ ใช้พิมพ์ยอดเองแทนได้' },
};

export default function Listen() {
  const t = useTheme();
  const { currency, startSession } = useStore();
  const [error, setError] = useState<ListenError | 'no-price' | null>(null);
  const [heard, setHeard] = useState('');
  const [found, setFound] = useState(false);
  const pulse = useRef(new Animated.Value(0.4)).current;
  const handle = useRef<ListenHandle | null>(null);
  const alive = useRef(true);
  const mock = listenerMode() === 'mock';
  const lang = currency.speechLang;

  const start = useCallback(() => {
    setError(null);
    setHeard('');
    setFound(false);
    handle.current?.cancel();
    handle.current = startListening(lang, {
      onPartial: (text) => alive.current && setHeard(text),
      onError: (e) => alive.current && setError(e),
      onFinal: (text, confidence) => {
        if (!alive.current) return;
        setHeard(text);
        const parsed = parsePriceFor(lang, text);
        if (!parsed || parsed.amount <= 0) {
          setError('no-price');
          return;
        }
        setFound(true);
        startSession({
          amount: parsed.amount,
          heard: text,
          heardTh: `${parsed.isTotal ? 'ทั้งหมด ' : ''}${amountWordsTh(parsed.amount, currency)}`,
          confidence: confidence !== undefined ? Math.min(parsed.confidence, confidence) : parsed.confidence,
        });
        setTimeout(() => alive.current && router.replace('/result'), 700);
      },
    });
  }, [currency, lang, startSession]);

  useEffect(() => {
    alive.current = true;
    start();
    return () => {
      alive.current = false;
      handle.current?.cancel();
    };
  }, [start]);

  useEffect(() => {
    let loop: Animated.CompositeAnimation | undefined;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (reduce) {
        pulse.setValue(0.8);
        return;
      }
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1, duration: 500, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 0.4, duration: 500, useNativeDriver: true }),
        ]),
      );
      loop.start();
    });
    return () => loop?.stop();
  }, [pulse]);

  const typeAmount = () => {
    startSession({ amount: 0 });
    router.replace({ pathname: '/result', params: { edit: '1' } });
  };

  if (error) {
    const msg = ERROR_TEXT[error];
    const phrases = PHRASES[lang] ?? [];
    const again = phrases.find((p) => p.id === 'again');
    const write = phrases.find((p) => p.id === 'write');
    return (
      <Screen title="ฟังไม่สำเร็จ" onBack={() => router.back()} maxWidth={640}>
        <View style={styles.wrap}>
          <View style={{ alignItems: 'center', gap: 10 }}>
            <View style={[styles.errorIcon, { backgroundColor: t.redT }]}><Icon name="alert" size={36} color={t.red} /></View>
            <T w={700} size={24} accessibilityRole="header" style={{ textAlign: 'center' }}>{msg.title}</T>
            <T size={15} color={t.ink2} style={{ textAlign: 'center' }}>{msg.body}</T>
          </View>
          {heard !== '' && (
            <Card style={{ gap: 4 }}>
              <T size={13} color={t.ink3}>ได้ยินว่า</T>
              <T w={600} size={20} accessibilityLanguage={lang}>{heard}</T>
            </Card>
          )}
          {(error === 'no-speech' || error === 'no-price') && (
            <Card style={{ gap: 8 }}>
              <T size={15}>1  ยื่นไมค์เข้าใกล้ผู้พูด ราว 30 ซม.</T>
              {again && <T size={15}>2  ขอให้พูดราคาอีกครั้ง: <T w={600} size={15} accessibilityLanguage={lang}>{again.local}</T></T>}
              {write && <T size={15}>3  หรือขอให้เขียนราคาให้ดู: <T w={600} size={15} accessibilityLanguage={lang}>{write.local}</T></T>}
            </Card>
          )}
          <View style={{ flex: 1 }} />
          {error === 'permission' ? (
            <Button label="เปิดการตั้งค่า" onPress={() => Linking.openSettings().catch(() => undefined)} />
          ) : (
            <Button label="ฟังอีกครั้ง" icon="refresh" onPress={start} />
          )}
          {Platform.OS === 'android' && (error === 'unavailable' || error === 'permission') && (
            <Button kind="secondary" label="วิธีตั้งค่า Android" icon="settings" onPress={() => router.push('/android-setup')} />
          )}
          <Button kind="secondary" label="พิมพ์ยอดเอง" onPress={typeAmount} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen noHeader maxWidth={720}>
      <View style={[styles.wrap, { alignItems: 'center' }]}>
        <View style={styles.top}>
          <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ height: 44, justifyContent: 'center' }}>
            <T size={16} color={t.ink2}>ยกเลิก</T>
          </Pressable>
          <Chip tone={mock ? 'amber' : 'brand'} label={`${mock ? 'โหมดจำลองเสียง' : 'กำลังฟัง'} · ${currency.languageTh}`} />
          <View style={{ width: 44 }} />
        </View>
        <Animated.View style={[styles.wave, { opacity: pulse }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {BARS.map((h, i) => <View key={i} style={{ width: 5, height: h, borderRadius: 3, backgroundColor: t.brand }} />)}
        </Animated.View>
        <Card style={{ alignSelf: 'stretch', minHeight: 130, gap: 6 }}>
          <T size={13} color={t.ink3}>ได้ยินว่า</T>
          <T w={600} size={28} accessibilityLanguage={lang} accessibilityLiveRegion="polite">{heard || '…'}</T>
        </Card>
        <Chip label={found ? 'ตรวจพบราคาแล้ว' : 'กำลังฟัง…'} />
        {mock && <T size={13} color={t.amber} style={{ textAlign: 'center' }}>ไมค์ยังไม่ทำงานในโหมดนี้ (Expo Go / เว็บ) แอปใช้ประโยคตัวอย่างแทน</T>}
        <View style={{ flex: 1 }} />
        <T size={13} color={t.ink3}>ถือโทรศัพท์ห่างผู้พูดราว 30 ซม.</T>
        <Pressable accessibilityRole="button" accessibilityLabel="หยุดฟังและใช้สิ่งที่ได้ยิน" onPress={() => handle.current?.stop()}>
          <LinearGradient colors={t.mic} style={styles.stop}><View style={styles.stopSquare} /></LinearGradient>
        </Pressable>
        <T size={14} color={t.ink2} style={{ marginTop: -8 }}>แตะเมื่อผู้ขายพูดจบ</T>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: 20, paddingBottom: 24, gap: 16 },
  top: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  wave: { height: 120, flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 16 },
  stop: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center' },
  stopSquare: { width: 26, height: 26, borderRadius: 7, backgroundColor: '#FFFFFF' },
  errorIcon: { width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center' },
});
