import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import AdultArea from './src/components/AdultArea';
import AliveCharacter, { Mood } from './src/components/AliveCharacter';
import ConfirmDelete from './src/components/ConfirmDelete';
import DrawingCanvas from './src/components/DrawingCanvas';
import ParentGate from './src/components/ParentGate';
import TalkBar from './src/components/TalkBar';
import Toolbar from './src/components/Toolbar';
import WorldBackground from './src/components/WorldBackground';
import { WorldId, worlds } from './src/engine/worlds';
import { ConversationGoal, Stroke } from './src/model/types';
import { voicePresets } from './src/model/voices';
import { load, save } from './src/storage';
import { brushSizes, crayons, theme } from './src/theme/colors';

type Mode = 'draw' | 'alive';

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const [mode, setMode] = useState<Mode>('draw');
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [color, setColor] = useState(crayons[5]);
  const [width, setWidth] = useState(brushSizes[1]);
  const [erase, setErase] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [adultMode, setAdultMode] = useState(false);
  const [goals, setGoals] = useState<ConversationGoal[]>([]);
  const [voiceId, setVoiceId] = useState(voicePresets[0].id);
  const [mood, setMood] = useState<Mood>('idle');
  const [bubble, setBubble] = useState<string | null>(null);
  const [saved, setSaved] = useState<Stroke[] | null>(null);
  const [world, setWorld] = useState<WorldId>('plain');

  // restore the saved character, voice and goals from the device
  useEffect(() => {
    load().then((d) => {
      if (d) {
        setGoals(d.goals ?? []);
        setVoiceId(d.voiceId ?? voicePresets[0].id);
        if (d.character?.length) {
          setStrokes(d.character);
          setSaved(d.character);
          setMode('alive');
        }
      }
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (loaded) save({ character: saved, voiceId, goals });
  }, [saved, voiceId, goals, loaded]);

  const activeGoal = goals.find((g) => g.active);

  const bringToLife = () => {
    if (strokes.length === 0) return;
    setErase(false);
    setSaved(strokes);
    setMode('alive');
  };

  const deleteCharacter = () => {
    setConfirmOpen(false);
    setStrokes([]);
    setSaved(null);
    setBubble(null);
    setMood('idle');
    setWorld('plain');
    setMode('draw');
  };

  if (!loaded) return <View style={styles.root} />;

  if (adultMode) {
    return <AdultArea goals={goals} setGoals={setGoals} onClose={() => setAdultMode(false)} />;
  }

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar style="dark" />
      <View style={{ flex: 1 }}>
        {mode === 'draw' ? (
          <DrawingCanvas
            strokes={strokes}
            onStrokeEnd={(s) => setStrokes((prev) => [...prev, s])}
            color={color}
            width={width}
            erase={erase}
          />
        ) : (
          <>
            <WorldBackground world={world} />
            <AliveCharacter strokes={strokes} mood={mood} bubble={bubble} world={world} />
            <TalkBar
              goal={activeGoal}
              voiceId={voiceId}
              setVoiceId={setVoiceId}
              onMood={setMood}
              onBubble={setBubble}
              world={world}
              setWorld={setWorld}
            />
          </>
        )}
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

      {mode === 'draw' ? (
        <Toolbar
          color={color}
          setColor={setColor}
          width={width}
          setWidth={setWidth}
          erase={erase}
          setErase={setErase}
          canUndo={strokes.length > 0}
          onUndo={() => setStrokes((prev) => prev.slice(0, -1))}
          onClear={() => setConfirmOpen(true)}
          onSave={bringToLife}
        />
      ) : (
        <View style={styles.aliveWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.worldRow}>
          {[{ id: 'plain' as WorldId, emoji: '🎨', labelHe: 'דף הציור' }, ...worlds].map((w) => (
            <Pressable
              key={w.id}
              onPress={() => setWorld(w.id)}
              style={[styles.worldBtn, world === w.id && styles.worldOn]}
              accessibilityRole="button"
              accessibilityLabel={`לעבור לעולם: ${w.labelHe}`}
            >
              <Text style={{ fontSize: 24 }}>{w.emoji}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <View style={styles.aliveBar}>
          <Pressable
            style={styles.aliveBtn}
            onPress={() => {
              setBubble(null);
              setMood('idle');
              setWorld('plain');
              setMode('draw');
            }}
            accessibilityRole="button"
            accessibilityLabel="לחזור לצייר"
          >
            <Text style={styles.aliveEmoji}>✏️</Text>
            <Text style={styles.aliveText}>לצייר עוד</Text>
          </Pressable>
          <Pressable
            style={styles.aliveBtn}
            onPress={() => setConfirmOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="מחיקת הדמות"
          >
            <Text style={styles.aliveEmoji}>🗑️</Text>
          </Pressable>
        </View>
        </View>
      )}

      </KeyboardAvoidingView>
      <ConfirmDelete visible={confirmOpen} onYes={deleteCharacter} onNo={() => setConfirmOpen(false)} />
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
  aliveWrap: { backgroundColor: theme.toolbar, borderTopWidth: 2, borderColor: theme.toolbarBorder },
  worldRow: { gap: 8, paddingHorizontal: 12, paddingTop: 10 },
  worldBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'transparent',
  },
  worldOn: { borderColor: theme.accent },
  aliveBar: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    justifyContent: 'center',
  },
  aliveBtn: {
    height: 56,
    minWidth: 56,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: 'white',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  aliveEmoji: { fontSize: 26 },
  aliveText: { fontSize: 18, color: theme.text, fontWeight: '600' },
});
