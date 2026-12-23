import type { Category } from '../core/types';
import { IconName, Theme } from './theme';

export const CAT_ICON: Record<Category, IconName> = { food: 'food', transport: 'train', lodging: 'bed', shopping: 'bag', other: 'ticket' };

/** สีไอคอนและพื้นของแต่ละหมวด [ตัว, พื้น] */
export function catTone(t: Theme): Record<Category, [string, string]> {
  return { food: [t.brand, t.brandT], transport: [t.teal, t.tealT], lodging: [t.plum, t.plumT], shopping: [t.amber, t.amberT], other: [t.ink2, t.s2] };
}

/** สีของแต่ละหมวดในกราฟสัดส่วน */
export function catColor(t: Theme): Record<Category, string> {
  return { food: t.brand, shopping: t.sun, transport: t.teal, lodging: t.plum, other: t.ink3 };
}
