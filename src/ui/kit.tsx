import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, TextProps, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { cardShadow, IconName, ICONS, useTheme } from './theme';

const FONT = { 400: 'Prompt_400Regular', 500: 'Prompt_500Medium', 600: 'Prompt_600SemiBold', 700: 'Prompt_700Bold', 800: 'Prompt_800ExtraBold' } as const;

export function T({ w = 400, size = 16, color, style, ...rest }: TextProps & { w?: keyof typeof FONT; size?: number; color?: string }) {
  const t = useTheme();
  return <Text {...rest} style={[{ fontFamily: FONT[w], fontSize: size, color: color ?? t.ink, fontVariant: ['tabular-nums'] }, style]} />;
}

export function Icon({ name, size = 24, color, stroke = 2 }: { name: IconName; size?: number; color?: string; stroke?: number }) {
  const t = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" accessibilityElementsHidden importantForAccessibility="no">
      <Path d={ICONS[name]} stroke={color ?? t.ink} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function Card({ children, style, flat }: { children: React.ReactNode; style?: ViewStyle | ViewStyle[]; flat?: boolean }) {
  const t = useTheme();
  return <View style={[{ backgroundColor: t.s1, borderRadius: 24, padding: 16 }, !flat && !t.dark && cardShadow, style]}>{children}</View>;
}

export function SoftCard({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const t = useTheme();
  return (
    <LinearGradient colors={t.soft} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[{ borderRadius: 28, padding: 18 }, style]}>
      {children}
    </LinearGradient>
  );
}

type ButtonKind = 'primary' | 'neutral' | 'secondary';

export function Button({ label, onPress, kind = 'primary', icon, disabled, style }: { label: string; onPress: () => void; kind?: ButtonKind; icon?: IconName; disabled?: boolean; style?: ViewStyle }) {
  const t = useTheme();
  const bg = kind === 'primary' ? t.brand : kind === 'neutral' ? t.neutral : t.s1;
  const fg = kind === 'primary' ? t.onBrand : kind === 'neutral' ? t.onNeutral : t.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.85 : 1, height: kind === 'secondary' ? 52 : 56 },
        kind === 'secondary' && { borderWidth: 1, borderColor: t.line },
        style,
      ]}>
      {icon && <Icon name={icon} size={20} color={fg} stroke={2.4} />}
      <T w={600} size={17} color={fg}>{label}</T>
    </Pressable>
  );
}

export function IconButton({ name, label, onPress, tint }: { name: IconName; label: string; onPress: () => void; tint?: boolean }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={4} style={[styles.iconButton, tint && { backgroundColor: t.s2 }]}>
      <Icon name={name} size={tint ? 18 : 24} stroke={tint ? 2.4 : 2} />
    </Pressable>
  );
}

export function Chip({ label, tone = 'brand', icon }: { label: string; tone?: 'brand' | 'amber' | 'red'; icon?: IconName }) {
  const t = useTheme();
  const bg = tone === 'brand' ? t.brandT : tone === 'amber' ? t.amberT : t.redT;
  const fg = tone === 'brand' ? t.brand : tone === 'amber' ? t.amber : t.red;
  return (
    <View style={[styles.chip, { backgroundColor: bg }]}>
      {icon && <Icon name={icon} size={14} color={fg} stroke={2.6} />}
      <T w={600} size={13} color={fg}>{label}</T>
    </View>
  );
}

/** โครงหน้าจอ: พื้นหลัง + safe area + หัวข้อพร้อมปุ่มย้อนกลับ */
export function Screen({ title, titleIcon, onBack, right, children, noHeader }: { title?: string; titleIcon?: IconName; onBack?: () => void; right?: React.ReactNode; children: React.ReactNode; noHeader?: boolean }) {
  const t = useTheme();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={['top', 'left', 'right', 'bottom']}>
      {!noHeader && (
        <View style={styles.header}>
          <IconButton name="back" label="ย้อนกลับ" onPress={onBack ?? (() => router.back())} />
          <View style={styles.headerTitle}>
            {titleIcon && <Icon name={titleIcon} color={t.sun} />}
            <T w={700} size={18} accessibilityRole="header">{title}</T>
          </View>
          <View style={{ width: 44, alignItems: 'center' }}>{right}</View>
        </View>
      )}
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  button: { borderRadius: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 16 },
  iconButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  chip: { height: 30, paddingHorizontal: 12, borderRadius: 15, flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingBottom: 4 },
  headerTitle: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
});
