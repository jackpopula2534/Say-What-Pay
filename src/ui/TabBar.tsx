import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, T } from './kit';
import { IconName, useTheme } from './theme';

const TABS: Record<string, { label: string; icon: IconName }> = {
  index: { label: 'หน้าหลัก', icon: 'home' },
  wallet: { label: 'กระเป๋า', icon: 'wallet' },
  convo: { label: 'สนทนา', icon: 'chat' },
  history: { label: 'ประวัติ', icon: 'clock' },
};

interface Props {
  state: { index: number; routes: { key: string; name: string }[] };
  navigateToTab: (routeKey: string) => void;
  bottomInset: number;
}

/** แถบเมนูล่างตาม mockup: มุมบนโค้ง แท็บที่เลือกเป็นแถบสีมน และเว้นระยะ home indicator เอง */
export function TabBar({ state, navigateToTab, bottomInset }: Props) {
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

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', paddingTop: 8, paddingHorizontal: 8, gap: 4, borderTopWidth: 1, borderLeftWidth: 1, borderRightWidth: 1, borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  tab: { flex: 1, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center', gap: 2 },
});
