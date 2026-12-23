import React from 'react';
import { Pressable, View } from 'react-native';
import { keypadPress } from '../core/keypad';
import { Icon, T } from './kit';
import { cardShadow, useTheme } from './theme';

const ROWS = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['.', '0', 'del']];

/** แป้นตัวเลขในแอป ปุ่มสูง 58 กดง่ายด้วยมือเดียว ไม่ต้องรอคีย์บอร์ดของระบบ */
export function Keypad({ value, onChange, decimals, keyHeight = 58 }: { value: string; onChange: (v: string) => void; decimals: number; keyHeight?: number }) {
  const t = useTheme();
  return (
    <View style={{ gap: 8 }}>
      {ROWS.map((row) => (
        <View key={row[0]} style={{ flexDirection: 'row', gap: 8 }}>
          {row.map((k) => {
            const off = k === '.' && decimals === 0;
            return (
              <Pressable
                key={k}
                accessibilityRole="button"
                accessibilityLabel={k === 'del' ? 'ลบ' : k === '.' ? 'จุดทศนิยม' : k}
                accessibilityState={{ disabled: off }}
                disabled={off}
                onPress={() => onChange(keypadPress(value, k, decimals))}
                onLongPress={k === 'del' ? () => onChange('') : undefined}
                style={({ pressed }) => [{ flex: 1, height: keyHeight, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: pressed ? t.brandT : t.s1, opacity: off ? 0.3 : 1 }, !t.dark && cardShadow]}>
                {k === 'del' ? <Icon name="del" size={26} /> : <T w={600} size={24}>{k}</T>}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}
