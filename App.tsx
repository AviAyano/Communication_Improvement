import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import AdultArea from './src/components/AdultArea';
import DrawingCanvas from './src/components/DrawingCanvas';
import ParentGate from './src/components/ParentGate';
import TalkBar from './src/components/TalkBar';
import Toolbar from './src/components/Toolbar';
import { ConversationGoal, Stroke } from './src/model/types';
import { crayons, brushSizes, theme } from './src/theme/colors';

export default function App() {
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [color, setColor] = useState(crayons[5]);
  const [width, setWidth] = useState(brushSizes[1]);
  const [erase, setErase] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);
  const [adultMode, setAdultMode] = useState(false);
  const [goals, setGoals] = useState<ConversationGoal[]>([]);

  if (adultMode) {
    return <AdultArea goals={goals} setGoals={setGoals} onClose={() => setAdultMode(false)} />;
  }

  const greeting = goals.find((g) => g.active)?.topic
    ? `שלום חבר! בוא נדבר על ${goals.find((g) => g.active)!.topic}. מה אתה רוצה לספר לי?`
    : 'שלום! איזה כיף שציירת אותי. מה שלומך היום?';

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="dark" />
      <View style={{ flex: 1 }}>
        <DrawingCanvas
          strokes={strokes}
          onStrokeEnd={(s) => setStrokes((prev) => [...prev, s])}
          color={color}
          width={width}
          erase={erase}
        />
        <TalkBar greeting={greeting} />
        {/* Small, low-contrast gear; needs a 3 second press, then the gate question. */}
        <Pressable
          onLongPress={() => setGateOpen(true)}
          delayLongPress={3000}
          style={styles.gear}
          accessibilityLabel="אזור מבוגרים, לחיצה ארוכה"
        >
          <Text style={{ fontSize: 18, opacity: 0.4 }}>⚙️</Text>
        </Pressable>
      </View>
      <Toolbar
        color={color}
        setColor={setColor}
        width={width}
        setWidth={setWidth}
        erase={erase}
        setErase={setErase}
        canUndo={strokes.length > 0}
        onUndo={() => setStrokes((prev) => prev.slice(0, -1))}
        onClear={() => setStrokes([])}
      />
      <ParentGate
        visible={gateOpen}
        onCancel={() => setGateOpen(false)}
        onPass={() => {
          setGateOpen(false);
          setAdultMode(true);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.canvas },
  gear: { position: 'absolute', left: 12, top: 12, padding: 8 },
});
