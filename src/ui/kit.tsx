import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextProps, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { cardShadow, IconName, ICONS, useLayout, useTheme } from './theme';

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
      {/* บรรทัดเดียวเสมอ: จอแคบย่อตัวอักษรแทนการขึ้นบรรทัดใหม่ (ปุ่มสูงคงที่) */}
      <T w={600} size={17} color={fg} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={{ flexShrink: 1 }}>{label}</T>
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

/**
 * โครงหน้าจอ: พื้นหลัง + safe area + หัวข้อพร้อมปุ่มย้อนกลับ
 * บนจอกว้าง (iPad) หัวข้อชิดซ้ายขนาดใหญ่ และเนื้อหาถูกจำกัดความกว้างสูงสุดให้อ่านสบาย
 *  maxWidth: ความกว้างสูงสุดของเนื้อหาบนจอกว้าง (ค่าเริ่มต้น 1120 สำหรับหน้าสองคอลัมน์, ใช้ 680 สำหรับหน้าคอลัมน์เดียว)
 */
export function Screen({ title, titleIcon, onBack, right, children, noHeader, maxWidth = 1120, edges }: { title?: string; titleIcon?: IconName; onBack?: () => void; right?: React.ReactNode; children: React.ReactNode; noHeader?: boolean; maxWidth?: number; edges?: ('top' | 'left' | 'right' | 'bottom')[] }) {
  const t = useTheme();
  const { wide, gutter } = useLayout();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={edges ?? ['top', 'left', 'right', 'bottom']}>
      <View style={{ flex: 1, width: '100%', maxWidth: wide ? maxWidth : undefined, alignSelf: 'center' }}>
        {!noHeader &&
          (wide ? (
            <View style={[styles.headerWide, { paddingHorizontal: gutter }]}>
              <Pressable accessibilityRole="button" accessibilityLabel="ย้อนกลับ" onPress={onBack ?? (() => router.back())} hitSlop={6} style={[styles.backWide, { backgroundColor: t.s1, borderColor: t.line }]}>
                <Icon name="back" size={22} />
              </Pressable>
              {titleIcon && <Icon name={titleIcon} size={28} color={t.sun} />}
              <T w={700} size={26} accessibilityRole="header" style={{ flex: 1, lineHeight: 36 }}>{title}</T>
              {right}
            </View>
          ) : (
            <View style={styles.header}>
              <IconButton name="back" label="ย้อนกลับ" onPress={onBack ?? (() => router.back())} />
              <View style={styles.headerTitle}>
                {titleIcon && <Icon name={titleIcon} color={t.sun} />}
                <T w={700} size={18} accessibilityRole="header">{title}</T>
              </View>
              <View style={{ width: 44, alignItems: 'center' }}>{right}</View>
            </View>
          ))}
        {children}
      </View>
    </SafeAreaView>
  );
}

/** หัวข้อหน้าของแท็บหลัก: ชื่อหน้า + คำอธิบายสั้น + ส่วนเสริมด้านขวา */
export function PageTitle({ title, subtitle, right }: { title: string; subtitle?: string; right?: React.ReactNode }) {
  const t = useTheme();
  const { wide } = useLayout();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
      <View style={{ flexShrink: 1 }}>
        <T w={700} size={wide ? 32 : 28} accessibilityRole="header" style={{ lineHeight: wide ? 44 : 38 }}>{title}</T>
        {subtitle && <T size={wide ? 15 : 14} color={t.ink2}>{subtitle}</T>}
      </View>
      {right}
    </View>
  );
}

/**
 * เลย์เอาต์สองคอลัมน์สำหรับจอกว้าง แต่ละคอลัมน์เลื่อนแยกกัน (คอลัมน์สรุป/ปุ่มหลักอยู่กับที่ขณะเลื่อนรายการ)
 * ใช้เฉพาะเมื่อ useLayout().wide เป็นจริง จอแคบให้หน้าจอจัดคอลัมน์เดียวของตัวเอง
 */
export function TwoPane({ left, right, leftFlex = 1, rightFlex = 1, leftWidth, rightWidth, leftScroll = true, rightScroll = true }: { left: React.ReactNode; right: React.ReactNode; leftFlex?: number; rightFlex?: number; leftWidth?: number; rightWidth?: number; leftScroll?: boolean; rightScroll?: boolean }) {
  const { gutter, gap } = useLayout();
  const pane = (node: React.ReactNode, flex: number, width: number | undefined, scroll: boolean) => {
    const size = width ? { width, flexGrow: 0, flexShrink: 0 } : { flex };
    return scroll ? (
      <ScrollView style={size} contentContainerStyle={{ gap, paddingBottom: gutter, flexGrow: 1 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {node}
      </ScrollView>
    ) : (
      <View style={[size, { gap, paddingBottom: gutter }]}>{node}</View>
    );
  };
  return (
    <View style={{ flex: 1, flexDirection: 'row', gap: gutter, paddingHorizontal: gutter, paddingTop: 8 }}>
      {pane(left, leftFlex, leftWidth, leftScroll)}
      {pane(right, rightFlex, rightWidth, rightScroll)}
    </View>
  );
}

/** ตารางการ์ดแบบหลายคอลัมน์ กว้างเท่ากันทุกใบ */
export function Grid({ columns, gap = 12, children }: { columns: number; gap?: number; children: React.ReactNode }) {
  const items = React.Children.toArray(children);
  const rows: React.ReactNode[][] = [];
  for (let i = 0; i < items.length; i += columns) rows.push(items.slice(i, i + columns));
  return (
    <View style={{ gap }}>
      {rows.map((row, r) => (
        <View key={r} style={{ flexDirection: 'row', gap }}>
          {row.map((item, i) => <View key={i} style={{ flex: 1, minWidth: 0 }}>{item}</View>)}
          {Array.from({ length: columns - row.length }, (_, i) => <View key={`pad${i}`} style={{ flex: 1 }} />)}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  button: { borderRadius: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 16 },
  iconButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  chip: { height: 30, paddingHorizontal: 12, borderRadius: 15, flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingBottom: 4 },
  headerTitle: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  headerWide: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 8, paddingBottom: 12, minHeight: 64 },
  backWide: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginRight: 4 },
});
