import React from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { theme } from '../theme/colors';

// One hand-drawn icon family on a 48 x 48 grid: ink outline, flat soft fills.
// Drawn here instead of using emoji, so every phone shows the same pictures.

const ink = theme.text;
const C = {
  sun: '#FFD97A',
  coral: '#FF9E90',
  red: '#E57373',
  sky: '#A9DCF5',
  blue: '#64B5F6',
  leaf: '#81C784',
  lilac: '#D5C6F2',
  wood: '#C99A6B',
  white: '#FFFFFF',
  night: '#55648F',
};
const Dot = ({ x, y, r = 2.4, c = ink }: { x: number; y: number; r?: number; c?: string }) => (
  <Circle cx={x} cy={y} r={r} fill={c} stroke="none" />
);

const icons = {
  // talking
  mic: (
    <>
      <Rect x={17} y={5} width={14} height={23} rx={7} fill={C.white} />
      <Path d="M22 12h4M22 17h4" />
      <Path d="M10 22c0 8 6 13 14 13s14-5 14-13M24 35v7M16 43h16" fill="none" />
    </>
  ),
  ear: (
    <>
      <Path d="M14 21c0-8 5-14 12-14s12 5 12 12c0 8-7 10-8 16-1 5-9 8-12 1" fill={C.sun} />
      <Path d="M20 22c0-5 2-8 6-8s6 3 6 6c0 4-5 4-5 9" fill="none" />
      <Path d="M7 17c-1 3-1 7 0 10" fill="none" />
    </>
  ),
  talking: (
    <>
      <Path d="M11 7h26a5 5 0 0 1 5 5v15a5 5 0 0 1-5 5H24l-9 9v-9h-4a5 5 0 0 1-5-5V12a5 5 0 0 1 5-5z" fill={C.white} />
      <Dot x={15} y={20} c={C.red} r={3} />
      <Dot x={24} y={20} c={C.red} r={3} />
      <Dot x={33} y={20} c={C.red} r={3} />
    </>
  ),
  write: (
    <>
      <Rect x={4} y={12} width={40} height={25} rx={5} fill={C.white} />
      <Path d="M11 20h1M18 20h1M25 20h1M32 20h1M37 20h.5M11 26h1M37 26h.5M18 26h1M25 26h1M32 26h1M16 31.500h16" fill="none" />
    </>
  ),
  send: <Path d="M41 7 6 21l12 6zM41 7 27 42l-9-15z" fill={C.white} />,
  // drawing
  eraser: (
    <>
      <Path d="M8 28 25 10a4 4 0 0 1 6 0l8 8a4 4 0 0 1 0 6L24 39h-7l-9-8a2 2 0 0 1 0-3z" fill={C.coral} />
      <Path d="M8 28 25 10a4 4 0 0 1 6 0l1 1-17 24-7-4a2 2 0 0 1 0-3z" fill={C.white} stroke="none" />
      <Path d="M8 28 25 10a4 4 0 0 1 6 0l8 8a4 4 0 0 1 0 6L24 39h-7l-9-8a2 2 0 0 1 0-3zM17 19l13 14M12 43h27" fill="none" />
    </>
  ),
  undo: <Path d="M17 9 7 18l10 9M8 18h19c8 0 13 5 13 11s-5 11-13 11H16" fill="none" strokeWidth={4} />,
  trash: (
    <>
      <Path d="M11 15h26l-2 25a4 4 0 0 1-4 3H17a4 4 0 0 1-4-3z" fill={C.white} />
      <Path d="M7 14h34M18 13V8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v5M20 22l1 14M28 22l-1 14" fill="none" />
    </>
  ),
  pencil: (
    <>
      <Path d="m8 40 3-11L32 8a4 4 0 0 1 5 0l3 3a4 4 0 0 1 0 5L19 37z" fill={C.sun} />
      <Path d="m8 40 3-11 8 8z" fill={C.white} />
      <Path d="m27 13 8 8" fill="none" />
    </>
  ),
  wake: (
    <>
      <Path d="m24 5 5.500 12 13 1.500-9.500 9 2.500 13L24 34l-11.500 6.500 2.500-13-9.500-9 13-1.500z" fill={C.sun} />
      <Dot x={20} y={22} />
      <Dot x={28} y={22} />
      <Path d="M20 27c2 3 6 3 8 0" fill="none" />
    </>
  ),
  // pictures
  camera: (
    <>
      <Path d="M8 14h7l3-5h12l3 5h7a3 3 0 0 1 3 3v20a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V17a3 3 0 0 1 3-3z" fill={C.white} />
      <Circle cx={24} cy={26} r={8} fill={C.sky} />
      <Dot x={37} y={20} c={C.red} />
    </>
  ),
  video: (
    <>
      <Rect x={4} y={12} width={28} height={25} rx={5} fill={C.white} />
      <Path d="m32 22 11-7v19l-11-7z" fill={C.sky} />
      <Dot x={18} y={24.5} r={5} c={C.red} />
    </>
  ),
  gallery: (
    <>
      <Rect x={5} y={8} width={38} height={32} rx={5} fill={C.sky} />
      <Circle cx={33} cy={17} r={3.5} fill={C.sun} />
      <Path d="m6 35 11-13 9 10 5-5 11 9v1a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" fill={C.leaf} />
    </>
  ),
  scissors: (
    <>
      <Path d="m16 31 20-24M32 31 12 7" fill="none" strokeWidth={4} />
      <Circle cx={13} cy={36} r={6} fill={C.coral} />
      <Circle cx={35} cy={36} r={6} fill={C.coral} />
    </>
  ),
  plus: <Path d="M24 9v30M9 24h30" fill="none" strokeWidth={5} />,
  minus: <Path d="M9 24h30" fill="none" strokeWidth={5} />,
  wide: <Path d="M6 24h36M14 15l-9 9 9 9M34 15l9 9-9 9" fill="none" strokeWidth={4} />,
  tall: <Path d="M24 6v36M15 14l9-9 9 9M15 34l9 9 9-9" fill="none" strokeWidth={4} />,
  // getting around
  home: (
    <>
      <Path d="M10 22v18a2 2 0 0 0 2 2h24a2 2 0 0 0 2-2V22" fill={C.white} />
      <Path d="M5 24 24 7l19 17z" fill={C.coral} />
      <Path d="M20 42V31h8v11" fill={C.sun} />
    </>
  ),
  back: <Path d="M9 24h30M27 12l12 12-12 12" fill="none" strokeWidth={4} />,
  close: <Path d="m12 12 24 24M36 12 12 36" fill="none" strokeWidth={5} />,
  check: <Path d="m8 26 10 11 22-26" fill="none" strokeWidth={5} />,
  adults: (
    <>
      <Circle cx={18} cy={12} r={6} fill={C.sun} />
      <Path d="M7 40V29c0-6 4-9 11-9s11 3 11 9v11z" fill={C.sky} />
      <Circle cx={36} cy={24} r={4.5} fill={C.sun} />
      <Path d="M29 41v-4c0-4 3-6 7-6s7 2 7 6v4z" fill={C.coral} />
    </>
  ),
  shield: (
    <>
      <Path d="M24 5c5 4 10 5 16 5 0 16-4 27-16 33C12 37 8 26 8 10c6 0 11-1 16-5z" fill={C.leaf} />
      <Path d="m16 24 6 6 10-12" fill="none" strokeWidth={4} />
    </>
  ),
  friends: (
    <>
      <Path d="M7 28c0-8 5-13 12-13s12 5 12 13-5 13-12 13S7 36 7 28z" fill={C.sun} />
      <Path d="M14 15 11 8M24 15l3-7" fill="none" />
      <Dot x={11} y={8} c={C.red} r={3} />
      <Dot x={27} y={8} c={C.red} r={3} />
      <Dot x={15} y={26} />
      <Dot x={23} y={26} />
      <Path d="M15 32c2 3 6 3 8 0M38 21v14M31 28h14" fill="none" />
    </>
  ),
  // stories
  book: (
    <>
      <Path d="M24 13C19 9 12 8 5 9v29c7-1 14 0 19 4 5-4 12-5 19-4V9c-7-1-14 0-19 4z" fill={C.white} />
      <Path d="M24 13v29" fill="none" />
      <Path
        d="m34 16 1.500 3.500 3.500.500-2.500 2.500.500 3.500-3-1.700-3 1.700.500-3.500L29 20l3.500-.500z"
        fill={C.sun}
        strokeWidth={2}
      />
    </>
  ),
  basketball: (
    <>
      <Circle cx={24} cy={24} r={18} fill="#FFB067" />
      <Path d="M6 24h36M24 6v36M11 12c8 6 8 18 0 24M37 12c-8 6-8 18 0 24" fill="none" />
    </>
  ),
  jump: (
    <>
      <Circle cx={24} cy={9} r={5} fill={C.sun} />
      <Path d="M24 15v11M24 18l-10-6M24 18l10-6M24 26l-8 6 4 5M24 26l8 6-4 5" fill="none" strokeWidth={4} />
      <Path d="M12 44h24" fill="none" />
    </>
  ),
  dance: (
    <>
      <Path d="M18 36V11l21-5v25" fill="none" strokeWidth={4} />
      <Path d="m18 18 21-5" fill="none" />
      <Ellipse cx={13} cy={37} rx={6} ry={5} fill={C.lilac} />
      <Ellipse cx={34} cy={32} rx={6} ry={5} fill={C.lilac} />
    </>
  ),
  race: (
    <>
      <Path d="M11 6v38" fill="none" strokeWidth={4} />
      <Path d="M11 8h29v21H11z" fill={C.white} />
      <Path
        d="M11 8h7.250v7H11zM25.500 8h7.250v7H25.500zM18.250 15h7.250v7h-7.250zM32.750 15H40v7h-7.250zM11 22h7.250v7H11zM25.500 22h7.250v7H25.500z"
        fill={ink}
        stroke="none"
      />
    </>
  ),
  sleep: (
    <>
      <Path d="M30 7a18 18 0 1 0 12 26C28 35 21 21 30 7z" fill={C.sun} />
      <Path d="M33 11h7l-7 8h7" fill="none" />
    </>
  ),
  // worlds
  paper: (
    <>
      <Path d="M10 5h20l9 9v27a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z" fill={C.white} />
      <Path d="M30 5v9h9" fill="none" />
      <Path d="M14 32c4-10 7 5 11-4s5 5 8-2" fill="none" stroke={C.red} />
    </>
  ),
  ocean: (
    <>
      <Path d="M33 24 44 15v18z" fill={C.coral} />
      <Ellipse cx={20} cy={24} rx={15} ry={11} fill="#FFB067" />
      <Dot x={13} y={21} />
      <Path d="M21 18c3 4 3 8 0 12" fill="none" />
      <Circle cx={36} cy={8} r={2.5} fill={C.sky} />
      <Circle cx={29} cy={6} r={1.5} fill={C.sky} strokeWidth={2} />
    </>
  ),
  house: (
    <>
      <Rect x={8} y={8} width={32} height={32} rx={4} fill={C.sky} />
      <Path d="M24 8v32M8 24h32" fill="none" />
      <Path d="M8 8h12c0 9-4 15-12 18zM40 8H28c0 9 4 15 12 18z" fill={C.coral} />
    </>
  ),
  nightCity: (
    <>
      <Rect x={4} y={4} width={40} height={40} rx={8} fill={C.night} />
      <Circle cx={34} cy={13} r={4} fill={C.sun} strokeWidth={0} />
      <Path d="M9 43V22h11v21M20 43V29h10v14M30 43V20h9v23" fill={C.lilac} />
      <Path d="M13 28h3M13 34h3M24 35h2M34 27h1M34 33h1" stroke={C.sun} fill="none" />
    </>
  ),
  sky: (
    <>
      <Circle cx={32} cy={16} r={8} fill={C.sun} />
      <Path d="M13 38a8 8 0 0 1 0-16 11 11 0 0 1 21 2 7 7 0 0 1 1 14z" fill={C.white} />
    </>
  ),
  space: (
    <>
      <Path d="M17 30c-6 1-7 6-7 11 5 0 9-2 10-7M31 30c6 1 7 6 7 11-5 0-9-2-10-7" fill={C.coral} />
      <Path d="M24 4c8 6 10 16 6 30H18C14 20 16 10 24 4z" fill={C.white} />
      <Circle cx={24} cy={18} r={4} fill={C.sky} />
      <Path d="M24 38v5" stroke={C.red} fill="none" strokeWidth={4} />
    </>
  ),
  forest: (
    <>
      <Rect x={20} y={30} width={8} height={13} rx={2} fill={C.wood} />
      <Path d="M24 5c7 0 11 5 10 9 6 2 7 9 3 13-3 4-8 4-13 4s-10 0-13-4c-4-4-3-11 3-13-1-4 3-9 10-9z" fill={C.leaf} />
      <Dot x={18} y={19} c={C.red} r={2.8} />
      <Dot x={29} y={23} c={C.red} r={2.8} />
    </>
  ),
  // voices
  friendly: (
    <>
      <Circle cx={24} cy={24} r={18} fill={C.sun} />
      <Dot x={18} y={20} />
      <Dot x={30} y={20} />
      <Path d="M15 27c3 8 15 8 18 0z" fill={C.white} />
    </>
  ),
  tiny: (
    <>
      <Circle cx={11} cy={14} r={8} fill={C.coral} />
      <Circle cx={37} cy={14} r={8} fill={C.coral} />
      <Path d="M9 27c0-8 6-14 15-14s15 6 15 14-7 15-15 15S9 35 9 27z" fill="#DDE4EA" />
      <Dot x={18} y={25} />
      <Dot x={30} y={25} />
      <Ellipse cx={24} cy={32} rx={3} ry={2.2} fill={C.red} />
      <Path d="M4 30l8 1M44 30l-8 1" fill="none" strokeWidth={2} />
    </>
  ),
  big: (
    <>
      <Circle cx={11} cy={12} r={6} fill={C.wood} />
      <Circle cx={37} cy={12} r={6} fill={C.wood} />
      <Circle cx={24} cy={25} r={17} fill={C.wood} />
      <Ellipse cx={24} cy={31} rx={8} ry={6.5} fill="#F3DFC4" />
      <Dot x={17} y={21} />
      <Dot x={31} y={21} />
      <Ellipse cx={24} cy={28.5} rx={3} ry={2} fill={ink} />
    </>
  ),
  robot: (
    <>
      <Path d="M24 11V5" fill="none" />
      <Dot x={24} y={5} c={C.red} r={3} />
      <Rect x={8} y={12} width={32} height={28} rx={6} fill={C.sky} />
      <Circle cx={17} cy={23} r={4} fill={C.white} />
      <Circle cx={31} cy={23} r={4} fill={C.white} />
      <Dot x={17} y={23} r={1.6} />
      <Dot x={31} y={23} r={1.6} />
      <Path d="M16 33h16M21 31v4M27 31v4M4 22v8M44 22v8" fill="none" />
    </>
  ),
} satisfies Record<string, React.ReactNode>;

export type IconName = keyof typeof icons;

export default function Icon({ name, size = 34, tint }: { name: IconName; size?: number; tint?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" pointerEvents="none">
      <G stroke={tint ?? ink} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
        {icons[name]}
      </G>
    </Svg>
  );
}

/** The app's friend, the same creature as the app icon. */
export function Mascot({ size = 120 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="190 210 690 620" pointerEvents="none">
      <G strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path
          d="M604 250h170a56 56 0 0 1 56 56v86a56 56 0 0 1-56 56h-66l-62 58 8-58h-50a56 56 0 0 1-56-56v-86a56 56 0 0 1 56-56z"
          fill="#fff"
          stroke={theme.accent}
          strokeWidth={24}
        />
        <Circle cx={622} cy={350} r={21} fill={C.red} />
        <Circle cx={689} cy={350} r={21} fill={C.red} />
        <Circle cx={756} cy={350} r={21} fill={C.red} />
        <Path d="M352 440C330 380 300 360 286 318M470 430c6-50 30-80 26-124" stroke={ink} strokeWidth={24} />
        <Circle cx={286} cy={318} r={30} fill={C.red} />
        <Circle cx={496} cy={306} r={30} fill={C.red} />
        <Path
          d="M240 600c-4-130 90-180 180-174 110 6 180 74 176 186-4 118-76 178-180 176-106-2-172-76-176-188z"
          fill={C.sun}
          stroke={ink}
          strokeWidth={26}
        />
        <Circle cx={350} cy={566} r={27} fill={ink} />
        <Circle cx={484} cy={566} r={27} fill={ink} />
        <Path d="M340 660c30 60 122 62 156 0" stroke={ink} strokeWidth={24} />
      </G>
    </Svg>
  );
}
