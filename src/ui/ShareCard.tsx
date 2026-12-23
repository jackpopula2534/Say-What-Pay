import { LinearGradient } from 'expo-linear-gradient';
import React, { createContext, useContext, useMemo, useState } from 'react';
import { Image, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { fmtBaht } from '../core/format';
import { FontId, fontFamily, Weight } from '../core/shareFonts';
import { HOLIDAY_MAP, HolidayProps } from './HolidayCards';
import { C, CARD_W, CardPart, FontCtx, MixCtx, PartCtx, Photo, PhotoSpec, Ratio, RATIO_H, ShareData, X } from './shareKit';
import { StickerLayer } from './Stickers';
import { HolidayId, isHolidayId, Sticker } from '../core/holiday';

export { CARD_W, newPhoto, Photo, RATIO_H } from './shareKit';
export type { CardPart, PhotoSpec, Ratio, ShareData } from './shareKit';

/** props ที่ทำให้แตะส่วนสรุปในรูปตัวอย่างแล้วไปแท็บสรุป */
function useSummaryTap() {
  const onPart = useContext(PartCtx);
  return onPart ? { onStartShouldSetResponder: () => true, onResponderRelease: () => onPart({ kind: 'summary' }) } : {};
}


export type TemplateId = HolidayId | 'postcard' | 'glass' | 'pass' | 'night' | 'teen' | 'classy' | 'modern' | 'nature' | 'polaroid' | 'mosaic' | 'film' | 'arch';
export const TEMPLATES: { id: TemplateId; name: string; slots: number; font: FontId; holiday?: boolean }[] = [
  { id: 'evergreen', name: 'เอเวอร์กรีน', slots: 1, font: 'trirong', holiday: true },
  { id: 'snowcards', name: 'การ์ดหิมะ', slots: 2, font: 'trirong', holiday: true },
  { id: 'gift', name: 'ของขวัญ', slots: 1, font: 'trirong', holiday: true },
  { id: 'countdown', name: 'เคานต์ดาวน์', slots: 3, font: 'trirong', holiday: true },
  { id: 'neon', name: 'นีออน', slots: 1, font: 'trirong', holiday: true },
  { id: 'memories', name: 'ความทรงจำ', slots: 4, font: 'trirong', holiday: true },
  { id: 'postcard', name: 'โปสต์การ์ด', slots: 1, font: 'prompt' },
  { id: 'glass', name: 'กลาส', slots: 1, font: 'prompt' },
  { id: 'pass', name: 'บัตรโดยสาร', slots: 1, font: 'prompt' },
  { id: 'night', name: 'ไนต์โกลด์', slots: 1, font: 'prompt' },
  { id: 'teen', name: 'วัยรุ่น', slots: 1, font: 'mali' },
  { id: 'classy', name: 'มีคลาส', slots: 1, font: 'trirong' },
  { id: 'modern', name: 'เท่ทันสมัย', slots: 1, font: 'chakra' },
  { id: 'nature', name: 'ธรรมชาติ', slots: 1, font: 'charm' },
  { id: 'polaroid', name: 'โพลารอยด์', slots: 3, font: 'prompt' },
  { id: 'mosaic', name: 'โมเสก', slots: 3, font: 'prompt' },
  { id: 'film', name: 'ฟิล์ม', slots: 4, font: 'prompt' },
  { id: 'arch', name: 'ซุ้มโค้ง', slots: 3, font: 'prompt' },
];
/** ตัวเลือกของแม่แบบกลาส */
export interface GlassOptions {
  tone: 'light' | 'dark';
  /** ความทึบของกระจก 0 = ใส, 1 = กลาง, 2 = ทึบ */
  level: 0 | 1 | 2;
  pos: 'bottom' | 'center';
}
export const DEFAULT_GLASS: GlassOptions = { tone: 'light', level: 1, pos: 'bottom' };



/** วิธีแสดงสัดส่วนหมวดในการ์ด */
export type SummaryStyle = 'bar' | 'list' | 'bubble' | 'none';
export const SUMMARY_STYLES: { id: SummaryStyle; name: string }[] = [{ id: 'bar', name: 'แถบสี' }, { id: 'list', name: 'รายการ' }, { id: 'bubble', name: 'ฟอง' }, { id: 'none', name: 'ไม่แสดง' }];
/** แม่แบบที่เลือกวิธีแสดงสรุปได้ (แม่แบบอื่นมีรูปแบบสรุปของตัวเอง) */
export const SUMMARY_TEMPLATES: TemplateId[] = ['postcard', 'glass', 'polaroid', 'mosaic'];
const SummaryCtx = createContext<SummaryStyle>('bar');
/** หมวดที่แม่แบบแสดงในรูปแบบของตัวเอง — ว่างเมื่อเลือก "ไม่แสดง" หรือเมื่อสรุปย้ายไปอยู่ส่วนท้ายรูปแล้ว (ไม่ให้ซ้ำ) */
function useOwnCats(d: ShareData) {
  return useContext(SummaryCtx) === 'none' ? [] : d.cats;
}


function SegBar({ d, h = 8 }: { d: ShareData; h?: number }) {
  const tap = useSummaryTap();
  return (
    <View {...tap} style={{ flexDirection: 'row', gap: 2, height: h, borderRadius: h / 2, overflow: 'hidden' }}>
      {d.cats.map((c) => <View key={c.label} style={{ flex: Math.max(c.share, 0.01), backgroundColor: c.color }} />)}
    </View>
  );
}
/** สีสว่างพอที่ต้องใช้ตัวอักษรเข้ม */
function isLight(hex: string): boolean {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255 > 0.6;
}
const pct = (x: number) => `${Math.round(x * 100)}%`;
function Legend({ d, c: color = C.ink2 }: { d: ShareData; c?: string }) {
  const tap = useSummaryTap();
  return (
    <View {...tap} style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 10, rowGap: 2 }}>
      {d.cats.slice(0, 5).map((c) => (
        <View key={c.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
          <View style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: c.color }} />
          <X s={11} c={color}>{c.label} {pct(c.share)}</X>
        </View>
      ))}
    </View>
  );
}
/** สัดส่วนหมวดตามวิธีแสดงที่ผู้ใช้เลือก — compact = การ์ดเตี้ย ใช้แถบสีแทนแบบที่กินที่ */
function CatSummary({ d, fg = C.ink, sub = C.ink2, compact, barH = 8 }: { d: ShareData; fg?: string; sub?: string; compact?: boolean; barH?: number }) {
  const style = useContext(SummaryCtx);
  if (style === 'none' || d.cats.length === 0) return null;
  if (style === 'list' && !compact) {
    return (
      <View style={{ gap: 3 }}>
        {d.cats.slice(0, 5).map((c) => (
          <View key={c.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: c.color }} />
            <X s={12} c={fg} lines={1} style={{ flex: 1 }}>{c.label}</X>
            <X w={600} s={12} c={sub}>{d.showAmount ? `THB ${fmtBaht(c.thb)} · ${pct(c.share)}` : pct(c.share)}</X>
          </View>
        ))}
      </View>
    );
  }
  if (style === 'bubble' && !compact) {
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        {d.cats.slice(0, 4).map((c) => {
          const z = Math.round(40 + Math.min(0.5, c.share) * 52);
          const lightBubble = isLight(c.color);
          return (
            <View key={c.label} style={{ alignItems: 'center', gap: 2, flexShrink: 1 }}>
              <View style={{ width: z, height: z, borderRadius: z / 2, backgroundColor: c.color, alignItems: 'center', justifyContent: 'center' }}>
                <X w={700} s={Math.max(11, z / 3.6)} c={lightBubble ? C.ink : C.white}>{pct(c.share)}</X>
              </View>
              <X s={10} c={sub} lines={1}>{c.label}</X>
            </View>
          );
        })}
      </View>
    );
  }
  return (
    <View style={{ gap: 6 }}>
      <SegBar d={d} h={barH} />
      <Legend d={d} c={sub} />
    </View>
  );
}

function WM({ c = C.ink, sub = C.ink3 }: { c?: string; sub?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
      <X w={800} s={13} c={c}>Say What Pay</X>
      <X s={10} c={sub} lines={1} style={{ flexShrink: 1 }}>สรุปค่าใช้จ่ายเงินสดระหว่างเดินทาง</X>
    </View>
  );
}
const totalText = (d: ShareData) => (d.showAmount ? `THB ${fmtBaht(d.totalThb)}` : `${d.days} วัน`);
const subText = (d: ShareData) => (d.showAmount ? `${d.days} วัน · ${d.count} รายการ` : `${d.count} รายการ · จ่ายเงินสด`);
const avg = (d: ShareData) => `THB ${Math.round(d.totalThb / Math.max(1, d.days)).toLocaleString('en-US')}`;
function Dashes({ color = C.line }: { color?: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 4, overflow: 'hidden', height: 2 }}>
      {Array.from({ length: 40 }, (_, i) => <View key={i} style={{ width: 6, height: 2, backgroundColor: color }} />)}
    </View>
  );
}

/** ส่วนข้อมูลด้านล่างของแม่แบบพื้นสว่าง */
function InfoBlock({ d, h, label }: { d: ShareData; h: number; label: string }) {
  const tall = h >= 560;
  return (
    <View style={{ paddingHorizontal: 24, paddingTop: tall ? 18 : 12, paddingBottom: tall ? 18 : 12, gap: tall ? 10 : 6 }}>
      <View>
        <X w={700} s={11} c={C.amber} ls={2.4} lines={1}>{label}</X>
        <X tap="summary" w={800} s={tall ? 40 : 30} lines={1} style={{ lineHeight: tall ? 50 : 38 }}>{totalText(d)}</X>
        <X s={12} c={C.ink2} lines={1}>{d.tripName} · {subText(d)}{d.showAmount && d.localLine ? ` · ${d.localLine}` : ''}</X>
      </View>
      <CatSummary d={d} compact={!tall} />
      {tall && <View style={{ height: 6 }} />}
      <WM />
    </View>
  );
}

type TP = { d: ShareData; photos: (PhotoSpec | undefined)[]; h: number; glass: GlassOptions };

function Postcard({ d, photos, h }: TP) {
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ flex: 1, minHeight: 0 }}>
        <Photo photo={photos[0]} style={{ flex: 1 }} />
        <LinearGradient colors={['rgba(15,18,41,0)', 'rgba(15,18,41,0.55)']} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 24, paddingBottom: 16, paddingTop: 40 }}>
          <X w={600} s={11} c={C.white} ls={3}>{d.dateLabel.toUpperCase()}</X>
          <X t w={800} s={h >= 560 ? 36 : 28} c={C.white} ls={4} lines={1}>{d.title.toUpperCase()}</X>
          <View style={{ width: 44, height: 3, backgroundColor: C.gold, marginTop: 6 }} />
        </LinearGradient>
      </View>
      <InfoBlock d={d} h={h} label="TRIP TOTAL" />
    </View>
  );
}

function Pass({ d, photos, h }: TP) {
  const tall = h >= 560;
  const field = (l: string, v: string) => (
    <View style={{ flexShrink: 1 }}>
      <X w={600} s={10} c={C.ink3} ls={1.6}>{l}</X>
      <X w={700} s={15} lines={1}>{v}</X>
    </View>
  );
  return (
    <LinearGradient colors={['#5A6BF0', '#3B4FD8', '#2F3FB8']} style={{ flex: 1, padding: tall ? 22 : 16, gap: tall ? 14 : 10 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <X w={700} s={11} c={C.white} ls={3.3}>TRIP PASS</X>
        <X w={800} s={13} c={C.white}>Say What Pay</X>
      </View>
      <View style={{ flex: 1, backgroundColor: C.white, borderRadius: 22, overflow: 'hidden' }}>
        <View style={{ flex: 1, minHeight: 0, padding: 18, paddingBottom: 14, gap: 10 }}>
          <View>
            <X w={600} s={10} c={C.ink3} ls={1.6}>DESTINATION</X>
            <X t w={800} s={tall ? 28 : 22} lines={1}>{d.title}</X>
          </View>
          <X w={700} s={14} c={C.ink2} lines={1}>{d.dateLabel} · {d.days} วัน</X>
          <Photo photo={photos[0]} style={{ flex: 1, minHeight: 40, borderRadius: 16 }} />
        </View>
        <Dashes />
        <View style={{ padding: 18, paddingTop: 14, gap: 10 }}>
          <View>
            <X w={600} s={10} c={C.ink3} ls={1.6}>{d.showAmount ? 'TOTAL SPENT' : 'TRIP LENGTH'}</X>
            <X tap="summary" w={800} s={tall ? 34 : 26} lines={1}>{totalText(d)}</X>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
            {field('DAYS', String(d.days))}
            {field('PAYMENTS', String(d.count))}
            {d.showAmount && field('PER DAY', avg(d))}
            {field('TOP', d.cats[0]?.label ?? '—')}
          </View>
          {tall && (
            <View style={{ flexDirection: 'row', height: 30, gap: 3, overflow: 'hidden', marginTop: 4 }}>
              {Array.from({ length: 60 }, (_, i) => <View key={i} style={{ width: [2, 4, 1, 3][i % 4], height: 30, backgroundColor: C.ink }} />)}
            </View>
          )}
        </View>
      </View>
    </LinearGradient>
  );
}

function CatRows({ d, max = 3 }: { d: ShareData; max?: number }) {
  const cats = useOwnCats(d);
  if (cats.length === 0) return null;
  return (
    <View style={{ alignSelf: 'stretch', gap: 8 }}>
      {d.cats.slice(0, max).map((c) => (
        <View key={c.label} style={{ gap: 4 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <X s={12} c={C.white}>{c.label}</X>
            <X s={12} c={C.dim}>{d.showAmount ? `THB ${fmtBaht(c.thb)}` : pct(c.share)}</X>
          </View>
          <View style={{ height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.16)' }}>
            <View style={{ width: `${Math.max(2, c.share * 100)}%`, height: 3, borderRadius: 2, backgroundColor: C.gold }} />
          </View>
        </View>
      ))}
    </View>
  );
}

function Night({ d, photos, h }: TP) {
  const tall = h >= 560;
  const circle = Math.max(84, Math.min(156, h * 0.24));
  return (
    <View style={{ flex: 1, backgroundColor: C.night, paddingHorizontal: 28, paddingTop: tall ? 26 : 16, paddingBottom: tall ? 20 : 14, alignItems: 'center', gap: tall ? 12 : 6 }}>
      <X w={600} s={10} c={C.gold} ls={3.4}>TRAVEL JOURNAL</X>
      <View style={{ width: circle, height: circle, borderRadius: circle / 2, padding: 4, borderWidth: 1, borderColor: C.gold }}>
        <Photo photo={photos[0]} style={{ flex: 1, borderRadius: circle / 2 }} />
      </View>
      <View style={{ alignItems: 'center', alignSelf: 'stretch' }}>
        <X t w={500} s={tall ? 28 : 22} c={C.white} ls={5} lines={1}>{d.title.toUpperCase()}</X>
        <X s={12} c={C.dim} lines={1}>{d.tripName} · {d.dateLabel}</X>
      </View>
      <View style={{ width: 36, height: 1, backgroundColor: C.gold }} />
      <View style={{ alignItems: 'center', alignSelf: 'stretch' }}>
        <X w={600} s={10} c={C.dim} ls={2.6}>{d.showAmount ? 'TOTAL SPENT' : 'TRIP LENGTH'}</X>
        <X tap="summary" w={700} s={tall ? 40 : 30} c={C.gold} lines={1}>{totalText(d)}</X>
        <X s={12} c={C.dim}>{subText(d)}</X>
      </View>
      {tall && <CatRows d={d} />}
      <View style={{ flex: 1 }} />
      <View style={{ alignSelf: 'stretch' }}><WM c={C.white} sub={C.dim} /></View>
    </View>
  );
}

function TitleRow({ d }: { d: ShareData }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10 }}>
      <View style={{ flexShrink: 1 }}>
        <X w={700} s={11} c={C.amber} ls={2.4} lines={1}>{d.dateLabel.toUpperCase()}</X>
        <X t w={800} s={28} ls={2.5} lines={1}>{d.title.toUpperCase()}</X>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <X s={11} c={C.ink2}>{d.showAmount ? 'ใช้ไปทั้งหมด' : 'ระยะเวลา'}</X>
        <X tap="summary" w={800} s={18} lines={1}>{totalText(d)}</X>
      </View>
    </View>
  );
}

function Polaroid({ d, photos, h }: TP) {
  const [area, setArea] = useState({ w: CARD_W, h: 410 });
  const s = Math.min(1, area.h / 410, area.w / 360);
  const dx = (area.w - 360 * s) / 2;
  const item = (i: number, w: number, l: number, top: number, rot: number) => (
    <View key={i} style={{ position: 'absolute', left: dx + l * s, top: top * s, width: w * s, backgroundColor: C.white, padding: 10 * s, paddingBottom: 8 * s, transform: [{ rotate: `${rot}deg` }], shadowColor: '#161A3A', shadowOpacity: 0.22, shadowRadius: 10, shadowOffset: { width: 0, height: 8 }, elevation: 6 }}>
      <Photo photo={photos[i]} index={i} style={{ height: (w - 20) * s }} />
      <X w={500} s={Math.max(8, 12 * s)} c={C.ink2} lines={1} style={{ textAlign: 'center', paddingTop: 6 * s, minHeight: 20 * s }}>{photos[i]?.caption || ' '}</X>
    </View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      <View style={{ flex: 1, minHeight: 0 }} onLayout={(e) => setArea({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
        {item(1, 170, 22, 34, -7)}
        {item(2, 160, 178, 70, 6)}
        {item(0, 190, 84, 170, -2)}
        <View style={{ position: 'absolute', left: dx + 150 * s, top: 22 * s, width: 64 * s, height: 20 * s, backgroundColor: 'rgba(242,181,58,0.75)', transform: [{ rotate: '-4deg' }] }} />
      </View>
      <View style={{ paddingHorizontal: 24, paddingBottom: h >= 560 ? 18 : 12, paddingTop: 6, gap: 8 }}>
        <TitleRow d={d} />
        <CatSummary d={d} compact={h < 560} barH={6} />
        {h >= 560 && <View style={{ height: 8 }} />}
        <WM />
      </View>
    </View>
  );
}

function Mosaic({ d, photos, h }: TP) {
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ flex: 1, minHeight: 0, flexDirection: 'row', gap: 4 }}>
        <Photo photo={photos[0]} index={0} style={{ flex: 2 }} />
        <View style={{ flex: 1, gap: 4 }}>
          <Photo photo={photos[1]} index={1} style={{ flex: 1 }} />
          <Photo photo={photos[2]} index={2} style={{ flex: 1 }} />
        </View>
      </View>
      <InfoBlock d={d} h={h} label={`${d.title.toUpperCase()} · ${d.dateLabel.toUpperCase()}`} />
    </View>
  );
}

function Film({ d, photos, h }: TP) {
  const tall = h >= 560;
  const holes = (
    <View style={{ width: 12, gap: 8, paddingVertical: 8, overflow: 'hidden' }}>
      {Array.from({ length: 40 }, (_, i) => <View key={i} style={{ width: 12, height: 10, borderRadius: 2, backgroundColor: C.bg }} />)}
    </View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: C.night, flexDirection: 'row' }}>
      <View style={{ width: 176, backgroundColor: '#05060F', flexDirection: 'row', gap: 6, paddingHorizontal: 6 }}>
        {holes}
        <View style={{ flex: 1, gap: 8, paddingVertical: 14 }}>
          {[0, 1, 2, 3].map((i) => <Photo key={i} photo={photos[i]} index={i} style={{ flex: 1, borderRadius: 4 }} />)}
        </View>
        {holes}
      </View>
      <View style={{ flex: 1, paddingHorizontal: 18, paddingTop: tall ? 26 : 16, paddingBottom: tall ? 20 : 14, gap: tall ? 12 : 6 }}>
        <X w={600} s={10} c={C.gold} ls={3}>TRAVEL FILM</X>
        <View>
          <X t w={500} s={tall ? 24 : 20} c={C.white} ls={3} lines={2}>{d.title.toUpperCase()}</X>
          <X s={12} c={C.dim} lines={1}>{d.dateLabel} · {d.days} วัน</X>
        </View>
        <View style={{ width: 32, height: 1, backgroundColor: C.gold }} />
        <View>
          <X w={600} s={10} c={C.dim} ls={2}>{d.showAmount ? 'TOTAL · THB' : 'TRIP LENGTH'}</X>
          <X w={700} s={tall ? 28 : 24} c={C.gold} lines={1}>{d.showAmount ? fmtBaht(d.totalThb) : `${d.days} วัน`}</X>
          <X s={12} c={C.dim}>{d.count} รายการ</X>
        </View>
        {tall && <CatRows d={{ ...d, showAmount: false }} />}
        <View style={{ flex: 1 }} />
        <X w={800} s={13} c={C.white}>Say What Pay</X>
      </View>
    </View>
  );
}

function Arch({ d, photos, h }: TP) {
  const tall = h >= 560;
  const arch = (i: number, height: `${number}%`) => (
    <View style={{ flex: 1, height, padding: 4, borderWidth: 1, borderColor: C.gold, borderTopLeftRadius: 60, borderTopRightRadius: 60, borderBottomLeftRadius: 10, borderBottomRightRadius: 10 }}>
      <Photo photo={photos[i]} index={i} style={{ flex: 1, borderTopLeftRadius: 56, borderTopRightRadius: 56, borderBottomLeftRadius: 6, borderBottomRightRadius: 6 }} />
    </View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingHorizontal: 24, paddingTop: tall ? 28 : 16, paddingBottom: tall ? 18 : 12, alignItems: 'center', gap: tall ? 14 : 8 }}>
      <View style={{ alignItems: 'center', alignSelf: 'stretch' }}>
        <X w={700} s={10} c={C.amber} ls={3} lines={1}>{d.dateLabel.toUpperCase()}</X>
        <X t w={500} s={tall ? 30 : 24} ls={5} lines={1}>{d.title.toUpperCase()}</X>
      </View>
      <View style={{ flex: 1, minHeight: 0, alignSelf: 'stretch', flexDirection: 'row', alignItems: 'flex-end', gap: 10 }}>
        {arch(1, '82%')}
        {arch(0, '100%')}
        {arch(2, '82%')}
      </View>
      <View style={{ width: 36, height: 1, backgroundColor: C.gold }} />
      <View style={{ alignItems: 'center', alignSelf: 'stretch' }}>
        <X w={600} s={10} c={C.ink3} ls={2.4}>{d.showAmount ? 'TOTAL SPENT' : 'TRIP LENGTH'}</X>
        <X tap="summary" w={800} s={tall ? 32 : 26} lines={1}>{totalText(d)}</X>
        <X s={12} c={C.ink2} lines={1}>{subText(d)}{d.showAmount ? ` · เฉลี่ยวันละ ${avg(d)}` : ''}</X>
      </View>
      <View style={{ alignSelf: 'stretch' }}><WM /></View>
    </View>
  );
}

const GLASS_OPACITY = { light: [0.24, 0.46, 0.68], dark: [0.26, 0.42, 0.62] } as const;

/** กลาส: รูปเต็มการ์ด + แผ่นกระจกฝ้า (เบลอสำเนาของรูปเดียวกัน จึงติดมาตอนจับภาพ) + เม็ดยอดรวมสีทึบ */
function Glass({ d, photos, h, glass }: TP) {
  const [y, setY] = useState(0);
  const light = glass.tone === 'light';
  const tall = h >= 560;
  const fg = light ? C.ink : C.white;
  const sub = light ? '#2B2F52' : 'rgba(255,255,255,0.82)';
  const edge = light ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.22)';
  const tint = light ? `rgba(255,255,255,${GLASS_OPACITY.light[glass.level]})` : `rgba(15,18,41,${GLASS_OPACITY.dark[glass.level]})`;
  const pillFg = light ? C.ink : C.gold;
  const pillSub = light ? C.ink3 : C.dim;
  const panel = (
    <View onLayout={(e) => setY(e.nativeEvent.layout.y)} style={{ marginHorizontal: 16, borderRadius: 28, overflow: 'hidden', borderWidth: 1, borderColor: edge }}>
      <View style={{ position: 'absolute', left: -17, top: -y - 1, width: CARD_W, height: h }}>
        <Photo photo={photos[0]} blur={24} style={{ flex: 1 }} />
      </View>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: tint }]} />
      <View style={{ padding: tall ? 20 : 14, gap: tall ? 12 : 8 }}>
        <View>
          <X w={700} s={11} c={sub} ls={2.8} lines={1}>{d.dateLabel.toUpperCase()}</X>
          <X t w={800} s={tall ? 32 : 24} c={fg} ls={3.5} lines={1}>{d.title.toUpperCase()}</X>
          <X s={12} c={sub} lines={1}>{d.tripName} · {subText(d)}</X>
        </View>
        <View style={{ backgroundColor: light ? C.white : C.night, borderRadius: 20, paddingVertical: 12, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <View style={{ flexShrink: 1 }}>
            <X w={700} s={10} c={pillSub} ls={2}>{d.showAmount ? 'TOTAL SPENT' : 'TRIP LENGTH'}</X>
            <X tap="summary" w={800} s={tall ? 28 : 24} c={pillFg} lines={1}>{totalText(d)}</X>
          </View>
          {d.showAmount && (
            <View style={{ alignItems: 'flex-end' }}>
              <X s={11} c={pillSub}>เฉลี่ยวันละ</X>
              <X w={700} s={14} c={pillFg}>{avg(d)}</X>
            </View>
          )}
        </View>
        <CatSummary d={d} fg={fg} sub={sub} compact={!tall} barH={6} />
        <WM c={fg} sub={sub} />
      </View>
    </View>
  );
  return (
    <View style={{ flex: 1 }}>
      <Photo photo={photos[0]} style={StyleSheet.absoluteFill} />
      <View style={{ flex: 1, justifyContent: glass.pos === 'center' ? 'center' : 'flex-end', paddingBottom: glass.pos === 'center' ? 0 : 16 }}>{panel}</View>
    </View>
  );
}

const TEEN_COLORS: [string, string][] = [['#D6247A', '#FFFFFF'], ['#FFD23F', '#3A2A00'], ['#22C1C3', '#06343A'], ['#FFFFFF', '#3B4FD8']];
const hard = { shadowColor: '#161A3A', shadowOpacity: 1, shadowRadius: 0, shadowOffset: { width: 5, height: 5 }, elevation: 4 } as const;

/** วัยรุ่น: สีสด ป้ายเอียง สรุปเป็นฟองวงกลมขนาดตามสัดส่วน */
function Teen({ d, photos, h }: TP) {
  const cats = useOwnCats(d);
  const tall = h >= 560;
  const k = tall ? 1 : 0.72;
  return (
    <View style={{ flex: 1 }}>
      <Photo photo={photos[0]} index={2} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={['rgba(255,95,162,0.55)', 'rgba(142,91,255,0.35)', 'rgba(59,79,216,0.75)']} style={{ flex: 1, padding: tall ? 22 : 16, gap: tall ? 10 : 6 }}>
        <View style={{ alignSelf: 'flex-start', backgroundColor: '#FFD23F', paddingVertical: 4, paddingHorizontal: 14, borderRadius: 16, transform: [{ rotate: '-4deg' }], marginTop: 6 }}>
          <X w={700} s={14} c="#3A2A00">{d.dateLabel} · {d.days} วัน</X>
        </View>
        <X t w={700} s={tall ? 46 : 32} c={C.white} lines={1} style={{ transform: [{ rotate: '-3deg' }], textShadowColor: '#161A3A', textShadowOffset: { width: 3, height: 3 }, textShadowRadius: 0 }}>{d.title}!</X>
        <View style={{ flex: 1, minHeight: 0 }} />
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 6 }}>
          {cats.slice(0, 4).map((c, i) => {
            const z = Math.round((54 + Math.min(0.5, c.share) * 104) * k);
            const [bg, fg] = TEEN_COLORS[i % 4];
            return (
              <View key={c.label} style={{ width: z, height: z, borderRadius: z / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: `${[-6, 4, -3, 7][i]}deg` }] }}>
                <X w={700} s={Math.max(13, z / 4.4)} c={fg}>{pct(c.share)}</X>
                <X w={600} s={Math.max(9, z / 9)} c={fg} lines={1}>{c.label}</X>
              </View>
            );
          })}
        </View>
        <View style={[{ backgroundColor: C.white, borderRadius: 28, paddingVertical: tall ? 14 : 10, paddingHorizontal: 20, transform: [{ rotate: '1.5deg' }] }, hard]}>
          <X w={600} s={14} c="#8E5BFF">{d.showAmount ? 'หมดไปเท่าไหร่นะ' : 'ไปมากี่วันนะ'}</X>
          <X w={700} s={tall ? 42 : 30} lines={1}>{d.showAmount ? `฿${fmtBaht(d.totalThb)}` : `${d.days} วัน`}</X>
          <X s={13} c={C.ink2}>{d.count} รายการ · เงินสดล้วน ๆ</X>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 2 }}>
          <X w={700} s={14} c={C.white}>Say What Pay</X>
          <X s={12} c={C.white} lines={1} style={{ flexShrink: 1 }}>{d.tripName}</X>
        </View>
      </LinearGradient>
    </View>
  );
}

const GOLD_LINE = '#C9A961';
/** มีคลาส: ตัวอักษรมีเชิง กรอบรูปเส้นทอง จัดกลาง สรุปเป็นรายการพร้อมจุดไข่ปลา */
function Classy({ d, photos, h }: TP) {
  const cats = useOwnCats(d);
  const tall = h >= 560;
  const ink = '#2A2620';
  const soft = '#5C554A';
  return (
    <View style={{ flex: 1, backgroundColor: '#FAF6EE', padding: 20, paddingBottom: tall ? 18 : 12, alignItems: 'center', gap: tall ? 10 : 6 }}>
      <View style={{ alignSelf: 'stretch', flex: 1, minHeight: 60, padding: 6, borderWidth: 1, borderColor: GOLD_LINE }}>
        <Photo photo={photos[0]} style={{ flex: 1 }} />
      </View>
      <X t s={11} c="#8A6A1F" ls={3.6} lines={1}>THE TRAVEL EDIT</X>
      <X t w={500} s={tall ? 36 : 26} c={ink} ls={3} lines={1}>{d.title}</X>
      <X s={13} c={soft} lines={1}>{d.dateLabel} · {d.days} วัน</X>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'stretch' }}>
        <View style={{ flex: 1, height: 1, backgroundColor: GOLD_LINE }} />
        <View style={{ width: 6, height: 6, backgroundColor: GOLD_LINE, transform: [{ rotate: '45deg' }] }} />
        <View style={{ flex: 1, height: 1, backgroundColor: GOLD_LINE }} />
      </View>
      <View style={{ alignItems: 'center', alignSelf: 'stretch' }}>
        <X t s={11} c="#8A6A1F" ls={3}>{d.showAmount ? 'TOTAL SPENT' : 'TRIP LENGTH'}</X>
        <X tap="summary" t w={500} s={tall ? 34 : 26} c={ink} lines={1}>{totalText(d)}</X>
      </View>
      {tall && (
        <View style={{ alignSelf: 'stretch', gap: 4, paddingHorizontal: 8 }}>
          {cats.slice(0, 4).map((c) => (
            <View key={c.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <X s={14} c={ink}>{c.label}</X>
              <View style={{ flex: 1, flexDirection: 'row', gap: 4, overflow: 'hidden', height: 2, marginTop: 6 }}>
                {Array.from({ length: 50 }, (_, i) => <View key={i} style={{ width: 2, height: 2, borderRadius: 1, backgroundColor: '#B9A98A' }} />)}
              </View>
              <X t w={500} s={14} c={ink}>{pct(c.share)}</X>
            </View>
          ))}
        </View>
      )}
      <View style={{ alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: tall ? 6 : 0 }}>
        <X t w={700} s={13} c={ink}>Say What Pay</X>
        <X s={11} c={soft}>{d.count} รายการ · เงินสด</X>
      </View>
    </View>
  );
}

const LIME = '#D7FF3E';
/** เท่ทันสมัย: พื้นเข้ม ตัวเลขใหญ่ กล่องสถิติ กราฟแท่งแนวนอน */
function Modern({ d, photos, h }: TP) {
  const cats = useOwnCats(d);
  const tall = h >= 560;
  const dark = '#0B0D1A';
  const [whole, frac] = fmtBaht(d.totalThb).split('.');
  const box = (v: string, l: string) => (
    <View style={{ flex: 1, borderWidth: 1, borderColor: 'rgba(255,255,255,0.28)', paddingVertical: 8, paddingHorizontal: 10 }}>
      <X w={700} s={20} c={C.white} lines={1}>{v}</X>
      <X s={10} c={C.dim} ls={1.4}>{l}</X>
    </View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: dark }}>
      <View style={{ flex: 1, minHeight: 70, overflow: 'hidden' }}>
        <Photo photo={photos[0]} index={3} style={{ flex: 1 }} />
        <View style={{ position: 'absolute', left: -30, right: -30, bottom: -46, height: 70, backgroundColor: dark, transform: [{ rotate: '-6deg' }] }} />
        <View style={{ position: 'absolute', right: 20, top: 18, backgroundColor: LIME, paddingVertical: 3, paddingHorizontal: 8 }}>
          <X w={700} s={11} c={dark} ls={2.2}>{d.dateLabel.toUpperCase()}</X>
        </View>
      </View>
      <View style={{ paddingHorizontal: 20, paddingBottom: tall ? 18 : 12, gap: tall ? 12 : 6 }}>
        <View>
          <X s={11} c={C.dim} ls={3.2}>TRIP · {String(d.days).padStart(2, '0')} DAYS</X>
          <X t w={700} s={tall ? 38 : 28} c={C.white} ls={1.5} lines={1}>{d.title.toUpperCase()}</X>
        </View>
        {d.showAmount ? (
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
            <X w={700} s={tall ? 76 : 52} c={C.white} ls={-2} lines={1} style={{ lineHeight: tall ? 80 : 56, flexShrink: 1 }}>{whole}</X>
            <View style={{ paddingBottom: 8 }}>
              <X w={700} s={22} c={LIME}>.{frac}</X>
              <X s={12} c={C.white} ls={2.4}>THB</X>
            </View>
          </View>
        ) : (
          <X w={700} s={tall ? 76 : 52} c={C.white} lines={1} style={{ lineHeight: tall ? 80 : 56 }}>{String(d.days).padStart(2, '0')}<X w={700} s={22} c={LIME}> DAYS</X></X>
        )}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {box(String(d.days).padStart(2, '0'), 'DAYS')}
          {box(String(d.count).padStart(2, '0'), 'PAYMENTS')}
          {d.showAmount && box(Math.round(d.totalThb / Math.max(1, d.days)).toLocaleString('en-US'), 'THB / DAY')}
        </View>
        {tall && (
          <View style={{ gap: 7 }}>
            {cats.slice(0, 4).map((c, i) => (
              <View key={c.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <X s={12} c={C.white} lines={1} style={{ width: 70 }}>{c.label}</X>
                <View style={{ flex: 1, height: 8, backgroundColor: 'rgba(255,255,255,0.12)' }}>
                  <View style={{ width: `${Math.max(2, c.share * 100)}%`, height: 8, backgroundColor: i === 0 ? LIME : C.white }} />
                </View>
                <X w={700} s={12} c={C.white} style={{ width: 36, textAlign: 'right' }}>{pct(c.share)}</X>
              </View>
            ))}
          </View>
        )}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: tall ? 4 : 0 }}>
          <X w={700} s={11} c={C.white} ls={1.6}>SAY WHAT PAY //</X>
          <X s={11} c={C.dim} ls={1.6}>CASH ONLY</X>
        </View>
      </View>
    </View>
  );
}

const LEAF: [string, string][] = [['#3F5B3A', '#FFFFFF'], ['#C9D8B6', '#24361F'], ['#E7D9B8', '#4A3B16'], ['#FFFFFF', '#3F5B3A']];
/** ธรรมชาติ: โทนเขียวและทราย รูปในกรอบโค้งมน ป้ายทรงใบไม้ */
function Nature({ d, photos, h }: TP) {
  const cats = useOwnCats(d);
  const tall = h >= 560;
  const green = '#3F5B3A';
  const soft = '#55634F';
  return (
    <View style={{ flex: 1, backgroundColor: '#F3EEDF', overflow: 'hidden' }}>
      <View style={{ position: 'absolute', right: -50, top: -40, width: 180, height: 180, borderRadius: 90, backgroundColor: '#DCE6CC' }} />
      <View style={{ position: 'absolute', left: -60, bottom: 90, width: 170, height: 170, borderRadius: 85, backgroundColor: '#EADFC4' }} />
      <View style={{ flex: 1, paddingHorizontal: 22, paddingTop: tall ? 22 : 14, paddingBottom: tall ? 18 : 12, alignItems: 'center', gap: tall ? 8 : 4 }}>
        <Photo photo={photos[0]} index={1} style={{ flex: 1, minHeight: 60, width: tall ? 250 : 200, borderTopLeftRadius: 120, borderTopRightRadius: 90, borderBottomRightRadius: 130, borderBottomLeftRadius: 100 }} />
        <X t w={700} s={tall ? 46 : 32} c={green} lines={1} style={{ alignSelf: 'stretch', textAlign: 'center' }}>{d.title}</X>
        <X s={14} c={soft} lines={1}>{d.tripName} · {d.dateLabel} · {d.days} วัน</X>
        <View style={{ backgroundColor: green, borderRadius: 26, paddingVertical: 10, paddingHorizontal: 24, alignItems: 'center', marginTop: 4 }}>
          <X s={12} c="rgba(255,255,255,0.85)">{d.showAmount ? 'ใช้ไปทั้งทริป' : 'ระยะเวลาทริป'}</X>
          <X w={600} s={tall ? 28 : 22} c={C.white} lines={1}>{d.showAmount ? `${fmtBaht(d.totalThb)} บาท` : `${d.days} วัน`}</X>
        </View>
        {tall && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 4 }}>
            {cats.slice(0, 4).map((c, i) => (
              <View key={c.label} style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6, paddingVertical: 6, paddingHorizontal: 14, backgroundColor: LEAF[i % 4][0], borderTopLeftRadius: 20, borderTopRightRadius: 4, borderBottomRightRadius: 20, borderBottomLeftRadius: 4 }}>
                <X s={14} c={LEAF[i % 4][1]}>{c.label}</X>
                <X w={700} s={16} c={LEAF[i % 4][1]}>{pct(c.share)}</X>
              </View>
            ))}
          </View>
        )}
        <View style={{ alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: tall ? 6 : 2 }}>
          <X w={700} s={13} c={green}>Say What Pay</X>
          <X s={12} c={soft}>{d.count} รายการ · จ่ายเงินสด</X>
        </View>
      </View>
    </View>
  );
}

const MAP: Record<Exclude<TemplateId, HolidayId>, (p: TP) => React.ReactElement> = { postcard: Postcard, glass: Glass, pass: Pass, night: Night, teen: Teen, classy: Classy, modern: Modern, nature: Nature, polaroid: Polaroid, mosaic: Mosaic, film: Film, arch: Arch };

/** ทุกแม่แบบใช้ได้ทุกสัดส่วน (แม่แบบเทศกาลมีเลย์เอาต์แบบเตี้ยสำหรับ 4:5 และ 1:1) */
export const ratioFor = (_template: TemplateId, ratio: Ratio): Ratio => ratio;

/** สีของส่วนสรุปท้ายรูป ให้ต่อเนื่องกับขอบล่างของแต่ละแม่แบบ */
type PanelTheme = { bg: string; fg: string; sub: string; accent: string; line: string };
const LIGHT: PanelTheme = { bg: C.bg, fg: C.ink, sub: C.ink2, accent: C.amber, line: '#E2D5C3' };
const dark = (bg: string, accent: string, fg = '#FFFFFF'): PanelTheme => ({ bg, fg, sub: 'rgba(255,255,255,0.74)', accent, line: 'rgba(255,255,255,0.28)' });
const PANEL: Record<TemplateId, PanelTheme> = {
  postcard: LIGHT, polaroid: LIGHT, mosaic: LIGHT, arch: LIGHT, film: dark(C.night, C.gold),
  glass: dark('#161A3A', C.gold), pass: dark('#3441C4', '#FFD98A'), night: dark(C.night, C.gold),
  teen: { bg: '#FFF6D6', fg: '#161A3A', sub: '#4B4F6B', accent: '#D6247A', line: '#F0DFA6' },
  classy: { bg: '#F7F1E3', fg: '#2A2418', sub: '#6B5F47', accent: '#8A6A1F', line: GOLD_LINE },
  modern: dark('#0E0F12', LIME),
  nature: { bg: '#EEF2E4', fg: '#24361F', sub: '#4E6148', accent: '#3F5B3A', line: '#C9D8B6' },
  evergreen: dark('#0B2A22', '#E8C981', '#F9F4E8'),
  snowcards: { bg: '#FFFFFF', fg: '#1C3D5E', sub: '#4C6474', accent: '#B12835', line: '#C8DCEB' },
  gift: dark('#5E0D1A', '#E8C981', '#FFF4DA'),
  countdown: dark('#080D18', '#E8C981', '#E9E6DA'),
  neon: dark('#5A1778', '#FF9AE0'),
  memories: { bg: '#F6EEDB', fg: '#352D25', sub: '#6B5B45', accent: '#8A6A1F', line: '#D7BA76' },
};

/** มีอะไรให้แสดงในส่วนสรุปท้ายรูปไหม */
export const hasPanel = (d: ShareData, summary: SummaryStyle): boolean => !!d.caption?.trim() || (summary !== 'none' && d.cats.length > 0);

/**
 * ส่วนสรุปค่าใช้จ่ายที่ต่อท้ายรูป (ทำให้รูปยาวลงด้านล่าง) ใช้ได้กับทุกแม่แบบ
 * แสดง: ข้อความแชร์ → ยอดรวม → สัดส่วนตามหมวดตามรูปแบบที่เลือก → จำนวนรายการและค่าเฉลี่ย
 */
const ON_DARK: Record<string, string> = { '#3B4FD8': '#8E9BFF', '#0B6B74': '#4FC7D0', '#7A3BB8': '#C99EFF' };

function ExpensePanel({ d: raw, template }: { d: ShareData; template: TemplateId }) {
  const th = PANEL[template];
  // พื้นเข้ม: ใช้สีหมวดชุดสว่างเพื่อให้จุดสี แถบ และฟองอ่านออก
  const d = useMemo(() => (isLight(th.bg) ? raw : { ...raw, cats: raw.cats.map((c) => ({ ...c, color: ON_DARK[c.color] ?? c.color })) }), [raw, th.bg]);
  const style = useContext(SummaryCtx);
  const tap = useSummaryTap();
  const caption = d.caption?.trim();
  const showCats = style !== 'none' && d.cats.length > 0;
  return (
    <View {...tap} style={{ width: CARD_W, backgroundColor: th.bg, paddingHorizontal: 24, paddingTop: 14, paddingBottom: 18, gap: 10 }}>
      <View style={{ height: 1, backgroundColor: th.line }} />
      {!!caption && <X t w={500} s={15} c={th.fg} style={{ textAlign: 'center', lineHeight: 22 }}>“{caption}”</X>}
      {showCats && (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
            <X w={700} s={11} c={th.accent} ls={1.2} lines={1}>สรุปค่าใช้จ่าย</X>
            <X w={800} s={17} c={th.fg} lines={1} style={{ flexShrink: 1 }}>{d.showAmount ? `THB ${fmtBaht(d.totalThb)}` : `${d.days} วัน · ${d.count} รายการ`}</X>
          </View>
          <CatSummary d={d} fg={th.fg} sub={th.sub} barH={10} />
          {d.showAmount && <X s={11} c={th.sub} lines={1}>{d.count} รายการ · {d.days} วัน · เฉลี่ยวันละ {avg(d)}{d.localLine ? ` · ${d.localLine}` : ''}</X>}
        </>
      )}
    </View>
  );
}

/**
 * การ์ดกว้าง 360 (จับภาพออกเป็น 1080 พิกเซล) สูง = ส่วนแม่แบบตามสัดส่วนที่เลือก + ส่วนสรุปท้ายรูป (เมื่อ long เปิด)
 * เมื่อมีส่วนสรุปท้ายรูป สรุปหมวดที่อยู่ในตัวแม่แบบจะถูกซ่อนเพื่อไม่ให้ซ้ำ · onHeight แจ้งความสูงจริงของการ์ด
 */
export function ShareCard({ template, ratio, data, photos, cardRef, font, glass = DEFAULT_GLASS, summary = 'bar', stickers = [], onPart, long, onHeight, thumb }: { template: TemplateId; ratio: Ratio; data: ShareData; photos: PhotoSpec[]; cardRef?: React.Ref<React.ComponentRef<typeof View>>; font?: FontId; glass?: GlassOptions; summary?: SummaryStyle; stickers?: Sticker[]; onPart?: (p: CardPart) => void; long?: boolean; onHeight?: (h: number) => void; /** รูปย่อของแม่แบบ: ใช้ภาพสติกเกอร์ชุดย่อ */ thumb?: boolean }) {
  const h = RATIO_H[ratioFor(template, ratio)];
  const panel = !!long && hasPanel(data, summary);
  const back = <StickerLayer small={thumb} stickers={stickers.filter((s) => s.back)} />;
  const front = <StickerLayer small={thumb} stickers={stickers.filter((s) => !s.back)} />;
  let body: React.ReactElement;
  if (isHolidayId(template)) {
    const Tpl: (p: HolidayProps) => React.ReactElement = HOLIDAY_MAP[template];
    body = <Tpl d={data} photos={photos} h={h} under={back} />;
  } else {
    const Tpl = MAP[template];
    body = <><Tpl d={data} photos={photos} h={h} glass={glass} />{back}</>;
  }
  return (
    <FontCtx.Provider value={font ?? TEMPLATES.find((x) => x.id === template)?.font ?? 'prompt'}>
      <MixCtx.Provider value={!font}>
        <PartCtx.Provider value={onPart ?? null}>
          <View ref={cardRef} collapsable={false} onLayout={onHeight ? (e) => onHeight(e.nativeEvent.layout.height) : undefined} style={{ width: CARD_W, overflow: 'hidden', backgroundColor: PANEL[template].bg }}>
            <SummaryCtx.Provider value={panel ? 'none' : summary}>
              <View style={{ width: CARD_W, height: h, overflow: 'hidden', backgroundColor: C.bg }}>{body}</View>
            </SummaryCtx.Provider>
            {panel && (
              <SummaryCtx.Provider value={summary}>
                <ExpensePanel d={data} template={template} />
              </SummaryCtx.Provider>
            )}
            {front}
          </View>
        </PartCtx.Provider>
      </MixCtx.Provider>
    </FontCtx.Provider>
  );
}
