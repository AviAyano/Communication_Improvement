import React, { useRef, useState } from 'react';
import { PanResponder, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Stroke } from '../model/types';
import { theme } from '../theme/colors';

type Props = {
  strokes: Stroke[];
  onStrokeEnd: (s: Stroke) => void;
  color: string;
  width: number;
  erase: boolean;
};

export function pointsToPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  const [first, ...rest] = points;
  if (rest.length === 0) {
    // a tap becomes a dot
    return `M ${first.x} ${first.y} L ${first.x + 0.1} ${first.y + 0.1}`;
  }
  // smooth with quadratic curves through midpoints
  let d = `M ${first.x} ${first.y}`;
  for (let i = 0; i < rest.length - 1; i++) {
    const p = rest[i];
    const n = rest[i + 1];
    d += ` Q ${p.x} ${p.y} ${(p.x + n.x) / 2} ${(p.y + n.y) / 2}`;
  }
  const last = rest[rest.length - 1];
  d += ` L ${last.x} ${last.y}`;
  return d;
}

export default function DrawingCanvas({ strokes, onStrokeEnd, color, width, erase }: Props) {
  const [current, setCurrent] = useState<Stroke | null>(null);
  const currentRef = useRef<Stroke | null>(null);
  // keep latest tool settings visible to the responder without recreating it
  const tool = useRef({ color, width, erase });
  tool.current = { color, width, erase };

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => {
        const { locationX: x, locationY: y } = e.nativeEvent;
        const s: Stroke = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          points: [{ x, y }],
          color: tool.current.erase ? theme.canvas : tool.current.color,
          width: tool.current.erase ? tool.current.width * 1.6 : tool.current.width,
          erase: tool.current.erase,
        };
        currentRef.current = s;
        setCurrent(s);
      },
      onPanResponderMove: (e) => {
        const s = currentRef.current;
        if (!s) return;
        const { locationX: x, locationY: y } = e.nativeEvent;
        const next = { ...s, points: [...s.points, { x, y }] };
        currentRef.current = next;
        setCurrent(next);
      },
      onPanResponderRelease: () => {
        if (currentRef.current) onStrokeEnd(currentRef.current);
        currentRef.current = null;
        setCurrent(null);
      },
      onPanResponderTerminate: () => {
        if (currentRef.current) onStrokeEnd(currentRef.current);
        currentRef.current = null;
        setCurrent(null);
      },
    }),
  ).current;

  const all = current ? [...strokes, current] : strokes;

  return (
    <View style={styles.wrap} {...responder.panHandlers} accessibilityLabel="משטח ציור">
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
        {all.map((s) => (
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
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: theme.canvas },
});
