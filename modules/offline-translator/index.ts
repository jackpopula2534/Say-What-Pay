export type NativeTranslateStatus = 'installed' | 'supported' | 'unsupported';

export interface OfflineTranslatorNative {
  getStatus: (sourceLang: string, targetLang: string) => Promise<NativeTranslateStatus>;
  translate: (text: string, sourceLang: string, targetLang: string) => Promise<string>;
}

let cached: OfflineTranslatorNative | null | undefined;

export function getOfflineTranslator(): OfflineTranslatorNative | null {
  if (cached !== undefined) return cached;
  cached = null;
  try {
    const expo = require('expo'); // eslint-disable-line @typescript-eslint/no-require-imports
    const mod = expo?.requireOptionalNativeModule?.('OfflineTranslator');
    if (mod?.translate && mod?.getStatus) {
      cached = mod as OfflineTranslatorNative;
    }
  } catch {
    cached = null;
  }
  return cached;
}
