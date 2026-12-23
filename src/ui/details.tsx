import React, { useMemo, useState } from 'react';
import { Image, Modal, Pressable, ScrollView, TextInput, View } from 'react-native';
import { CATEGORIES, CATEGORY_LABEL } from '../core/categories';
import { addTag, completeTag, MAX_ATTACHMENTS, MAX_TAG_LENGTH, MAX_TAGS, normalizeTag, removeTag, suggestTags } from '../core/tags';
import type { Attachment, Category, HistoryEntry, Place } from '../core/types';
import { useStore } from '../state/store';
import { CAT_ICON } from './category';
import { Icon, IconButton, T } from './kit';
import { attachmentUri } from './media';
import { AttachSheet, PlaceSheet } from './pickers';
import { useLayout, useTheme } from './theme';

/** ส่วนของรายจ่ายที่ผู้ใช้แก้ได้ในฟอร์มรายละเอียด */
export type Details = Pick<HistoryEntry, 'category' | 'tags' | 'note' | 'place' | 'attachments'>;

export const detailsOf = (h: HistoryEntry): Details => ({ category: h.category, tags: h.tags ?? [], note: h.note ?? '', place: h.place, attachments: h.attachments ?? [] });

export function FieldLabel({ label, hint }: { label: string; hint?: string }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
      <T w={700} size={14}>{label}</T>
      {hint && <T size={12} color={t.ink3}>{hint}</T>}
    </View>
  );
}

/** เลือกหมวด 1 อย่าง เป็นไทล์มีไอคอน */
export function CategoryTiles({ value, onChange }: { value: Category; onChange: (c: Category) => void }) {
  const t = useTheme();
  const { wide } = useLayout();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="หมวดค่าใช้จ่าย" style={{ flexDirection: 'row', gap: wide ? 8 : 6 }}>
      {CATEGORIES.map((c) => {
        const on = value === c;
        return (
          <Pressable key={c} accessibilityRole="radio" aria-checked={on} accessibilityState={{ checked: on }} accessibilityLabel={CATEGORY_LABEL[c]} onPress={() => onChange(c)} style={{ flex: 1, height: wide ? 76 : 68, borderRadius: 18, borderWidth: on ? 2 : 1, borderColor: on ? t.brand : t.line, backgroundColor: on ? t.brandT : t.s1, alignItems: 'center', justifyContent: 'center', gap: 4 }}>
            <Icon name={CAT_ICON[c]} size={wide ? 22 : 20} color={on ? t.brand : t.ink2} />
            <T w={on ? 700 : 500} size={wide ? 14 : 12} color={on ? t.brand : t.ink2} numberOfLines={1}>{CATEGORY_LABEL[c]}</T>
          </Pressable>
        );
      })}
    </View>
  );
}

/** แท็กอ่านอย่างเดียว (ในประวัติ) */
export function ReadTag({ label }: { label: string }) {
  const t = useTheme();
  return (
    <View style={{ height: 24, paddingHorizontal: 9, borderRadius: 12, backgroundColor: t.s2, justifyContent: 'center' }}>
      <T w={600} size={12} color={t.ink2}>{label}</T>
    </View>
  );
}

function SelectedTag({ label, onRemove, big }: { label: string; onRemove: () => void; big?: boolean }) {
  const t = useTheme();
  const h = big ? 40 : 36;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', height: h, paddingLeft: 12, paddingRight: 4, borderRadius: h / 2, backgroundColor: t.brandT }}>
      <T w={600} size={big ? 15 : 14} color={t.brand}>{label}</T>
      <Pressable accessibilityRole="button" accessibilityLabel={`ลบแท็ก ${label}`} onPress={onRemove} hitSlop={8} style={{ width: 28, height: 28, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="close" size={14} color={t.brand} stroke={2.6} />
      </Pressable>
    </View>
  );
}

export function SuggestTag({ label, onPress, big, on }: { label: string; onPress: () => void; big?: boolean; on?: boolean }) {
  const t = useTheme();
  const h = big ? 40 : 36;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: !!on }} accessibilityLabel={on ? `กรองด้วยแท็ก ${label} อยู่` : `แท็ก ${label}`} onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, height: h, paddingLeft: 10, paddingRight: 12, borderRadius: h / 2, borderWidth: 1, borderColor: on ? t.brand : t.line, backgroundColor: on ? t.brandT : t.s1 }}>
      <Icon name={on ? 'check' : 'plus'} size={14} color={t.brand} stroke={2.6} />
      <T w={on ? 600 : 500} size={big ? 15 : 14} color={on ? t.brand : t.ink}>{label}</T>
    </Pressable>
  );
}

/** ช่องแท็ก: ชิปที่เลือก + พิมพ์เพิ่ม + เติมคำอัตโนมัติ + แท็กแนะนำ */
export function TagField({ tags, onChange, category, onAt }: { tags: string[]; onChange: (tags: string[]) => void; category: Category; onAt?: () => void }) {
  const t = useTheme();
  const { wide } = useLayout();
  const { history } = useStore();
  const [text, setText] = useState('');
  const [focus, setFocus] = useState(false);
  const full = tags.length >= MAX_TAGS;
  const typed = normalizeTag(text);
  const matches = useMemo(() => completeTag(text, category, tags, history), [text, category, tags, history]);
  const suggestions = useMemo(() => suggestTags(category, tags, history, 8), [category, tags, history]);
  const add = (raw: string) => {
    onChange(addTag(tags, raw));
    setText('');
  };
  const onText = (v: string) => {
    // พิมพ์ @ ตัวแรก = ทางลัดไปเลือกสถานที่
    if (onAt && v.trim() === '@') {
      setText('');
      onAt();
      return;
    }
    // เว้นวรรคท้ายหรือจุลภาค = จบแท็ก
    if (/[,，]$/.test(v) && normalizeTag(v.slice(0, -1))) add(v.slice(0, -1));
    else setText(v.slice(0, MAX_TAG_LENGTH + 2));
  };
  const exact = matches.some((m) => m.tag.toLowerCase() === typed.toLowerCase());
  return (
    <View style={{ gap: 10 }}>
      <FieldLabel label="แท็ก" hint={`${tags.length} / ${MAX_TAGS}`} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, minHeight: wide ? 56 : 52, paddingVertical: focus ? 7 : 8, paddingHorizontal: focus ? 11 : 12, borderRadius: 18, borderWidth: focus ? 2 : 1, borderColor: full ? t.amber : focus ? t.brand : t.line, backgroundColor: full ? t.amberT : t.bg }}>
        {tags.map((tag) => <SelectedTag key={tag} label={tag} big={wide} onRemove={() => onChange(removeTag(tags, tag))} />)}
        {!full && (
          <TextInput
            accessibilityLabel="เพิ่มแท็ก"
            value={text}
            onChangeText={onText}
            onFocus={() => setFocus(true)}
            onBlur={() => setFocus(false)}
            onSubmitEditing={() => typed && add(text)}
            submitBehavior="submit"
            returnKeyType="done"
            autoCapitalize="none"
            placeholder={tags.length === 0 ? 'เพิ่มแท็ก เช่น ของฝาก' : 'เพิ่มแท็ก'}
            placeholderTextColor={t.ink3}
            style={{ flex: 1, minWidth: 96, height: 36, fontFamily: 'Prompt_400Regular', fontSize: wide ? 16 : 15, color: t.ink, padding: 0 }}
          />
        )}
      </View>
      {full && (
        <View accessibilityRole="alert" style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Icon name="alert" size={16} color={t.amber} />
          <T w={600} size={13} color={t.amber}>ครบ {MAX_TAGS} แท็กแล้ว ลบแท็กเดิมก่อนเพิ่มใหม่</T>
        </View>
      )}
      {!full && typed.length > 0 && (
        <View style={{ borderRadius: 18, borderWidth: 1, borderColor: t.line, backgroundColor: t.s1, overflow: 'hidden' }}>
          {matches.map((m, i) => (
            <Pressable key={m.tag} accessibilityRole="button" accessibilityLabel={`ใช้แท็ก ${m.tag}`} onPress={() => add(m.tag)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, paddingHorizontal: 14, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: t.line }}>
              <Icon name="tag" size={16} color={t.ink3} />
              <T size={15} style={{ flex: 1 }}>{m.tag}</T>
              {m.count > 0 && <T size={12} color={t.ink3}>ใช้ {m.count} ครั้ง</T>}
            </Pressable>
          ))}
          {!exact && (
            <Pressable accessibilityRole="button" onPress={() => add(text)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, paddingHorizontal: 14, borderTopWidth: matches.length === 0 ? 0 : 1, borderTopColor: t.line }}>
              <Icon name="plus" size={16} color={t.brand} stroke={2.6} />
              <T w={600} size={15} color={t.brand} style={{ flex: 1 }}>สร้างแท็กใหม่ “{typed}”</T>
            </Pressable>
          )}
        </View>
      )}
      {!full && typed.length === 0 && suggestions.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} keyboardShouldPersistTaps="handled">
          {suggestions.map((s) => <SuggestTag key={s} label={s} big={wide} onPress={() => add(s)} />)}
        </ScrollView>
      )}
    </View>
  );
}

/** ช่องสถานที่: ว่าง (เส้นประ) หรือมีค่า (ชื่อ + ปุ่มเปลี่ยน) */
export function PlaceField({ place, onPress }: { place?: Place; onPress: () => void }) {
  const t = useTheme();
  const { wide } = useLayout();
  const h = wide ? 56 : 52;
  if (!place) {
    return (
      <Pressable accessibilityRole="button" accessibilityLabel="เพิ่มสถานที่" onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: h, paddingHorizontal: 12, borderRadius: 18, borderWidth: 1, borderStyle: 'dashed', borderColor: t.ink3 }}>
        <Icon name="pin" size={20} color={t.brand} />
        <T w={600} size={15} color={t.brand}>@ เพิ่มสถานที่</T>
      </Pressable>
    );
  }
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`สถานที่ ${place.name} แตะเพื่อเปลี่ยน`} onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: h, paddingVertical: 6, paddingLeft: 12, paddingRight: 12, borderRadius: 18, borderWidth: 1, borderColor: t.line, backgroundColor: t.bg }}>
      <Icon name="pin" size={20} color={t.brand} />
      <View style={{ flex: 1 }}>
        <T w={600} size={15} numberOfLines={1}><T w={600} size={15} color={t.brand}>@</T>{place.name}</T>
        {place.detail && <T size={12} color={t.ink3} numberOfLines={1}>{place.detail}</T>}
      </View>
      <T w={600} size={14} color={t.brand}>เปลี่ยน</T>
    </Pressable>
  );
}

/** รูปย่อของไฟล์แนบ */
export function AttachmentThumb({ item, size = 72, onPress, onRemove }: { item: Attachment; size?: number; onPress?: () => void; onRemove?: () => void }) {
  const t = useTheme();
  return (
    <View style={{ width: size, height: size }}>
      <Pressable accessibilityRole={onPress ? 'button' : 'image'} accessibilityLabel={item.kind === 'pdf' ? `ไฟล์ PDF ${item.name ?? ''}` : 'รูปที่แนบ แตะเพื่อดูเต็มจอ'} disabled={!onPress} onPress={onPress} style={{ flex: 1, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: t.line, backgroundColor: item.kind === 'pdf' ? t.redT : t.s2, alignItems: 'center', justifyContent: 'center' }}>
        {item.kind === 'pdf' ? (
          <>
            <Icon name="file" size={size / 3} color={t.red} />
            <T w={700} size={11} color={t.red}>PDF</T>
          </>
        ) : (
          <Image source={{ uri: attachmentUri(item) }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        )}
      </Pressable>
      {onRemove && (
        <Pressable accessibilityRole="button" accessibilityLabel="ลบไฟล์แนบนี้" onPress={onRemove} hitSlop={8} style={{ position: 'absolute', top: -6, right: -6, width: 28, height: 28, borderRadius: 14, backgroundColor: t.neutral, borderWidth: 2, borderColor: t.s1, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="close" size={12} color={t.onNeutral} stroke={3} />
        </Pressable>
      )}
    </View>
  );
}

/** ดูรูปที่แนบเต็มจอ */
export function ImageViewer({ item, onClose }: { item: Attachment | null; onClose: () => void }) {
  return (
    <Modal visible={!!item} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable accessibilityRole="button" accessibilityLabel="ปิดรูป" onPress={onClose} style={{ flex: 1, backgroundColor: 'rgba(15,18,41,0.94)', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
        {item && <Image source={{ uri: attachmentUri(item) }} style={{ width: '100%', height: '82%' }} resizeMode="contain" />}
        <T w={600} size={15} color="#FFFFFF" style={{ marginTop: 16 }}>แตะเพื่อปิด</T>
      </Pressable>
    </Modal>
  );
}

export function AttachmentRow({ items, onChange }: { items: Attachment[]; onChange: (items: Attachment[]) => void }) {
  const t = useTheme();
  const [sheet, setSheet] = useState(false);
  const [view, setView] = useState<Attachment | null>(null);
  return (
    <View style={{ gap: 10 }}>
      <FieldLabel label="รูป / สลิป" hint={`${items.length} / ${MAX_ATTACHMENTS} ไฟล์`} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingTop: 6 }}>
        {items.map((a) => (
          <AttachmentThumb key={a.id} item={a} onPress={a.kind === 'image' ? () => setView(a) : undefined} onRemove={() => onChange(items.filter((x) => x.id !== a.id))} />
        ))}
        {items.length < MAX_ATTACHMENTS && (
          <Pressable accessibilityRole="button" accessibilityLabel="แนบรูปหรือสลิป" onPress={() => setSheet(true)} style={{ width: 72, height: 72, borderRadius: 16, borderWidth: 1, borderStyle: 'dashed', borderColor: t.ink3, alignItems: 'center', justifyContent: 'center', gap: 2 }}>
            <Icon name="plus" size={20} color={t.brand} stroke={2.4} />
            <T w={600} size={12} color={t.brand}>เพิ่ม</T>
          </Pressable>
        )}
      </View>
      <AttachSheet visible={sheet} onClose={() => setSheet(false)} count={items.length} onAdd={(add) => onChange([...items, ...add].slice(0, MAX_ATTACHMENTS))} />
      <ImageViewer item={view} onClose={() => setView(null)} />
    </View>
  );
}

/** ฟอร์มรายละเอียดค่าใช้จ่าย: หมวด แท็ก สถานที่ รูป/สลิป โน้ต */
export function DetailsForm({ value, onChange }: { value: Details; onChange: (patch: Partial<Details>) => void }) {
  const t = useTheme();
  const { wide } = useLayout();
  const [placeOpen, setPlaceOpen] = useState(false);
  const tags = value.tags ?? [];
  const noteField = (
    <View style={{ gap: 10, flex: wide ? 1 : undefined }}>
      <FieldLabel label="โน้ต" hint="ไม่บังคับ" />
      <TextInput accessibilityLabel="โน้ต" value={value.note ?? ''} onChangeText={(note) => onChange({ note: note.slice(0, 80) })} placeholder="เช่น ชื่อร้าน หรือซื้อให้ใคร" placeholderTextColor={t.ink3} returnKeyType="done" style={{ height: 52, borderRadius: 18, borderWidth: 1, borderColor: t.line, backgroundColor: t.bg, paddingHorizontal: 14, fontFamily: 'Prompt_400Regular', fontSize: 15, color: t.ink }} />
    </View>
  );
  const placeField = (
    <View style={{ gap: 10, flex: wide ? 1 : undefined }}>
      <FieldLabel label="สถานที่" hint={value.place?.lat !== undefined ? 'จาก GPS' : undefined} />
      <PlaceField place={value.place} onPress={() => setPlaceOpen(true)} />
    </View>
  );
  return (
    <View style={{ gap: 14 }}>
      <View style={{ gap: 10 }}>
        <FieldLabel label="หมวด" />
        <CategoryTiles value={value.category} onChange={(category) => onChange({ category })} />
      </View>
      <TagField tags={tags} category={value.category} onChange={(next) => onChange({ tags: next })} onAt={() => setPlaceOpen(true)} />
      {wide ? <View style={{ flexDirection: 'row', gap: 16 }}>{placeField}{noteField}</View> : placeField}
      <AttachmentRow items={value.attachments ?? []} onChange={(attachments) => onChange({ attachments })} />
      {!wide && noteField}
      <PlaceSheet visible={placeOpen} onClose={() => setPlaceOpen(false)} current={value.place} onPick={(place) => onChange({ place })} />
    </View>
  );
}

export { IconButton };
