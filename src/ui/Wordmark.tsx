import React from 'react';
import Svg, { G, Path } from 'react-native-svg';
import { useTheme } from './theme';

// Both "ay" endings share the same smile-shaped descender.
const letters = {
  S: 'M54 13C54 18 50 22 45 22C40 22 36 17 27 17C22 17 19 19 19 22C19 31 56 25 56 50C56 65 44 74 26 74C14 74 0 69 0 60C0 55 4 51 9 51C14 51 19 57 28 57C34 57 37 55 37 52C37 43 1 49 1 23C1 9 13 0 29 0C42 0 54 5 54 13Z',
  a: 'M58 29V64C58 76 42 77 40 67C37 71 31 74 24 74C10 74 0 63 0 46C0 30 10 18 25 18C32 18 37 21 41 25C43 15 58 17 58 29ZM40 46C40 39 36 34 29.5 34C23 34 18.5 39 18.5 46C18.5 53 23 58 29.5 58C36 58 40 53 40 46Z',
  y: 'M0 29C0 16 19 16 19 29V46C19 53 22 57 28 57C34 57 38 53 38 46V29C38 16 57 16 57 29V63C57 87 40 99 16 99C-2 99 -16 94 -26 87Q-30 83 -27 80Q-25 77 -19 79C-9 81 1 83 11 83C27 83 37 77 38 66C34 70 28 73 21 73C7 73 0 64 0 49Z',
  W: 'M0 13C-3 0 16 -5 20 9L29 47L39 13Q41 5 49 5Q57 5 59 13L69 47L78 9C82 -5 101 0 98 13L83 63C79 77 60 78 56 64L49 39L42 64C38 78 19 77 15 63Z',
  h: 'M0 10C0 -3 19 -3 19 10V26C23 21 29 18 36 18C49 18 57 27 57 42V64C57 77 38 77 38 64V45C38 38 35 34 29 34C23 34 19 38 19 45V64C19 77 0 77 0 64Z',
  t: 'M8 20V13C8 1 27 0 27 13V20H35C46 20 46 35 35 35H27V50C27 56 29 58 35 57C46 55 48 70 38 73C21 78 8 69 8 52V35H6C-4 35 -4 20 6 20Z',
  P: 'M0 12Q0 1 11 1H31C50 1 61 11 61 28C61 45 49 55 31 55H20V64C20 77 0 77 0 64ZM20 20V40Q20 43 23 41L28 38H31C38 38 42 34 42 28C42 22 38 18 31 18H22Q20 18 20 20Z',
};

const speechBubble = 'M21 0H162Q184 0 184 22V44Q184 66 162 66H92L76 78Q70 82 70 75V66H21Q0 66 0 44V22Q0 0 21 0Z';

export function Wordmark({ height = 30, maxWidth = 160 }: { height?: number; maxWidth?: number } = {}) {
  const t = useTheme();
  return (
    <Svg
      accessible
      accessibilityRole="image"
      accessibilityLabel="Say What Pay"
      width="100%"
      height={height}
      style={{ maxWidth }}
      viewBox="0 -7 589 110"
      preserveAspectRatio="xMinYMid meet">
      <G fill={t.plum} fillRule="evenodd" transform="matrix(1 0 -0.14054 1 13 0)">
        <Path d={letters.S} />
        <Path d={letters.a} transform="translate(60 0)" />
        <Path d={letters.y} transform="translate(124 0)" />
        <G transform="translate(365 0)">
          <Path d={letters.P} />
          <Path d={letters.a} transform="translate(62 0)" />
          <Path d={letters.y} transform="translate(126 0)" />
        </G>
      </G>
      <G transform="translate(191 15) rotate(-5) skewX(-7)">
        {/* Separate the bubble from the two letters it overlaps. */}
        <Path d={speechBubble} stroke={t.bg} strokeWidth={10} strokeLinejoin="round" />
        <Path d={speechBubble} fill={t.ink} />
        <G fill={t.dark ? t.bg : '#FFFFFF'} fillRule="evenodd" transform="translate(16 12.5) skewX(-4) scale(.56)">
          <Path d={letters.W} />
          <Path d={letters.h} transform="translate(104 0)" />
          <Path d={letters.a} transform="translate(166 0)" />
          <Path d={letters.t} transform="translate(231 0)" />
        </G>
      </G>
      <Path transform="translate(557 -5) scale(.88)" fill="#F7AD21" d="M14 2Q16 -2 18 2C20 10 22 12 30 14Q34 16 30 18C22 20 20 22 18 30Q16 34 14 30C12 22 10 20 2 18Q-2 16 2 14C10 12 12 10 14 2Z" />
    </Svg>
  );
}
