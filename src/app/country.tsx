import { router } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { CURRENCY_LIST } from '../core/currencies';
import { fmt } from '../core/format';
import { useStore } from '../state/store';
import { CountryFlag } from '../ui/CountryFlag';
import { Card, Icon, Screen, T, Grid } from '../ui/kit';
import { cardShadow, useLayout, useTheme } from '../ui/theme';

export default function Country() {
  const t = useTheme();
  const { currency, setCurrency } = useStore();
  const { wide, gutter } = useLayout();
  return (
    <Screen title="ประเทศและสกุลเงิน" titleIcon="pin" maxWidth={920}>
      <ScrollView contentContainerStyle={[styles.wrap, wide && { paddingHorizontal: gutter }]}>
        <T size={14} color={t.ink2}>แต่ละสกุลเงินมีกระเป๋าเงินสดและอัตราแลกเปลี่ยนแยกกัน</T>
        <View accessibilityRole="radiogroup">
          <Grid columns={wide ? 2 : 1} gap={wide ? 14 : 10}>
          {CURRENCY_LIST.map((c) => {
            const on = c.code === currency.code;
            return (
              <Pressable
                key={c.code}
                accessibilityRole="radio" aria-checked={on}
                accessibilityState={{ checked: on }}
                onPress={() => {
                  setCurrency(c.code);
                  router.back();
                }}
                style={[styles.row, { backgroundColor: t.s1, borderColor: on ? t.brand : 'transparent' }, !t.dark && cardShadow]}>
                <CountryFlag country={c.countryCode} width={wide ? 56 : 44} />
                <View style={{ flex: 1 }}>
                  <T w={600} size={16}>{c.nameTh} · {c.unitTh} ({c.code})</T>
                  <T size={13} color={t.ink3}>
                    {c.languageTh} · {c.canListen ? 'ฟังราคาด้วยเสียงได้' : 'พิมพ์ยอดเอง'}
                  </T>
                  <T size={13} color={t.ink3}>ธนบัตรใหญ่สุด {fmt(c.denominations[0].value, c)} {c.unitTh}</T>
                </View>
                {on && <Icon name="check" size={22} color={t.brand} stroke={2.6} />}
              </Pressable>
            );
          })}
          </Grid>
        </View>
        <Card flat style={{ backgroundColor: t.s2 }}>
          <T size={13} color={t.ink2}>ตอนนี้มีชุดภาพเงิน {CURRENCY_LIST.length} ประเทศ ประเทศอื่นและการแนะนำตามตำแหน่งจะเพิ่มในรอบถัดไป</T>
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 20, paddingTop: 4, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 18, borderWidth: 2 },
});
