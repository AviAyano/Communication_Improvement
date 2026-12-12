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
  onSave: () => void;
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
      <View style={[styles.row, { flexWrap: 'wrap', rowGap: 8 }]}>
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
        <ToolButton label="מחיקת הדמות" emoji="🗑️" onPress={p.onClear} disabled={!p.canUndo} />
        <SaveButton onPress={p.onSave} disabled={!p.canUndo} />
      </View>
    </View>
  );
}

function SaveButton({ onPress, disabled }: { onPress: () => void; disabled: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="שמירה, והדמות מתעוררת לחיים"
      onPress={onPress}
      disabled={disabled}
      style={[styles.save, disabled && { opacity: 0.35 }]}
    >
      <Text style={styles.emoji}>✨</Text>
      <Text style={styles.saveText}>שמירה</Text>
    </Pressable>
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
  save: {
    height: 56,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: '#81C784',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  saveText: { fontSize: 18, fontWeight: '700', color: 'white' },
});
