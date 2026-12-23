import React from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { brushSizes, crayonNames, crayons, theme } from '../theme/colors';
import ToyButton from '../ui/ToyButton';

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

const BRUSH_NAMES = ['קו דק', 'קו בינוני', 'קו עבה'];

// The drawing table: a row of crayons (the chosen one stands taller), then the tools.
export default function Toolbar(p: Props) {
  const { width } = useWindowDimensions();
  const tool = width < 400 ? 46 : 52; // all six tools stay on one row on a small phone
  const crayon = Math.max(36, Math.min(48, (width - 20) / crayons.length)); // and all the colours are in view
  return (
    <View style={styles.bar}>
      <ScrollView horizontal contentContainerStyle={styles.crayons} showsHorizontalScrollIndicator={false}>
        {crayons.map((c, i) => (
          <Crayon
            key={c}
            color={c}
            slot={crayon}
            name={crayonNames[i]}
            selected={!p.erase && p.color === c}
            onPress={() => {
              p.setColor(c);
              p.setErase(false);
            }}
          />
        ))}
      </ScrollView>
      <View style={styles.tools}>
        <View style={styles.group}>
          {brushSizes.map((w, i) => (
            <ToyButton key={w} size={tool} a11y={BRUSH_NAMES[i]} selected={p.width === w} onPress={() => p.setWidth(w)}>
              <Svg width={36} height={36} viewBox="0 0 36 36">
                <Path
                  d="M7 24c5-16 10 8 22-12"
                  stroke={p.erase ? theme.text : p.color}
                  strokeWidth={[3, 7, 12][i]}
                  strokeLinecap="round"
                  fill="none"
                />
              </Svg>
            </ToyButton>
          ))}
          <ToyButton size={tool} icon="eraser" a11y="מחק" selected={p.erase} onPress={() => p.setErase(!p.erase)} />
        </View>
        <View style={styles.group}>
          <ToyButton size={tool} icon="undo" a11y="ביטול הקו האחרון" onPress={p.onUndo} disabled={!p.canUndo} />
          <ToyButton size={tool} face="rose" icon="trash" a11y="מחיקת הציור" onPress={p.onClear} disabled={!p.canUndo} />
        </View>
      </View>
      <ToyButton
        row
        face="leaf"
        icon="wake"
        label="שמירה"
        a11y="שמירה, והדמות מתעוררת לחיים"
        onPress={p.onSave}
        disabled={!p.canUndo}
        style={styles.save}
      />
    </View>
  );
}

type CrayonProps = { color: string; slot: number; name: string; selected: boolean; onPress: () => void };

function Crayon({ color, slot, name, selected, onPress }: CrayonProps) {
  const w = Math.min(42, slot - 3);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`צבע ${name}`}
      accessibilityState={{ selected }}
      style={{ width: slot, height: 74, overflow: 'hidden', alignItems: 'center' }}
    >
      <Svg width={w} height={(w * 90) / 42} viewBox="0 0 42 90" style={{ marginTop: selected ? 0 : 20 }}>
        <Path d="M14 22 18 6q3-4 6 0l4 16z" fill={color} stroke={theme.text} strokeWidth={2.5} strokeLinejoin="round" />
        <Rect x={5} y={22} width={32} height={80} rx={5} fill={color} stroke={theme.text} strokeWidth={2.5} />
        <Path d="M5 34h32M5 40h32" stroke={theme.text} strokeWidth={2.5} opacity={0.55} />
        <Rect x={10} y={48} width={6} height={40} rx={3} fill="#FFFFFF" opacity={0.45} />
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: theme.toolbar, gap: 10, paddingBottom: 10 },
  // the crayons stand in a tray: they stick out over the paper, and the tray edge hides their lower part
  crayons: {
    paddingHorizontal: 10,
    paddingTop: 6,
    flexGrow: 1,
    justifyContent: 'center',
    borderBottomWidth: 5,
    borderColor: theme.toolbarBorder,
  },
  tools: { flexDirection: 'row', justifyContent: 'center', gap: 14, paddingHorizontal: 6, flexWrap: 'wrap', rowGap: 8 },
  group: { flexDirection: 'row', gap: 6 },
  save: { alignSelf: 'center', width: '92%', maxWidth: 420, alignItems: 'stretch' },
});
