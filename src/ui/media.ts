import * as DocumentPicker from 'expo-document-picker';
import { copyAsync, deleteAsync, documentDirectory, getInfoAsync, makeDirectoryAsync } from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { Linking, Platform } from 'react-native';
import type { Attachment, Place } from '../core/types';

const DIR = 'attachments/';
const newId = () => `${Date.now()}-${Math.round(Math.random() * 1e6)}`;

/** path จริงของไฟล์แนบ (ประกอบจากโฟลเดอร์เอกสารของแอป ณ ตอนแสดงผล) */
export function attachmentUri(a: Attachment): string {
  if (a.file.includes(':') || a.file.startsWith('/') || !documentDirectory) return a.file;
  return documentDirectory + DIR + a.file;
}

/** คัดลอกไฟล์ที่เลือกเข้ามาเก็บในแอป เพื่อให้ยังเปิดได้แม้รูปต้นฉบับถูกลบ (บนเว็บเก็บ uri เดิม) */
async function keep(uri: string, kind: Attachment['kind'], name?: string | null): Promise<Attachment> {
  const id = newId();
  if (Platform.OS === 'web' || !documentDirectory) return { id, file: uri, kind, name: name ?? undefined };
  try {
    const dir = documentDirectory + DIR;
    const info = await getInfoAsync(dir);
    if (!info.exists) await makeDirectoryAsync(dir, { intermediates: true });
    const ext = (name ?? uri).split('?')[0].split('.').pop()?.toLowerCase();
    const file = `${id}.${ext && ext.length <= 5 ? ext : kind === 'pdf' ? 'pdf' : 'jpg'}`;
    await copyAsync({ from: uri, to: dir + file });
    return { id, file, kind, name: name ?? undefined };
  } catch {
    return { id, file: uri, kind, name: name ?? undefined };
  }
}

export type PickResult = { items: Attachment[]; denied?: boolean };

export async function pickFromCamera(): Promise<PickResult> {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) return { items: [], denied: true };
  const res = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.7 });
  if (res.canceled) return { items: [] };
  return { items: await Promise.all(res.assets.map((a) => keep(a.uri, 'image', a.fileName))) };
}

export async function pickFromLibrary(limit: number): Promise<PickResult> {
  const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7, allowsMultipleSelection: limit > 1, selectionLimit: limit });
  if (res.canceled) return { items: [] };
  return { items: await Promise.all(res.assets.slice(0, limit).map((a) => keep(a.uri, 'image', a.fileName))) };
}

export async function pickDocument(): Promise<PickResult> {
  const res = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'image/*'], copyToCacheDirectory: true });
  if (res.canceled) return { items: [] };
  return { items: await Promise.all(res.assets.slice(0, 1).map((a) => keep(a.uri, a.mimeType === 'application/pdf' || a.name.toLowerCase().endsWith('.pdf') ? 'pdf' : 'image', a.name))) };
}

/** เลือกรูปสำหรับรูปแชร์ทริป (ไม่คัดลอกเก็บ ใช้ uri ชั่วคราวของตัวเลือกรูป) */
export async function pickPhotos(limit: number): Promise<string[]> {
  const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.9, allowsMultipleSelection: limit > 1, selectionLimit: limit });
  return res.canceled ? [] : res.assets.slice(0, limit).map((a) => a.uri);
}

/**
 * ตำแหน่งปัจจุบันพร้อมชื่อสถานที่
 *  ask = true  : ขอสิทธิ์ถ้ายังไม่เคยขอ (ใช้เมื่อผู้ใช้กดเอง)
 *  ask = false : ใช้เฉพาะเมื่ออนุญาตไว้แล้ว (ใช้ตอนใส่ให้อัตโนมัติ)
 * คืน 'denied' เมื่อไม่ได้รับสิทธิ์ และ null เมื่อหาตำแหน่งไม่ได้
 */
/** หาชื่อสถานที่จากพิกัด (ต้องมีเน็ต) — คืน null ถ้าหาไม่ได้ */
export async function nameOfPosition(lat: number, lng: number): Promise<Pick<Place, 'name' | 'detail'> | null> {
  try {
    const [a] = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
    const name = a?.street || a?.name || a?.district || a?.city;
    if (!name) return null;
    return { name, detail: [a.district, a.city].filter((x) => x && x !== name).join(' · ') || undefined };
  } catch {
    return null;
  }
}

export async function currentPlace(ask: boolean): Promise<Place | 'denied' | null> {
  try {
    const perm = ask ? await Location.requestForegroundPermissionsAsync() : await Location.getForegroundPermissionsAsync();
    if (!perm.granted) return 'denied';
    const pos = (await Location.getLastKnownPositionAsync({ maxAge: 2 * 60 * 1000 })) ?? (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
    const { latitude: lat, longitude: lng } = pos.coords;
    const named = await nameOfPosition(lat, lng);
    if (named) return { ...named, lat, lng };
    // ออฟไลน์: เก็บพิกัดไว้ก่อน แล้วเติมชื่อให้เมื่อมีเน็ต (ดู usePlaceBackfill)
    return { name: `พิกัด ${lat.toFixed(4)}, ${lng.toFixed(4)}`, detail: 'รอเติมชื่อสถานที่เมื่อมีเน็ต', lat, lng, pending: true };
  } catch {
    return null;
  }
}

export function openInMaps(p: Place): void {
  const q = p.lat !== undefined && p.lng !== undefined ? `${p.lat},${p.lng}` : encodeURIComponent(p.name);
  const url = Platform.OS === 'ios' ? `https://maps.apple.com/?q=${encodeURIComponent(p.name)}${p.lat !== undefined ? `&ll=${p.lat},${p.lng}` : ''}` : `https://www.google.com/maps/search/?api=1&query=${q}`;
  Linking.openURL(url).catch(() => undefined);
}

/** ลบไฟล์แนบที่เก็บไว้ในแอป (ใช้ตอนลบทริปพร้อมรายจ่าย) — ลบไม่สำเร็จไม่ถือเป็นข้อผิดพลาด */
export async function deleteAttachmentFiles(items: Attachment[]): Promise<void> {
  if (Platform.OS === 'web' || !documentDirectory) return;
  for (const a of items) {
    if (a.file.includes(':') || a.file.startsWith('/')) continue;
    try {
      await deleteAsync(documentDirectory + DIR + a.file, { idempotent: true });
    } catch {
      // ข้ามไฟล์ที่ลบไม่ได้
    }
  }
}
