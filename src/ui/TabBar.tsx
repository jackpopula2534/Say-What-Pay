import { router } from 'expo-router';
import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../state/store';
import { CountryFlag } from './CountryFlag';
import { Icon, T } from './kit';
import { useRateLabel } from './rateLabel';
import { IconName, useLayout, useTheme } from './theme';
import { Wordmark } from './Wordmark';

const TABS: Record<string, { label: string; icon: IconName }> = {
  index: { label: 'หน้าหลัก', icon: 'home' },
  history: { label: 'ทริป', icon: 'plane' },
  wallet: { label: 'กระเป๋า', icon: 'wallet' },
  convo: { label: 'สนทนา', icon: 'chat' },
};

interface Props {
  state: { index: number; routes: { key: string; name: string }[] };
  navigateToTab: (routeKey: string) => void;
  bottomInset: number;
}

/**
 * เมนูหลักของแอป
 *  - จอแคบ: แถบเมนูล่าง มุมบนโค้ง แท็บที่เลือกเป็นแถบสีมน
 *  - จอกว้าง (iPad): เมนูด้านข้างซ้าย แนวตั้งเป็นไอคอน แนวนอนขยายเป็นไอคอนพร้อมชื่อ และมีปุ่มเปลี่ยนประเทศกับสถานะอัตราแลกเปลี่ยนด้านล่าง
 */
export function TabBar(props: Props) {
  const { wide } = useLayout();
  return wide ? <SideNav {...props} /> : <BottomBar {...props} />;
}

function BottomBar({ state, navigateToTab, bottomInset }: Props) {
  const t = useTheme();
  return (
    <View accessibilityRole="tablist" style={[styles.bar, { backgroundColor: t.s1, borderColor: t.line, paddingBottom: Math.max(bottomInset, 10) }]}>
      {state.routes.map((route, i) => {
        const tab = TABS[route.name];
        if (!tab) return null;
        const on = state.index === i;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={tab.label}
            onPress={() => navigateToTab(route.key)}
            style={[styles.tab, on && { backgroundColor: t.brandT }]}>
            <Icon name={tab.icon} color={on ? t.brand : t.ink3} />
            <T w={on ? 700 : 500} size={12} color={on ? t.brand : t.ink3} style={{ lineHeight: 18 }}>{tab.label}</T>
          </Pressable>
        );
      })}
    </View>
  );
}

function SideNav({ state, navigateToTab }: Props) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { expanded, navWidth } = useLayout();
  const { currency } = useStore();
  const rate = useRateLabel();
  return (
    <View style={[styles.side, { width: navWidth + insets.left, paddingLeft: insets.left + (expanded ? 16 : 10), paddingRight: expanded ? 16 : 10, paddingTop: insets.top + 16, paddingBottom: Math.max(insets.bottom, 16), backgroundColor: t.s1, borderRightColor: t.line }]}>
      <View style={[styles.brand, !expanded && { justifyContent: 'center' }]}>
        <Image source={require('../../assets/brand/header.png')} style={styles.logo} accessible={false} />
        {expanded && <View style={{ flex: 1 }}><Wordmark height={26} maxWidth={140} /></View>}
      </View>

      <View accessibilityRole="tablist" style={{ gap: 6, marginTop: 20 }}>
        {state.routes.map((route, i) => {
          const tab = TABS[route.name];
          if (!tab) return null;
          const on = state.index === i;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={tab.label}
              onPress={() => navigateToTab(route.key)}
              style={({ pressed }) => [expanded ? styles.sideItemWide : styles.sideItem, { backgroundColor: on ? t.brandT : pressed ? t.s2 : 'transparent' }]}>
              <Icon name={tab.icon} size={expanded ? 24 : 26} color={on ? t.brand : t.ink2} stroke={on ? 2.3 : 2} />
              <T w={on ? 700 : 500} size={expanded ? 16 : 12} color={on ? t.brand : t.ink2} style={{ lineHeight: expanded ? 24 : 18 }}>{tab.label}</T>
            </Pressable>
          );
        })}
      </View>

      <View style={{ flex: 1 }} />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`เปลี่ยนประเทศและสกุลเงิน ตอนนี้ ${currency.nameTh} ${currency.code}`}
        onPress={() => router.push('/country')}
        style={({ pressed }) => [expanded ? styles.countryWide : styles.country, { backgroundColor: pressed ? t.s2 : t.bg, borderColor: t.line }]}>
        <CountryFlag country={currency.countryCode} width={expanded ? 34 : 36} />
        {expanded ? (
          <View style={{ flex: 1 }}>
            <T w={700} size={15}>{currency.nameTh} · {currency.code}</T>
            <T size={12} color={rate.warn ? t.amber : t.ink3} numberOfLines={1}>{rate.short}</T>
          </View>
        ) : (
          <T w={700} size={12} style={{ lineHeight: 18 }}>{currency.code}</T>
        )}
        {expanded && <Icon name="right" size={16} color={t.ink3} />}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', paddingTop: 8, paddingHorizontal: 8, gap: 4, borderTopWidth: 1, borderLeftWidth: 1, borderRightWidth: 1, borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  tab: { flex: 1, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center', gap: 2 },
  side: { borderRightWidth: 1 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 48 },
  logo: { width: 44, height: 44, borderRadius: 12 },
  sideItem: { height: 68, borderRadius: 20, alignItems: 'center', justifyContent: 'center', gap: 2 },
  sideItemWide: { height: 52, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 14 },
  country: { borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 10 },
  countryWide: { borderRadius: 18, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, minHeight: 60 },
});
