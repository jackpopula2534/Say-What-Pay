import { LinearGradient } from 'expo-linear-gradient';
import React, { useContext } from 'react';
import { StyleProp, Text, TextStyle, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { fmtBaht } from '../core/format';
import type { HolidayId } from '../core/holiday';
import { fontFamily, Weight } from '../core/shareFonts';
import { FontCtx, MixCtx, PartCtx, Photo, PhotoSpec, ShareData } from './shareKit';
import { StickerImage } from './Stickers';
import { IconName, ICONS } from './theme';

/**
 * แม่แบบเทศกาล 6 แบบ (คริสต์มาสและปีใหม่) ออกแบบบนการ์ด 360 × 640
 * under = สติกเกอร์ชั้นหลัง วางเหนือพื้นหลังแต่ใต้รูปและข้อความ
 */
export type HolidayProps = { d: ShareData; photos: (PhotoSpec | undefined)[]; h: number; under: React.ReactNode };

type Face = 'script' | 'serif' | 'sans';
const FACE = { script: 'charm', serif: 'trirong', sans: 'chakra' } as const;
const GOLD = '#E8C981';

/** ข้อความของแม่แบบเทศกาล: ใช้ตัวอักษรผสมตามดีไซน์ จนกว่าผู้ใช้จะเลือกชุดตัวอักษรเอง */
function H({ f = 'sans', w = 400, s = 12, c = '#FFFFFF', ls, style, children, fit = true, tap }: { f?: Face; w?: Weight; s?: number; c?: string; ls?: number; style?: StyleProp<TextStyle>; children: React.ReactNode; fit?: boolean; tap?: 'text' | 'summary' }) {
  const picked = useContext(FontCtx);
  const onPart = useContext(PartCtx);
  const mixed = useContext(MixCtx);
  const text = React.Children.toArray(children).filter((x) => typeof x === 'string' || typeof x === 'number').join('');
  const family = mixed ? fontFamily(FACE[f], w, f !== 'sans', text) : fontFamily(picked, w, f !== 'sans', text);
  return <Text onPress={tap && onPart ? () => onPart({ kind: tap }) : undefined} suppressHighlighting numberOfLines={fit ? 1 : undefined} adjustsFontSizeToFit={fit} style={[{ fontFamily: family, fontSize: s, color: c, letterSpacing: ls, textAlign: 'center', fontVariant: ['tabular-nums'] }, style]}>{children}</Text>;
}

function Ic({ name, size = 14, color }: { name: IconName; size?: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d={ICONS[name]} stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

const Fill = ({ colors, children }: { colors: readonly [string, string, ...string[]]; children?: React.ReactNode }) => (
  <LinearGradient colors={colors} start={{ x: 0.3, y: 0 }} end={{ x: 0.7, y: 1 }} style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }}>{children}</LinearGradient>
);
const Brand = ({ c }: { c: string }) => (
  <View style={{ position: 'absolute', left: 0, right: 0, top: 12, alignItems: 'center' }}>
    <Text style={{ fontFamily: 'Prompt_700Bold', fontSize: 12, color: c }}>Say What Pay</Text>
  </View>
);
const place = (d: ShareData) => d.title.toUpperCase();
const dates = (d: ShareData) => d.dateLabelEn ?? d.dateLabel;
const amount = (d: ShareData) => (d.showAmount ? `฿${fmtBaht(d.totalThb)}` : `${d.days} DAYS`);

function Row({ icon, c, children, size = 13, ls = 1 }: { icon: IconName; c: string; children: string; size?: number; ls?: number }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
      <Ic name={icon} size={size + 1} color={c} />
      <H tap={icon === 'pin' ? 'text' : undefined} s={size} c={c} ls={ls} style={{ flexShrink: 1 }}>{children}</H>
    </View>
  );
}
const Meta = ({ d, c }: { d: ShareData; c: string }) => (
  <View style={{ gap: 2 }}>
    <Row icon="pin" c={c} size={15} ls={2.4}>{place(d)}</Row>
    <Row icon="cal" c={c}>{dates(d)}</Row>
  </View>
);
function Stats({ d, c }: { d: ShareData; c: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
      {d.showAmount && (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><Ic name="cal" size={13} color={c} /><H s={11} c={c} ls={1.1}>{d.days} DAYS</H></View>
          <View style={{ width: 1, height: 12, backgroundColor: c }} />
        </>
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><Ic name="card" size={13} color={c} /><H s={11} c={c} ls={1.1}>{d.count} PAYMENTS</H></View>
    </View>
  );
}
const BoxAmount = ({ d, c, width = 210 }: { d: ShareData; c: string; width?: number }) => (
  <View style={{ alignSelf: 'center', width, borderWidth: 1.5, borderColor: c, borderRadius: 10, paddingTop: 3, paddingBottom: 5, paddingHorizontal: 8 }}>
    <H tap="summary" f="serif" w={700} s={30} c={c} ls={1.2}>{amount(d)}</H>
  </View>
);
const LineAmount = ({ d, c, line, size = 44, glow }: { d: ShareData; c: string; line: string; size?: number; glow?: string }) => (
  <View>
    <View style={{ height: 1, backgroundColor: line, marginTop: 10 }} />
    <H tap="summary" f="serif" w={700} s={size} c={c} ls={1.6} style={[{ lineHeight: size * 1.3 }, glow ? { textShadowColor: glow, textShadowRadius: 14, textShadowOffset: { width: 0, height: 0 } } : null]}>{amount(d)}</H>
    <View style={{ height: 1, backgroundColor: line, marginBottom: 10 }} />
  </View>
);

function Evergreen({ d, photos, under }: HolidayProps) {
  return (
    <View style={{ flex: 1 }}>
      <Fill colors={['#1B5240', '#10372D', '#0B2A22']} />
      {under}
      <Brand c="#F9F4E8" />
      <View style={{ position: 'absolute', left: 62, top: 48, width: 236, height: 262, padding: 5, borderWidth: 2.5, borderColor: GOLD, borderTopLeftRadius: 118, borderTopRightRadius: 118, borderBottomLeftRadius: 4, borderBottomRightRadius: 4 }}>
        <Photo photo={photos[0]} index={0} style={{ flex: 1, borderTopLeftRadius: 111, borderTopRightRadius: 111, borderBottomLeftRadius: 2, borderBottomRightRadius: 2 }} />
      </View>
      <View style={{ position: 'absolute', left: 24, right: 24, top: 352 }}>
        <H f="script" s={28} c={GOLD} style={{ lineHeight: 36 }}>Christmas in</H>
        <H tap="text" f="serif" w={700} s={42} c={GOLD} ls={1.6} style={{ lineHeight: 50 }}>{place(d)}</H>
        <View style={{ marginTop: 2, marginBottom: 8 }}><Row icon="cal" c="#F9F4E8">{dates(d)}</Row></View>
        <BoxAmount d={d} c={GOLD} />
        <View style={{ marginTop: 12 }}><Stats d={d} c="#F9F4E8" /></View>
      </View>
    </View>
  );
}

function PostCard({ photo, index, left, top, w, h, rot }: { photo?: PhotoSpec; index: number; left: number; top: number; w: number; h: number; rot: number }) {
  return (
    <View style={{ position: 'absolute', left, top, width: w, height: h, padding: 7, backgroundColor: '#FFFFFF', transform: [{ rotate: `${rot}deg` }], shadowColor: '#163250', shadowOpacity: 0.28, shadowRadius: 10, shadowOffset: { width: 0, height: 8 }, elevation: 5 }}>
      <Photo photo={photo} index={index} style={{ flex: 1 }} />
    </View>
  );
}

function SnowCards({ d, photos, under }: HolidayProps) {
  const N = '#1C3D5E';
  return (
    <View style={{ flex: 1 }}>
      <Fill colors={['#CFE3F2', '#EAF3F9', '#FFFFFF']} />
      {under}
      <Brand c={N} />
      <View style={{ position: 'absolute', left: 24, right: 24, top: 40 }}>
        <H s={11} c={N} ls={3}>WINTER POSTCARDS FROM</H>
        <H tap="text" f="script" w={700} s={52} c="#1F3F73" style={{ lineHeight: 62 }}>{d.title}</H>
      </View>
      <PostCard photo={photos[0]} index={1} left={18} top={138} w={180} h={178} rot={-8} />
      <PostCard photo={photos[1]} index={0} left={170} top={196} w={170} h={176} rot={6} />
      <View style={{ position: 'absolute', left: -20, right: -20, bottom: -34, height: 70, borderRadius: 190, backgroundColor: '#FFFFFF' }} />
      <View style={{ position: 'absolute', left: 30, right: 30, top: 400 }}>
        <Meta d={d} c={N} />
        <LineAmount d={d} c={N} line={N} />
        <Stats d={d} c={N} />
      </View>
    </View>
  );
}

function Gift({ d, photos, under }: HolidayProps) {
  const W = '#FFF4DA';
  return (
    <View style={{ flex: 1 }}>
      <Fill colors={['#A3202E', '#7A1222', '#5E0D1A']} />
      {under}
      <Brand c={W} />
      <View style={{ position: 'absolute', left: 20, right: 20, top: 38 }}>
        <H f="script" w={700} s={42} c={GOLD} style={{ lineHeight: 52 }}>A Gift of Travel</H>
        <H s={12} c={W} ls={3.4} style={{ marginTop: 2 }}>{d.tripName.toUpperCase()}</H>
      </View>
      <LinearGradient colors={['#B8914A', GOLD, '#C9A45C']} style={{ position: 'absolute', left: -60, top: 238, width: 480, height: 46, transform: [{ rotate: '-24deg' }] }} />
      <LinearGradient colors={['#F4DA9B', '#B8914A']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ position: 'absolute', left: 68, top: 132, width: 224, height: 224, borderRadius: 112, padding: 5 }}>
        <Photo photo={photos[0]} index={0} style={{ flex: 1, borderRadius: 107 }} />
      </LinearGradient>
      <View style={{ position: 'absolute', left: 30, right: 30, top: 392 }}>
        <Meta d={d} c={W} />
        <View style={{ height: 12 }} />
        <BoxAmount d={d} c={GOLD} width={230} />
        <View style={{ marginTop: 14 }}><Stats d={d} c={W} /></View>
      </View>
    </View>
  );
}

function Countdown({ d, photos, under }: HolidayProps) {
  const W = '#E9E6DA';
  const next = (d.year ?? 2026) + 1;
  return (
    <View style={{ flex: 1 }}>
      <Fill colors={['#1A2342', '#0C1224', '#080D18']} />
      {under}
      <Brand c="#FFFFFF" />
      <View style={{ position: 'absolute', left: 20, right: 20, top: 40 }}>
        <H s={12} c={W} ls={4}>MIDNIGHT COUNTDOWN</H>
      </View>
      <View style={{ position: 'absolute', left: 0, right: 0, top: 34, height: 150, alignItems: 'center', justifyContent: 'center' }}>
        {next === 2027 ? <StickerImage name="year-2027" size={150} /> : <H f="serif" w={700} s={76} c="#F3CE7C" ls={2}>{next}</H>}
      </View>
      <View style={{ position: 'absolute', left: 40, right: 40, top: 170, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ flex: 1, height: 1, backgroundColor: W }} />
        <H tap="text" s={12} c={W} ls={3.4} style={{ flexShrink: 1 }}>IN {place(d)}</H>
        <View style={{ flex: 1, height: 1, backgroundColor: W }} />
      </View>
      <View style={{ position: 'absolute', left: 26, right: 26, top: 200, height: 176, flexDirection: 'row', gap: 8 }}>
        {[0, 1, 2].map((i) => <Photo key={i} photo={photos[i]} index={[0, 4, 1][i]} style={{ flex: 1, borderWidth: 1, borderColor: GOLD }} />)}
      </View>
      <View style={{ position: 'absolute', left: 30, right: 30, top: 394 }}>
        <Meta d={d} c={W} />
        <View style={{ height: 12 }} />
        <BoxAmount d={d} c={GOLD} width={230} />
        <View style={{ marginTop: 14 }}><Stats d={d} c={W} /></View>
      </View>
    </View>
  );
}

const OVAL = 216 / 272;
const NEON_ICONS: [IconName, string][] = [['food', '#FF4D6D'], ['bag', '#B14DFF'], ['train', '#22C1C3'], ['ticket', '#FF9F1C']];

function Neon({ d, photos, under }: HolidayProps) {
  return (
    <View style={{ flex: 1 }}>
      <Fill colors={['#111526', '#2A1150', '#5A1778']} />
      {under}
      <Brand c="#FFFFFF" />
      <View style={{ position: 'absolute', left: 20, right: 20, top: 34 }}>
        <H f="script" w={700} s={56} c="#FFE1F3" style={{ lineHeight: 66, textShadowColor: '#FF3FB4', textShadowRadius: 18, textShadowOffset: { width: 0, height: 0 }, transform: [{ rotate: '-6deg' }] }}>New Year</H>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 2 }}>
          <View style={{ width: 22, height: 1, backgroundColor: '#FFFFFF' }} />
          <H tap="text" s={12} ls={3.4} style={{ flexShrink: 1 }}>IN {place(d)}</H>
          <View style={{ width: 22, height: 1, backgroundColor: '#FFFFFF' }} />
        </View>
      </View>
      {/* กรอบวงรี 272 × 216: วงกลมที่ถูกบีบแนวตั้ง แล้วขยายรูปข้างในกลับ รูปจึงไม่เบี้ยว */}
      <View style={{ position: 'absolute', left: 44, top: 122, width: 272, height: 272, borderRadius: 136, padding: 4, backgroundColor: '#FF7AD9', transform: [{ scaleY: OVAL }], shadowColor: '#FF3FB4', shadowOpacity: 0.9, shadowRadius: 18, shadowOffset: { width: 0, height: 0 }, elevation: 8 }}>
        <View style={{ flex: 1, borderRadius: 132, overflow: 'hidden' }}>
          <View style={{ flex: 1, transform: [{ scaleY: 1 / OVAL }] }}>
            <Photo photo={photos[0]} index={3} style={{ flex: 1 }} />
          </View>
        </View>
      </View>
      <View style={{ position: 'absolute', left: 0, right: 0, top: 340, flexDirection: 'row', justifyContent: 'center', gap: 12 }}>
        {NEON_ICONS.map(([name, c]) => (
          <View key={name} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c, borderWidth: 2, borderColor: 'rgba(255,255,255,0.45)', alignItems: 'center', justifyContent: 'center', shadowColor: c, shadowOpacity: 0.9, shadowRadius: 8, shadowOffset: { width: 0, height: 0 } }}>
            <Ic name={name} size={20} color="#FFFFFF" />
          </View>
        ))}
      </View>
      <View style={{ position: 'absolute', left: -40, right: -40, bottom: -44, height: 84, borderRadius: 220, borderWidth: 2, borderColor: '#FF3FB4' }} />
      <View style={{ position: 'absolute', left: -60, right: -20, bottom: -58, height: 84, borderRadius: 220, borderWidth: 2, borderColor: '#22C1C3' }} />
      <View style={{ position: 'absolute', left: 30, right: 30, top: 398 }}>
        <Meta d={d} c="#FFFFFF" />
        <LineAmount d={d} c="#FFFFFF" line="rgba(255,255,255,0.7)" glow="#FF3FB4" />
        <Stats d={d} c="#FFFFFF" />
      </View>
    </View>
  );
}

function Memories({ d, photos, under }: HolidayProps) {
  const B = '#6B4A1E';
  const ink = '#352D25';
  return (
    <View style={{ flex: 1 }}>
      <Fill colors={['#FBF6EA', '#F6EEDB']} />
      {under}
      <Brand c={ink} />
      <View style={{ position: 'absolute', left: 30, right: 30, top: 40 }}>
        <H f="serif" s={15} c={B} ls={4.4}>A YEAR IN</H>
        <H f="serif" w={500} s={40} c={B} ls={2.4} style={{ lineHeight: 46 }}>MEMORIES</H>
      </View>
      <View style={{ position: 'absolute', left: 24, right: 24, top: 122, gap: 6 }}>
        {[0, 1].map((r) => (
          <View key={r} style={{ flexDirection: 'row', gap: 6, height: 104 }}>
            {[0, 1].map((c) => <Photo key={c} photo={photos[r * 2 + c]} index={[0, 1, 2, 4][r * 2 + c]} style={{ flex: 1 }} />)}
          </View>
        ))}
      </View>
      <View style={{ position: 'absolute', left: 30, right: 30, top: 350 }}>
        <Meta d={d} c={ink} />
        <View style={{ height: 1, backgroundColor: '#C9A961', marginTop: 10, marginHorizontal: 30 }} />
        <H tap="summary" f="serif" w={700} s={40} c={B} ls={1.6} style={{ lineHeight: 52 }}>{amount(d)}</H>
        <View style={{ marginTop: 4 }}><Stats d={d} c={ink} /></View>
      </View>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 10 }}>
        <H f="script" w={700} s={68} c="#C9A24A" style={{ lineHeight: 80 }}>{d.year ?? 2026}</H>
      </View>
    </View>
  );
}

/** รูปแบบของเลย์เอาต์แบบเตี้ย (4:5 และ 1:1) ของแต่ละแม่แบบ */
type Shape = 'arch' | 'pair' | 'circle' | 'neon' | 'strip3' | 'grid4';
type CompactCfg = { colors: readonly [string, string, ...string[]]; fg: string; accent: string; shape: Shape; box?: boolean; glow?: string; head: (d: ShareData) => { small: string; big: string; smallFace?: Face; bigFace: Face; smallAfter?: boolean } };
const COMPACT: Record<HolidayId, CompactCfg> = {
  evergreen: { colors: ['#1B5240', '#10372D', '#0B2A22'], fg: '#F9F4E8', accent: GOLD, shape: 'arch', box: true, head: (d) => ({ small: 'Christmas in', smallFace: 'script', big: place(d), bigFace: 'serif' }) },
  snowcards: { colors: ['#CFE3F2', '#EAF3F9', '#FFFFFF'], fg: '#1C3D5E', accent: '#1F3F73', shape: 'pair', head: (d) => ({ small: 'WINTER POSTCARDS FROM', big: d.title, bigFace: 'script' }) },
  gift: { colors: ['#A3202E', '#7A1222', '#5E0D1A'], fg: '#FFF4DA', accent: GOLD, shape: 'circle', box: true, head: () => ({ small: 'MERRY CHRISTMAS', big: 'A Gift of Travel', bigFace: 'script' }) },
  countdown: { colors: ['#1A2342', '#0C1224', '#080D18'], fg: '#E9E6DA', accent: GOLD, shape: 'strip3', box: true, head: (d) => ({ small: 'MIDNIGHT COUNTDOWN', big: String((d.year ?? 2026) + 1), bigFace: 'serif' }) },
  neon: { colors: ['#111526', '#2A1150', '#5A1778'], fg: '#FFFFFF', accent: '#FFE1F3', shape: 'neon', glow: '#FF3FB4', head: (d) => ({ small: `IN ${place(d)}`, big: 'New Year', bigFace: 'script', smallAfter: true }) },
  memories: { colors: ['#FBF6EA', '#F6EEDB'], fg: '#352D25', accent: '#6B4A1E', shape: 'grid4', head: (d) => ({ small: `A YEAR IN · ${d.year ?? 2026}`, smallFace: 'serif', big: 'MEMORIES', bigFace: 'serif' }) },
};

function CompactPhotos({ shape, photos, zone, accent }: { shape: Shape; photos: (PhotoSpec | undefined)[]; zone: number; accent: string }) {
  if (shape === 'arch') {
    const w = Math.round(zone * 0.92);
    return (
      <View style={{ width: w, height: zone, padding: 4, borderWidth: 2, borderColor: accent, borderTopLeftRadius: w / 2, borderTopRightRadius: w / 2, borderBottomLeftRadius: 4, borderBottomRightRadius: 4 }}>
        <Photo photo={photos[0]} index={0} style={{ flex: 1, borderTopLeftRadius: w / 2, borderTopRightRadius: w / 2, borderBottomLeftRadius: 2, borderBottomRightRadius: 2 }} />
      </View>
    );
  }
  if (shape === 'pair') {
    const z = Math.round(zone * 0.84);
    return (
      <View style={{ width: z * 1.75, height: zone }}>
        <PostCard photo={photos[0]} index={1} left={0} top={0} w={z} h={z} rot={-7} />
        <PostCard photo={photos[1]} index={0} left={z * 0.75} top={zone - z} w={z} h={z} rot={6} />
      </View>
    );
  }
  if (shape === 'circle' || shape === 'neon') {
    const neon = shape === 'neon';
    return (
      <View style={{ width: zone, height: zone }}>
        {!neon && <LinearGradient colors={['#B8914A', GOLD, '#C9A45C']} style={{ position: 'absolute', left: -200, top: zone / 2 - 14, width: zone + 400, height: 28, transform: [{ rotate: '-20deg' }] }} />}
        {neon ? (
          <View style={{ flex: 1, borderRadius: zone / 2, padding: 4, backgroundColor: '#FF7AD9', shadowColor: '#FF3FB4', shadowOpacity: 0.9, shadowRadius: 14, shadowOffset: { width: 0, height: 0 }, elevation: 8 }}>
            <Photo photo={photos[0]} index={3} style={{ flex: 1, borderRadius: zone / 2 }} />
          </View>
        ) : (
          <LinearGradient colors={['#F4DA9B', '#B8914A']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1, borderRadius: zone / 2, padding: 4 }}>
            <Photo photo={photos[0]} index={0} style={{ flex: 1, borderRadius: zone / 2 }} />
          </LinearGradient>
        )}
      </View>
    );
  }
  if (shape === 'strip3') {
    return (
      <View style={{ width: 308, height: zone, flexDirection: 'row', gap: 8 }}>
        {[0, 1, 2].map((i) => <Photo key={i} photo={photos[i]} index={[0, 4, 1][i]} style={{ flex: 1, borderWidth: 1, borderColor: accent }} />)}
      </View>
    );
  }
  return (
    <View style={{ width: 312, height: zone, gap: 5 }}>
      {[0, 1].map((r) => (
        <View key={r} style={{ flex: 1, flexDirection: 'row', gap: 5 }}>
          {[0, 1].map((c) => <Photo key={c} photo={photos[r * 2 + c]} index={[0, 1, 2, 4][r * 2 + c]} style={{ flex: 1 }} />)}
        </View>
      ))}
    </View>
  );
}

/** เลย์เอาต์แบบเตี้ยของแม่แบบเทศกาล: หัวข้อ → รูป (สูงตามที่ว่าง) → เมือง วันที่ ยอด สถิติ ใช้สีและรูปทรงของแม่แบบเดิม */
function Compact({ id, d, photos, h, under }: HolidayProps & { id: HolidayId }) {
  const cfg = COMPACT[id];
  const tall = h >= 440;
  const hd = cfg.head(d);
  const top = tall ? 100 : 80;
  const bottom = tall ? 142 : 122;
  const zone = h - top - bottom;
  const small = <H f={hd.smallFace ?? 'sans'} s={hd.smallFace === 'script' ? (tall ? 20 : 16) : tall ? 11 : 10} c={hd.smallFace === 'script' ? cfg.accent : cfg.fg} ls={hd.smallFace === 'script' ? undefined : 2.6}>{hd.small}</H>;
  return (
    <View style={{ flex: 1 }}>
      <Fill colors={cfg.colors} />
      {under}
      <Brand c={cfg.fg} />
      <View style={{ position: 'absolute', left: 44, right: 44, top: 30, height: top - 34, justifyContent: 'center' }}>
        {!hd.smallAfter && small}
        <H tap={hd.big === place(d) || hd.big === d.title ? 'text' : undefined} f={hd.bigFace} w={700} s={tall ? 34 : 27} c={cfg.accent} ls={hd.bigFace === 'serif' ? 1.4 : undefined} style={[{ lineHeight: tall ? 42 : 34 }, cfg.glow ? { textShadowColor: cfg.glow, textShadowRadius: 14, textShadowOffset: { width: 0, height: 0 } } : null]}>{hd.big}</H>
        {hd.smallAfter && small}
      </View>
      <View style={{ position: 'absolute', left: 0, right: 0, top, height: zone, alignItems: 'center', justifyContent: 'center' }}>
        <CompactPhotos shape={cfg.shape} photos={photos} zone={zone} accent={cfg.accent === '#FFE1F3' ? GOLD : cfg.accent} />
      </View>
      <View style={{ position: 'absolute', left: 30, right: 30, bottom: tall ? 14 : 10, gap: tall ? 6 : 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
          <View style={{ flexShrink: 1 }}><Row icon="pin" c={cfg.fg} size={12} ls={1.6}>{place(d)}</Row></View>
          <Row icon="cal" c={cfg.fg} size={11}>{dates(d)}</Row>
        </View>
        {cfg.box ? (
          <View style={{ alignSelf: 'center', minWidth: 190, borderWidth: 1.5, borderColor: cfg.accent, borderRadius: 10, paddingVertical: 2, paddingHorizontal: 12 }}>
            <H tap="summary" f="serif" w={700} s={tall ? 28 : 24} c={cfg.accent} ls={1.2}>{amount(d)}</H>
          </View>
        ) : (
          <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: cfg.fg, marginHorizontal: 20 }}>
            <H tap="summary" f="serif" w={700} s={tall ? 30 : 26} c={cfg.accent} ls={1.4} style={cfg.glow ? { textShadowColor: cfg.glow, textShadowRadius: 12, textShadowOffset: { width: 0, height: 0 } } : undefined}>{amount(d)}</H>
          </View>
        )}
        <Stats d={d} c={cfg.fg} />
      </View>
    </View>
  );
}

const FULL: Record<HolidayId, (p: HolidayProps) => React.ReactElement> = { evergreen: Evergreen, snowcards: SnowCards, gift: Gift, countdown: Countdown, neon: Neon, memories: Memories };
const pick = (id: HolidayId) => function Holiday(p: HolidayProps) {
  const Full = FULL[id];
  return p.h >= 600 ? <Full {...p} /> : <Compact id={id} {...p} />;
};

export const HOLIDAY_MAP: Record<HolidayId, (p: HolidayProps) => React.ReactElement> = { evergreen: pick('evergreen'), snowcards: pick('snowcards'), gift: pick('gift'), countdown: pick('countdown'), neon: pick('neon'), memories: pick('memories') };
