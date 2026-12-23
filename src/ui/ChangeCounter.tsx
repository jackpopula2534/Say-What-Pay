import React from 'react';
import { Pressable, View } from 'react-native';
import { fmt } from '../core/format';
import { wrongChangeSentence } from '../core/phrases';
import { CURRENCIES } from '../core/currencies';
import { changeDiff, changePiecesOf, totalOf } from '../core/planner';
import { speak } from '../core/tts';
import type { Counts, Currency } from '../core/types';
import { CashArt } from './CashArt';
import { Card, Icon, IconButton, T } from './kit';
import { useTheme } from './theme';

/** แถบเทียบยอด: นับได้ / ควรได้ พร้อมสถานะเป็นสี + ไอคอน + ข้อความ */
export function ChangeCompare({ pieces, expected, currency }: { pieces: Counts; expected: number; currency: Currency }) {
  const t = useTheme();
  const got = totalOf(pieces, currency);
  const { state, diff } = changeDiff(got, expected);
  const fg = state === 'exact' ? t.teal : state === 'none' ? t.ink2 : t.amber;
  const bg = state === 'exact' ? t.tealT : state === 'none' ? t.s2 : t.amberT;
  const label = state === 'exact' ? 'ครบพอดี' : state === 'none' ? 'ยังไม่ได้นับ' : state === 'short' ? `ขาด ${currency.code} ${fmt(diff, currency)}` : `เกิน ${currency.code} ${fmt(diff, currency)}`;
  const pct = expected > 0 ? Math.min(100, (got / expected) * 100) : got > 0 ? 100 : 0;
  return (
    <Card style={{ gap: 8, paddingVertical: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <View style={{ flexShrink: 1 }}>
          <T size={12} color={t.ink3}>นับได้ / ควรได้ ({currency.code})</T>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
            <T w={800} size={26} style={{ lineHeight: 34 }} accessibilityLabel={`นับได้ ${fmt(got, currency)}`}>{fmt(got, currency)}</T>
            <T w={600} size={16} color={t.ink3}>/ {fmt(expected, currency)}</T>
          </View>
        </View>
        <View accessibilityLiveRegion="polite" accessibilityLabel={`สถานะ ${label}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 30, paddingHorizontal: 12, borderRadius: 15, backgroundColor: bg }}>
          {state === 'exact' && <Icon name="check" size={15} color={fg} stroke={2.6} />}
          {(state === 'short' || state === 'over') && <Icon name="alert" size={15} color={fg} stroke={2.4} />}
          <T w={700} size={13} color={fg}>{label}</T>
        </View>
      </View>
      <View style={{ height: 8, borderRadius: 4, backgroundColor: t.s2, overflow: 'hidden' }}>
        <View style={{ width: `${pct}%`, height: '100%', borderRadius: 4, backgroundColor: fg }} />
      </View>
    </Card>
  );
}

/** ตารางธนบัตร/เหรียญ: แตะ = เพิ่ม 1 ปุ่ม − = ลด 1 */
export function ChangeGrid({ pieces, onChange, currency, columns = 3 }: { pieces: Counts; onChange: (next: Counts) => void; currency: Currency; columns?: number }) {
  const t = useTheme();
  const set = (id: string, n: number) => {
    const next = { ...pieces };
    if (n <= 0) delete next[id];
    else next[id] = Math.min(99, n);
    onChange(next);
  };
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -5, rowGap: 14, paddingTop: 8 }}>
      {currency.denominations.map((d) => {
        const n = pieces[d.id] ?? 0;
        const on = n > 0;
        return (
          <View key={d.id} style={{ width: `${100 / columns}%`, paddingHorizontal: 5 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`เพิ่ม ${d.name} ตอนนี้ ${n}`}
              onPress={() => set(d.id, n + 1)}
              style={({ pressed }) => ({ height: 88, borderRadius: 18, borderWidth: on ? 2 : 1, borderColor: on ? t.brand : t.line, backgroundColor: pressed ? t.s2 : on ? t.brandT : t.s1, alignItems: 'center', justifyContent: 'center', gap: 6 })}>
              <View style={{ height: 42, justifyContent: 'center' }}><CashArt denom={d} width={d.kind === 'note' ? 72 : 38} /></View>
              <T w={600} size={12} color={t.ink2} numberOfLines={1}>{d.short}</T>
            </Pressable>
            {on && (
              <>
                <View pointerEvents="none" style={{ position: 'absolute', top: -8, right: 0, minWidth: 30, height: 28, paddingHorizontal: 6, borderRadius: 14, borderWidth: 2, borderColor: t.s1, backgroundColor: t.brand, alignItems: 'center', justifyContent: 'center' }}>
                  <T w={800} size={14} color={t.onBrand}>×{n}</T>
                </View>
                <Pressable accessibilityRole="button" accessibilityLabel={`ลด ${d.name}`} onPress={() => set(d.id, n - 1)} hitSlop={10} style={{ position: 'absolute', top: -8, left: 0, width: 30, height: 30, borderRadius: 15, borderWidth: 1, borderColor: t.line, backgroundColor: t.s1, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="minus" size={14} stroke={3} />
                </Pressable>
              </>
            )}
          </View>
        );
      })}
    </View>
  );
}

/** ประโยคบอกผู้ขายว่าเงินทอนไม่ครบ พร้อมปุ่มอ่านออกเสียง */
export function WrongChangeCard({ expected, currency }: { expected: number; currency: Currency }) {
  const t = useTheme();
  const sentence = wrongChangeSentence(currency.speechLang, fmt(expected, currency));
  return (
    <Card flat style={{ backgroundColor: t.amberT, gap: 8 }}>
      <T w={700} size={13} color={t.amber}>ยื่นให้ผู้ขายดู หรือกดให้อ่านออกเสียง</T>
      <Card flat style={{ borderRadius: 16, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <T w={700} size={18} accessibilityLanguage={currency.speechLang}>{sentence}</T>
          <T size={13} color={t.ink2}>“เงินทอนไม่ถูกต้อง ควรเป็น {fmt(expected, currency)} {currency.unitTh}”</T>
        </View>
        <IconButton
          tint
          name="speaker"
          label="เล่นประโยคนี้ให้ผู้ขายฟัง"
          onPress={() => {
            speak(sentence, currency.speechLang, { rate: 0.85 });
          }}
        />
      </Card>
    </Card>
  );
}

/** ข้อความสั้น ๆ ของชุดเงิน เช่น "20 หยวน ×2 · 10 หยวน ×1" */
export function piecesText(pieces: Counts, currency: Currency): string {
  return currency.denominations.filter((d) => (pieces[d.id] ?? 0) > 0).map((d) => `${d.short} ×${pieces[d.id]}`).join(' · ');
}

/** การ์ดเตือนเงินทอนที่ยังไม่ได้รับ: ได้รับแล้ว (ไปนับแบงค์) / ไม่ได้รับ (ปิดรายการ) */
export function PendingChangeCard({ entry, more = 0, compact, onReceived, onNotReceived }: { compact?: boolean; entry: { id: string; currency: string; paid: number; amount: number; changeExpected: number; note?: string; place?: { name: string } }; more?: number; onReceived: () => void; onNotReceived: () => void }) {
  const t = useTheme();
  const cur = CURRENCIES[entry.currency];
  if (!cur) return null;
  const where = entry.place?.name || entry.note;
  if (compact) {
    // จอเตี้ย: แถวเดียว สูงเท่าการ์ดทริป เพื่อไม่ดันปุ่มไมค์ลงไปใต้แถบปุ่ม
    return (
      <View accessibilityRole="alert" style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 60, borderRadius: 20, borderWidth: 1, borderColor: t.amber, backgroundColor: t.amberT, paddingHorizontal: 12, paddingVertical: 6 }}>
        <View style={{ flex: 1 }}>
          <T w={700} size={14} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>รอทอน {cur.code} {fmt(entry.changeExpected, cur)}</T>
          {more > 0 && <T size={11} color={t.ink2} numberOfLines={1}>และอีก {more} รายการ</T>}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="ได้รับเงินทอนแล้ว ไปนับแบงค์ที่ได้รับ" onPress={onReceived} hitSlop={4} style={({ pressed }) => ({ height: 40, paddingHorizontal: 12, borderRadius: 14, backgroundColor: t.amber, opacity: pressed ? 0.85 : 1, justifyContent: 'center' })}>
          <T w={600} size={13} color={t.amberT}>ได้รับแล้ว</T>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="ไม่ได้รับเงินทอน ปิดรายการนี้" onPress={onNotReceived} hitSlop={4} style={({ pressed }) => ({ height: 40, paddingHorizontal: 10, borderRadius: 14, borderWidth: 1, borderColor: t.amber, backgroundColor: pressed ? t.s1 : 'transparent', justifyContent: 'center' })}>
          <T w={600} size={13} color={t.amber}>ไม่ได้รับ</T>
        </Pressable>
      </View>
    );
  }
  return (
    <View accessibilityRole="alert" style={{ borderRadius: 22, borderWidth: 1, borderColor: t.amber, backgroundColor: t.amberT, padding: 14, gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: t.s1, alignItems: 'center', justifyContent: 'center' }}><Icon name="clock" size={20} color={t.amber} /></View>
        <View style={{ flex: 1 }}>
          <T w={700} size={15}>รอเงินทอน {cur.code} {fmt(entry.changeExpected, cur)}</T>
          <T size={12} color={t.ink2} numberOfLines={1}>{where ? `${where} · ` : ''}จ่าย {fmt(entry.paid, cur)} ยอด {fmt(entry.amount, cur)}{more > 0 ? ` · และอีก ${more} รายการ` : ''}</T>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="ได้รับเงินทอนแล้ว ไปนับแบงค์ที่ได้รับ" onPress={onReceived} style={({ pressed }) => ({ flex: 1, height: 48, borderRadius: 16, backgroundColor: t.amber, opacity: pressed ? 0.85 : 1, alignItems: 'center', justifyContent: 'center' })}>
          <T w={600} size={15} color={t.amberT}>ได้รับแล้ว</T>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="ไม่ได้รับเงินทอน ปิดรายการนี้" onPress={onNotReceived} style={({ pressed }) => ({ flex: 1, height: 48, borderRadius: 16, borderWidth: 1, borderColor: t.amber, backgroundColor: pressed ? t.s1 : 'transparent', alignItems: 'center', justifyContent: 'center' })}>
          <T w={600} size={15} color={t.amber}>ไม่ได้รับ</T>
        </Pressable>
      </View>
    </View>
  );
}

/** สรุปว่ากระเป๋าเปลี่ยนใบไหนบ้างจากรายการนี้ (จ่ายออก − / ทอนเข้า +) พร้อมปุ่มแก้เงินทอน */
export function WalletDeltaCard({ entry, onEdit }: { entry: { currency: string; changeExpected: number; changeReceived: number; paidPieces?: Counts; changePieces?: Counts; changePending?: boolean }; onEdit?: () => void }) {
  const t = useTheme();
  const cur = CURRENCIES[entry.currency];
  if (!cur) return null;
  const paid = entry.paidPieces ?? {};
  const change = changePiecesOf(entry, cur);
  const rows = cur.denominations.map((d) => ({ d, n: (change[d.id] ?? 0) - (paid[d.id] ?? 0) })).filter((r) => r.n !== 0);
  const off = !entry.changePending && entry.changeReceived !== entry.changeExpected;
  if (rows.length === 0 && !onEdit) return null;
  return (
    <Card style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <View style={{ flex: 1 }}>
          <T w={700} size={15}>กระเป๋าเงินอัปเดตแล้ว</T>
          <T size={12} color={t.ink3}>{entry.changePieces ? 'เงินทอนตามแบงค์ที่นับจริง' : entry.changeExpected > 0 ? 'เงินทอนเป็นชุดที่แอปประมาณ' : 'จ่ายพอดี ไม่มีเงินทอน'}</T>
        </View>
        {onEdit && (
          <Pressable accessibilityRole="button" accessibilityLabel="แก้เงินทอนที่ได้รับ" onPress={onEdit} hitSlop={6} style={({ pressed }) => ({ height: 40, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, borderColor: t.line, backgroundColor: pressed ? t.s2 : t.s1, justifyContent: 'center' })}>
            <T w={600} size={13} color={t.brand}>แก้เงินทอน</T>
          </Pressable>
        )}
      </View>
      {rows.length > 0 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 6 }}>
          {rows.map(({ d, n }) => (
            <View key={d.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 36 }} accessible accessibilityLabel={`${d.name} ${n > 0 ? 'เพิ่ม' : 'ลด'} ${Math.abs(n)}`}>
              <CashArt denom={d} width={d.kind === 'note' ? 52 : 28} />
              <T w={800} size={15} color={n > 0 ? t.teal : t.red}>{n > 0 ? '+' : '−'}{Math.abs(n)}</T>
            </View>
          ))}
        </View>
      )}
      {off && <T size={13} color={t.amber}>เงินทอนที่ได้รับต่างจากที่ควรได้ {cur.code} {fmt(Math.abs(entry.changeReceived - entry.changeExpected), cur)} กระเป๋าถูกปรับตามจำนวนที่ได้รับจริง</T>}
    </Card>
  );
}
