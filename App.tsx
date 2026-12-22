import * as Speech from 'expo-speech';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import { AppState, KeyboardAvoidingView, Platform, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import AdultArea from './src/components/AdultArea';
import CaptureFlow from './src/components/CaptureFlow';
import { Mood } from './src/components/CharacterSprite';
import ConfirmDelete from './src/components/ConfirmDelete';
import DrawingCanvas from './src/components/DrawingCanvas';
import ParentConsent from './src/components/ParentConsent';
import ParentGate from './src/components/ParentGate';
import Stage from './src/components/Stage';
import TalkBar from './src/components/TalkBar';
import Toolbar from './src/components/Toolbar';
import WorldBackground from './src/components/WorldBackground';
import { goOnTogether, heardYou, Prop, stories, Story, waitingForYou } from './src/engine/stories';
import { ChildTurn } from './src/engine/conversation';
import { useListenTurn } from './src/hooks/useListenTurn';
import { WorldId, worlds } from './src/engine/worlds';
import { Action, Character, ConversationGoal, Stroke } from './src/model/types';
import { voicePresets } from './src/model/voices';
import { sweepTempFiles } from './src/security/tempFiles';
import { Consent, load, save, wipe } from './src/storage';
import { brushSizes, crayons, theme } from './src/theme/colors';
import { speakLikeCartoon, useBestVoice } from './src/voice/cartoonVoice';

type Mode = 'draw' | 'alive';
const MAX_CHARACTERS = 4;

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const [mode, setMode] = useState<Mode>('draw');
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [color, setColor] = useState(crayons[5]);
  const [width, setWidth] = useState(brushSizes[1]);
  const [erase, setErase] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [captureOpen, setCaptureOpen] = useState(false);
  const [adultMode, setAdultMode] = useState(false);
  const [consent, setConsent] = useState<Consent | null>(null);
  const [goals, setGoals] = useState<ConversationGoal[]>([]);
  const [characters, setCharacters] = useState<Character[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [mood, setMood] = useState<Mood>('idle');
  const [bubble, setBubble] = useState<string | null>(null);
  const [world, setWorld] = useState<WorldId>('plain');
  const [actions, setActions] = useState<Record<string, Action>>({});
  const [props, setProps] = useState<Prop[]>([]);
  const [storyId, setStoryId] = useState<string | null>(null);
  const [spot, setSpot] = useState<string | null>(null);
  const spotTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showSpot = (emoji: string) => {
    setSpot(emoji);
    if (spotTimer.current) clearTimeout(spotTimer.current);
    spotTimer.current = setTimeout(() => setSpot(null), 7000);
  };
  const storyToken = useRef(0);
  const bestVoice = useBestVoice('he');

  // one shared microphone: normal conversation turns go to the TalkBar,
  // story turns go to the waiting story step
  const turnRef = useRef<((t: ChildTurn) => void) | null>(null);
  const storyWaiter = useRef<((t: ChildTurn) => void) | null>(null);
  const listener = useListenTurn(
    (t) => (storyWaiter.current ? storyWaiter.current(t) : turnRef.current?.(t)),
    consent?.mic === true,
  );

  // restore characters and goals from the device
  useEffect(() => {
    sweepTempFiles();
    load().then((d) => {
      if (d) {
        setConsent(d.consent);
        setGoals(d.goals);
        setCharacters(d.characters);
        setActiveId(d.activeId);
        if (d.characters.length) setMode('alive');
      }
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (loaded) save({ characters, activeId, goals, consent });
  }, [characters, activeId, goals, consent, loaded]);

  // leaving the app turns the microphone off and closes the adult area
  const leaveRef = useRef(() => {});
  leaveRef.current = () => {
    setAdultMode(false);
    setGateOpen(false);
    if (listener.listening) quiet();
  };
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'background') leaveRef.current();
    });
    return () => sub.remove();
  }, []);

  const activeGoal = goals.find((g) => g.active);
  const active = characters.find((c) => c.id === activeId) ?? characters[0];
  const full = characters.length >= MAX_CHARACTERS;

  const addCharacters = (made: Character[]) => {
    if (!made.length) return;
    const next = [...characters, ...made].slice(-MAX_CHARACTERS);
    setCharacters(next);
    setActiveId(made[made.length - 1].id);
    setMode('alive');
  };

  const bringToLife = () => {
    if (strokes.length === 0) return;
    setErase(false);
    const n = characters.length;
    addCharacters([
      {
        id: `${Date.now()}${Math.random().toString(36).slice(2, 6)}`,
        name: `ציור ${n + 1}`,
        kind: 'drawing',
        strokes,
        voiceId: voicePresets[n % voicePresets.length].id,
        createdAt: new Date().toISOString(),
      },
    ]);
    setStrokes([]);
  };

  const stopStory = () => {
    storyToken.current++;
    if (storyWaiter.current) {
      storyWaiter.current = null;
      if (listener.listening) listener.stop();
    }
    setStoryId(null);
    setActions({});
    setProps([]);
  };

  /** End any story and turn the microphone off, without the character answering. */
  const quiet = () => {
    listener.cancel();
    stopStory();
    setMood('idle');
  };

  const eraseEverything = async () => {
    await wipe();
    sweepTempFiles();
    setCharacters([]);
    setActiveId(null);
    setGoals([]);
    setStrokes([]);
    setBubble(null);
    setWorld('plain');
    setMode('draw');
    setConsent(null); // back to the parent screen
    setAdultMode(false);
  };

  const deleteCharacter = () => {
    setConfirmOpen(false);
    stopStory();
    if (mode === 'draw') {
      setStrokes([]);
      return;
    }
    const rest = characters.filter((c) => c.id !== active?.id);
    setCharacters(rest);
    setActiveId(rest[0]?.id ?? null);
    setBubble(null);
    setMood('idle');
    if (!rest.length) {
      setWorld('plain');
      setMode('draw');
    }
  };

  const narrate = (text: string, token: number) =>
    new Promise<void>((resolve) => {
      if (token !== storyToken.current) return resolve();
      setBubble(text);
      setMood('talking');
      const preset = voicePresets.find((v) => v.id === active?.voiceId) ?? voicePresets[0];
      let done = false;
      const started = Date.now();
      const end = () => {
        if (done) return;
        done = true;
        setMood('idle');
        // give every step at least ~2.5 s so the action can be seen
        setTimeout(resolve, Math.max(500, 2500 - (Date.now() - started)));
      };
      // fallback in case the speech engine never reports the end
      setTimeout(end, 1500 + text.length * 110);
      speakLikeCartoon(text, { preset, voice: bestVoice, onDone: end });
    });

  // the child's part in a story: open the mic and wait for one spoken turn
  const listenInStory = (token: number) =>
    new Promise<ChildTurn | null>(async (resolve) => {
      if (token !== storyToken.current) return resolve(null);
      setMood('listening');
      storyWaiter.current = (t) => {
        storyWaiter.current = null;
        setMood('idle');
        resolve(t);
      };
      const ok = await listener.start();
      if (!ok) {
        storyWaiter.current = null;
        setMood('idle');
        resolve(null);
      }
    });

  const playStory = async (story: Story) => {
    Speech.stop();
    const token = ++storyToken.current;
    setStoryId(story.id);
    const order = active ? [active, ...characters.filter((c) => c.id !== active.id)] : characters;
    const [a, b] = order;
    for (const step of story.steps) {
      if (token !== storyToken.current) return;
      const who = step.who === 'first' ? [a] : step.who === 'second' ? (b ? [b] : [a]) : order;
      const acts: Record<string, Action> = {};
      who.forEach((c) => c && (acts[c.id] = step.action));
      setActions(acts);
      setProps(step.props);
      await narrate(step.line(a?.name ?? '', b?.name ?? ''), token);
      if (step.listen && token === storyToken.current) {
        let t = await listenInStory(token);
        if (t && !t.spoke && token === storyToken.current) {
          await narrate(waitingForYou, token);
          t = await listenInStory(token);
        }
        if (token !== storyToken.current) return;
        const last = step === story.steps[story.steps.length - 1];
        if (t?.spoke) await narrate(heardYou[Math.floor(Math.random() * heardYou.length)], token);
        else if (!last) await narrate(goOnTogether, token);
      }
    }
    if (token === storyToken.current) {
      setActions({});
      setProps([]);
      setStoryId(null);
    }
  };

  if (!loaded) return <View style={styles.root} />;

  if (!consent) {
    return <ParentConsent onAccept={(c) => setConsent({ ...c, acceptedAt: new Date().toISOString() })} />;
  }

  if (adultMode) {
    return (
      <AdultArea
        goals={goals}
        setGoals={setGoals}
        choices={{ mic: consent.mic, camera: consent.camera }}
        setChoices={(c) => setConsent({ ...c, acceptedAt: new Date().toISOString() })}
        onWipe={eraseEverything}
        onClose={() => setAdultMode(false)}
      />
    );
  }

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <StatusBar style="dark" />
        <View style={{ flex: 1 }}>
          {mode === 'draw' ? (
            <>
              <DrawingCanvas
                strokes={strokes}
                onStrokeEnd={(s) => setStrokes((prev) => [...prev, s])}
                color={color}
                width={width}
                erase={erase}
              />
              {characters.length ? (
                <Pressable
                  style={styles.backBtn}
                  onPress={() => {
                    setStrokes([]);
                    setMode('alive');
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="חזרה לדמויות"
                >
                  <Text style={{ fontSize: 26 }}>🏠</Text>
                </Pressable>
              ) : null}
            </>
          ) : (
            <>
              <WorldBackground world={world} />
              <Stage
                characters={characters}
                activeId={active?.id ?? null}
                setActiveId={(id) => {
                  setActiveId(id);
                  setBubble(null);
                }}
                mood={mood}
                world={world}
                bubble={bubble}
                actions={actions}
                props={props}
                spot={spot}
              />
              <TalkBar
                key={active?.id}
                goal={activeGoal}
                voiceId={active?.voiceId ?? voicePresets[0].id}
                setVoiceId={(v) => setCharacters((cs) => cs.map((c) => (c.id === active?.id ? { ...c, voiceId: v } : c)))}
                onMood={setMood}
                onBubble={setBubble}
                world={world}
                setWorld={setWorld}
                characterName={active?.name}
                onInteract={(source) => {
                  // during a story's "your turn", the mic button just ends the child's turn
                  if (source === 'mic' && storyWaiter.current) return;
                  stopStory();
                }}
                listener={listener}
                turnRef={turnRef}
                onShow={showSpot}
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
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pickRow}>
              <Text style={styles.rowLabel}>סיפור:</Text>
              {stories.map((s) => (
                <Pressable
                  key={s.id}
                  onPress={() => (storyId === s.id ? stopStory() : playStory(s))}
                  style={[styles.pickBtn, storyId === s.id && styles.pickOn]}
                  accessibilityRole="button"
                  accessibilityLabel={`סיפור: ${s.labelHe}`}
                >
                  <Text style={{ fontSize: 24 }}>{s.emoji}</Text>
                </Pressable>
              ))}
            </ScrollView>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pickRow}>
              <Text style={styles.rowLabel}>עולם:</Text>
              {[{ id: 'plain' as WorldId, emoji: '🎨', labelHe: 'דף הציור' }, ...worlds].map((w) => (
                <Pressable
                  key={w.id}
                  onPress={() => setWorld(w.id)}
                  style={[styles.pickBtn, world === w.id && styles.pickOn]}
                  accessibilityRole="button"
                  accessibilityLabel={`לעבור לעולם: ${w.labelHe}`}
                >
                  <Text style={{ fontSize: 24 }}>{w.emoji}</Text>
                </Pressable>
              ))}
            </ScrollView>
            <View style={styles.aliveBar}>
              <Pressable
                style={[styles.aliveBtn, full && { opacity: 0.4 }]}
                disabled={full}
                onPress={() => {
                  quiet();
                  setBubble(null);
                  setStrokes([]);
                  setMode('draw');
                }}
                accessibilityRole="button"
                accessibilityLabel="לצייר דמות חדשה"
              >
                <Text style={styles.aliveEmoji}>✏️</Text>
                <Text style={styles.aliveText}>ציור</Text>
              </Pressable>
              {consent.camera ? <Pressable
                style={[styles.aliveBtn, full && { opacity: 0.4 }]}
                disabled={full}
                onPress={() => {
                  quiet();
                  Speech.stop();
                  setCaptureOpen(true);
                }}
                accessibilityRole="button"
                accessibilityLabel="דמות מסרטון או מתמונה"
              >
                <Text style={styles.aliveEmoji}>🎥</Text>
                <Text style={styles.aliveText}>מצילום</Text>
              </Pressable> : null}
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
      <CaptureFlow
        visible={captureOpen}
        existingCount={characters.length}
        onCancel={() => setCaptureOpen(false)}
        onDone={(made) => {
          setCaptureOpen(false);
          addCharacters(made);
        }}
      />
      <ParentGate
        visible={gateOpen}
        onCancel={() => setGateOpen(false)}
        onPass={() => {
          setGateOpen(false);
          quiet();
          setAdultMode(true);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.canvas },
  gear: { position: 'absolute', left: 12, top: 12, padding: 8 },
  backBtn: {
    position: 'absolute',
    right: 16,
    top: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
  },
  aliveWrap: { backgroundColor: theme.toolbar, borderTopWidth: 2, borderColor: theme.toolbarBorder, paddingTop: 6 },
  pickRow: { gap: 8, paddingHorizontal: 12, paddingTop: 6, alignItems: 'center' },
  rowLabel: { fontSize: 14, color: theme.text, fontWeight: '600', width: 44 },
  pickBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'transparent',
  },
  pickOn: { borderColor: theme.accent },
  aliveBar: { flexDirection: 'row', gap: 10, padding: 10, justifyContent: 'center' },
  aliveBtn: {
    height: 52,
    minWidth: 52,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: 'white',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  aliveEmoji: { fontSize: 24 },
  aliveText: { fontSize: 16, color: theme.text, fontWeight: '600' },
});
