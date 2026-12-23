import { Platform } from 'react-native';

/**
 * ตัวฟังเสียง (Speech-to-Text)
 *
 * - โหมด 'device': ใช้ระบบรู้จำเสียงของเครื่อง (iOS Speech / Android SpeechRecognizer) ผ่าน expo-speech-recognition
 *   ไม่ต้องมี API key แต่ต้องรันเป็น development build (npx expo run:ios | run:android) — ใช้ใน Expo Go ไม่ได้
 * - โหมด 'mock': ใช้เมื่อไม่มีโมดูล native (Expo Go, เว็บ) คืนประโยคตัวอย่างวนไปเพื่อทดสอบ flow
 *
 * ถ้าภายหลังเปลี่ยนไปใช้บริการ cloud ให้แก้เฉพาะไฟล์นี้ ส่วนอื่นของแอปรับแค่ข้อความที่ถอดได้
 */
export type ListenError = 'permission' | 'no-speech' | 'unsupported-language' | 'network' | 'unavailable';

export interface ListenCallbacks {
  onPartial: (text: string) => void;
  onFinal: (text: string, confidence?: number) => void;
  onError: (error: ListenError) => void;
}

export interface ListenHandle {
  /** หยุดฟังแล้วใช้สิ่งที่ได้ยินมาจนถึงตอนนี้ */
  stop: () => void;
  /** ยกเลิก ไม่เรียก callback ใดอีก */
  cancel: () => void;
}

type Sub = { remove: () => void };
interface NativeSpeech {
  requestPermissionsAsync: () => Promise<{ granted: boolean }>;
  isRecognitionAvailable: () => boolean;
  start: (options: { lang: string; interimResults: boolean; continuous: boolean; maxAlternatives?: number }) => void;
  stop: () => void;
  abort: () => void;
  addListener: (event: string, cb: (ev: any) => void) => Sub; // eslint-disable-line @typescript-eslint/no-explicit-any
}

let native: NativeSpeech | null | undefined;
function loadNative(): NativeSpeech | null {
  if (native !== undefined) return native;
  native = null;
  if (Platform.OS === 'web') return native;
  try {
    // ตรวจด้วย requireOptionalNativeModule ก่อน เพื่อไม่ให้ require('expo-speech-recognition')
    // โยน error ตอนโหลดโมดูลใน Expo Go หรือ build ที่ยังไม่ได้ลิงก์ ExpoSpeechRecognition
    const expo = require('expo'); // eslint-disable-line @typescript-eslint/no-require-imports
    if (!expo?.requireOptionalNativeModule?.('ExpoSpeechRecognition')) return native;
    const mod = require('expo-speech-recognition'); // eslint-disable-line @typescript-eslint/no-require-imports
    if (mod?.ExpoSpeechRecognitionModule?.start) native = mod.ExpoSpeechRecognitionModule as NativeSpeech;
  } catch {
    native = null;
  }
  return native;
}

export function listenerMode(): 'device' | 'mock' {
  return loadNative() ? 'device' : 'mock';
}

const ERROR_MAP: Record<string, ListenError> = {
  'not-allowed': 'permission',
  'service-not-allowed': 'unavailable',
  'language-not-supported': 'unsupported-language',
  network: 'network',
  'no-speech': 'no-speech',
  'audio-capture': 'unavailable',
};

function listenDevice(mod: NativeSpeech, lang: string, cb: ListenCallbacks): ListenHandle {
  let done = false;
  let last = '';
  let lastConfidence: number | undefined;
  let started = false;
  let timeout: ReturnType<typeof setTimeout> | null = null;
  const subs: Sub[] = [];

  const clearTimer = () => {
    if (timeout) {
      clearTimeout(timeout);
      timeout = null;
    }
  };

  const finish = (fn: () => void) => {
    if (done) return;
    done = true;
    clearTimer();
    subs.forEach((s) => s.remove());
    fn();
  };

  subs.push(
    mod.addListener('start', () => {
      started = true;
      // ตั้ง timeout 15 วินาที ถ้าไม่มี result หรือ error
      timeout = setTimeout(() => {
        if (!done) finish(() => cb.onError(last ? 'no-speech' : 'unavailable'));
      }, 15000);
    }),
    mod.addListener('result', (ev) => {
      clearTimer(); // รีเซ็ต timeout เมื่อได้รับผลลัพธ์
      const best = ev?.results?.[0];
      if (!best?.transcript) return;
      last = best.transcript;
      lastConfidence = typeof best.confidence === 'number' && best.confidence > 0 ? best.confidence : undefined;
      if (ev.isFinal) finish(() => cb.onFinal(last, lastConfidence));
      else if (!done) cb.onPartial(last);
    }),
    mod.addListener('error', (ev) => {
      if (ev?.error === 'aborted') return;
      // ถ้าได้ยินบางส่วนแล้วค่อยเกิดข้อผิดพลาด ให้ใช้สิ่งที่ได้ยิน
      if (last && ev?.error === 'no-speech') finish(() => cb.onFinal(last, lastConfidence));
      else finish(() => cb.onError(ERROR_MAP[ev?.error] ?? 'no-speech'));
    }),
    mod.addListener('end', () => finish(() => (last ? cb.onFinal(last, lastConfidence) : cb.onError('no-speech')))),
  );

  mod
    .requestPermissionsAsync()
    .then((p) => {
      if (done) return;
      if (!p.granted) return finish(() => cb.onError('permission'));
      if (!mod.isRecognitionAvailable()) return finish(() => cb.onError('unavailable'));
      mod.start({
        lang,
        interimResults: true,
        continuous: false,
        maxAlternatives: 1,
        // ใช้ Google TTS Recognition Service (ใช้ได้บน vivo)
        androidRecognitionServicePackage: 'com.google.android.tts',
        androidIntentOptions: {
          EXTRA_PREFER_OFFLINE: false,
        },
      });
      // ถ้าไม่ได้รับ 'start' event ใน 5 วินาที ถือว่าล้มเหลว
      setTimeout(() => {
        if (!started && !done) finish(() => cb.onError('unavailable'));
      }, 5000);
    })
    .catch(() => finish(() => cb.onError('unavailable')));

  return {
    stop: () => {
      if (!done) mod.stop();
    },
    cancel: () => {
      if (done) return;
      done = true;
      clearTimer();
      subs.forEach((s) => s.remove());
      try {
        mod.abort();
      } catch {
        /* ไม่ต้องทำอะไร */
      }
    },
  };
}

const MOCK: Record<string, string[]> = {
  'zh-CN': ['一共六十八块五。', '二十五块。', '一共一百二十块。', '一共六十八块……？', '（听不清）'],
  'ja-JP': ['全部で1,280円になります。', '三百五十円です。', '2万5千円です。', '千二百……円？', '（聞き取れません）'],
  'ko-KR': ['총 12,500원입니다.', '삼천오백 원이에요.', '2만 5천 원입니다.', '오천 원…?', '(잘 안 들려요)'],
  'vi-VN': ['Tổng cộng 65.000 đồng.', 'Năm mươi nghìn đồng.', 'Một trăm hai mươi nghìn.', 'Hai trăm nghìn……?', '(Không nghe rõ)'],
  'th-TH': ['ถามราคา', 'สวัสดี', 'ห้องน้ำอยู่ที่ไหน', 'ขอเมนูหน่อย', 'ไม่ใส่เผ็ด'],
};
const mockIndex: Record<string, number> = {};

function listenMock(lang: string, cb: ListenCallbacks): ListenHandle {
  const list = MOCK[lang] ?? MOCK['zh-CN'];
  const i = mockIndex[lang] ?? 0;
  mockIndex[lang] = i + 1;
  const text = list[i % list.length];
  let done = false;
  const fire = () => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    cb.onFinal(text);
  };
  const timer = setTimeout(fire, 2600);
  return {
    stop: fire,
    cancel: () => {
      done = true;
      clearTimeout(timer);
    },
  };
}

export function startListening(lang: string, cb: ListenCallbacks): ListenHandle {
  const mod = loadNative();
  return mod ? listenDevice(mod, lang, cb) : listenMock(lang, cb);
}
