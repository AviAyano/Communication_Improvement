import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { WorldId } from '../engine/worlds';
import { Stroke } from '../model/types';
import { pointsToPath } from './DrawingCanvas';

export type Mood = 'idle' | 'listening' | 'talking';

type Props = { strokes: Stroke[]; mood: Mood; bubble?: string | null; world: WorldId };

function bbox(strokes: Stroke[]) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const s of strokes) {
    if (s.erase) continue;
    for (const p of s.points) {
      minX = Math.min(minX, p.x - s.width);
      minY = Math.min(minY, p.y - s.width);
      maxX = Math.max(maxX, p.x + s.width);
      maxY = Math.max(maxY, p.y + s.width);
    }
  }
  if (!isFinite(minX)) return { x: 0, y: 0, w: 1, h: 1 };
  return { x: minX, y: minY, w: Math.max(1, maxX - minX), h: Math.max(1, maxY - minY) };
}

// The child's own drawing "comes alive": it jumps when saved, breathes and sways
// while idle, leans in while listening and bounces while talking.
// Movements are slow and gentle on purpose (no flashing, no fast spinning).
export default function AliveCharacter({ strokes, mood, bubble, world }: Props) {
  const box = useMemo(() => bbox(strokes), [strokes]);
  const { width: screenW } = useWindowDimensions();
  const bubbleW = Math.min(320, screenW - 120); // keep clear of the mic and voice buttons on the right
  const enter = useRef(new Animated.Value(0)).current;
  const loop = useRef(new Animated.Value(0)).current;
  const lean = useRef(new Animated.Value(0)).current;
  const travel = useRef(new Animated.Value(0)).current;
  const web = useRef(new Animated.Value(0)).current;

  // world-specific movement: swim, fly, climb, float
  useEffect(() => {
    travel.setValue(0);
    const duration = world === 'sky' ? 7000 : world === 'ocean' ? 9000 : world === 'space' ? 12000 : 8000;
    const a = Animated.loop(Animated.timing(travel, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: true }));
    a.start();
    // webs shoot out when arriving in the night city
    web.setValue(0);
    if (world === 'nightCity') {
      Animated.timing(web, { toValue: 1, duration: 600, delay: 400, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
    }
    return () => a.stop();
  }, [world]);

  // entrance: a happy jump
  useEffect(() => {
    enter.setValue(0);
    Animated.spring(enter, { toValue: 1, friction: 4, tension: 60, useNativeDriver: true }).start();
  }, []);

  // looping motion, faster while talking
  useEffect(() => {
    loop.setValue(0);
    const duration = mood === 'talking' ? 360 : mood === 'listening' ? 900 : 1800;
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(loop, { toValue: 1, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(loop, { toValue: 0, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    anim.start();
    Animated.timing(lean, {
      toValue: mood === 'listening' ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
    return () => anim.stop();
  }, [mood]);

  const talking = mood === 'talking';
  const translateY = loop.interpolate({ inputRange: [0, 1], outputRange: [0, talking ? -14 : -5] });
  const rotate = loop.interpolate({
    inputRange: [0, 1],
    outputRange: talking ? ['-4deg', '4deg'] : ['-2deg', '2deg'],
  });
  const scaleY = loop.interpolate({ inputRange: [0, 1], outputRange: [1, talking ? 1.07 : 1.03] });
  const enterScale = enter.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] });
  const leanScale = lean.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] });
  const steps = [0, 0.25, 0.5, 0.75, 1];
  const moves: Record<string, { x: number[]; y: number[]; r: string[] }> = {
    ocean: { x: [0, 50, 0, -50, 0], y: [0, -15, 0, -15, 0], r: ['0deg', '6deg', '0deg', '-6deg', '0deg'] },
    sky: { x: [0, 70, 0, -70, 0], y: [-40, -70, -40, -10, -40], r: ['-8deg', '10deg', '-8deg', '-14deg', '-8deg'] },
    space: { x: [0, 25, 0, -25, 0], y: [0, -25, -40, -25, 0], r: ['0deg', '12deg', '0deg', '-12deg', '0deg'] },
    nightCity: { x: [0, 0, 0, 0, 0], y: [0, -30, 0, -30, 0], r: ['0deg', '0deg', '0deg', '0deg', '0deg'] },
  };
  const mv = moves[world] ?? { x: [0, 0, 0, 0, 0], y: [0, 0, 0, 0, 0], r: ['0deg', '0deg', '0deg', '0deg', '0deg'] };
  const travelX = travel.interpolate({ inputRange: steps, outputRange: mv.x });
  const travelY = travel.interpolate({ inputRange: steps, outputRange: mv.y });
  const travelR = travel.interpolate({ inputRange: steps, outputRange: mv.r });
  const capeWave = loop.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1.1] });
  const cx = box.x + box.w / 2;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {world === 'nightCity' ? (
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: web }]}>
          <Svg width="100%" height="100%">
            {[8, screenW / 2, screenW - 8].map((tx, i) => (
              <Line key={i} x1={cx} y1={box.y + 10} x2={tx} y2={0} stroke="white" strokeWidth={2.5} strokeDasharray="6 3" />
            ))}
            {[0, 1, 2].map((r) => (
              <Circle key={r} cx={screenW - 8} cy={0} r={20 + r * 18} stroke="white" strokeWidth={1.5} fill="none" />
            ))}
          </Svg>
        </Animated.View>
      ) : null}
      <Animated.View
        style={{
          position: 'absolute',
          left: box.x,
          top: box.y,
          width: box.w,
          height: box.h,
          transform: [{ translateX: travelX }, { translateY: travelY }, { rotate: travelR }, { translateY }, { rotate }, { scale: enterScale }, { scale: leanScale }, { scaleY }],
        }}
      >
        {world === 'sky' ? (
          <Animated.View style={{ position: 'absolute', left: box.w * 0.3, top: box.h * 0.35, opacity: 0.95, transform: [{ scaleX: capeWave }] }}>
            <Svg width={box.w * 1.1} height={box.h}>
              <Path d={`M ${box.w * 0.2} 0 L ${box.w * 0.6} 0 L ${box.w * 1.05} ${box.h * 0.95} Q ${box.w * 0.5} ${box.h * 0.75} ${box.w * 0.05} ${box.h * 0.9} Z`} fill="#E57373" opacity={0.9} />
            </Svg>
          </Animated.View>
        ) : null}
        <Svg style={{ position: 'absolute', left: 0, top: 0 }} width={box.w} height={box.h} viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}>
          {strokes.map((s) => (
            <Path
              key={s.id}
              d={pointsToPath(s.points)}
              stroke={s.color}
              strokeWidth={s.width}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          ))}
        </Svg>
        {mood === 'listening' ? <Text style={styles.ear}>👂</Text> : null}
      </Animated.View>
      {bubble ? (
        <View
          style={[
            styles.bubble,
            { top: Math.max(56, box.y - 120), left: 12, width: bubbleW },
          ]}
        >
          <Text style={styles.bubbleText}>{bubble}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  ear: { position: 'absolute', right: -30, top: -10, fontSize: 30 },
  bubble: {
    position: 'absolute',
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 14,
    borderWidth: 2,
    borderColor: '#D3E3EE',
  },
  bubbleText: { fontSize: 20, color: '#3A4A5A', textAlign: 'right', lineHeight: 28 },
});
