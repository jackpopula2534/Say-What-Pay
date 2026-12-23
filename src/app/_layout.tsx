import { Prompt_400Regular, Prompt_500Medium, Prompt_600SemiBold, Prompt_700Bold, Prompt_800ExtraBold, useFonts } from '@expo-google-fonts/prompt';
import { Stack } from 'expo-router/stack';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StoreProvider, useStore } from '../state/store';
import { LaunchScreen } from '../ui/LaunchScreen';
import { useTheme } from '../ui/theme';
import { usePlaceBackfill } from '../ui/usePlaceBackfill';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

function AppShell({ fontsLoaded, fontError }: { fontsLoaded: boolean; fontError: Error | null }) {
  const t = useTheme();
  const { ready } = useStore();
  usePlaceBackfill();
  const [showLaunch, setShowLaunch] = useState(true);
  const fontsReady = fontsLoaded || !!fontError;
  const hideLaunch = useCallback(() => setShowLaunch(false), []);

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <StatusBar style={t.dark ? 'light' : 'dark'} />
      {fontsReady && <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.bg } }} />}
      {showLaunch && <LaunchScreen ready={fontsReady && ready} fontsLoaded={fontsLoaded} onDone={hideLaunch} />}
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Prompt_400Regular,
    Prompt_500Medium,
    Prompt_600SemiBold,
    Prompt_700Bold,
    Prompt_800ExtraBold,
  });

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => undefined);
  }, []);

  return (
    <SafeAreaProvider>
      <StoreProvider>
        <AppShell fontsLoaded={fontsLoaded} fontError={fontError} />
      </StoreProvider>
    </SafeAreaProvider>
  );
}

/**
 * หน้าที่แสดงเมื่อหน้าจอใดล้มระหว่างแสดงผล (Expo Router ใช้ ErrorBoundary ที่ export จาก layout)
 * ข้อมูลที่บันทึกไว้ไม่ถูกแตะ ผู้ใช้กดลองใหม่ได้
 */
export function ErrorBoundary({ retry }: { error: Error; retry: () => Promise<void> }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 28, backgroundColor: '#FBF4EC' }}>
      <Text accessibilityRole="header" style={{ fontSize: 22, fontWeight: '700', color: '#161A3A', textAlign: 'center' }}>หน้านี้เปิดไม่ได้</Text>
      <Text style={{ fontSize: 15, color: '#4B4F6B', textAlign: 'center' }}>เกิดข้อผิดพลาดระหว่างแสดงผล ข้อมูลกระเป๋าเงินและรายจ่ายของคุณยังอยู่ครบ</Text>
      <Pressable accessibilityRole="button" onPress={() => void retry()} style={{ height: 56, paddingHorizontal: 28, borderRadius: 20, backgroundColor: '#3B4FD8', alignItems: 'center', justifyContent: 'center', marginTop: 8 }}>
        <Text style={{ fontSize: 17, fontWeight: '600', color: '#FFFFFF' }}>ลองใหม่</Text>
      </Pressable>
    </View>
  );
}
