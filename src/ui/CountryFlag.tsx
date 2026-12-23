import { router } from 'expo-router';
import React from 'react';
import { Image, Pressable, StyleSheet } from 'react-native';
import type { Currency } from '../core/types';
import { Icon, T } from './kit';
import { useTheme } from './theme';

const flags = {
  CN: require('../../assets/flags/CN.png'),
  JP: require('../../assets/flags/JP.png'),
  US: require('../../assets/flags/US.png'),
  SG: require('../../assets/flags/SG.png'),
  KR: require('../../assets/flags/KR.png'),
  VN: require('../../assets/flags/VN.png'),
};

export function CountryFlag({ country, width = 44 }: { country: Currency['countryCode']; width?: number }) {
  return <Image accessible={false} source={flags[country]} style={{ width, height: (width * 13) / 18, borderRadius: Math.max(4, Math.round(width * 0.14)) }} />;
}

export function CountryButton({ currency }: { currency: Currency }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`เปลี่ยนประเทศและสกุลเงิน ตอนนี้ ${currency.nameTh} ${currency.code}`}
      onPress={() => router.push('/country')}
      hitSlop={6}
      style={({ pressed }) => [styles.button, { opacity: pressed ? 0.65 : 1 }]}>
      <CountryFlag country={currency.countryCode} width={30} />
      <T w={700} size={17}>{currency.nameTh}</T>
      <Icon name="down" size={16} color={t.brand} stroke={2.6} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 44,
    paddingHorizontal: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
});
