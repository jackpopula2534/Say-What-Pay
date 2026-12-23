import { router } from 'expo-router';
import React from 'react';
import { Pressable, View } from 'react-native';
import { CATEGORY_LABEL } from '../core/categories';
import { CURRENCIES } from '../core/currencies';
import { fmt, fmtThb } from '../core/format';
import { entryTitle } from '../core/tags';
import type { HistoryEntry } from '../core/types';
import { useStore } from '../state/store';
import { CAT_ICON, catTone } from './category';
import { ReadTag } from './details';
import { Icon, T } from './kit';
import { useTheme } from './theme';

/** แถวรายจ่ายหนึ่งรายการ แตะเพื่อเปิดรายละเอียด — ใช้ในแท็บทริปทั้งภาพรวมและรายการ */
export function EntryRow({ item, tags = true, last }: { item: HistoryEntry; tags?: boolean; last?: boolean }) {
  const t = useTheme();
  const { currency } = useStore();
  const cur = CURRENCIES[item.currency] ?? currency;
  const d = new Date(item.at);
  const [fg, bg] = catTone(t)[item.category];
  const title = entryTitle(item, CATEGORY_LABEL[item.category]);
  const files = item.attachments?.length ?? 0;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${title} ${item.currency} ${fmt(item.amount, cur)} แตะเพื่อดูรายละเอียด`} onPress={() => router.push({ pathname: '/entry', params: { id: item.id } })} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 12, minHeight: 64, borderBottomWidth: last ? 0 : 1, borderRadius: 4, borderBottomColor: t.line, backgroundColor: pressed ? t.s2 : 'transparent' })}>
      <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={CAT_ICON[item.category]} size={20} color={fg} />
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <T w={600} size={15} numberOfLines={1}>{title}</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 8, rowGap: 2 }}>
          <T size={12} color={t.ink3}>{d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })} {d.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}{title !== CATEGORY_LABEL[item.category] ? ` · ${CATEGORY_LABEL[item.category]}` : ''}</T>
          {item.place && title !== item.place.name && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2, flexShrink: 1 }}><Icon name="pin" size={12} color={t.ink3} /><T size={12} color={t.ink3} numberOfLines={1}>{item.place.name}</T></View>
          )}
          {files > 0 && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}><Icon name="clip" size={12} color={t.ink3} /><T size={12} color={t.ink3}>{files}</T></View>}
        </View>
        {tags && (item.tags?.length ?? 0) > 0 && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2 }}>
            {item.tags?.map((x) => <ReadTag key={x} label={x} />)}
          </View>
        )}
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <T w={700} size={15}>{item.currency} {fmt(item.amount, cur)}</T>
        <T size={12} color={t.ink3}>THB {fmtThb(item.amount, cur, item.rate)}</T>
      </View>
    </Pressable>
  );
}
