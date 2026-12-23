import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, Image, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { CURRENCY_LIST } from '../core/currencies';
import { CountryFlag } from './CountryFlag';
import { cardShadow, useTheme } from './theme';
import { Wordmark } from './Wordmark';

const FLAGS = CURRENCY_LIST.map((currency) => currency.countryCode);

interface LaunchScreenProps {
  /** เมื่อพร้อม (โหลดฟอนต์ + ข้อมูลกระเป๋าแล้ว) จะเริ่มเฟดออกแล้วเรียก onDone */
  ready: boolean;
  fontsLoaded: boolean;
  onDone: () => void;
}

/** หน้าจอโหลดตอนเปิดแอป Say What Pay */
export function LaunchScreen({ ready, fontsLoaded, onDone }: LaunchScreenProps) {
  const t = useTheme();
  const fade = useRef(new Animated.Value(1)).current;
  const scale = useRef(new Animated.Value(0.94)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const dot0 = useRef(new Animated.Value(0)).current;
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const mountedAt = useRef(Date.now());
  const exiting = useRef(false);

  useEffect(() => {
    let alive = true;
    let loops: Animated.CompositeAnimation[] = [];

    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (!alive) return;
      if (reduce) {
        scale.setValue(1);
        return;
      }

      Animated.spring(scale, {
        toValue: 1,
        friction: 7,
        tension: 65,
        useNativeDriver: true,
      }).start();

      const haloLoop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 0, duration: 1100, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ]),
      );

      const makeDot = (val: Animated.Value, delay: number) =>
        Animated.loop(
          Animated.sequence([
            Animated.delay(delay),
            Animated.timing(val, { toValue: 1, duration: 360, easing: Easing.out(Easing.quad), useNativeDriver: true }),
            Animated.timing(val, { toValue: 0, duration: 360, easing: Easing.in(Easing.quad), useNativeDriver: true }),
            Animated.delay(360),
          ]),
        );

      loops = [haloLoop, makeDot(dot0, 0), makeDot(dot1, 160), makeDot(dot2, 320)];
      loops.forEach((l) => l.start());
    });

    return () => {
      alive = false;
      loops.forEach((l) => l.stop());
    };
  }, [dot0, dot1, dot2, pulse, scale]);

  useEffect(() => {
    if (!ready || exiting.current) return;
    exiting.current = true;
    const elapsed = Date.now() - mountedAt.current;
    const wait = Math.max(0, 1200 - elapsed);
    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(fade, { toValue: 0, duration: 280, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1.04, duration: 280, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      ]).start(({ finished }) => {
        if (finished) onDone();
      });
    }, wait);
    return () => clearTimeout(timer);
  }, [fade, onDone, ready, scale]);

  const haloScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1.08] });
  const haloOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.45, 0.85] });

  const dotStyle = (v: Animated.Value, color: string) => ({
    backgroundColor: color,
    opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }),
    transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -6] }) }],
  });

  const fontMed = fontsLoaded ? 'Prompt_500Medium' : undefined;
  const fontSemi = fontsLoaded ? 'Prompt_600SemiBold' : undefined;

  return (
    <Animated.View
      pointerEvents="auto"
      accessibilityLabel="กำลังเปิดแอป Say What Pay"
      style={[StyleSheet.absoluteFill, styles.root, { opacity: fade, backgroundColor: t.bg }]}>
      <LinearGradient
        colors={t.dark ? ['#181D42', '#0F1229', '#141838'] : ['#EEF0FF', '#FBF4EC', '#FDEBDD']}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* เส้นทางบินตกแต่งด้านบน */}
      <View style={styles.decoTop} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Svg width={320} height={80} viewBox="0 0 320 80" fill="none">
          <Path d="M16 64 C 86 68, 128 22, 196 36 S 266 42, 282 22" stroke={t.wave} strokeWidth={2} strokeDasharray="4 7" strokeLinecap="round" />
          <Path d="M282 22 L306 10 L298 34 L292 26 Z" fill={t.brand} />
          <Circle cx={16} cy={64} r={4.5} fill={t.sun} />
        </Svg>
      </View>

      {/* โลโก้ + Wordmark + ธงประเทศที่รองรับ */}
      <Animated.View style={[styles.center, { transform: [{ scale }] }]}>
        <View style={styles.iconWrap}>
          <Animated.View
            style={[
              styles.halo,
              {
                backgroundColor: t.brandT,
                opacity: haloOpacity,
                transform: [{ scale: haloScale }],
              },
            ]}
          />
          <View style={[styles.logoBox, !t.dark && cardShadow]}>
            <Image source={require('../../assets/brand/logo.png')} style={styles.logo} accessible={false} />
          </View>
        </View>

        <View style={styles.wordmarkWrap}>
          <Wordmark height={44} maxWidth={232} />
        </View>

        <Text style={[styles.tagline, { color: t.ink2, fontFamily: fontSemi }]}>
          ฟังราคา · หยิบเงิน · สนทนา ทุกประเทศ
        </Text>

        <View style={[styles.flagPill, { backgroundColor: t.s1, borderColor: t.line }, !t.dark && cardShadow]}>
          {FLAGS.map((code) => (
            <CountryFlag key={code} country={code} width={28} />
          ))}
        </View>
      </Animated.View>

      {/* แถบโหลดด้านล่าง */}
      <View style={styles.footer}>
        <View style={styles.dots} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Animated.View style={[styles.dot, dotStyle(dot0, t.brand)]} />
          <Animated.View style={[styles.dot, dotStyle(dot1, t.plum)]} />
          <Animated.View style={[styles.dot, dotStyle(dot2, t.sun)]} />
        </View>
        <Text style={[styles.loadingText, { color: t.ink3, fontFamily: fontMed }]}>
          กำลังเตรียมกระเป๋าและอัตราแลกเปลี่ยน…
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { zIndex: 100, alignItems: 'center', justifyContent: 'space-between', paddingVertical: 64, paddingHorizontal: 24 },
  decoTop: { marginTop: 12, opacity: 0.9 },
  center: { alignItems: 'center', gap: 14, width: '100%' },
  iconWrap: { width: 136, height: 136, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  halo: { position: 'absolute', width: 132, height: 132, borderRadius: 42 },
  logoBox: { width: 96, height: 96, borderRadius: 26, overflow: 'hidden' },
  logo: { width: 96, height: 96 },
  wordmarkWrap: { width: '100%', alignItems: 'center' },
  tagline: { fontSize: 15, textAlign: 'center', marginTop: -2 },
  flagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1,
    marginTop: 6,
  },
  footer: { alignItems: 'center', gap: 10, marginBottom: 8 },
  dots: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 16 },
  dot: { width: 9, height: 9, borderRadius: 4.5 },
  loadingText: { fontSize: 13 },
});
