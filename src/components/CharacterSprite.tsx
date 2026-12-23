import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Pressable, Text, View } from 'react-native';
import Svg, { ClipPath, Defs, Ellipse, Image as SvgImage, Path } from 'react-native-svg';
import { WorldId } from '../engine/worlds';
import { Action, Character, Stroke } from '../model/types';
import Icon from '../ui/Icon';
import T from '../ui/T';
import { pointsToPath } from './DrawingCanvas';

export type Mood = 'idle' | 'listening' | 'talking';
export type Frame = { x: number; y: number; w: number; h: number };

export function strokesBox(strokes: Stroke[]) {
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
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

/** Width / height of a character's artwork. */
export function aspectOf(c: Character): number {
  if (c.kind === 'photo' && c.image) return c.image.w / c.image.h;
  const b = strokesBox(c.strokes ?? []);
  return b.w / b.h;
}

type Props = {
  character: Character;
  frame: Frame;
  mood: Mood; // only the active (speaking) character talks / listens
  world: WorldId;
  action: Action;
  active: boolean;
  onPress?: () => void;
};

// One living character. It jumps in when it appears, breathes and sways while
// idle, leans in while listening, bounces while talking, moves according to the
// world (swim, fly, climb, float) and performs story actions (jump, dance, run...).
// Movements are gentle on purpose (no flashing, no fast spinning).
export default function CharacterSprite({ character, frame, mood, world, action, active, onPress }: Props) {
  const enter = useRef(new Animated.Value(0)).current;
  const loop = useRef(new Animated.Value(0)).current;
  const lean = useRef(new Animated.Value(0)).current;
  const travel = useRef(new Animated.Value(0)).current;
  const act = useRef(new Animated.Value(0)).current;
  // de-synchronise characters a little so they don't move like a robot army
  const offset = useMemo(() => (parseInt(character.id.slice(-4), 36) % 7) * 180, [character.id]);

  useEffect(() => {
    enter.setValue(0);
    Animated.spring(enter, { toValue: 1, friction: 4, tension: 60, useNativeDriver: true }).start();
  }, []);

  useEffect(() => {
    travel.setValue(0);
    const duration = world === 'sky' ? 7000 : world === 'ocean' ? 9000 : world === 'space' ? 12000 : 8000;
    const a = Animated.loop(
      Animated.timing(travel, { toValue: 1, duration, delay: offset, easing: Easing.linear, useNativeDriver: true }),
    );
    a.start();
    return () => a.stop();
  }, [world]);

  useEffect(() => {
    loop.setValue(0);
    const duration = mood === 'talking' ? 360 : mood === 'listening' ? 900 : 1800 + offset;
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(loop, { toValue: 1, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(loop, { toValue: 0, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    anim.start();
    Animated.timing(lean, { toValue: mood === 'listening' ? 1 : 0, duration: 300, useNativeDriver: true }).start();
    return () => anim.stop();
  }, [mood]);

  // story actions loop while set
  useEffect(() => {
    act.setValue(0);
    if (action === 'none') return;
    const duration = { jump: 700, dance: 500, run: 2200, sleep: 1600, dribble: 380, cheer: 450, none: 1000 }[action];
    const a =
      action === 'sleep'
        ? Animated.timing(act, { toValue: 1, duration: 900, useNativeDriver: true })
        : Animated.loop(
            Animated.sequence([
              Animated.timing(act, { toValue: 1, duration, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
              Animated.timing(act, { toValue: 0, duration, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
            ]),
          );
    a.start();
    return () => a.stop();
  }, [action]);

  const talking = mood === 'talking';
  const bobY = loop.interpolate({ inputRange: [0, 1], outputRange: [0, talking ? -14 : -5] });
  const bobR = loop.interpolate({ inputRange: [0, 1], outputRange: talking ? ['-4deg', '4deg'] : ['-2deg', '2deg'] });
  const scaleY = loop.interpolate({ inputRange: [0, 1], outputRange: [1, talking ? 1.07 : 1.03] });
  const enterScale = enter.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] });
  const leanScale = lean.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] });

  const steps = [0, 0.25, 0.5, 0.75, 1];
  const zero = [0, 0, 0, 0, 0];
  const flat = ['0deg', '0deg', '0deg', '0deg', '0deg'];
  const moves: Record<string, { x: number[]; y: number[]; r: string[] }> = {
    ocean: { x: [0, 40, 0, -40, 0], y: [0, -15, 0, -15, 0], r: ['0deg', '6deg', '0deg', '-6deg', '0deg'] },
    sky: { x: [0, 60, 0, -60, 0], y: [-30, -60, -30, -5, -30], r: ['-8deg', '10deg', '-8deg', '-14deg', '-8deg'] },
    space: { x: [0, 25, 0, -25, 0], y: [0, -25, -40, -25, 0], r: ['0deg', '12deg', '0deg', '-12deg', '0deg'] },
    nightCity: { x: zero, y: [0, -30, 0, -30, 0], r: flat },
  };
  const mv = action !== 'none' ? { x: zero, y: zero, r: flat } : (moves[world] ?? { x: zero, y: zero, r: flat });
  const travelX = travel.interpolate({ inputRange: steps, outputRange: mv.x });
  const travelY = travel.interpolate({ inputRange: steps, outputRange: mv.y });
  const travelR = travel.interpolate({ inputRange: steps, outputRange: mv.r });

  // action transforms
  const A = (out: number[]) => act.interpolate({ inputRange: [0, 1], outputRange: out });
  const actY =
    action === 'jump'
      ? A([0, -frame.h * 0.6])
      : action === 'dribble'
        ? A([0, -10])
        : action === 'cheer'
          ? A([0, -25])
          : A([0, 0]);
  const actX = action === 'run' ? A([-frame.w * 0.8, frame.w * 0.8]) : A([0, 0]);
  const actR =
    action === 'dance'
      ? act.interpolate({ inputRange: [0, 1], outputRange: ['-14deg', '14deg'] })
      : action === 'sleep'
        ? act.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-75deg'] })
        : act.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '0deg'] });
  const actS = action === 'jump' ? A([1, 0.92]) : action === 'cheer' ? A([1, 1.1]) : A([1, 1]);

  const capeWave = loop.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1.1] });
  const { w, h } = frame;

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: frame.x,
        top: frame.y,
        width: w,
        height: h,
        transform: [
          { translateX: travelX },
          { translateY: travelY },
          { rotate: travelR },
          { translateX: actX },
          { translateY: actY },
          { rotate: actR },
          { scale: actS },
          { translateY: bobY },
          { rotate: bobR },
          { scale: enterScale },
          { scale: leanScale },
          { scaleY },
        ],
      }}
    >
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`לדבר עם ${character.name}`}
        style={{ width: w, height: h }}
      >
        {world === 'sky' ? (
          <Animated.View style={{ position: 'absolute', left: w * 0.3, top: h * 0.35, transform: [{ scaleX: capeWave }] }}>
            <Svg width={w * 1.1} height={h}>
              <Path
                d={`M ${w * 0.2} 0 L ${w * 0.6} 0 L ${w * 1.05} ${h * 0.95} Q ${w * 0.5} ${h * 0.75} ${w * 0.05} ${h * 0.9} Z`}
                fill="#E57373"
                opacity={0.9}
              />
            </Svg>
          </Animated.View>
        ) : null}
        <Art character={character} w={w} h={h} />
        {mood === 'listening' ? (
          <View style={{ position: 'absolute', right: -32, top: -12 }}>
            <Icon name="ear" size={36} />
          </View>
        ) : null}
        {action === 'sleep' ? <Text style={{ position: 'absolute', right: -10, top: -30, fontSize: 28 }}>💤</Text> : null}
      </Pressable>
      {active ? (
        <View pointerEvents="none" style={{ position: 'absolute', bottom: -34, left: -40, right: -40, alignItems: 'center' }}>
          <T
            weight="bold"
            center
            numberOfLines={1}
            style={{
              fontSize: 16,
              backgroundColor: 'white',
              paddingHorizontal: 12,
              paddingVertical: 2,
              borderRadius: 14,
              overflow: 'hidden',
            }}
          >
            {character.name}
          </T>
        </View>
      ) : null}
    </Animated.View>
  );
}

function Art({ character, w, h }: { character: Character; w: number; h: number }) {
  if (character.kind === 'photo' && character.image) {
    const clipId = `clip-${character.id}`;
    return (
      <Svg style={{ position: 'absolute', left: 0, top: 0 }} width={w} height={h}>
        <Defs>
          <ClipPath id={clipId}>
            <Ellipse cx={w / 2} cy={h / 2} rx={w / 2 - 2} ry={h / 2 - 2} />
          </ClipPath>
        </Defs>
        <SvgImage
          href={{ uri: character.image.uri }}
          x={0}
          y={0}
          width={w}
          height={h}
          preserveAspectRatio="xMidYMid slice"
          clipPath={`url(#${clipId})`}
        />
        <Ellipse cx={w / 2} cy={h / 2} rx={w / 2 - 2} ry={h / 2 - 2} stroke="white" strokeWidth={3} fill="none" />
      </Svg>
    );
  }
  const strokes = character.strokes ?? [];
  const b = strokesBox(strokes);
  return (
    <Svg style={{ position: 'absolute', left: 0, top: 0 }} width={w} height={h} viewBox={`${b.x} ${b.y} ${b.w} ${b.h}`}>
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
  );
}
