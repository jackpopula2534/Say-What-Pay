import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { fmt, fmtThb } from '../../core/format';
import { totalOf } from '../../core/planner';
import { useStore } from '../../state/store';
import { CashArt } from '../../ui/CashArt';
import { CountryButton } from '../../ui/CountryFlag';
import { Wordmark } from '../../ui/Wordmark';
import { Card, Icon, Screen, T } from '../../ui/kit';
import { useRateLabel } from '../../ui/rateLabel';
import { useTheme } from '../../ui/theme';

export default function Home() {
  const t = useTheme();
  const { wallet, currency, rate, rateSource, startSession } = useStore();
  const rateLabel = useRateLabel();
  const total = totalOf(wallet, currency);
  const biggest = currency.denominations.find((d) => (wallet[d.id] ?? 0) > 0);
  const bars = [14, 30, 44, 24];
  const typeAmount = () => {
    startSession({ amount: 0 });
    router.push({ pathname: '/result', params: { edit: '1' } });
  };

  return (
    <Screen noHeader>
      <View style={styles.wrap}>
        <View style={styles.brandRow}>
          <Image source={require('../../../assets/brand/header.png')} style={styles.logo} accessible={false} />
          <View style={{ flex: 1 }}>
            <Wordmark />
            <T w={500} size={12} color={t.brand}>จ่ายง่าย ทุกประเทศ</T>
          </View>
          <CountryButton currency={currency} />
        </View>

        {rateLabel.warn ? (
          <View accessibilityRole="alert" style={[styles.banner, { backgroundColor: t.amberT }]}>
            <Icon name="wifiOff" size={22} color={t.amber} />
            <View style={{ flex: 1 }}>
              <T w={700} size={14} color={t.amber}>{rateSource === 'stale' ? 'กำลังใช้อัตราเก่า' : 'ยังดึงอัตราจริงไม่ได้'}</T>
              <T size={13} color={t.amber}>{rateLabel.text} ยอดเงินบาทอาจคลาดเคลื่อน ส่วนการคำนวณเงินและภาพเงินใช้ได้ปกติ</T>
            </View>
          </View>
        ) : (
          <View style={styles.rateRow}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: rateLabel.color }} />
            <T size={13} color={t.ink3} style={{ flex: 1 }}>{rateLabel.text}</T>
          </View>
        )}

        <Pressable accessibilityRole="button" accessibilityLabel="เปิดกระเป๋าเงินสด" onPress={() => router.navigate('/wallet')}>
          <Card style={styles.walletCard}>
            <View style={{ flex: 1 }}>
              <T size={13} color={t.ink3}>เงินสดในกระเป๋า</T>
              <T w={800} size={28}>{currency.code} {fmt(total, currency)}</T>
              <T size={15} color={t.ink2}>≈ THB {fmtThb(total, currency, rate)}</T>
            </View>
            {biggest ? <CashArt denom={biggest} width={96} count={wallet[biggest.id]} /> : <T w={600} size={14} color={t.brand}>เพิ่มเงินสด</T>}
          </Card>
        </Pressable>

        <View style={styles.deco} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Svg width={300} height={70} viewBox="0 0 300 70" fill="none">
            <Path d="M20 58 C 80 60, 120 20, 180 34 S 250 40, 262 22" stroke={t.wave} strokeWidth={2} strokeDasharray="4 7" strokeLinecap="round" />
            <Path d="M262 22 L286 10 L278 34 L272 26 Z" fill={t.brand} />
            <Circle cx={20} cy={58} r={4} fill={t.sun} />
          </Svg>
        </View>

        <View style={{ alignItems: 'center', gap: 2 }}>
          <View>
            <T w={700} size={currency.canListen ? 28 : 24} accessibilityRole="header" style={{ textAlign: 'center', lineHeight: 40 }}>{currency.canListen ? 'ให้ฉันฟังราคาแทนคุณ' : 'พิมพ์ยอด แล้วดูวิธีหยิบเงิน'}</T>
            <Svg width={26} height={22} viewBox="0 0 26 22" fill="none" style={{ position: 'absolute', right: -22, top: -8 }}>
              <Path d="M6 14 L2 20 M12 10 L12 2 M18 14 L24 10" stroke={t.sun} strokeWidth={2.4} strokeLinecap="round" />
            </Svg>
          </View>
          <Svg width={150} height={10} viewBox="0 0 150 10" fill="none">
            <Path d="M4 7 Q 75 0 146 6" stroke={t.sun} strokeWidth={3} strokeLinecap="round" />
          </Svg>
          <T size={15} color={t.ink2} style={{ marginTop: 6, textAlign: 'center' }}>{currency.canListen ? 'กดปุ่ม แล้วยื่นโทรศัพท์ไปทางผู้ขาย' : `ยังไม่รองรับการฟัง${currency.languageTh} พิมพ์ยอดที่ผู้ขายบอกแทน`}</T>
        </View>

        <View style={styles.micRow}>
          <View style={styles.bars}>{bars.map((h, i) => <View key={i} style={{ width: 4, height: h, borderRadius: 2, backgroundColor: t.wave }} />)}</View>
          <View style={[styles.halo, { backgroundColor: t.brandT }]}>
            <Pressable accessibilityRole="button" accessibilityLabel={currency.canListen ? 'แตะเพื่อฟังราคา' : 'พิมพ์ยอดที่ต้องจ่าย'} onPress={() => (currency.canListen ? router.push('/listen') : typeAmount())} style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}>
              <LinearGradient colors={t.mic} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={styles.mic}>
                <Icon name={currency.canListen ? 'mic' : 'edit'} size={46} color="#FFFFFF" stroke={1.9} />
                <T w={700} size={15} color="#FFFFFF">{currency.canListen ? 'แตะเพื่อฟัง' : 'พิมพ์ยอด'}</T>
              </LinearGradient>
            </Pressable>
          </View>
          <View style={styles.bars}>{[...bars].reverse().map((h, i) => <View key={i} style={{ width: 4, height: h, borderRadius: 2, backgroundColor: t.wave }} />)}</View>
        </View>

        <View style={styles.links}>
          {currency.canListen && (
            <>
              <Pressable accessibilityRole="button" onPress={typeAmount} style={styles.link}>
                <T w={600} size={15} color={t.brand}>พิมพ์ยอดเอง</T>
              </Pressable>
              <View style={{ width: 1, height: 18, backgroundColor: t.line }} />
            </>
          )}
          <Pressable accessibilityRole="button" onPress={() => router.navigate('/convo')} style={styles.link}>
            <T w={600} size={15} color={t.brand}>คุยกับผู้ขาย</T>
          </Pressable>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12, gap: 14 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { width: 40, height: 40, borderRadius: 10 },
  rateRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: -4 },
  walletCard: { flexDirection: 'row', alignItems: 'center', padding: 18 },
  micRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14 },
  bars: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  halo: { width: 164, height: 164, borderRadius: 82, alignItems: 'center', justifyContent: 'center' },
  mic: { width: 136, height: 136, borderRadius: 68, alignItems: 'center', justifyContent: 'center', gap: 4, borderWidth: 3, borderColor: 'rgba(255,255,255,0.7)' },
  link: { height: 44, justifyContent: 'center', paddingHorizontal: 14 },
  links: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  deco: { flex: 1, minHeight: 0, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  banner: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', borderRadius: 16, padding: 12 },
});
