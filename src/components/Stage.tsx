import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import { Prop } from '../engine/stories';
import { WorldId } from '../engine/worlds';
import { Action, Character } from '../model/types';
import { theme } from '../theme/colors';
import T from '../ui/T';
import CharacterSprite, { aspectOf, Frame, Mood } from './CharacterSprite';

type Props = {
  characters: Character[];
  activeId: string | null;
  setActiveId: (id: string) => void;
  mood: Mood;
  world: WorldId;
  bubble: string | null;
  actions: Record<string, Action>;
  props: Prop[];
  spot?: string | null; // an object the character is talking about, e.g. 🍊
};

// Lays the characters out side by side and draws story props around them.
export default function Stage({ characters, activeId, setActiveId, mood, world, bubble, actions, props, spot }: Props) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const frames = useMemo(() => layout(characters, size.w, size.h), [characters, size.w, size.h]);
  const active = frames.find((f) => f.id === activeId) ?? frames[0];
  const bubbleW = Math.min(420, size.w - 90);

  return (
    <View
      style={StyleSheet.absoluteFill}
      onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
    >
      {size.w > 0 && world === 'nightCity' && active ? <Webs from={active.frame} w={size.w} /> : null}
      {size.w > 0 && props.includes('moon') ? <Text style={[styles.prop, { right: 120, top: 40, fontSize: 64 }]}>🌙</Text> : null}
      {size.w > 0 && props.includes('flag') ? (
        <Text style={[styles.prop, { left: 16, bottom: 30, fontSize: 48 }]}>🏁</Text>
      ) : null}
      {size.w > 0 && (props.includes('hoop') || props.includes('shot')) ? <Hoop w={size.w} h={size.h} /> : null}
      {frames.map(({ id, frame }) => {
        const c = characters.find((x) => x.id === id)!;
        const isActive = id === active?.id;
        return (
          <CharacterSprite
            key={id}
            character={c}
            frame={frame}
            world={world}
            mood={isActive ? mood : 'idle'}
            action={actions[id] ?? 'none'}
            active={isActive && characters.length > 1}
            onPress={() => setActiveId(id)}
          />
        );
      })}
      {active && props.includes('ball') ? <Ball frame={active.frame} /> : null}
      {active && props.includes('shot') ? <Shot frame={active.frame} w={size.w} h={size.h} /> : null}
      {active && spot ? <Spot key={spot + active.id} emoji={spot} frame={active.frame} /> : null}
      {props.includes('notes') ? <Floaters emoji={['🎵', '🎶', '🎵']} w={size.w} h={size.h} /> : null}
      {props.includes('confetti') ? <Floaters emoji={['🎉', '⭐', '🎊', '✨']} w={size.w} h={size.h} /> : null}
      {bubble ? (
        <View style={[styles.bubble, { top: 66, left: 14, maxWidth: bubbleW }]} pointerEvents="none">
          {characters.length > 1 && active ? (
            <T weight="bold" style={styles.bubbleName}>
              {characters.find((c) => c.id === active.id)?.name}
            </T>
          ) : null}
          <T weight="medium" style={styles.bubbleText}>
            {bubble}
          </T>
          <Svg width={34} height={24} style={styles.bubbleTail}>
            <Path d="M3 0c2 10 0 16-2 22 12-3 22-11 27-22z" fill="white" />
            <Path
              d="M3 0c2 10 0 16-2 22 12-3 22-11 27-22"
              fill="none"
              stroke={theme.accent}
              strokeWidth={3}
              strokeLinejoin="round"
            />
          </Svg>
        </View>
      ) : null}
    </View>
  );
}

function layout(characters: Character[], W: number, H: number): { id: string; frame: Frame }[] {
  const n = characters.length;
  if (!n || !W || !H) return [];
  const slotW = (W - 24) / n; // characters stand below the controls on the right
  const maxH = Math.min(H * 0.34, 260);
  return characters.map((c, i) => {
    const ar = aspectOf(c);
    let w = Math.min(slotW * 0.92, maxH * ar);
    let h = w / ar;
    if (h > maxH) {
      h = maxH;
      w = h * ar;
    }
    const cx = 12 + slotW * (i + 0.5);
    const cy = H * 0.7 - (i % 2) * 24;
    return { id: c.id, frame: { x: cx - w / 2, y: cy - h / 2, w, h } };
  });
}

function Webs({ from, w }: { from: Frame; w: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 600, delay: 400, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  }, []);
  const cx = from.x + from.w / 2;
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity: v }]} pointerEvents="none">
      <Svg width="100%" height="100%">
        {[8, w / 2, w - 8].map((tx, i) => (
          <Line key={i} x1={cx} y1={from.y + 10} x2={tx} y2={0} stroke="white" strokeWidth={2.5} strokeDasharray="6 3" />
        ))}
        {[0, 1, 2].map((r) => (
          <Circle key={r} cx={w - 8} cy={0} r={20 + r * 18} stroke="white" strokeWidth={1.5} fill="none" />
        ))}
      </Svg>
    </Animated.View>
  );
}

// a free-standing hoop (backboard + rim + net), placed above the characters
const HOOP = (w: number, h: number) => ({ x: w * 0.42, y: h * 0.32 });

function Hoop({ w, h }: { w: number; h: number }) {
  const p = HOOP(w, h);
  return (
    <Svg style={{ position: 'absolute', left: p.x - 10, top: p.y - 50 }} width={110} height={170} pointerEvents="none">
      <Rect x={20} y={0} width={70} height={50} fill="white" stroke="#90A4AE" strokeWidth={3} />
      <Rect x={42} y={18} width={26} height={20} fill="none" stroke="#E57373" strokeWidth={3} />
      <Line x1={25} y1={52} x2={85} y2={52} stroke="#FF7043" strokeWidth={5} />
      <Path d="M28 54 L40 80 L55 56 L70 80 L82 54" stroke="#ECEFF1" strokeWidth={2} fill="none" />
    </Svg>
  );
}

function Ball({ frame }: { frame: Frame }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 380, easing: Easing.in(Easing.quad), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: 380, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      ]),
    );
    a.start();
    return () => a.stop();
  }, []);
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [0, 70] });
  return (
    <Animated.Text
      style={[
        styles.prop,
        { left: frame.x + frame.w * 0.8, top: frame.y + frame.h * 0.55, fontSize: 36, transform: [{ translateY }] },
      ]}
    >
      🏀
    </Animated.Text>
  );
}

function Shot({ frame, w, h }: { frame: Frame; w: number; h: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 1300, easing: Easing.inOut(Easing.quad), useNativeDriver: true }).start();
  }, []);
  const hoop = HOOP(w, h);
  const sx = frame.x + frame.w * 0.8;
  const sy = frame.y;
  const tx = hoop.x + 40;
  const ty = hoop.y - 10;
  const translateX = v.interpolate({ inputRange: [0, 1], outputRange: [0, tx - sx] });
  const translateY = v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, ty - sy - 120, ty - sy] });
  return (
    <Animated.Text style={[styles.prop, { left: sx, top: sy, fontSize: 36, transform: [{ translateX }, { translateY }] }]}>
      🏀
    </Animated.Text>
  );
}

// the object the character mentioned pops up next to it and bobs gently
function Spot({ emoji, frame }: { emoji: string; frame: Frame }) {
  const pop = useRef(new Animated.Value(0)).current;
  const bob = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(pop, { toValue: 1, friction: 4, useNativeDriver: true }).start();
    const a = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(bob, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    a.start();
    return () => a.stop();
  }, []);
  const translateY = bob.interpolate({ inputRange: [0, 1], outputRange: [0, -12] });
  return (
    <Animated.Text
      style={[
        styles.prop,
        { left: frame.x + frame.w / 2 - 36, top: frame.y - 90, fontSize: 64, transform: [{ scale: pop }, { translateY }] },
      ]}
    >
      {emoji}
    </Animated.Text>
  );
}

function Floaters({ emoji, w, h }: { emoji: string[]; w: number; h: number }) {
  return (
    <>
      {emoji.map((e, i) => (
        <Floater key={i} emoji={e} x={(w - 80) * ((i + 0.5) / emoji.length)} h={h} delay={i * 350} />
      ))}
    </>
  );
}

function Floater({ emoji, x, h, delay }: { emoji: string; x: number; h: number; delay: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.loop(
      Animated.timing(v, { toValue: 1, duration: 2600, delay, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    );
    a.start();
    return () => a.stop();
  }, []);
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [h * 0.7, h * 0.15] });
  const opacity = v.interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0, 1, 1, 0] });
  return (
    <Animated.Text style={[styles.prop, { left: x, top: 0, fontSize: 32, opacity, transform: [{ translateY }] }]}>
      {emoji}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  prop: { position: 'absolute' },
  bubble: {
    position: 'absolute',
    backgroundColor: 'white',
    borderRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderWidth: 3,
    borderColor: theme.accent,
  },
  bubbleTail: { position: 'absolute', bottom: -23, left: 48 },
  bubbleName: { fontSize: 15, color: theme.accent },
  bubbleText: { fontSize: 21, lineHeight: 29 },
});
