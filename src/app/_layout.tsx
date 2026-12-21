import { Prompt_400Regular, Prompt_500Medium, Prompt_600SemiBold, Prompt_700Bold, Prompt_800ExtraBold, useFonts } from '@expo-google-fonts/prompt';
import { Stack } from 'expo-router/stack';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StoreProvider, useStore } from '../state/store';
import { LaunchScreen } from '../ui/LaunchScreen';
import { useTheme } from '../ui/theme';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

function AppShell({ fontsLoaded, fontError }: { fontsLoaded: boolean; fontError: Error | null }) {
  const t = useTheme();
  const { ready } = useStore();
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
