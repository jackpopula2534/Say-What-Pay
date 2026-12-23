import { Tabs } from 'expo-router/js-tabs';
import React from 'react';
import { TabBar } from '../../ui/TabBar';
import { useLayout, useTheme } from '../../ui/theme';

export default function TabsLayout() {
  const t = useTheme();
  const { wide } = useLayout();
  return (
    <Tabs
      tabBar={(props) => <TabBar state={props.state} navigateToTab={props.navigateToTab} bottomInset={props.insets.bottom} />}
      screenOptions={{ headerShown: false, tabBarPosition: wide ? 'left' : 'bottom', sceneStyle: { backgroundColor: t.bg } }}>
      <Tabs.Screen name="index" options={{ title: 'หน้าหลัก' }} />
      {/* แท็บทริปอยู่อันดับ 2 — ชื่อ route ยังเป็น history (รายการรายจ่ายอยู่ในแท็บนี้ใต้ "รายการ") */}
      <Tabs.Screen name="history" options={{ title: 'ทริป' }} />
      <Tabs.Screen name="wallet" options={{ title: 'กระเป๋า' }} />
      <Tabs.Screen name="convo" options={{ title: 'สนทนา' }} />
    </Tabs>
  );
}
