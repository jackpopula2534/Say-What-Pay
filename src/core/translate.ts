import { getOfflineTranslator, NativeTranslateStatus, OfflineTranslatorNative } from '../../modules/offline-translator';
import { PHRASES, PhraseGroupId, searchPhrases } from './phrases';

export type TranslateSource = 'preset' | 'offline-device';
export type TranslateStatus = NativeTranslateStatus | 'unavailable';
export type TranslateError = 'empty' | 'unavailable' | 'unsupported' | 'failed';

export interface TranslateResult {
  sourceText: string;
  translated: string;
  source: TranslateSource;
  reading?: string;
  readingTh?: string;
  group?: PhraseGroupId;
  phraseId?: string;
}

export type TranslateOutcome =
  | { ok: true; result: TranslateResult }
  | { ok: false; error: TranslateError };

/** ตรวจว่าโมดูลแปลภาษาออฟไลน์บนเครื่องพร้อมใช้งานใน build นี้หรือไม่ */
export function translatorMode(native: OfflineTranslatorNative | null = getOfflineTranslator()): 'device' | 'unavailable' {
  return native ? 'device' : 'unavailable';
}

/** ตรวจสถานะชุดภาษาออฟไลน์สำหรับแปล ไทย → ภาษาปลายทาง */
export async function checkOfflineStatus(
  targetLang: string,
  native: OfflineTranslatorNative | null = getOfflineTranslator(),
): Promise<TranslateStatus> {
  if (!native) return 'unavailable';
  try {
    return await native.getStatus('th', targetLang);
  } catch {
    return 'unavailable';
  }
}

/**
 * แปลข้อความภาษาไทยเป็นภาษาปลายทางแบบออฟไลน์:
 * 1. ถ้าตรงกับประโยคสำเร็จรูปในแอป (คะแนนตรงสูง) คืนค่าทันทีพร้อมคำอ่านไทย
 * 2. ถ้าเป็นประโยคอิสระ เรียกโมดูลแปลออฟไลน์บนเครื่อง (iOS Translation / Android ML Kit)
 */
export async function translateThai(
  rawText: string,
  targetLang: string,
  native: OfflineTranslatorNative | null = getOfflineTranslator(),
): Promise<TranslateOutcome> {
  const text = rawText.trim();
  if (!text) return { ok: false, error: 'empty' };

  const phrases = PHRASES[targetLang] ?? [];
  const matches = searchPhrases(phrases, text);
  if (matches.length > 0 && matches[0].score >= 90) {
    const p = matches[0].phrase;
    return {
      ok: true,
      result: {
        sourceText: text,
        translated: p.local,
        source: 'preset',
        reading: p.reading,
        readingTh: p.readingTh,
        group: p.group,
        phraseId: p.id,
      },
    };
  }

  if (!native) {
    return { ok: false, error: 'unavailable' };
  }

  try {
    const translated = (await native.translate(text, 'th', targetLang)).trim();
    if (!translated) return { ok: false, error: 'failed' };
    return {
      ok: true,
      result: {
        sourceText: text,
        translated,
        source: 'offline-device',
      },
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('UNSUPPORTED')) return { ok: false, error: 'unsupported' };
    return { ok: false, error: 'failed' };
  }
}
