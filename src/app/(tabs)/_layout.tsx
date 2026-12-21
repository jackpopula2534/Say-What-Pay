import { Tabs } from 'expo-router/js-tabs';
import React from 'react';
import { TabBar } from '../../ui/TabBar';
import { useTheme } from '../../ui/theme';

export default function TabsLayout() {
  const t = useTheme();
  return (
    <Tabs tabBar={(props) => <TabBar state={props.state} navigateToTab={props.navigateToTab} bottomInset={props.insets.bottom} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: t.bg } }}>
      <Tabs.Screen name="index" options={{ title: 'หน้าหลัก' }} />
      <Tabs.Screen name="wallet" options={{ title: 'กระเป๋า' }} />
      <Tabs.Screen name="convo" options={{ title: 'สนทนา' }} />
      <Tabs.Screen name="history" options={{ title: 'ประวัติ' }} />
    </Tabs>
  );
}
