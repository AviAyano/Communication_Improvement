import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Stroke } from '../model/types';
import { pointsToPath } from './DrawingCanvas';

export type Mood = 'idle' | 'listening' | 'talking';

type Props = { strokes: Stroke[]; mood: Mood; bubble?: string | null };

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
export default function AliveCharacter({ strokes, mood, bubble }: Props) {
  const box = useMemo(() => bbox(strokes), [strokes]);
  const { width: screenW } = useWindowDimensions();
  const bubbleW = Math.min(320, screenW - 120); // keep clear of the mic and voice buttons on the right
  const enter = useRef(new Animated.Value(0)).current;
  const loop = useRef(new Animated.Value(0)).current;
  const lean = useRef(new Animated.Value(0)).current;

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

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Animated.View
        style={{
          position: 'absolute',
          left: box.x,
          top: box.y,
          width: box.w,
          height: box.h,
          transform: [{ translateY }, { rotate }, { scale: enterScale }, { scale: leanScale }, { scaleY }],
        }}
      >
        <Svg width={box.w} height={box.h} viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}>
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
