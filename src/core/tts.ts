import * as Speech from 'expo-speech';
import { Alert, Linking, Platform } from 'react-native';

interface VoiceInfo {
  voice: Speech.Voice | null;
  available: boolean;
}

const voiceCache = new Map<string, VoiceInfo>();

async function findBestVoice(lang: string): Promise<VoiceInfo> {
  if (voiceCache.has(lang)) {
    return voiceCache.get(lang)!;
  }

  try {
    const voices = await Speech.getAvailableVoicesAsync();
    const langLower = lang.toLowerCase();
    const langBase = langLower.split('-')[0];

    // หา voice ที่ตรงกับภาษาที่ต้องการ (ต้องตรงจริงๆ)
    let match: Speech.Voice | undefined;

    // 1. ตรงเป๊ะ (ja-JP)
    match = voices.find(v => v.language.toLowerCase() === langLower);

    // 2. ตรงแค่ภาษาหลัก (ja)
    if (!match) {
      match = voices.find(v => v.language.toLowerCase() === langBase);
    }

    // 3. ขึ้นต้นด้วยภาษาหลัก- (ja-*) - ต้องตรง prefix เป๊ะ
    if (!match) {
      match = voices.find(v => {
        const vLang = v.language.toLowerCase();
        return vLang.startsWith(langBase + '-') || vLang.startsWith(langBase + '_');
      });
    }

    // ไม่ใช้ fallback ที่อาจผิดภาษา (เช่น ja ไป zh)
    const info: VoiceInfo = { voice: match ?? null, available: !!match };
    voiceCache.set(lang, info);
    return info;
  } catch {
    const info: VoiceInfo = { voice: null, available: true };
    voiceCache.set(lang, info);
    return info;
  }
}

export async function checkLanguageAvailable(lang: string): Promise<boolean> {
  const info = await findBestVoice(lang);
  return info.available;
}

export function getLangDisplayName(lang: string): string {
  const names: Record<string, string> = {
    'zh-CN': 'ภาษาจีนกลาง',
    'ja-JP': 'ภาษาญี่ปุ่น',
    'en-US': 'ภาษาอังกฤษ (อเมริกา)',
    'en-SG': 'ภาษาอังกฤษ (สิงคโปร์)',
    'vi-VN': 'ภาษาเวียดนาม',
    'ko-KR': 'ภาษาเกาหลี',
    'th-TH': 'ภาษาไทย',
  };
  return names[lang] ?? lang;
}

export function openTTSSettings() {
  if (Platform.OS === 'android') {
    Linking.sendIntent('com.android.settings.TTS_SETTINGS').catch(() => {
      Linking.openSettings();
    });
  } else {
    Linking.openURL('app-settings:').catch(() => undefined);
  }
}

export async function speak(text: string, lang: string, options?: { rate?: number }): Promise<void> {
  const rate = options?.rate ?? 0.85;

  // หยุดเสียงเก่าก่อน
  await Speech.stop().catch(() => undefined);

  // หา voice ที่เหมาะสม
  const info = await findBestVoice(lang);

  // Android: ถ้าไม่มี voice ที่ตรงภาษา แจ้งเตือนให้ดาวน์โหลด
  if (Platform.OS === 'android' && !info.voice) {
    const langName = getLangDisplayName(lang);
    Alert.alert(
      `ยังไม่มีเสียง${langName}`,
      `เครื่องนี้ยังไม่ได้ติดตั้งเสียง${langName}\n\nไปที่การตั้งค่า → Text-to-speech → กดที่ ⚙️ → Install voice data → เลือกภาษาที่ต้องการ`,
      [
        { text: 'ยกเลิก', style: 'cancel' },
        {
          text: 'เปิดการตั้งค่า',
          onPress: openTTSSettings,
        },
      ]
    );
    return;
  }

  // พูดโดยใช้ voice ที่หาได้
  if (info.voice && Platform.OS === 'android') {
    Speech.speak(text, {
      voice: info.voice.identifier,
      rate,
    });
  } else {
    Speech.speak(text, { language: lang, rate });
  }
}

export async function speakWithFallback(text: string, lang: string, options?: { rate?: number }): Promise<void> {
  const rate = options?.rate ?? 0.85;

  await Speech.stop().catch(() => undefined);

  const info = await findBestVoice(lang);

  return new Promise((resolve) => {
    const speakOpts: Speech.SpeechOptions = {
      rate,
      onError: () => {
        if (lang !== 'en-US') {
          Speech.speak(text, { language: 'en-US', rate, onDone: resolve, onError: () => resolve() });
        } else {
          resolve();
        }
      },
      onDone: resolve,
    };

    if (info.voice && Platform.OS === 'android') {
      speakOpts.voice = info.voice.identifier;
    } else {
      speakOpts.language = lang;
    }

    Speech.speak(text, speakOpts);
  });
}

export async function getAvailableLanguages(): Promise<string[]> {
  try {
    const voices = await Speech.getAvailableVoicesAsync();
    const langs = new Set(voices.map(v => v.language));
    return Array.from(langs).sort();
  } catch {
    return [];
  }
}
