import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Polygon, Rect, Stop } from 'react-native-svg';
import { WorldId } from '../engine/worlds';

// Original, simple illustrated backgrounds. Soft colours and slow motion only.

function useLoop(duration: number, delay = 0) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.loop(
      Animated.timing(v, { toValue: 1, duration, delay, easing: Easing.linear, useNativeDriver: true }),
    );
    a.start();
    return () => a.stop();
  }, []);
  return v;
}

function Bubble({ x, size, duration, delay, h }: { x: number; size: number; duration: number; delay: number; h: number }) {
  const v = useLoop(duration, delay);
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [h, -40] });
  const translateX = v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 10, 0] });
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: x,
        top: 0,
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 2,
        borderColor: '#FFFFFFAA',
        backgroundColor: '#FFFFFF22',
        transform: [{ translateY }, { translateX }],
      }}
    />
  );
}

function Fish({ y, color, duration, delay, w, flip }: { y: number; color: string; duration: number; delay: number; w: number; flip?: boolean }) {
  const v = useLoop(duration, delay);
  const translateX = v.interpolate({ inputRange: [0, 1], outputRange: flip ? [w + 60, -80] : [-80, w + 60] });
  return (
    <Animated.View style={{ position: 'absolute', top: y, left: 0, transform: [{ translateX }, { scaleX: flip ? -1 : 1 }] }}>
      <Svg width={60} height={34}>
        <Ellipse cx={26} cy={17} rx={22} ry={13} fill={color} />
        <Polygon points="46,17 60,5 60,29" fill={color} />
        <Circle cx={16} cy={13} r={3} fill="white" />
        <Circle cx={16} cy={13} r={1.5} fill="#333" />
      </Svg>
    </Animated.View>
  );
}

function Cloud({ y, duration, delay, w, scale = 1 }: { y: number; duration: number; delay: number; w: number; scale?: number }) {
  const v = useLoop(duration, delay);
  const translateX = v.interpolate({ inputRange: [0, 1], outputRange: [w + 40, -160] });
  return (
    <Animated.View style={{ position: 'absolute', top: y, left: 0, transform: [{ translateX }, { scale }] }}>
      <Svg width={140} height={60}>
        <Ellipse cx={45} cy={38} rx={40} ry={20} fill="white" />
        <Ellipse cx={80} cy={28} rx={36} ry={24} fill="white" />
        <Ellipse cx={108} cy={40} rx={28} ry={16} fill="white" />
      </Svg>
    </Animated.View>
  );
}

function Twinkle({ x, y, delay }: { x: number; y: number; delay: number }) {
  const v = useLoop(2400, delay);
  const opacity = v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.2, 1, 0.2] });
  return <Animated.View style={{ position: 'absolute', left: x, top: y, width: 4, height: 4, borderRadius: 2, backgroundColor: 'white', opacity }} />;
}

function Skyline({ w, h, night }: { w: number; h: number; night: boolean }) {
  const buildings = useMemo(() => {
    const out: { x: number; bw: number; bh: number }[] = [];
    let x = 0;
    let i = 0;
    while (x < w) {
      const bw = 50 + ((i * 37) % 40);
      const bh = 120 + ((i * 53) % 160);
      out.push({ x, bw, bh });
      x += bw + 6;
      i++;
    }
    return out;
  }, [w]);
  return (
    <Svg width={w} height={h} style={StyleSheet.absoluteFill}>
      {buildings.map((b, i) => (
        <G key={i}>
          <Rect x={b.x} y={h - b.bh} width={b.bw} height={b.bh} fill={night ? '#2E3A59' : '#A9C3DB'} />
          {Array.from({ length: Math.floor(b.bh / 28) }).map((_, r) =>
            [0, 1].map((c) => (
              <Rect
                key={`${r}-${c}`}
                x={b.x + 10 + c * (b.bw / 2 - 4)}
                y={h - b.bh + 12 + r * 28}
                width={10}
                height={12}
                fill={night ? ((r + c + i) % 3 === 0 ? '#FFE082' : '#3D4B6E') : '#E3EEF7'}
              />
            )),
          )}
        </G>
      ))}
    </Svg>
  );
}

export default function WorldBackground({ world }: { world: WorldId }) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const { w, h } = size;
  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: 700, useNativeDriver: true }).start();
  }, [world]);

  let content: React.ReactNode = null;
  if (w > 0) switch (world) {
    case 'ocean':
      content = (
        <>
          <Svg width={w} height={h} style={StyleSheet.absoluteFill}>
            <Defs>
              <LinearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#7FD3F0" />
                <Stop offset="1" stopColor="#2C7DB3" />
              </LinearGradient>
            </Defs>
            <Rect width={w} height={h} fill="url(#sea)" />
            <Path d={`M0 ${h - 70} Q ${w / 4} ${h - 100} ${w / 2} ${h - 75} T ${w} ${h - 80} V ${h} H 0 Z`} fill="#F3DFA2" />
            {[0.1, 0.3, 0.75, 0.9].map((p, i) => (
              <Path key={i} d={`M${w * p} ${h - 70} q -15 -40 0 -80 q 15 -40 0 -80`} stroke="#4CAF7A" strokeWidth={10} strokeLinecap="round" fill="none" />
            ))}
          </Svg>
          <Fish y={h * 0.25} color="#FFB74D" duration={14000} delay={0} w={w} />
          <Fish y={h * 0.55} color="#F48FB1" duration={18000} delay={3000} w={w} flip />
          <Fish y={h * 0.4} color="#FFF176" duration={22000} delay={7000} w={w} />
          {[0.15, 0.35, 0.6, 0.85, 0.5].map((p, i) => (
            <Bubble key={i} x={w * p} size={10 + (i % 3) * 8} duration={6000 + i * 1300} delay={i * 900} h={h} />
          ))}
        </>
      );
      break;
    case 'house':
      content = (
        <Svg width={w} height={h} style={StyleSheet.absoluteFill}>
          <Rect width={w} height={h} fill="#FCE9D2" />
          {Array.from({ length: Math.ceil(w / 40) }).map((_, i) => (
            <Rect key={i} x={i * 40} y={0} width={20} height={h * 0.7} fill="#F8DDBF" />
          ))}
          <Rect y={h * 0.7} width={w} height={h * 0.3} fill="#C99A6B" />
          <Ellipse cx={w / 2} cy={h * 0.82} rx={w * 0.35} ry={40} fill="#E57373" />
          <Ellipse cx={w / 2} cy={h * 0.82} rx={w * 0.25} ry={26} fill="#FFD54F" />
          <Rect x={w * 0.08} y={h * 0.12} width={120} height={110} rx={8} fill="#BBDEFB" stroke="white" strokeWidth={8} />
          <Path d={`M${w * 0.08 - 10} ${h * 0.12 - 6} h 40 v 125 q -20 -40 -40 0 Z`} fill="#81C784" />
          <Rect x={w * 0.68} y={h * 0.18} width={70} height={56} rx={4} fill="#FFF8E1" stroke="#A1887F" strokeWidth={6} />
          <Circle cx={w * 0.68 + 35} cy={h * 0.18 + 28} r={14} fill="#FFB74D" />
        </Svg>
      );
      break;
    case 'nightCity':
      content = (
        <>
          <View style={[StyleSheet.absoluteFill, { backgroundColor: '#1C2541' }]} />
          <Svg width={w} height={h} style={StyleSheet.absoluteFill}>
            <Circle cx={w * 0.8} cy={90} r={36} fill="#FFF3C4" />
          </Svg>
          {[[0.1, 0.1], [0.3, 0.06], [0.5, 0.15], [0.65, 0.05], [0.2, 0.25], [0.9, 0.3]].map(([x, y], i) => (
            <Twinkle key={i} x={w * x} y={h * y} delay={i * 400} />
          ))}
          <Skyline w={w} h={h} night />
        </>
      );
      break;
    case 'sky':
      content = (
        <>
          <Svg width={w} height={h} style={StyleSheet.absoluteFill}>
            <Defs>
              <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#8EC9F2" />
                <Stop offset="1" stopColor="#E3F2FD" />
              </LinearGradient>
            </Defs>
            <Rect width={w} height={h} fill="url(#sky)" />
            <Circle cx={60} cy={80} r={34} fill="#FFE082" />
          </Svg>
          <Skyline w={w} h={h} night={false} />
          <Cloud y={h * 0.12} duration={26000} delay={0} w={w} />
          <Cloud y={h * 0.32} duration={34000} delay={8000} w={w} scale={0.7} />
          <Cloud y={h * 0.2} duration={40000} delay={16000} w={w} scale={1.2} />
        </>
      );
      break;
    case 'space':
      content = (
        <>
          <View style={[StyleSheet.absoluteFill, { backgroundColor: '#14112B' }]} />
          <Svg width={w} height={h} style={StyleSheet.absoluteFill}>
            <Circle cx={w * 0.82} cy={h * 0.2} r={50} fill="#BA68C8" />
            <Ellipse cx={w * 0.82} cy={h * 0.2} rx={80} ry={14} stroke="#F8BBD0" strokeWidth={5} fill="none" />
            <Circle cx={w * 0.15} cy={h * 0.75} r={28} fill="#64B5F6" />
          </Svg>
          {Array.from({ length: 18 }).map((_, i) => (
            <Twinkle key={i} x={(w * ((i * 37) % 100)) / 100} y={(h * ((i * 61) % 100)) / 100} delay={i * 250} />
          ))}
        </>
      );
      break;
    case 'forest':
      content = (
        <Svg width={w} height={h} style={StyleSheet.absoluteFill}>
          <Rect width={w} height={h} fill="#DFF3E4" />
          <Rect y={h * 0.78} width={w} height={h * 0.22} fill="#9CCC65" />
          {[0.05, 0.25, 0.7, 0.88].map((p, i) => (
            <G key={i}>
              <Rect x={w * p + 22} y={h * 0.55} width={18} height={h * 0.25} fill="#8D6E63" />
              <Circle cx={w * p + 31} cy={h * 0.5} r={52} fill={i % 2 ? '#66BB6A' : '#81C784'} />
            </G>
          ))}
          {[0.15, 0.45, 0.6, 0.8].map((p, i) => (
            <Circle key={i} cx={w * p} cy={h * 0.85} r={7} fill={['#F48FB1', '#FFF176', '#CE93D8', '#FFB74D'][i]} />
          ))}
        </Svg>
      );
      break;
    default:
      content = null;
  }
  if (world === 'plain') return null;

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, { opacity: fade, overflow: 'hidden' }]}
      pointerEvents="none"
      onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
    >
      {content}
    </Animated.View>
  );
}
