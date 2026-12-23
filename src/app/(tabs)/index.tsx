import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { fmt, fmtBaht, fmtThb } from '../../core/format';
import { summarize } from '../../core/summary';
import { entriesOfTrip } from '../../core/trips';
import { totalOf } from '../../core/planner';
import { useStore } from '../../state/store';
import { CashArt } from '../../ui/CashArt';
import { PendingChangeCard } from '../../ui/ChangeCounter';
import { CountryButton } from '../../ui/CountryFlag';
import { Wordmark } from '../../ui/Wordmark';
import { CATEGORY_LABEL } from '../../core/categories';
import { CURRENCIES } from '../../core/currencies';
import { Button, Card, Icon, PageTitle, Screen, SoftCard, T } from '../../ui/kit';
import { useRateLabel } from '../../ui/rateLabel';
import { cardShadow, IconName, useLayout, useTheme } from '../../ui/theme';
import { tripProgress } from '../../ui/trips';

export default function Home() {
  const t = useTheme();
  const { wallet, currency, rate, rateSource, history, trips, mainTrip, startSession, loadFailed, resolveChange } = useStore();
  const tripSpent = useMemo(() => (mainTrip ? summarize(entriesOfTrip(history, mainTrip.id, trips)).totalThb : 0), [mainTrip, history, trips]);
  const { wide, expanded, gutter, height } = useLayout();
  // จอเตี้ย: ย่อปุ่มไมค์และตัดของตกแต่งออก เพื่อไม่ให้ปุ่มหลักถูกแถบปุ่มล่างทับ
  // เงินทอนที่ยังไม่ได้รับของสกุลเงินที่ใช้อยู่: เตือนค้างไว้จนกว่าจะยืนยัน
  const pending = useMemo(() => history.filter((h) => h.changePending && h.currency === currency.code), [history, currency.code]);
  const pendingTotal = pending.reduce((sum, h) => sum + h.changeExpected, 0);
  // แถบเตือนรอเงินทอนกินพื้นที่ราว 140pt: คิดความสูงที่เหลือจริงเพื่อไม่ให้ปุ่มไมค์ถูกแถบปุ่มล่างทับ
  // จอเตี้ยมาก: ใช้แถบเตือนแบบแถวเดียวแทนที่การ์ดทริปชั่วคราว (แท็บทริปยังเข้าได้จากแถบล่าง)
  const squeeze = pending.length > 0 && !wide && height < 700;
  const room = height - (pending.length > 0 && !squeeze ? 140 : 0);
  const short = room < 740;
  const tiny = room < 660;
  const pendingCard = pending.length > 0 && (
    <PendingChangeCard compact={squeeze} entry={pending[0]} more={pending.length - 1} onReceived={() => router.push({ pathname: '/change-count', params: { entry: pending[0].id } })} onNotReceived={() => resolveChange(pending[0].id, {})} />
  );

  const micSizeS = tiny ? 88 : short ? 116 : 136;
  const rateLabel = useRateLabel();
  const total = totalOf(wallet, currency);
  const biggest = currency.denominations.find((d) => (wallet[d.id] ?? 0) > 0);
  const bars = [14, 30, 44, 24];
  const typeAmount = () => {
    startSession({ amount: 0 });
    router.push({ pathname: '/result', params: { edit: '1' } });
  };

  if (wide) {
    const micSize = expanded ? 208 : 184;
    const action = (icon: IconName, label: string, hint: string, onPress: () => void) => (
      <Pressable key={label} accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.action, { backgroundColor: pressed ? t.s2 : 'transparent' }]}>
        <View style={[styles.actionIcon, { backgroundColor: t.brandT }]}><Icon name={icon} size={20} color={t.brand} /></View>
        <View style={{ flex: 1 }}>
          <T w={600} size={16}>{label}</T>
          {expanded && <T size={13} color={t.ink3} numberOfLines={1}>{hint}</T>}
        </View>
        <Icon name="right" size={18} color={t.ink3} />
      </Pressable>
    );
    const recent = history.slice(0, 3);
    return (
      <Screen noHeader maxWidth={1280}>
        <View style={{ flex: 1, padding: gutter, paddingTop: 12, gap: 20 }}>
          <PageTitle
            title={`จ่ายเงินสดที่${currency.nameTh}`}
            subtitle={rateLabel.warn ? undefined : rateLabel.text}
            right={<CountryButton currency={currency} />}
          />
          <View style={{ flex: 1, flexDirection: 'row', gap: gutter }}>
            <SoftCard style={{ flex: 1.2, alignItems: 'center', justifyContent: 'center', gap: 18, padding: 28 }}>
              <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                <Svg width={300} height={70} viewBox="0 0 300 70" fill="none">
                  <Path d="M20 58 C 80 60, 120 20, 180 34 S 250 40, 262 22" stroke={t.wave} strokeWidth={2} strokeDasharray="4 7" strokeLinecap="round" />
                  <Path d="M262 22 L286 10 L278 34 L272 26 Z" fill={t.brand} />
                  <Circle cx={20} cy={58} r={4} fill={t.sun} />
                </Svg>
              </View>
              <View style={{ alignItems: 'center', gap: 4 }}>
                <T w={700} size={expanded ? 38 : 32} accessibilityRole="header" style={{ textAlign: 'center', lineHeight: expanded ? 52 : 44 }}>{currency.canListen ? 'ให้ฉันฟังราคาแทนคุณ' : 'พิมพ์ยอด แล้วดูวิธีหยิบเงิน'}</T>
                <Svg width={190} height={10} viewBox="0 0 150 10" fill="none">
                  <Path d="M4 7 Q 75 0 146 6" stroke={t.sun} strokeWidth={3} strokeLinecap="round" />
                </Svg>
                <T size={17} color={t.ink2} style={{ marginTop: 6, textAlign: 'center' }}>{currency.canListen ? 'กดปุ่ม แล้วหันจอไปทางผู้ขาย' : `ยังไม่รองรับการฟัง${currency.languageTh} พิมพ์ยอดที่ผู้ขายบอกแทน`}</T>
              </View>
              <View style={styles.micRow}>
                <View style={styles.bars}>{bars.map((h, i) => <View key={i} style={{ width: 5, height: h * 1.4, borderRadius: 3, backgroundColor: t.wave }} />)}</View>
                <View style={{ width: micSize + 36, height: micSize + 36, borderRadius: (micSize + 36) / 2, backgroundColor: t.s1, alignItems: 'center', justifyContent: 'center' }}>
                  <Pressable accessibilityRole="button" accessibilityLabel={currency.canListen ? 'แตะเพื่อฟังราคา' : 'พิมพ์ยอดที่ต้องจ่าย'} onPress={() => (currency.canListen ? router.push('/listen') : typeAmount())} style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}>
                    <LinearGradient colors={t.mic} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={[styles.mic, { width: micSize, height: micSize, borderRadius: micSize / 2, gap: 6 }]}>
                      <Icon name={currency.canListen ? 'mic' : 'edit'} size={64} color="#FFFFFF" stroke={1.8} />
                      <T w={700} size={19} color="#FFFFFF">{currency.canListen ? 'แตะเพื่อฟัง' : 'พิมพ์ยอด'}</T>
                    </LinearGradient>
                  </Pressable>
                </View>
                <View style={styles.bars}>{[...bars].reverse().map((h, i) => <View key={i} style={{ width: 5, height: h * 1.4, borderRadius: 3, backgroundColor: t.wave }} />)}</View>
              </View>
            </SoftCard>

            <ScrollView style={{ flex: 1, maxWidth: 440 }} contentContainerStyle={{ gap: 16, paddingBottom: 8 }} showsVerticalScrollIndicator={false}>
              {rateLabel.warn && (
                <View accessibilityRole="alert" style={[styles.banner, { backgroundColor: t.amberT }]}>
                  <Icon name="wifiOff" size={22} color={t.amber} />
                  <View style={{ flex: 1 }}>
                    <T w={700} size={14} color={t.amber}>{rateSource === 'stale' ? 'กำลังใช้อัตราเก่า' : 'ยังดึงอัตราจริงไม่ได้'}</T>
                    <T size={13} color={t.amber}>{rateLabel.text} ยอดเงินบาทอาจคลาดเคลื่อน ส่วนการคำนวณเงินและภาพเงินใช้ได้ปกติ</T>
                  </View>
                </View>
              )}
              {pendingCard}
              <Card style={{ gap: 14, padding: 20 }}>
                <Pressable accessibilityRole="button" accessibilityLabel="เปิดกระเป๋าเงินสด" onPress={() => router.navigate('/wallet')} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <View style={{ flex: 1 }}>
                    <T size={14} color={t.ink3}>เงินสดในกระเป๋า</T>
                    <T w={800} size={28} style={{ lineHeight: 38 }} adjustsFontSizeToFit numberOfLines={1}>{currency.code} {fmt(total, currency)}</T>
                    <T size={16} color={t.ink2}>≈ THB {fmtThb(total, currency, rate)}</T>
                    {pendingTotal > 0 && <T w={600} size={13} color={t.amber}>+ {fmt(pendingTotal, currency)} รอเงินทอน</T>}
                  </View>
                  {biggest && expanded && <CashArt denom={biggest} width={108} count={wallet[biggest.id]} />}
                </Pressable>
                <Button kind={total === 0 ? 'primary' : 'secondary'} icon="plus" label="เพิ่มเงินสดที่แลกมา" onPress={() => router.push('/add-cash')} />
              </Card>

              <Card style={{ padding: 8 }}>
                {currency.canListen && action('edit', 'พิมพ์ยอดเอง', 'ใส่ยอดที่ผู้ขายบอกหรือเขียนให้ดู', typeAmount)}
                {action('chat', 'คุยกับผู้ขาย', `ประโยคพร้อมใช้ ไทย → ${currency.languageTh}`, () => router.navigate('/convo'))}
                {action('plane', mainTrip ? `ทริป: ${mainTrip.name}` : 'ทริปของฉัน', mainTrip ? `${tripProgress(mainTrip, Date.now())} · ใช้ไป THB ${fmtBaht(tripSpent)}` : 'สร้างทริปเพื่อแยกรายจ่ายตามทริป', () => router.navigate('/history'))}
              </Card>

              <Card style={{ gap: 6, padding: 20 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <T w={700} size={16}>จ่ายล่าสุด</T>
                  {recent.length > 0 && (
                    <Pressable accessibilityRole="button" onPress={() => router.navigate('/history')} hitSlop={10} style={{ minHeight: 32, justifyContent: 'center' }}>
                      <T w={600} size={14} color={t.brand}>ดูทั้งหมด</T>
                    </Pressable>
                  )}
                </View>
                {recent.length === 0 ? (
                  <T size={14} color={t.ink3}>ยังไม่มีรายการ เมื่อยืนยันการจ่ายแล้วจะแสดงที่นี่</T>
                ) : (
                  recent.map((h, i) => {
                    const cur = CURRENCIES[h.currency] ?? currency;
                    return (
                      <View key={h.id} style={[styles.recent, i > 0 && { borderTopWidth: 1, borderTopColor: t.line }]}>
                        <View style={{ flex: 1 }}>
                          <T w={600} size={15}>{CATEGORY_LABEL[h.category]}</T>
                          <T size={13} color={t.ink3}>{new Date(h.at).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })} · ทอน {fmt(h.changeReceived, cur)}</T>
                        </View>
                        <View style={{ alignItems: 'flex-end' }}>
                          <T w={700} size={15}>{h.currency} {fmt(h.amount, cur)}</T>
                          <T size={13} color={t.ink3}>THB {fmtThb(h.amount, cur, h.rate)}</T>
                        </View>
                      </View>
                    );
                  })
                )}
              </Card>
            </ScrollView>
          </View>
        </View>
      </Screen>
    );
  }

  return (
    <Screen noHeader>
      {/* เนื้อหากลางเลื่อนได้เมื่อจอเตี้ยมาก ปุ่มหลักจึงไม่ถูกแถบปุ่มล่างทับ */}
      <ScrollView style={{ flex: 1 }} contentContainerStyle={[styles.wrap, { flexGrow: 1 }]} showsVerticalScrollIndicator={false} bounces={false}>
        {/* หัวหน้าหลัก: อัตราแลกเปลี่ยนกับปุ่มเปลี่ยนประเทศอยู่แถวเดียว (ไม่มีโลโก้ เพื่อให้หน้าโล่ง) */}
        <View style={styles.topRow}>
          {rateLabel.warn ? <View style={{ flex: 1 }} /> : (
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: rateLabel.color }} />
              <T size={12} color={t.ink3} numberOfLines={2} style={{ flex: 1 }}>{rateLabel.text}</T>
            </View>
          )}
          <CountryButton currency={currency} />
        </View>
        {rateLabel.warn && (
          <View accessibilityRole="alert" style={[styles.banner, { backgroundColor: t.amberT }]}>
            <Icon name="wifiOff" size={22} color={t.amber} />
            <View style={{ flex: 1 }}>
              <T w={700} size={14} color={t.amber}>{rateSource === 'stale' ? 'กำลังใช้อัตราเก่า' : 'ยังดึงอัตราจริงไม่ได้'}</T>
              <T size={13} color={t.amber}>{rateLabel.text} ยอดเงินบาทอาจคลาดเคลื่อน ส่วนการคำนวณเงินและภาพเงินใช้ได้ปกติ</T>
            </View>
          </View>
        )}
        {loadFailed && (
          <View accessibilityRole="alert" style={[styles.banner, { backgroundColor: t.amberT }]}>
            <Icon name="alert" size={22} color={t.amber} />
            <View style={{ flex: 1 }}>
              <T w={700} size={14} color={t.amber}>เปิดข้อมูลเดิมไม่ได้</T>
              <T size={13} color={t.amber}>แอปเริ่มข้อมูลใหม่ และเก็บสำเนาข้อมูลเดิมไว้ในเครื่องแล้ว</T>
            </View>
          </View>
        )}
        {pendingCard}
        {/* การ์ดทริป: ทริปเป็นฟังก์ชันหลัก เห็นชื่อ วันที่เท่าไร และงบที่ใช้ไป แตะเพื่อไปแท็บทริป */}
        {!squeeze && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={mainTrip ? `ทริปหลัก ${mainTrip.name} ${tripProgress(mainTrip, Date.now())} ใช้ไป ${fmtBaht(tripSpent)} บาท แตะเพื่อเปิดแท็บทริป` : 'ยังไม่มีทริปหลัก แตะเพื่อเปิดแท็บทริป'}
          onPress={() => router.navigate('/history')}
          style={({ pressed }) => [styles.tripCard, { backgroundColor: pressed ? t.s2 : t.s1, borderColor: t.line }, !t.dark && cardShadow]}>
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: mainTrip ? t.brand : t.brandT, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="plane" size={20} color={mainTrip ? t.onBrand : t.brand} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <T w={700} size={15} numberOfLines={1} style={{ flexShrink: 1 }}>{mainTrip ? mainTrip.name : 'เริ่มทริปของคุณ'}</T>
              {mainTrip && <T size={12} color={t.ink3} numberOfLines={1}>{tripProgress(mainTrip, Date.now())}</T>}
            </View>
            {mainTrip ? (
              <>
                <T size={12} color={t.ink2} numberOfLines={1}>ใช้ไป THB {fmtBaht(tripSpent)}{mainTrip.budgetThb ? ` จากงบ ${Math.round(mainTrip.budgetThb).toLocaleString('en-US')}` : ''}</T>
                {!!mainTrip.budgetThb && (
                  <View style={{ height: 5, borderRadius: 3, backgroundColor: t.s2, overflow: 'hidden', marginTop: 2 }}>
                    <View style={{ width: `${Math.min(100, (tripSpent / mainTrip.budgetThb) * 100)}%`, height: '100%', borderRadius: 3, backgroundColor: tripSpent > mainTrip.budgetThb ? t.red : t.brand }} />
                  </View>
                )}
              </>
            ) : (
              <T size={12} color={t.ink2} numberOfLines={1}>รายจ่ายจะบันทึกลงทริปให้เอง พร้อมสรุปยอด</T>
            )}
          </View>
          <Icon name="right" size={18} color={t.ink3} />
        </Pressable>
        )}

        {/* การ์ดกระเป๋า: พื้นที่ยอดเงินกดไปหน้ากระเป๋า ปุ่มเพิ่มเงินสดแยกเป็นปุ่มของตัวเอง (ไม่ซ้อนปุ่มในปุ่ม) */}
        <Card style={styles.walletCard}>
          <Pressable accessibilityRole="button" accessibilityLabel={`เปิดกระเป๋าเงินสด ${currency.code} ${fmt(total, currency)}`} onPress={() => router.navigate('/wallet')} style={{ flex: 1 }}>
            <T size={13} color={t.ink3}>เงินสดในกระเป๋า</T>
            <T w={800} size={tiny ? 24 : 28} numberOfLines={1} adjustsFontSizeToFit>{currency.code} {fmt(total, currency)}</T>
            <T size={15} color={t.ink2} numberOfLines={1}>≈ THB {fmtThb(total, currency, rate)}</T>
            {pendingTotal > 0 && !squeeze && <T w={600} size={12} color={t.amber} numberOfLines={1}>+ {fmt(pendingTotal, currency)} รอเงินทอน</T>}
          </Pressable>
          <View style={{ alignItems: 'flex-end', gap: 8 }}>
            {biggest && !tiny && (
              <Pressable accessibilityElementsHidden importantForAccessibility="no-hide-descendants" onPress={() => router.navigate('/wallet')}>
                <CashArt denom={biggest} width={short ? 72 : 84} count={wallet[biggest.id]} />
              </Pressable>
            )}
            <Pressable accessibilityRole="button" accessibilityLabel="เพิ่มเงินสดที่แลกมา" onPress={() => router.push('/add-cash')} hitSlop={6} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 4, height: 40, paddingHorizontal: 12, borderRadius: 20, backgroundColor: pressed ? t.s2 : t.brandT })}>
              <Icon name="plus" size={14} color={t.brand} stroke={2.6} />
              <T w={700} size={13} color={t.brand}>เพิ่มเงินสด</T>
            </Pressable>
          </View>
        </Card>

        {!short && (
        <View style={styles.deco} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Svg width={300} height={70} viewBox="0 0 300 70" fill="none">
            <Path d="M20 58 C 80 60, 120 20, 180 34 S 250 40, 262 22" stroke={t.wave} strokeWidth={2} strokeDasharray="4 7" strokeLinecap="round" />
            <Path d="M262 22 L286 10 L278 34 L272 26 Z" fill={t.brand} />
            <Circle cx={20} cy={58} r={4} fill={t.sun} />
          </Svg>
        </View>
        )}
        {short && <View style={{ flex: 1 }} />}

        <View style={{ alignItems: 'center', gap: 2 }}>
          <View>
            <T w={700} size={short ? 22 : currency.canListen ? 28 : 24} numberOfLines={1} adjustsFontSizeToFit accessibilityRole="header" style={{ textAlign: 'center', lineHeight: short ? 30 : 40 }}>{currency.canListen ? 'ให้ฉันฟังราคาแทนคุณ' : 'พิมพ์ยอด แล้วดูวิธีหยิบเงิน'}</T>
            <Svg width={26} height={22} viewBox="0 0 26 22" fill="none" style={{ position: 'absolute', right: -22, top: -8, opacity: short ? 0 : 1 }}>
              <Path d="M6 14 L2 20 M12 10 L12 2 M18 14 L24 10" stroke={t.sun} strokeWidth={2.4} strokeLinecap="round" />
            </Svg>
          </View>
          {!tiny && (
          <Svg width={150} height={10} viewBox="0 0 150 10" fill="none">
            <Path d="M4 7 Q 75 0 146 6" stroke={t.sun} strokeWidth={3} strokeLinecap="round" />
          </Svg>
          )}
          {!tiny && <T size={short ? 14 : 15} color={t.ink2} style={{ marginTop: short ? 2 : 6, textAlign: 'center' }}>{currency.canListen ? 'กดปุ่ม แล้วยื่นโทรศัพท์ไปทางผู้ขาย' : `ยังไม่รองรับการฟัง${currency.languageTh} พิมพ์ยอดที่ผู้ขายบอกแทน`}</T>}
        </View>

        <View style={styles.micRow}>
          <View style={styles.bars}>{bars.map((h, i) => <View key={i} style={{ width: 4, height: h, borderRadius: 2, backgroundColor: t.wave }} />)}</View>
          <View style={[styles.halo, { backgroundColor: t.brandT, width: micSizeS + 28, height: micSizeS + 28, borderRadius: (micSizeS + 28) / 2 }]}>
            <Pressable accessibilityRole="button" accessibilityLabel={currency.canListen ? 'แตะเพื่อฟังราคา' : 'พิมพ์ยอดที่ต้องจ่าย'} onPress={() => (currency.canListen ? router.push('/listen') : typeAmount())} style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}>
              <LinearGradient colors={t.mic} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={[styles.mic, { width: micSizeS, height: micSizeS, borderRadius: micSizeS / 2 }]}>
                <Icon name={currency.canListen ? 'mic' : 'edit'} size={tiny ? 28 : short ? 36 : 46} color="#FFFFFF" stroke={1.9} />
                <T w={700} size={tiny ? 13 : 15} color="#FFFFFF">{currency.canListen ? 'แตะเพื่อฟัง' : 'พิมพ์ยอด'}</T>
              </LinearGradient>
            </Pressable>
          </View>
          <View style={styles.bars}>{[...bars].reverse().map((h, i) => <View key={i} style={{ width: 4, height: h, borderRadius: 2, backgroundColor: t.wave }} />)}</View>
        </View>

      </ScrollView>
      {/* แถบปุ่มตรึงเหนือแถบเมนู: ทางเลือกรองของหน้าหลัก 2 ปุ่ม */}
      <View style={[styles.bar, { borderTopColor: t.line }]}>
        {currency.canListen && <Button style={{ flex: 1 }} kind="secondary" icon="edit" label="พิมพ์ยอดเอง" onPress={typeAmount} />}
        <Button style={{ flex: 1 }} kind="secondary" icon="chat" label="คุยกับผู้ขาย" onPress={() => router.navigate('/convo')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  tripCard: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 20, borderWidth: 1 },
  wrap: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 12, gap: 12 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
  bar: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 10, borderTopWidth: 1 },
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
  action: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingHorizontal: 12, borderRadius: 18 },
  actionIcon: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  recent: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
});
