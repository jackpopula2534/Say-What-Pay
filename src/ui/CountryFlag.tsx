import { router } from 'expo-router';
import React from 'react';
import { Image, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import type { Currency } from '../core/types';
import { T } from './kit';
import { useTheme } from './theme';

const flags = {
  CN: require('../../assets/flags/CN.png'),
  JP: require('../../assets/flags/JP.png'),
  US: require('../../assets/flags/US.png'),
  SG: require('../../assets/flags/SG.png'),
  VN: require('../../assets/flags/VN.png'),
};

export function CountryFlag({ country, width = 44 }: { country: Currency['countryCode']; width?: number }) {
  return <Image accessible={false} source={flags[country]} style={{ width, height: width * 13 / 18 }} />;
}

export function CountryButton({ currency }: { currency: Currency }) {
  const t = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const compact = width / fontScale < (currency.countryCode === 'US' ? 400 : 380);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`เปลี่ยนประเทศและสกุลเงิน ตอนนี้ ${currency.nameTh} ${currency.code}`}
      onPress={() => router.push('/country')}
      style={[styles.button, { backgroundColor: t.s1, borderColor: t.line }]}>
      <CountryFlag country={currency.countryCode} width={30} />
      <T w={600} size={14}>{compact ? currency.code : `${currency.nameTh} · ${currency.code}`}</T>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 44, paddingHorizontal: 12, borderRadius: 22, borderWidth: 1,
    flexDirection: 'row', alignItems: 'center', gap: 8,
  },
});
