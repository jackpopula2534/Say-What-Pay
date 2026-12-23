import { useColorScheme, useWindowDimensions } from 'react-native';

/**
 * เลย์เอาต์ตามความกว้างหน้าต่าง (ไม่ใช่ชนิดเครื่อง) เพื่อให้ถูกต้องทั้ง iPad แนวตั้ง แนวนอน Split View และ Stage Manager
 *  - compact  (< 700)      : มือถือ และ iPad ที่ถูกแบ่งจอแคบ → คอลัมน์เดียว + แถบเมนูล่าง
 *  - wide     (700–999)    : iPad แนวตั้ง → เมนูด้านข้างแบบไอคอน + เนื้อหาสองคอลัมน์
 *  - expanded (>= 1000)    : iPad แนวนอน → เมนูด้านข้างแบบมีชื่อ + เนื้อหาสองคอลัมน์กว้าง
 */
export function useLayout() {
  const { width, height } = useWindowDimensions();
  const wide = width >= 700;
  const expanded = width >= 1000;
  const navWidth = !wide ? 0 : expanded ? 232 : 88;
  const gutter = wide ? 28 : 20;
  return { width, height, wide, expanded, landscape: width > height, navWidth, gutter, gap: wide ? 20 : 14 };
}

type Gradient = readonly [string, string, string];

const light = {
  dark: false,
  bg: '#FBF4EC', s1: '#FFFFFF', s2: '#F4EBDF',
  ink: '#161A3A', ink2: '#4B4F6B', ink3: '#6A6E87', line: '#EFE5D8',
  brand: '#3B4FD8', brandT: '#ECEEFF', onBrand: '#FFFFFF',
  amber: '#9A4A08', amberT: '#FDEFD9', red: '#B42318', redT: '#FDECEA',
  sun: '#F2B53A', wave: '#AEB8F5', teal: '#0B6B74', tealT: '#E2F4F5',
  plum: '#7A3BB8', plumT: '#F3EBFF', pink: '#D63384', pinkT: '#FFE5F1',
  neutral: '#161A3A', onNeutral: '#FFFFFF',
  soft: ['#EEF0FF', '#F1EEFF', '#FDEBDD'] as Gradient,
  mic: ['#5A6BF0', '#3B4FD8', '#2F3FB8'] as Gradient,
};

const dark: typeof light = {
  dark: true,
  bg: '#0F1229', s1: '#191D3A', s2: '#232850',
  ink: '#F4F2FF', ink2: '#BCC0DC', ink3: '#9097B8', line: '#30365E',
  brand: '#8E9BFF', brandT: '#262C66', onBrand: '#0F1229',
  amber: '#F2B25C', amberT: '#3A2A12', red: '#FF8A7A', redT: '#3A1814',
  sun: '#F2B53A', wave: '#4D5799', teal: '#6FD3DB', tealT: '#123A40',
  plum: '#C99EFF', plumT: '#2E1E4A', pink: '#FF7EB3', pinkT: '#3A1A2E',
  neutral: '#F4F2FF', onNeutral: '#0F1229',
  soft: ['#2A3070', '#262C60', '#232850'] as Gradient,
  mic: ['#8E9BFF', '#7C8AF5', '#6C7BF0'] as Gradient,
};

export type Theme = typeof light;

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}

export const cardShadow = {
  shadowColor: '#3B4FD8',
  shadowOpacity: 0.07,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 6 },
  elevation: 2,
} as const;

export const ICONS = {
  back: 'M15 18l-6-6 6-6',
  right: 'M9 6l6 6-6 6',
  down: 'M6 9l6 6 6-6',
  mic: 'M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
  wallet: 'M3 7h15a3 3 0 0 1 3 3v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7zM3 7l12-3v3M16 14h2',
  clock: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM12 7v5l3 2',
  home: 'M4 11l8-7 8 7v9H4zM10 20v-5h4v5',
  edit: 'M4 20h4L19 9l-4-4L4 16v4zM13 7l4 4',
  check: 'M5 12l5 5 9-10',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  alert: 'M12 3l10 18H2L12 3zM12 10v5M12 18h.01',
  note: 'M3 7h18v10H3zM12 9.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5zM6 10v4M18 10v4',
  coins: 'M12 4c4 0 7 1.3 7 3s-3 3-7 3-7-1.3-7-3 3-3 7-3zM5 7v4c0 1.7 3 3 7 3s7-1.3 7-3V7M5 11v4c0 1.7 3 3 7 3s7-1.3 7-3v-4',
  plane: 'M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z',
  refresh: 'M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5',
  close: 'M6 6l12 12M18 6L6 18',
  chat: 'M4 5h16v11H9l-5 4V5zM8 10h8',
  food: 'M4 11h16a8 8 0 0 1-16 0zM12 3v4M8 5v2M16 5v2',
  train: 'M7 3h10a2 2 0 0 1 2 2v9a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2zM5 10h14M8 21l2-4M16 21l-2-4',
  bag: 'M5 8h14l-1 13H6L5 8zM9 8a3 3 0 0 1 6 0',
  ticket: 'M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4V7zM14 7v10',
  wifiOff: 'M3 3l18 18M8.5 16.5a5 5 0 0 1 7 0M5 12.5a10 10 0 0 1 4.5-2.6M14.5 9.9a10 10 0 0 1 4.5 2.6M2 8.8a15 15 0 0 1 4-2.4M12 20h.01',
  speaker: 'M4 10v4h4l5 4V6L8 10H4zM16.5 8.5a5 5 0 0 1 0 7M19 6a8 8 0 0 1 0 12',
  pin: 'M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12zM12 7a2 2 0 1 0 0 4a2 2 0 0 0 0-4z',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  search: 'M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14zM20 20l-4.2-4.2',
  heart: 'M12 21C12 21 4 14.5 4 9c0-3.3 2.7-6 6-6 1.6 0 3 .6 4 1.5A6 6 0 0 1 20 9c0 5.5-8 12-8 12z',
  bed: 'M3 18V6M3 14h18v4M21 14v-3a3 3 0 0 0-3-3h-7v6M7 11.5h.01',
  tag: 'M3 12V4h8l10 10-8 8L3 12zM7.5 8.5h.01',
  clip: 'M20 11.5l-8.2 8.2a5 5 0 0 1-7.1-7.1l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4l7.8-7.8',
  camera: 'M4 8h3l2-3h6l2 3h3v11H4V8zM12 10a3.5 3.5 0 1 0 0 7a3.5 3.5 0 0 0 0-7z',
  image: 'M4 5h16v14H4V5zM4 16l5-5 4 4 3-3 4 4M15.5 9h.01',
  file: 'M7 3h7l5 5v13H7V3zM14 3v5h5M10 13h6M10 17h6',
  locate: 'M12 2v3M12 19v3M2 12h3M19 12h3M12 6a6 6 0 1 0 0 12a6 6 0 0 0 0-12z',
  cal: 'M5 6h14v14H5V6zM5 10h14M9 3v4M15 3v4',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  flag: 'M5 21V4h11l-2 4 2 4H5',
  share: 'M12 15V3M8 7l4-4 4 4M5 12v8h14v-8',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6z',
  rotate: 'M4 12a8 8 0 1 0 3-6.2M4 4v5h5',
  swap: 'M4 8h14l-4-4M20 16H6l4 4',
  del: 'M9 5h11v14H9l-6-7 6-7zM12 9l5 6M17 9l-5 6',
  trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10 11v6M14 11v6',
  card: 'M3 6h18v12H3zM3 10h18',
  star: 'M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 17l-5.4 2.8 1.1-6.1L3.2 9.4l6.1-.8z',
  eyeOff: 'M3 3l18 18M10.6 5.2A9.7 9.7 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3.2 3.9M6.5 6.6C3.7 8.5 2 12 2 12s4 7 10 7c1.6 0 3-.4 4.3-1.1M9.9 9.9a3 3 0 0 0 4.2 4.2',
  type: 'M5 6V4h14v2M12 4v16M9 20h6',
  chart: 'M5 20V10M12 20V4M19 20v-7',
  layout: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  crop: 'M6 2v16h16M2 6h16v16',
  glass: 'M5 4h14v16H5zM9 8l-2 2M12 8l-5 5',
  up: 'M6 15l6-6 6 6',
  list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  undo: 'M4 9h10a6 6 0 0 1 0 12H9M4 9l4-4M4 9l4 4',
  zoomIn: 'M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14zM20 20l-4.2-4.2M11 8v6M8 11h6',
  zoomOut: 'M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14zM20 20l-4.2-4.2M8 11h6',
} as const;

export type IconName = keyof typeof ICONS;
