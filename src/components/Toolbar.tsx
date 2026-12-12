import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { brushSizes, crayons, theme } from '../theme/colors';

type Props = {
  color: string;
  setColor: (c: string) => void;
  width: number;
  setWidth: (w: number) => void;
  erase: boolean;
  setErase: (e: boolean) => void;
  onUndo: () => void;
  onClear: () => void;
  canUndo: boolean;
};

// Large (>= 56pt) touch targets, icons instead of words, no flashing.
export default function Toolbar(p: Props) {
  return (
    <View style={styles.bar}>
      <ScrollView horizontal contentContainerStyle={styles.row} showsHorizontalScrollIndicator={false}>
        {crayons.map((c) => {
          const selected = !p.erase && p.color === c;
          return (
            <Pressable
              key={c}
              accessibilityRole="button"
              accessibilityLabel={`צבע ${c}`}
              accessibilityState={{ selected }}
              onPress={() => {
                p.setColor(c);
                p.setErase(false);
              }}
              style={[styles.swatch, { backgroundColor: c }, selected && styles.selected]}
            />
          );
        })}
      </ScrollView>
      <View style={styles.row}>
        {brushSizes.map((w) => (
          <Pressable
            key={w}
            accessibilityRole="button"
            accessibilityLabel={`עובי ${w}`}
            onPress={() => p.setWidth(w)}
            style={[styles.tool, p.width === w && styles.selected]}
          >
            <View
              style={{
                width: w,
                height: w,
                borderRadius: w / 2,
                backgroundColor: p.erase ? theme.text : p.color,
              }}
            />
          </Pressable>
        ))}
        <ToolButton label="מחק" emoji="🧽" active={p.erase} onPress={() => p.setErase(!p.erase)} />
        <ToolButton label="בטל" emoji="↩️" onPress={p.onUndo} disabled={!p.canUndo} />
        <ToolButton label="דף חדש" emoji="🗑️" onLongPress={p.onClear} hint="לחיצה ארוכה" />
      </View>
    </View>
  );
}

function ToolButton(props: {
  label: string;
  emoji: string;
  active?: boolean;
  disabled?: boolean;
  hint?: string;
  onPress?: () => void;
  onLongPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.label}
      accessibilityHint={props.hint}
      disabled={props.disabled}
      onPress={props.onPress}
      onLongPress={props.onLongPress}
      delayLongPress={800}
      style={[styles.tool, props.active && styles.selected, props.disabled && { opacity: 0.35 }]}
    >
      <Text style={styles.emoji}>{props.emoji}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: theme.toolbar,
    borderTopWidth: 2,
    borderColor: theme.toolbarBorder,
    paddingVertical: 8,
    gap: 8,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12 },
  swatch: { width: 48, height: 48, borderRadius: 24, borderWidth: 3, borderColor: 'white' },
  tool: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'transparent',
  },
  selected: { borderColor: theme.accent, transform: [{ scale: 1.08 }] },
  emoji: { fontSize: 26 },
});
