import React from 'react';
import { Image, View } from 'react-native';
import { stickers as STICKER_IMAGES, stickersSmall as STICKER_SMALL } from '../../assets/holiday';
import type { Sticker, StickerKey } from '../core/holiday';

/** ภาพสติกเกอร์หนึ่งชิ้น (ใช้ทั้งในการ์ดและในแผงเลือกสติกเกอร์) */
export function StickerImage({ name, size }: { name: StickerKey; size: number }) {
  // ขนาดแสดงไม่เกิน 64 ใช้ภาพชุดย่อ
  return <Image source={(size <= 64 ? STICKER_SMALL : STICKER_IMAGES)[name]} resizeMode="contain" accessible={false} style={{ width: size, height: size }} />;
}

/** ชั้นสติกเกอร์บนการ์ด: วางตามจุดกึ่งกลาง ไม่รับการแตะ (การลากทำที่ชั้นแก้ไขของหน้าแต่งรูป) */
export function StickerLayer({ stickers, small }: { stickers: Sticker[]; small?: boolean }) {
  if (stickers.length === 0) return null;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }}>
      {stickers.map((s) => (
        <Image
          key={s.id}
          source={(small ? STICKER_SMALL : STICKER_IMAGES)[s.key]}
          resizeMode="contain"
          accessible={false}
          style={{ position: 'absolute', left: s.x - s.size / 2, top: s.y - s.size / 2, width: s.size, height: s.size, opacity: s.opacity ?? 1, transform: [{ rotate: `${s.rot}deg` }, { scaleX: s.flip ? -1 : 1 }] }}
        />
      ))}
    </View>
  );
}
