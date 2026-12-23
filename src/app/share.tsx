import { useFonts } from 'expo-font';
import { router, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import React, { useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Image, KeyboardAvoidingView, PanResponder, Platform, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';
import { CATEGORY_LABEL } from '../core/categories';
import { CURRENCIES } from '../core/currencies';
import { fmt } from '../core/format';
import { addSticker, CHRISTMAS_STICKERS, defaultStickers, isHolidaySeason, MAX_STICKERS, moveSticker, NEW_YEAR_STICKERS, resizeSticker, rotateSticker, Sticker, STICKER_NAME, StickerKey } from '../core/holiday';
import { FONT_IDS, FONT_SETS, FontId, fontFamily } from '../core/shareFonts';
import { summarize } from '../core/summary';
import { dateRangeEn, entriesOfTrip, NO_TRIP, tripDateLabel, tripDays } from '../core/trips';
import { useStore } from '../state/store';
import { FieldLabel } from '../ui/details';
import { Button, Icon, IconButton, Screen, T } from '../ui/kit';
import { attachmentUri, pickPhotos } from '../ui/media';
import { Sheet } from '../ui/pickers';
import { CARD_W, CardPart, DEFAULT_GLASS, hasPanel, GlassOptions, newPhoto, Photo, PhotoSpec, Ratio, RATIO_H, ratioFor, ShareCard, ShareData, SUMMARY_STYLES, SUMMARY_TEMPLATES, SummaryStyle, TemplateId, TEMPLATES } from '../ui/ShareCard';
import { SHARE_FONTS } from '../ui/shareFonts';
import { StickerImage } from '../ui/Stickers';
import { IconName, useLayout, useTheme } from '../ui/theme';

const MAX_PHOTOS = 6;
const CAT_COLOR = { food: '#3B4FD8', shopping: '#F2B53A', transport: '#0B6B74', lodging: '#7A3BB8', other: '#C9CAD6' } as const;
const RATIOS: [Ratio, string][] = [['9:16', 'สตอรี่ 9:16'], ['4:5', 'โพสต์ 4:5'], ['1:1', 'จัตุรัส 1:1']];
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

type Tab = 'template' | 'sticker' | 'glass' | 'photo' | 'font' | 'summary' | 'text' | 'ratio';
const TAB_INFO: Record<Tab, { label: string; icon: IconName; editing: string }> = {
  template: { label: 'แม่แบบ', icon: 'layout', editing: 'แม่แบบ' },
  sticker: { label: 'สติกเกอร์', icon: 'star', editing: 'สติกเกอร์' },
  glass: { label: 'กระจก', icon: 'glass', editing: 'แผ่นกระจก' },
  photo: { label: 'รูป', icon: 'image', editing: 'รูปในการ์ด' },
  font: { label: 'ตัวอักษร', icon: 'type', editing: 'ตัวอักษร' },
  summary: { label: 'สรุป', icon: 'chart', editing: 'ส่วนสรุป' },
  text: { label: 'ข้อความ', icon: 'edit', editing: 'ข้อความ' },
  ratio: { label: 'ขนาด', icon: 'crop', editing: 'ขนาดรูป' },
};
type Filter = 'all' | 'holiday' | 'single' | 'multi';
const FILTERS: [Filter, string][] = [['all', 'ทั้งหมด'], ['holiday', 'เทศกาล'], ['single', 'รูปเดียว'], ['multi', 'หลายรูป']];
const STICKER_COLUMNS: StickerKey[][] = CHRISTMAS_STICKERS.map((k, i) => [k, NEW_YEAR_STICKERS[i]]);

/**
 * หน้าแต่งรูปแชร์ทริป แบบแก้ทีละส่วน
 * โครงหน้า: หัว (ตรึง) → รูปตัวอย่าง (ตรึง ย่อให้พอดีพื้นที่) → แถบแท็บ → แผงของแท็บที่เลือก (สูงคงที่)
 * ทุกการแตะในแผงเปลี่ยนรูปตัวอย่างทันที ไม่มีการเลื่อนหน้าแนวตั้งบนมือถือ
 */
export default function Share() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ trip?: string }>();
  const { trips, history, currency } = useStore();
  const { wide, expanded, height, gutter } = useLayout();
  const trip = trips.find((x) => x.id === params.trip) ?? null;
  const entries = useMemo(() => entriesOfTrip(history, trip ? trip.id : NO_TRIP, trips), [history, trip, trips]);
  const sum = useMemo(() => summarize(entries), [entries]);
  const [tab, setTab] = useState<Tab>('template');
  const [filter, setFilter] = useState<Filter>('all');
  const [template, setTemplate] = useState<TemplateId>('postcard');
  const [ratio, setRatio] = useState<Ratio>('9:16');
  const [fontPick, setFontPick] = useState<FontId | null>(null);
  const [glass, setGlass] = useState<GlassOptions>(DEFAULT_GLASS);
  const [summary, setSummary] = useState<SummaryStyle>('bar');
  const [stickers, setStickers] = useState<Sticker[]>([]);
  const [stickerSel, setStickerSel] = useState<string | null>(null);
  const [fontsLoaded, fontError] = useFonts(SHARE_FONTS);
  const fontsReady = fontsLoaded || !!fontError;
  const [showAmount, setShowAmount] = useState(true);
  // ต่อสรุปค่าใช้จ่ายท้ายรูป (รูปยาวลงด้านล่าง) เปิดเป็นค่าเริ่มต้น เพื่อให้ทุกแม่แบบแสดงค่าใช้จ่ายได้
  const [long, setLong] = useState(true);
  const [caption, setCaption] = useState('');
  const [cardH, setCardH] = useState(0);
  const [title, setTitle] = useState(trip?.name ?? 'ทริปของฉัน');
  const [photos, setPhotos] = useState<PhotoSpec[]>(() => entries.flatMap((h) => (h.attachments ?? []).filter((a) => a.kind === 'image').map((a) => newPhoto(attachmentUri(a)))).slice(0, MAX_PHOTOS));
  const [photoSel, setPhotoSel] = useState(0);
  const [adjust, setAdjust] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [area, setArea] = useState({ w: 0, h: 0 });
  const cardRef = useRef<React.ComponentRef<typeof View>>(null);
  const counter = useRef(0);
  const tplInfo = TEMPLATES.find((x) => x.id === template);
  const holiday = !!tplInfo?.holiday;
  const slots = tplInfo?.slots ?? 1;
  // ฟอนต์ที่ใช้จริง: ที่ผู้ใช้เลือก ไม่งั้นใช้ของแม่แบบ (ถ้าโหลดฟอนต์ไม่สำเร็จใช้ Prompt ที่มีอยู่แล้ว)
  const font: FontId | undefined = fontError ? 'prompt' : fontPick ?? undefined;
  const shownFont: FontId = font ?? tplInfo?.font ?? 'prompt';
  const realRatio = ratioFor(template, ratio);
  const baseH = RATIO_H[realRatio];
  const season = useMemo(() => isHolidaySeason(Date.now()), []);
  const ordered = useMemo(() => (season ? TEMPLATES : [...TEMPLATES.filter((x) => !x.holiday), ...TEMPLATES.filter((x) => x.holiday)]), [season]);
  const shownTemplates = ordered.filter((x) => (filter === 'all' ? true : filter === 'holiday' ? x.holiday : filter === 'single' ? x.slots === 1 : x.slots > 1));
  const tabs: Tab[] = template === 'glass' ? ['template', 'sticker', 'glass', 'photo', 'font', 'summary', 'text', 'ratio'] : ['template', 'sticker', 'photo', 'font', 'summary', 'text', 'ratio'];
  const current: Tab = tabs.includes(tab) ? tab : 'template';
  const selSticker = stickers.find((s) => s.id === stickerSel) ?? null;
  const selPhoto = photos[photoSel];

  const data: ShareData = useMemo(() => {
    const now = Date.now();
    const local = sum.byCurrency.map((c) => `${c.code} ${fmt(c.amount, CURRENCIES[c.code] ?? currency)}`).join(' + ');
    return {
      title: title.trim() || trip?.name || 'ทริปของฉัน',
      tripName: trip?.name ?? 'ทริปของฉัน',
      dateLabel: trip ? tripDateLabel(trip) : new Date(now).toLocaleDateString('th-TH', { month: 'short', year: 'numeric' }),
      dateLabelEn: trip ? dateRangeEn(trip.startAt, trip.endAt) : dateRangeEn(entries.length > 0 ? Math.min(...entries.map((e) => e.at)) : now, entries.length > 0 ? Math.max(...entries.map((e) => e.at)) : undefined),
      year: new Date(trip?.startAt ?? (entries.length > 0 ? Math.min(...entries.map((e) => e.at)) : now)).getFullYear(),
      totalThb: sum.totalThb,
      localLine: local,
      days: trip ? tripDays(trip, now) : Math.max(1, sum.byDay.length),
      count: sum.count,
      cats: sum.byCategory.map((c) => ({ label: CATEGORY_LABEL[c.category], share: c.share, thb: c.thb, color: CAT_COLOR[c.category] })),
      showAmount,
      caption,
    };
  }, [sum, trip, title, showAmount, currency, entries, caption]);
  const panelOn = long && hasPanel(data, summary);
  // ความสูงจริงของการ์ด: วัดจากการ์ดเมื่อมีส่วนสรุปท้ายรูป (ก่อนวัดเสร็จใช้ค่าประมาณ)
  const h = panelOn ? (cardH > baseH ? cardH : baseH + 170) : baseH;

  const pickTemplate = (id: TemplateId) => {
    setTemplate(id);
    setFontPick(null);
    // สติกเกอร์ตั้งต้นมากับแม่แบบเทศกาล และเปลี่ยนตามแม่แบบ
    // สติกเกอร์ที่ผู้ใช้วางเอง (id ขึ้นต้นด้วย u) ตามไปแม่แบบใหม่ด้วย
    setStickers((list) => [...defaultStickers(id, RATIO_H[ratio]), ...list.filter((x) => x.id.startsWith('u'))].slice(0, MAX_STICKERS));
    setStickerSel(null);
  };
  // แตะส่วนในรูปตัวอย่างเพื่อไปแก้ส่วนนั้น: รูป → แท็บรูป (เลือกรูปนั้น), ชื่อ → แท็บข้อความ, ยอด/สัดส่วน → แท็บสรุป
  const onPart = (p: CardPart) => {
    setMsg(null);
    if (p.kind === 'photo') {
      const i = p.photo ? photos.indexOf(p.photo) : -1;
      if (i >= 0) setPhotoSel(i);
      setTab('photo');
    } else setTab(p.kind);
  };
  // เปลี่ยนขนาด: สติกเกอร์ตั้งต้นของแม่แบบเทศกาลจัดวางใหม่ตามความสูง ชิ้นที่ผู้ใช้วางเองคงอยู่ (ดึงกลับเข้ามาถ้าหลุดขอบล่าง)
  const pickRatio = (r: Ratio) => {
    setRatio(r);
    setStickers((list) => [...defaultStickers(template, RATIO_H[r]), ...list.filter((x) => x.id.startsWith('u')).map((x) => moveSticker(x, x.x, Math.min(x.y, RATIO_H[r]), RATIO_H[r]))].slice(0, MAX_STICKERS));
    setStickerSel(null);
  };
  const patchPhoto = (i: number, p: Partial<PhotoSpec>) => setPhotos((list) => list.map((x, k) => (k === i ? { ...x, ...p } : x)));
  const movePhoto = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= photos.length) return;
    setPhotos((list) => {
      const next = [...list];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
    setPhotoSel(j);
  };
  const removePhoto = (i: number) => {
    setPhotos((list) => list.filter((_, k) => k !== i));
    setPhotoSel((x) => Math.max(0, Math.min(x, photos.length - 2)));
    setAdjust(false);
  };
  const addPhotos = async () => {
    setMsg(null);
    try {
      const uris = await pickPhotos(MAX_PHOTOS - photos.length);
      if (uris.length > 0) {
        setPhotoSel(photos.length);
        setPhotos((list) => [...list, ...uris.map(newPhoto)].slice(0, MAX_PHOTOS));
      }
    } catch {
      setMsg('เปิดคลังรูปไม่สำเร็จ ลองอีกครั้ง');
    }
  };
  const patchSticker = (id: string, fn: (s: Sticker) => Sticker) => setStickers((list) => list.map((s) => (s.id === id ? fn(s) : s)));
  const putSticker = (key: StickerKey) => {
    if (stickers.length >= MAX_STICKERS) {
      setMsg(`ใส่สติกเกอร์ได้สูงสุด ${MAX_STICKERS} ชิ้น ลบชิ้นที่ไม่ใช้ก่อน`);
      return;
    }
    setMsg(null);
    const id = `u${Date.now()}-${counter.current++}`;
    setStickers((list) => addSticker(list, key, h, id));
    setStickerSel(id);
  };
  const share = async () => {
    setMsg(null);
    if (Platform.OS === 'web') {
      setMsg('การแชร์รูปใช้ได้ในแอปบน iPhone และ iPad');
      return;
    }
    setBusy(true);
    try {
      const uri = await captureRef(cardRef, { format: 'png', quality: 1, result: 'tmpfile', width: 1080, height: Math.round((1080 * h) / CARD_W) });
      if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: 'แชร์รูปทริป' });
      else setMsg('เครื่องนี้เปิดหน้าแชร์ไม่ได้');
    } catch {
      setMsg('สร้างรูปไม่สำเร็จ ลองอีกครั้ง');
    }
    setBusy(false);
  };

  // ย่อการ์ดให้พอดีพื้นที่รูปตัวอย่าง (เว้นที่ให้บรรทัดสถานะด้านล่าง)
  const scale = area.w > 0 ? Math.min(1, (area.h - 44) / h, (area.w - 24) / CARD_W) : 0;
  const preview = (
    <View onLayout={(e) => setArea({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })} style={{ flex: 1, borderRadius: 24, backgroundColor: t.s2, alignItems: 'center', justifyContent: 'center', gap: 8, overflow: 'hidden' }}>
      {scale > 0 && (
        <View style={{ width: CARD_W * scale, height: h * scale, borderRadius: 20 * scale, overflow: 'hidden', shadowColor: '#161A3A', shadowOpacity: 0.18, shadowRadius: 16, shadowOffset: { width: 0, height: 10 } }}>
          <View style={{ width: CARD_W, height: h, transform: [{ scale }], transformOrigin: 'left top' }}>
            {fontsReady ? <ShareCard cardRef={cardRef} template={template} ratio={ratio} data={data} photos={photos} font={font} glass={glass} summary={summary} stickers={stickers} onPart={onPart} long={long} onHeight={setCardH} /> : <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: t.s2 }}><ActivityIndicator color={t.brand} /></View>}
          </View>
          {current === 'sticker' && stickers.map((s) => (
            <StickerHandle key={s.id} sticker={s} scale={scale} selected={s.id === stickerSel} onSelect={() => setStickerSel(s.id)} onMove={(x, y) => patchSticker(s.id, (cur) => moveSticker(cur, x, y, h))} />
          ))}
        </View>
      )}
      <T size={13} color={msg ? t.amber : t.ink2} numberOfLines={1} accessibilityRole={msg ? 'alert' : undefined} style={{ paddingHorizontal: 12 }}>
        {msg ?? (current === 'sticker' ? (selSticker ? `กำลังแก้: สติกเกอร์${STICKER_NAME[selSticker.key]} · ลากเพื่อย้าย` : 'แตะสติกเกอร์บนรูปเพื่อเลือก แล้วลากเพื่อย้าย') : current === 'template' ? 'แตะส่วนในรูปเพื่อแก้ส่วนนั้นได้เลย' : `กำลังแก้: ${TAB_INFO[current].editing}`)}
      </T>
    </View>
  );

  const tabBar = (
    <View accessibilityRole="tablist" accessibilityLabel="ส่วนที่จะแก้ไข" style={{ flexDirection: 'row', gap: 2 }}>
      {tabs.map((id) => {
        const on = id === current;
        return (
          <Pressable key={id} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={TAB_INFO[id].label} onPress={() => { setTab(id); setMsg(null); }} style={{ flex: 1, minWidth: 0, height: 56, borderRadius: 16, backgroundColor: on ? t.brandT : 'transparent', alignItems: 'center', justifyContent: 'center', gap: 3 }}>
            <Icon name={TAB_INFO[id].icon} size={22} color={on ? t.brand : t.ink2} />
            <T w={on ? 700 : 500} size={tabs.length > 7 && !wide ? 10 : 11} color={on ? t.brand : t.ink2} numberOfLines={1}>{TAB_INFO[id].label}</T>
          </Pressable>
        );
      })}
    </View>
  );

  function seg<V extends string | number>(label: string, items: [V, string][], value: V, onPick: (v: V) => void, disabled?: boolean) {
    return (
      <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: 'row', gap: 4, padding: 4, borderRadius: 18, backgroundColor: t.s2, opacity: disabled ? 0.45 : 1 }}>
        {items.map(([id, text]) => {
          const on = id === value;
          return (
            <Pressable key={String(id)} accessibilityRole="radio" aria-checked={on} accessibilityState={{ checked: on, disabled: !!disabled }} disabled={disabled} onPress={() => onPick(id)} style={{ flex: 1, height: 44, borderRadius: 14, backgroundColor: on ? t.s1 : 'transparent', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}>
              <T w={on ? 700 : 500} size={14} color={on ? t.ink : t.ink2} numberOfLines={1}>{text}</T>
            </Pressable>
          );
        })}
      </View>
    );
  }
  const tool = (icon: IconName, label: string, onPress: () => void, disabled?: boolean, tone?: string) => (
    <Pressable key={label} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress} style={({ pressed }) => ({ flex: 1, minWidth: 0, height: 56, borderRadius: 16, borderWidth: 1, borderColor: t.line, backgroundColor: pressed ? t.s2 : t.s1, alignItems: 'center', justifyContent: 'center', gap: 2, opacity: disabled ? 0.4 : 1, paddingHorizontal: 2 })}>
      <Icon name={icon} size={20} color={tone ?? t.brand} />
      <T w={600} size={12} color={tone ?? t.ink} numberOfLines={1}>{label}</T>
    </Pressable>
  );
  const head = (name: string, hint?: string) => (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
      <T w={700} size={16}>{name}</T>
      {hint && <T size={12} color={t.ink3} numberOfLines={1} style={{ flexShrink: 1 }}>{hint}</T>}
    </View>
  );
  const tall = wide || height >= 760;
  const thumbW = wide ? 84 : tall ? 58 : 46;

  const panels: Record<Tab, () => React.ReactElement> = {
    template: () => (
      <>
        {head('แม่แบบ', `${shownTemplates.length} แบบ · ${tplInfo?.name ?? ''} ใช้ ${slots} รูป`)}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 8 }} accessibilityRole="radiogroup" accessibilityLabel="กลุ่มแม่แบบ">
          {FILTERS.map(([id, label]) => {
            const on = id === filter;
            return (
              <Pressable key={id} accessibilityRole="radio" aria-checked={on} accessibilityState={{ checked: on }} hitSlop={{ top: 4, bottom: 4 }} onPress={() => setFilter(id)} style={{ height: 36, paddingHorizontal: 14, borderRadius: 18, borderWidth: 1, borderColor: on ? t.neutral : t.line, backgroundColor: on ? t.neutral : t.s1, justifyContent: 'center' }}>
                <T w={600} size={13} color={on ? t.onNeutral : t.ink}>{label}</T>
              </Pressable>
            );
          })}
        </ScrollView>
        {/* รูปย่อวาดเฉพาะที่ใกล้จอ (แต่ละใบคือการ์ดจริงย่อส่วน) เพื่อไม่ให้หน้าเปิดช้า */}
        {fontsReady && (
          <FlatList
            key={wide ? 'grid' : 'row'}
            data={shownTemplates}
            keyExtractor={(x) => x.id}
            horizontal={!wide}
            numColumns={wide ? 4 : undefined}
            initialNumToRender={wide ? 8 : 5}
            maxToRenderPerBatch={4}
            windowSize={5}
            showsHorizontalScrollIndicator={false}
            showsVerticalScrollIndicator={false}
            accessibilityRole="radiogroup"
            accessibilityLabel="แม่แบบ"
            contentContainerStyle={{ gap: wide ? 10 : 8 }}
            columnWrapperStyle={wide ? { gap: 10 } : undefined}
            renderItem={({ item: x }) => <TemplateThumb id={x.id} name={x.name} slots={x.slots} on={x.id === template} width={thumbW} data={data} photos={photos} onPress={() => pickTemplate(x.id)} />}
          />
        )}
      </>
    ),
    sticker: () => (
      <>
        {head('สติกเกอร์', `${stickers.length} / ${MAX_STICKERS} ชิ้น · แตะเพื่อวาง`)}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 8 }}>
          {STICKER_COLUMNS.map((col) => (
            <View key={col[0]} style={{ gap: 8 }}>
              {col.map((k) => (
                <Pressable key={k} accessibilityRole="button" accessibilityLabel={`วางสติกเกอร์ ${STICKER_NAME[k]}`} onPress={() => putSticker(k)} style={({ pressed }) => ({ width: tall ? 54 : 46, height: tall ? 54 : 46, borderRadius: 14, borderWidth: 1, borderColor: t.line, backgroundColor: pressed ? t.brandT : (NEW_YEAR_STICKERS as readonly string[]).includes(k) ? '#232850' : '#F3EEE4', alignItems: 'center', justifyContent: 'center' })}>
                  <StickerImage name={k} size={tall ? 42 : 36} />
                </Pressable>
              ))}
            </View>
          ))}
        </ScrollView>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {tool('zoomOut', 'เล็กลง', () => selSticker && patchSticker(selSticker.id, (s) => resizeSticker(s, 1 / 1.15)), !selSticker)}
          {tool('zoomIn', 'ใหญ่ขึ้น', () => selSticker && patchSticker(selSticker.id, (s) => resizeSticker(s, 1.15)), !selSticker)}
          {tool('rotate', 'หมุน', () => selSticker && patchSticker(selSticker.id, (s) => rotateSticker(s, 15)), !selSticker)}
          {tool('trash', 'ลบ', () => { if (selSticker) { setStickers((list) => list.filter((s) => s.id !== selSticker.id)); setStickerSel(null); } }, !selSticker, t.red)}
        </View>
      </>
    ),
    glass: () => (
      <>
        {head('กระจก', 'เฉพาะแม่แบบกลาส')}
        {seg('โทนกระจก', [['light', 'สว่าง · ตัวอักษรเข้ม'], ['dark', 'มืด · ตัวอักษรขาว']], glass.tone, (tone) => setGlass((g) => ({ ...g, tone })))}
        {seg('ความทึบของกระจก', [[0, 'ใส'], [1, 'กลาง'], [2, 'ทึบ']], glass.level, (level) => setGlass((g) => ({ ...g, level })))}
        {seg('ตำแหน่งแผ่นกระจก', [['bottom', 'แผ่นล่าง'], ['center', 'แผ่นกลาง']], glass.pos, (pos) => setGlass((g) => ({ ...g, pos })))}
      </>
    ),
    photo: () => (
      <>
        {head('รูปในการ์ด', `${photos.length} / ${MAX_PHOTOS} รูป · แม่แบบนี้ใช้ ${slots} รูป`)}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 10, paddingVertical: 2 }}>
          {photos.map((p, i) => {
            const on = i === photoSel;
            return (
              <Pressable key={`${p.uri}-${i}`} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={`รูปที่ ${i + 1}${i < slots ? '' : ' ยังไม่ถูกใช้ในแม่แบบนี้'}`} onPress={() => setPhotoSel(i)} style={{ width: 64, height: 64, borderRadius: 14, overflow: 'hidden', opacity: i < slots ? 1 : 0.45, borderWidth: on ? 3 : 1, borderColor: on ? t.brand : t.line }}>
                <Image source={{ uri: p.uri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                <View style={{ position: 'absolute', left: 4, bottom: 4, minWidth: 20, height: 20, borderRadius: 10, backgroundColor: 'rgba(15,18,41,0.72)', alignItems: 'center', justifyContent: 'center' }}>
                  <T w={700} size={12} color="#FFFFFF">{i + 1}</T>
                </View>
              </Pressable>
            );
          })}
          {photos.length < MAX_PHOTOS && (
            <Pressable accessibilityRole="button" accessibilityLabel="เพิ่มรูปจากคลังรูปภาพ" onPress={addPhotos} style={{ width: 64, height: 64, borderRadius: 14, borderWidth: 1, borderStyle: 'dashed', borderColor: t.ink3, alignItems: 'center', justifyContent: 'center', gap: 2 }}>
              <Icon name="plus" size={20} color={t.brand} stroke={2.4} />
              <T w={600} size={12} color={t.brand}>เพิ่ม</T>
            </Pressable>
          )}
        </ScrollView>
        {photos.length === 0 ? (
          <T size={13} color={t.ink3}>ยังไม่มีรูป ช่องรูปจะเป็นพื้นไล่สี แตะ “เพิ่ม” เพื่อเลือกจากคลังรูปภาพ</T>
        ) : (
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {tool('crop', 'จัดกรอบ', () => setAdjust(true), !selPhoto)}
            {tool('rotate', 'หมุน', () => selPhoto && patchPhoto(photoSel, { rot: (selPhoto.rot + 90) % 360 }), !selPhoto)}
            {tool('back', 'ก่อนหน้า', () => movePhoto(photoSel, -1), photoSel === 0)}
            {tool('right', 'ถัดไป', () => movePhoto(photoSel, 1), photoSel >= photos.length - 1)}
            {tool('trash', 'เอาออก', () => removePhoto(photoSel), !selPhoto, t.red)}
          </View>
        )}
      </>
    ),
    font: () => (
      <>
        {head('ตัวอักษร', fontPick ? 'เลือกเอง' : 'ตามแม่แบบ')}
        <View accessibilityRole="radiogroup" accessibilityLabel="ตัวอักษร" style={{ flexDirection: 'row', gap: 6 }}>
          {FONT_IDS.map((id) => {
            const on = fontPick ? id === fontPick : !holiday && id === shownFont;
            return (
              <Pressable key={id} accessibilityRole="radio" aria-checked={on} accessibilityState={{ checked: on, disabled: !fontsLoaded }} accessibilityLabel={`ตัวอักษร ${FONT_SETS[id].name} ${FONT_SETS[id].sample}`} disabled={!fontsLoaded && id !== 'prompt'} onPress={() => setFontPick(id)} style={{ flex: 1, height: 72, borderRadius: 18, borderWidth: on ? 2 : 1, borderColor: on ? t.brand : t.line, backgroundColor: on ? t.brandT : t.s1, alignItems: 'center', justifyContent: 'center', gap: 2, opacity: !fontsLoaded && id !== 'prompt' ? 0.4 : 1 }}>
                <Text style={{ fontFamily: fontsLoaded || id === 'prompt' ? fontFamily(id, 600, true, 'กข') : undefined, fontSize: 22, color: on ? t.brand : t.ink }}>กข</Text>
                <T size={11} color={on ? t.brand : t.ink3} numberOfLines={1}>{FONT_SETS[id].sample}</T>
              </Pressable>
            );
          })}
        </View>
        <Pressable accessibilityRole="button" accessibilityState={{ disabled: !fontPick }} disabled={!fontPick} onPress={() => setFontPick(null)} hitSlop={6} style={{ alignSelf: 'center', minHeight: 44, justifyContent: 'center', opacity: fontPick ? 1 : 0.4 }}>
          <T w={600} size={14} color={t.brand}>กลับไปใช้ตัวอักษรของแม่แบบ</T>
        </Pressable>
        {holiday && !fontPick && <T size={12} color={t.ink3} style={{ textAlign: 'center' }}>แม่แบบเทศกาลใช้ตัวอักษรผสม 3 แบบตามดีไซน์</T>}
      </>
    ),
    summary: () => {
      // ปิดส่วนท้ายรูปแล้ว แม่แบบที่มีสรุปแบบเฉพาะตัวเลือกได้แค่ แสดง/ไม่แสดง
      const ownStyle = !long && !SUMMARY_TEMPLATES.includes(template);
      const row = (icon: IconName, name: string, hint: string, value: boolean, set: (v: boolean) => void) => (
        <Pressable accessibilityRole="switch" aria-checked={value} accessibilityState={{ checked: value }} onPress={() => set(!value)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 }}>
          <Icon name={icon} size={20} color={t.brand} />
          <View style={{ flex: 1 }}>
            <T w={600} size={15}>{name}</T>
            <T size={12} color={t.ink3} numberOfLines={1}>{hint}</T>
          </View>
          <View pointerEvents="none" aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants"><Switch value={value} trackColor={{ true: t.brand, false: t.ink3 }} /></View>
        </Pressable>
      );
      return (
        <>
          {head('สรุปค่าใช้จ่าย', ownStyle ? (holiday ? 'แม่แบบนี้แสดงเฉพาะยอดรวมในรูป' : 'แม่แบบนี้ใช้รูปแบบของตัวเอง') : 'ใช้ได้กับทุกแม่แบบ')}
          {ownStyle
            ? seg<'show' | 'none'>('การแสดงสรุปหมวด', [['show', 'แสดง'], ['none', 'ไม่แสดง']], summary === 'none' ? 'none' : 'show', (v) => setSummary(v === 'none' ? 'none' : 'bar'), holiday)
            : seg('การแสดงสรุปหมวด', SUMMARY_STYLES.map((x) => [x.id, x.name] as [SummaryStyle, string]), summary, setSummary)}
          {row('list', 'ต่อสรุปท้ายรูป', 'รูปยาวลงด้านล่าง แสดงยอดและสัดส่วนตามหมวด', long, setLong)}
          {row('eye', 'แสดงยอดเงิน', 'ปิดแล้วเหลือจำนวนวันและสัดส่วน', showAmount, setShowAmount)}
        </>
      );
    },
    text: () => (
      <>
        {head('ข้อความบนการ์ด', 'ชื่อเมือง และข้อความแชร์')}
        <TextInput accessibilityLabel="ชื่อบนการ์ด" value={title} onChangeText={(v) => setTitle(v.slice(0, 24))} placeholder="ชื่อบนการ์ด เช่น SHANGHAI" placeholderTextColor={t.ink3} returnKeyType="done" autoCapitalize="characters" style={{ height: 52, borderRadius: 18, borderWidth: 1, borderColor: t.line, backgroundColor: t.bg, paddingHorizontal: 14, fontFamily: 'Prompt_600SemiBold', fontSize: 16, color: t.ink }} />
        <TextInput accessibilityLabel="ข้อความแชร์" value={caption} onChangeText={(v) => setCaption(v.replace(/\n/g, ' ').slice(0, 60))} placeholder="ข้อความแชร์ เช่น ทริปนี้คุ้มมาก" placeholderTextColor={t.ink3} returnKeyType="done" style={{ height: 52, borderRadius: 18, borderWidth: 1, borderColor: t.line, backgroundColor: t.bg, paddingHorizontal: 14, fontFamily: 'Prompt_400Regular', fontSize: 15, color: t.ink }} />
        <T size={12} color={t.ink3}>{long ? `ข้อความแชร์แสดงในส่วนสรุปท้ายรูป · ${caption.length}/60` : 'ข้อความแชร์แสดงเมื่อเปิด “ต่อสรุปท้ายรูป” ในแท็บสรุป'}{template === 'polaroid' ? ' · คำบรรยายใต้รูปแก้ที่แท็บรูป → จัดกรอบ' : ''}</T>
      </>
    ),
    ratio: () => (
      <>
        {head('ขนาดรูป', 'ใช้ได้กับทุกแม่แบบ')}
        {seg('สัดส่วนรูป', RATIOS, realRatio, pickRatio)}
        <T size={13} color={t.ink3}>รูปที่แชร์ 1080 × {Math.round((1080 * h) / CARD_W)} พิกเซล{panelOn ? ' · รวมส่วนสรุปท้ายรูป (ปิดได้ที่แท็บสรุป)' : ''}</T>
      </>
    ),
  };
  const panel = panels[current]();
  const sharePill = (
    <Pressable accessibilityRole="button" accessibilityLabel="แชร์หรือบันทึกรูป" accessibilityState={{ disabled: busy }} disabled={busy} onPress={share} style={({ pressed }) => ({ height: 44, paddingHorizontal: 16, borderRadius: 22, backgroundColor: t.brand, flexDirection: 'row', alignItems: 'center', gap: 6, opacity: busy ? 0.5 : pressed ? 0.85 : 1 })}>
      {busy ? <ActivityIndicator color={t.onBrand} size="small" /> : <Icon name="share" size={18} color={t.onBrand} stroke={2.4} />}
      <T w={700} size={15} color={t.onBrand}>แชร์</T>
    </Pressable>
  );
  const sheet = (
    <Sheet visible={adjust && !!selPhoto} onClose={() => setAdjust(false)} title={`จัดกรอบรูปที่ ${photoSel + 1}`} subtitle="ลากรูปเพื่อเลื่อน ใช้ปุ่มเพื่อซูมและหมุน" footer={<Button label="เสร็จ" onPress={() => setAdjust(false)} />}>
      {selPhoto && <Adjust photo={selPhoto} index={photoSel} count={photos.length} showCaption={template === 'polaroid'} onChange={(p) => patchPhoto(photoSel, p)} onMove={(dir) => movePhoto(photoSel, dir)} onRemove={() => removePhoto(photoSel)} />}
    </Sheet>
  );

  if (wide) {
    return (
      <Screen title="แต่งรูปแชร์ทริป" titleIcon="plane" right={sharePill}>
        <View style={{ flex: 1, flexDirection: 'row', gap: gutter, paddingHorizontal: gutter, paddingTop: 8, paddingBottom: gutter }}>
          <View style={{ width: expanded ? 520 : 380 }}>{preview}</View>
          <View style={{ flex: 1, gap: 12 }}>
            <View style={{ backgroundColor: t.s1, borderRadius: 22, padding: 6 }}>{tabBar}</View>
            <View style={{ flex: 1, backgroundColor: t.s1, borderRadius: 24, padding: 20, gap: 14 }}>{panel}</View>
          </View>
        </View>
        {sheet}
      </Screen>
    );
  }
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingLeft: 8, paddingRight: 12, paddingBottom: 6, gap: 4 }}>
          <IconButton name="back" label="ย้อนกลับ" onPress={() => router.back()} />
          <T w={700} size={18} accessibilityRole="header" numberOfLines={1} style={{ flex: 1, textAlign: 'center' }}>แต่งรูปแชร์ทริป</T>
          {sharePill}
        </View>
        <View style={{ flex: 1, minHeight: 120, paddingHorizontal: 12 }}>{preview}</View>
        <View style={{ paddingHorizontal: 8, paddingTop: 6 }}>{tabBar}</View>
        <View style={{ height: (tall ? 252 : 226) + Math.max(insets.bottom, 8), marginTop: 6, paddingHorizontal: 16, paddingTop: 14, paddingBottom: Math.max(insets.bottom, 8), gap: 10, backgroundColor: t.s1, borderTopLeftRadius: 24, borderTopRightRadius: 24, borderTopWidth: 1, borderColor: t.line }}>{panel}</View>
      </KeyboardAvoidingView>
      {sheet}
    </SafeAreaView>
  );
}

/** รูปย่อของแม่แบบ: วาดการ์ดจริงขนาดเล็กด้วยข้อมูลและรูปของผู้ใช้ */
const TemplateThumb = React.memo(function TemplateThumb({ id, name, slots, on, width, data, photos, onPress }: { id: TemplateId; name: string; slots: number; on: boolean; width: number; data: ShareData; photos: PhotoSpec[]; onPress: () => void }) {
  const t = useTheme();
  const k = width / CARD_W;
  const stickers = useMemo(() => defaultStickers(id), [id]);
  return (
    <Pressable accessibilityRole="radio" aria-checked={on} accessibilityState={{ checked: on }} accessibilityLabel={`แม่แบบ ${name} ใช้ ${slots} รูป`} onPress={onPress} style={{ width: width + 12, alignSelf: 'flex-start', padding: 4, borderRadius: 14, borderWidth: 2, borderColor: on ? t.brand : 'transparent', backgroundColor: on ? t.brandT : 'transparent', alignItems: 'center', gap: 3 }}>
      <View pointerEvents="none" style={{ width, height: 640 * k, borderRadius: 8, overflow: 'hidden', backgroundColor: t.s2 }}>
        <View style={{ width: CARD_W, height: 640, transform: [{ scale: k }], transformOrigin: 'left top' }}>
          <ShareCard thumb template={id} ratio="9:16" data={data} photos={photos} stickers={stickers} />
        </View>
      </View>
      <T w={on ? 700 : 500} size={11} color={on ? t.brand : t.ink2} numberOfLines={1}>{name}</T>
    </Pressable>
  );
});

/** จุดจับสติกเกอร์บนรูปตัวอย่าง: แตะเพื่อเลือก ลากเพื่อย้าย (พิกัดแปลงกลับเป็นหน่วยของการ์ด) */
function StickerHandle({ sticker, scale, selected, onSelect, onMove }: { sticker: Sticker; scale: number; selected: boolean; onSelect: () => void; onMove: (x: number, y: number) => void }) {
  const size = Math.max(sticker.size * scale, 36);
  const latest = useRef({ sticker, scale, onSelect, onMove });
  latest.current = { sticker, scale, onSelect, onMove };
  const start = useRef({ x: 0, y: 0 });
  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        start.current = { x: latest.current.sticker.x, y: latest.current.sticker.y };
        latest.current.onSelect();
      },
      onPanResponderMove: (_, g) => {
        latest.current.onMove(start.current.x + g.dx / latest.current.scale, start.current.y + g.dy / latest.current.scale);
      },
    }),
  ).current;
  return (
    <View
      {...pan.panHandlers}
      accessible
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`สติกเกอร์ ${STICKER_NAME[sticker.key]} ลากเพื่อย้าย`}
      style={{ position: 'absolute', left: sticker.x * scale - size / 2, top: sticker.y * scale - size / 2, width: size, height: size, borderRadius: 8, borderWidth: selected ? 2 : 0, borderStyle: 'dashed', borderColor: '#FFFFFF', backgroundColor: selected ? 'rgba(59,79,216,0.18)' : 'transparent' }}
    />
  );
}

function Adjust({ photo, index, count, showCaption, onChange, onMove, onRemove }: { photo: PhotoSpec; index: number; count: number; showCaption: boolean; onChange: (p: Partial<PhotoSpec>) => void; onMove: (dir: -1 | 1) => void; onRemove: () => void }) {
  const t = useTheme();
  const FRAME = 260;
  const start = useRef({ ox: 0, oy: 0 });
  const latest = useRef(photo);
  latest.current = photo;
  const change = useRef(onChange);
  change.current = onChange;
  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        start.current = { ox: latest.current.ox, oy: latest.current.oy };
      },
      onPanResponderMove: (_, g) => {
        change.current({ ox: clamp(start.current.ox + g.dx / FRAME, -0.5, 0.5), oy: clamp(start.current.oy + g.dy / FRAME, -0.5, 0.5) });
      },
    }),
  ).current;
  const tool = (icon: IconName, label: string, onPress: () => void, disabled?: boolean, tone?: string) => (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress} style={{ flex: 1, height: 64, borderRadius: 18, borderWidth: 1, borderColor: t.line, backgroundColor: t.s1, alignItems: 'center', justifyContent: 'center', gap: 4, opacity: disabled ? 0.4 : 1 }}>
      <Icon name={icon} size={22} color={tone ?? t.brand} />
      <T w={600} size={12} color={tone ?? t.ink} numberOfLines={1}>{label}</T>
    </Pressable>
  );
  return (
    <>
      <View {...pan.panHandlers} accessible accessibilityLabel="กรอบรูป ลากเพื่อเลื่อนรูป" style={{ alignSelf: 'center', width: FRAME, height: FRAME, borderRadius: 22, overflow: 'hidden', borderWidth: 3, borderColor: t.s1 }}>
        <Photo photo={photo} style={{ flex: 1 }} />
        <View pointerEvents="none" style={{ position: 'absolute', left: '33.3%', top: 0, bottom: 0, width: 1, backgroundColor: 'rgba(255,255,255,0.5)' }} />
        <View pointerEvents="none" style={{ position: 'absolute', left: '66.6%', top: 0, bottom: 0, width: 1, backgroundColor: 'rgba(255,255,255,0.5)' }} />
        <View pointerEvents="none" style={{ position: 'absolute', top: '33.3%', left: 0, right: 0, height: 1, backgroundColor: 'rgba(255,255,255,0.5)' }} />
        <View pointerEvents="none" style={{ position: 'absolute', top: '66.6%', left: 0, right: 0, height: 1, backgroundColor: 'rgba(255,255,255,0.5)' }} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        {tool('minus', 'ซูมออก', () => onChange({ zoom: clamp(Math.round((photo.zoom - 0.2) * 10) / 10, 1, 3) }), photo.zoom <= 1)}
        <View style={{ width: 72, alignItems: 'center' }}>
          <T size={12} color={t.ink3}>ซูม</T>
          <T w={700} size={18}>{Math.round(photo.zoom * 100)}%</T>
        </View>
        {tool('plus', 'ซูมเข้า', () => onChange({ zoom: clamp(Math.round((photo.zoom + 0.2) * 10) / 10, 1, 3) }), photo.zoom >= 3)}
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {tool('rotate', 'หมุน 90°', () => onChange({ rot: (photo.rot + 90) % 360 }))}
        {tool('back', 'เลื่อนไปก่อนหน้า', () => onMove(-1), index === 0)}
        {tool('right', 'เลื่อนไปถัดไป', () => onMove(1), index >= count - 1)}
        {tool('trash', 'เอารูปออก', onRemove, false, t.red)}
      </View>
      <Pressable accessibilityRole="button" onPress={() => onChange({ zoom: 1, rot: 0, ox: 0, oy: 0 })} hitSlop={8} style={{ alignSelf: 'center', minHeight: 36, justifyContent: 'center' }}>
        <T w={600} size={14} color={t.brand}>คืนค่ากรอบเดิม</T>
      </Pressable>
      {showCaption && (
        <View style={{ gap: 8 }}>
          <FieldLabel label="คำบรรยายใต้รูป" hint="เฉพาะแบบโพลารอยด์" />
          <TextInput accessibilityLabel="คำบรรยายใต้รูป" value={photo.caption} onChangeText={(v) => onChange({ caption: v.slice(0, 24) })} placeholder="ไม่เกิน 24 ตัวอักษร" placeholderTextColor={t.ink3} returnKeyType="done" style={{ height: 52, borderRadius: 18, borderWidth: 1, borderColor: t.line, backgroundColor: t.s1, paddingHorizontal: 14, fontFamily: 'Prompt_400Regular', fontSize: 15, color: t.ink }} />
        </View>
      )}
    </>
  );
}
