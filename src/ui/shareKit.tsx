import { LinearGradient } from 'expo-linear-gradient';
import React, { createContext, useContext, useState } from 'react';
import { Image, StyleProp, Text, TextStyle, View, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { FontId, fontFamily, Weight } from '../core/shareFonts';
import { ICONS } from './theme';

/** ชิ้นส่วนพื้นฐานของรูปแชร์ทริป ใช้ร่วมกันทุกแม่แบบ */
/** รูปแชร์ใช้สีคงที่ (ไม่ตามโหมดมืด/สว่างของเครื่อง) เพื่อให้รูปที่แชร์ออกไปเหมือนกันทุกครั้ง */
export const C = { bg: '#FBF4EC', paper: '#F4EBDF', ink: '#161A3A', ink2: '#4B4F6B', ink3: '#6A6E87', line: '#EFE5D8', brand: '#3B4FD8', gold: '#F2B53A', amber: '#9A4A08', night: '#0F1229', white: '#FFFFFF', dim: 'rgba(255,255,255,0.72)' };
export const FILL: [string, string, string][] = [['#23308F', '#3B4FD8', '#C9A27A'], ['#0B6B74', '#5A6BF0', '#AEB8F5'], ['#F2B53A', '#D63384', '#7A3BB8'], ['#7A3BB8', '#3B4FD8', '#0F1229'], ['#FDEBDD', '#F2B53A', '#9A4A08'], ['#2F3FB8', '#8E7BE8', '#F2B53A']];

export const CARD_W = 360;
export type Ratio = '9:16' | '4:5' | '1:1';
export const RATIO_H: Record<Ratio, number> = { '9:16': 640, '4:5': 450, '1:1': 360 };

export interface PhotoSpec {
  uri: string;
  zoom: number; // 1–3
  rot: number; // 0, 90, 180, 270
  ox: number; // เลื่อนแนวนอน เป็นสัดส่วนของกรอบ (-0.5 ถึง 0.5)
  oy: number;
  caption: string;
}
export const newPhoto = (uri: string): PhotoSpec => ({ uri, zoom: 1, rot: 0, ox: 0, oy: 0, caption: '' });

export interface ShareData {
  title: string;
  tripName: string;
  dateLabel: string;
  totalThb: number;
  localLine: string;
  days: number;
  count: number;
  cats: { label: string; share: number; thb: number; color: string }[];
  showAmount: boolean;
  /** วันที่แบบอังกฤษ เช่น 20–24 DEC 2026 (ใช้ในแม่แบบเทศกาล) */
  dateLabelEn?: string;
  /** ปีที่เริ่มทริป */
  year?: number;
  /** ข้อความแชร์ที่ผู้ใช้พิมพ์เอง แสดงในส่วนสรุปท้ายรูป */
  caption?: string;
}

export const FontCtx = createContext<FontId>('prompt');
/** จริงเมื่อผู้ใช้ยังไม่ได้เลือกชุดตัวอักษรเอง — แม่แบบเทศกาลจะใช้ตัวอักษรผสมตามดีไซน์ */
export const MixCtx = createContext(true);

/** ข้อความในการ์ด: t = ใช้ฟอนต์หัวข้อของชุดฟอนต์ที่เลือก */
export function X({ w = 400, s = 12, c = C.ink, ls, style, children, lines, t, tap }: { w?: Weight; s?: number; c?: string; ls?: number; style?: StyleProp<TextStyle>; children: React.ReactNode; lines?: number; t?: boolean; tap?: 'summary' | 'text' }) {
  const font = useContext(FontCtx);
  const onPart = useContext(PartCtx);
  const text = React.Children.toArray(children).filter((x) => typeof x === 'string' || typeof x === 'number').join('');
  return <Text onPress={(tap || t) && onPart ? () => onPart({ kind: tap ?? 'text' }) : undefined} suppressHighlighting numberOfLines={lines} adjustsFontSizeToFit={lines === 1} style={[{ fontFamily: fontFamily(font, w, !!t, text), fontSize: s, color: c, letterSpacing: ls, fontVariant: ['tabular-nums'] }, style]}>{children}</Text>;
}

/** หน้าแต่งรูปส่ง callback มาทางนี้ เพื่อให้แตะส่วนในรูปตัวอย่างแล้วไปแก้ส่วนนั้น (รูปย่อและรูปที่จับภาพไม่ใช้) */
export type CardPart = { kind: 'photo'; photo?: PhotoSpec } | { kind: 'summary' } | { kind: 'text' };
export const PartCtx = createContext<((p: CardPart) => void) | null>(null);

/** กรอบรูป: ครอบตัดรูปตามการจัดกรอบของผู้ใช้ ช่องที่ยังไม่มีรูปใช้พื้นไล่สี */
export function Photo({ photo, index = 0, style, blur }: { photo?: PhotoSpec; index?: number; style?: StyleProp<ViewStyle>; blur?: number }) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const onPart = useContext(PartCtx);
  return (
    <View onStartShouldSetResponder={onPart ? () => true : undefined} onResponderRelease={onPart ? () => onPart({ kind: 'photo', photo }) : undefined} onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })} style={[{ overflow: 'hidden', backgroundColor: C.paper }, style]}>
      {photo ? (
        <Image source={{ uri: photo.uri }} resizeMode="cover" blurRadius={blur} style={{ width: '100%', height: '100%', transform: [{ translateX: photo.ox * size.w }, { translateY: photo.oy * size.h }, { scale: photo.zoom }, { rotate: `${photo.rot}deg` }] }} />
      ) : (
        <LinearGradient colors={FILL[index % FILL.length]} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={{ flex: 1, alignItems: 'flex-start', justifyContent: 'flex-end', padding: 8 }}>
          <Svg width={16} height={16} viewBox="0 0 24 24" fill="none"><Path d={ICONS.image} stroke="rgba(255,255,255,0.9)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
        </LinearGradient>
      )}
    </View>
  );
}
