import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Image, Text, View } from 'react-native';
import { banknotes } from '../../assets/notes';
import type { Denomination } from '../core/types';

/** ภาพตัวอย่างสำหรับจดจำมูลค่า ซ้อนสูงสุด 3 ชั้น จำนวนจริงแสดงด้วยข้อความ */
export function CashArt({ denom, width, count = 1 }: { denom: Denomination; width: number; count?: number }) {
  const label = `${denom.name} ${denom.hint}${count > 1 ? ` จำนวน ${count}` : ''}`;
  const layers = Math.min(Math.max(Math.floor(count), 1), 3);
  const offsets = Array.from({ length: layers }, (_, i) => layers - 1 - i);

  if (denom.kind === 'note') {
    const height = Math.round(width * 5 / 9);
    const step = Math.max(3, Math.round(width * 0.03));
    const extra = (layers - 1) * step;
    return (
      <View accessible accessibilityRole="image" accessibilityLabel={label} style={{ width: width + extra, height: height + extra }}>
        {offsets.map((i) => (
          <Image
            key={i}
            accessible={false}
            source={banknotes[denom.artwork]}
            resizeMethod="resize"
            resizeMode="contain"
            style={{ position: 'absolute', width, height, left: i * step, top: i * step }}
          />
        ))}
      </View>
    );
  }

  const step = Math.max(2, Math.round(width * 0.05));
  const depth = Math.max(3, Math.round(width * 0.06));
  const size = width + (layers - 1) * step;
  const coin = {
    width, height: width, borderRadius: width / 2,
    transform: [{ perspective: 800 }, { rotateX: '22deg' }],
  };
  const rim = denom.colors[2];
  const fontScale = denom.label.length > 2 ? 0.26 : 0.38;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={{ width: size, height: size + depth }}>
      {offsets.map((i) => (
        <View key={i} style={[coin, { position: 'absolute', left: i * step, top: i ? i * step : depth, backgroundColor: rim }]} />
      ))}
      <View style={[coin, { overflow: 'hidden' }]}>
        <LinearGradient colors={denom.colors} locations={[0, 0.58, 1]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ position: 'absolute', width, height: width }} />
        <View style={{ position: 'absolute', left: width * 0.08, top: width * 0.08, right: width * 0.08, bottom: width * 0.08, borderRadius: width / 2, borderWidth: 1, borderColor: 'rgba(0,0,0,0.12)' }} />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontFamily: 'Prompt_800ExtraBold', color: denom.ink, fontSize: Math.max(10, width * fontScale), lineHeight: Math.max(12, width * (fontScale + 0.04)) }}>{denom.label}</Text>
          <Text style={{ fontFamily: 'Prompt_700Bold', color: denom.ink, fontSize: Math.max(7, width * 0.14), lineHeight: Math.max(9, width * 0.17) }}>{denom.unitLabel}</Text>
        </View>
      </View>
    </View>
  );
}
