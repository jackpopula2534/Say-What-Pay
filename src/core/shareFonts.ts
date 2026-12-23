/** ชุดฟอนต์ของรูปแชร์ทริป (เฉพาะชื่อฟอนต์ ไม่โหลดไฟล์ — ไฟล์ฟอนต์อยู่ที่ ui/shareFonts.ts) */
export type Weight = 400 | 500 | 600 | 700 | 800;
type Family = Record<Weight, string>;
export type FontId = 'prompt' | 'mali' | 'trirong' | 'chakra' | 'charm';

const PROMPT: Family = { 400: 'Prompt_400Regular', 500: 'Prompt_500Medium', 600: 'Prompt_600SemiBold', 700: 'Prompt_700Bold', 800: 'Prompt_800ExtraBold' };
const MALI: Family = { 400: 'Mali_400Regular', 500: 'Mali_400Regular', 600: 'Mali_600SemiBold', 700: 'Mali_700Bold', 800: 'Mali_700Bold' };
const TRIRONG: Family = { 400: 'Trirong_400Regular', 500: 'Trirong_500Medium', 600: 'Trirong_500Medium', 700: 'Trirong_700Bold', 800: 'Trirong_700Bold' };
const PLAYFAIR: Family = { 400: 'PlayfairDisplay_500Medium', 500: 'PlayfairDisplay_500Medium', 600: 'PlayfairDisplay_500Medium', 700: 'PlayfairDisplay_700Bold', 800: 'PlayfairDisplay_700Bold' };
const CHAKRA: Family = { 400: 'ChakraPetch_400Regular', 500: 'ChakraPetch_400Regular', 600: 'ChakraPetch_600SemiBold', 700: 'ChakraPetch_700Bold', 800: 'ChakraPetch_700Bold' };
const CHARM: Family = { 400: 'Charm_400Regular', 500: 'Charm_400Regular', 600: 'Charm_700Bold', 700: 'Charm_700Bold', 800: 'Charm_700Bold' };
const SARABUN: Family = { 400: 'Sarabun_400Regular', 500: 'Sarabun_400Regular', 600: 'Sarabun_600SemiBold', 700: 'Sarabun_600SemiBold', 800: 'Sarabun_600SemiBold' };

/**
 * ชุดฟอนต์: body = ข้อความทั่วไปและตัวเลข, title = ชื่อเมือง/หัวข้อ
 * latinTitle = ฟอนต์หัวข้อที่ใช้เมื่อข้อความไม่มีอักษรไทย (เช่น Playfair ไม่มีอักษรไทย จึงใช้เฉพาะชื่อภาษาอังกฤษ)
 */
export const FONT_SETS: Record<FontId, { name: string; sample: string; body: Family; title: Family; latinTitle?: Family }> = {
  prompt: { name: 'Prompt', sample: 'มาตรฐาน', body: PROMPT, title: PROMPT },
  mali: { name: 'Mali', sample: 'ลายมือ', body: MALI, title: MALI },
  trirong: { name: 'Trirong', sample: 'มีเชิง', body: TRIRONG, title: TRIRONG, latinTitle: PLAYFAIR },
  chakra: { name: 'Chakra Petch', sample: 'เหลี่ยม', body: CHAKRA, title: CHAKRA },
  charm: { name: 'Charm', sample: 'พู่กัน', body: SARABUN, title: CHARM },
};
export const FONT_IDS: FontId[] = ['prompt', 'mali', 'trirong', 'chakra', 'charm'];

const THAI = /[\u0E00-\u0E7F]/;

/** ชื่อฟอนต์ที่ใช้จริงสำหรับข้อความหนึ่งก้อน */
export function fontFamily(id: FontId, weight: Weight, title: boolean, text: string): string {
  const set = FONT_SETS[id];
  if (!title) return set.body[weight];
  if (set.latinTitle && !THAI.test(text)) return set.latinTitle[weight];
  return set.title[weight];
}
