/** แม่แบบเทศกาลและสติกเกอร์ของรูปแชร์ทริป (เฉพาะข้อมูลและการคำนวณ ไม่ขึ้นกับ React Native) */

export const CHRISTMAS_STICKERS = ['bauble-red', 'bow-red', 'candy-cane', 'christmas-tree', 'fairy-lights', 'frosted-pinecone', 'gift-box', 'holly-berries', 'ornaments-cluster', 'pine-sprig', 'snowflake', 'star-champagne'] as const;
export const NEW_YEAR_STICKERS = ['confetti-gold', 'dotted-halo', 'firework-cyan', 'firework-gold', 'firework-magenta', 'firework-white', 'gold-corner', 'party-popper', 'ribbon-gold', 'sparkle-gold', 'stars-gold', 'year-2027'] as const;
export type StickerKey = (typeof CHRISTMAS_STICKERS)[number] | (typeof NEW_YEAR_STICKERS)[number];
export const STICKER_KEYS: StickerKey[] = [...CHRISTMAS_STICKERS, ...NEW_YEAR_STICKERS];

export const STICKER_NAME: Record<StickerKey, string> = {
  'bauble-red': 'ลูกบอลแดง', 'bow-red': 'โบว์แดง', 'candy-cane': 'ไม้เท้าลูกกวาด', 'christmas-tree': 'ต้นคริสต์มาส', 'fairy-lights': 'ไฟประดับ', 'frosted-pinecone': 'ลูกสน',
  'gift-box': 'กล่องของขวัญ', 'holly-berries': 'ฮอลลี่', 'ornaments-cluster': 'ลูกบอลประดับ', 'pine-sprig': 'กิ่งสน', snowflake: 'เกล็ดหิมะ', 'star-champagne': 'ดาว',
  'confetti-gold': 'กระดาษโปรย', 'dotted-halo': 'วงจุดทอง', 'firework-cyan': 'พลุฟ้า', 'firework-gold': 'พลุทอง', 'firework-magenta': 'พลุชมพู', 'firework-white': 'พลุขาว',
  'gold-corner': 'มุมลายทอง', 'party-popper': 'ปาร์ตี้ป๊อปเปอร์', 'ribbon-gold': 'ริบบิ้นทอง', 'sparkle-gold': 'ประกายทอง', 'stars-gold': 'ดาวทอง', 'year-2027': 'เลข 2027',
};

/** สติกเกอร์หนึ่งชิ้นบนการ์ด — พิกัดเป็นหน่วยของการ์ด (กว้าง 360) x, y คือจุดกึ่งกลาง */
export interface Sticker {
  id: string;
  key: StickerKey;
  x: number;
  y: number;
  size: number;
  /** องศา ตามเข็มนาฬิกา */
  rot: number;
  opacity?: number;
  flip?: boolean;
  /** อยู่ใต้ข้อความและรูปของแม่แบบ (ของตกแต่งพื้นหลัง) */
  back?: boolean;
}

export type HolidayId = 'evergreen' | 'snowcards' | 'gift' | 'countdown' | 'neon' | 'memories';
export const HOLIDAY_IDS: HolidayId[] = ['evergreen', 'snowcards', 'gift', 'countdown', 'neon', 'memories'];
export const isHolidayId = (id: string): id is HolidayId => (HOLIDAY_IDS as string[]).includes(id);

export const MIN_STICKER = 24;
export const MAX_STICKER = 280;
export const MAX_STICKERS = 16;
export const CARD_W = 360;
export const HOLIDAY_H = 640;

type Seed = [key: StickerKey, left: number, top: number, size: number, rot?: number, opacity?: number, flags?: 'flip' | 'back' | 'flip back'];

// ตำแหน่งตั้งต้นวัดจากมุมซ้ายบน (ตามดีไซน์) แล้วแปลงเป็นจุดกึ่งกลางตอนสร้าง
const SEEDS: Record<HolidayId, Seed[]> = {
  evergreen: [['pine-sprig', -34, -22, 150, -28], ['ornaments-cluster', 238, -6, 130, 6], ['bow-red', 122, 262, 116], ['snowflake', 26, 340, 30, 0, 0.7], ['snowflake', 304, 336, 30, 0, 0.7], ['christmas-tree', -22, 520, 112], ['christmas-tree', 270, 520, 112, 0, 1, 'flip']],
  snowcards: [['pine-sprig', -40, -30, 150, -30, 1, 'back'], ['snowflake', 286, 6, 78, 10, 0.9, 'back'], ['snowflake', -20, 170, 60, 0, 0.6, 'back'], ['holly-berries', 262, 112, 86, 14], ['candy-cane', 2, 300, 64, -18], ['snowflake', 300, 566, 56, 20, 0.75]],
  gift: [['bow-red', 26, 112, 112, -14], ['ornaments-cluster', 236, 292, 104, 8], ['star-champagne', 6, 548, 64, -12, 0.9], ['bauble-red', 290, 560, 60]],
  countdown: [['confetti-gold', -50, -50, 170, 0, 0.8, 'back'], ['firework-gold', 262, -20, 120, 0, 0.75, 'back'], ['firework-gold', -36, 150, 96, 0, 0.55, 'back'], ['ribbon-gold', -22, 300, 70, 0, 0.9], ['ribbon-gold', 316, 214, 60, 40, 0.9], ['firework-gold', -30, 536, 104, 0, 0.5, 'back'], ['stars-gold', 284, 560, 70, 0, 0.9], ['sparkle-gold', 150, 566, 60, 0, 0.8]],
  neon: [['firework-magenta', -34, -4, 150, 0, 1, 'back'], ['firework-cyan', 252, -10, 130, 0, 1, 'back'], ['firework-magenta', 286, 104, 84, 0, 0.9, 'back'], ['firework-white', -30, 300, 90, 0, 0.7, 'back']],
  memories: [['gold-corner', -10, -10, 96], ['gold-corner', 274, -10, 96, 0, 1, 'flip'], ['sparkle-gold', 16, 56, 44, 0, 0.9], ['sparkle-gold', 300, 60, 40, 0, 0.9], ['stars-gold', -6, 520, 90, 0, 0.9], ['confetti-gold', 250, 500, 130, 0, 0.7, 'back']],
};

/**
 * สติกเกอร์ตั้งต้นของแม่แบบเทศกาล (แม่แบบอื่นไม่มี) — ผู้ใช้ย้าย ย่อ/ขยาย หมุน ลบได้ทุกชิ้น
 * ตำแหน่งออกแบบไว้สำหรับการ์ดสูง 640 (9:16) การ์ดที่เตี้ยกว่า (4:5, 1:1) ย่อขนาดและระยะตามสัดส่วน ยึดขอบซ้าย/ขวาเดิม
 * และตัดชิ้นที่อยู่กลางการ์ดออก เพราะจะทับรูปและข้อความของเลย์เอาต์แบบเตี้ย
 */
export function defaultStickers(template: string, cardH: number = HOLIDAY_H): Sticker[] {
  if (!isHolidayId(template)) return [];
  const f = Math.min(1, cardH / HOLIDAY_H);
  const out: Sticker[] = [];
  SEEDS[template].forEach(([key, left, top, size, rot = 0, opacity = 1, flags = ''], i) => {
    const back = flags.includes('back');
    const centre = left + size / 2;
    if (f < 1 && !back && centre > 100 && centre < 260) return;
    const z = Math.round(size * f);
    const x = centre < CARD_W / 2 ? left * f + z / 2 : CARD_W - (CARD_W - left - size) * f - z / 2;
    out.push({
      id: `${template}-${i}`,
      key,
      x: Math.round(x * 10) / 10,
      y: Math.round((top * f + z / 2) * 10) / 10,
      size: z,
      rot,
      ...(opacity !== 1 ? { opacity } : {}),
      ...(flags.includes('flip') ? { flip: true } : {}),
      ...(back ? { back: true } : {}),
    });
  });
  return out;
}

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

/** ย้ายสติกเกอร์ โดยให้จุดกึ่งกลางอยู่ในการ์ดเสมอ (ลากออกนอกขอบได้ครึ่งชิ้น จะได้หยิบกลับมาได้) */
export function moveSticker(s: Sticker, x: number, y: number, cardH: number): Sticker {
  return { ...s, x: Math.round(clamp(x, 0, CARD_W)), y: Math.round(clamp(y, 0, cardH)) };
}

export function resizeSticker(s: Sticker, factor: number): Sticker {
  return { ...s, size: Math.round(clamp(s.size * factor, MIN_STICKER, MAX_STICKER)) };
}

export function rotateSticker(s: Sticker, delta: number): Sticker {
  return { ...s, rot: (((s.rot + delta) % 360) + 360) % 360 };
}

/** เพิ่มสติกเกอร์ใหม่กลางการ์ด (เกินจำนวนสูงสุดคืนรายการเดิม) */
export function addSticker(list: Sticker[], key: StickerKey, cardH: number, id: string): Sticker[] {
  if (list.length >= MAX_STICKERS) return list;
  return [...list, { id, key, x: CARD_W / 2, y: Math.round(cardH / 2), size: key === 'year-2027' ? 150 : 96, rot: 0 }];
}

/** ช่วงเทศกาลที่แม่แบบเทศกาลขึ้นก่อน: 1 ธ.ค. – 10 ม.ค. */
export function isHolidaySeason(now: number): boolean {
  const d = new Date(now);
  const m = d.getMonth();
  return m === 11 || (m === 0 && d.getDate() <= 10);
}
