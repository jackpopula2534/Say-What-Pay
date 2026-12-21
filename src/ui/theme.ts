import { useColorScheme } from 'react-native';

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
} as const;

export type IconName = keyof typeof ICONS;
