import * as Speech from 'expo-speech';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import { AppState, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Fredoka_400Regular } from '@expo-google-fonts/fredoka/400Regular';
import { Fredoka_500Medium } from '@expo-google-fonts/fredoka/500Medium';
import { Fredoka_600SemiBold } from '@expo-google-fonts/fredoka/600SemiBold';
import { useFonts } from 'expo-font';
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
import { createEchoLimit } from './src/engine/echo';
import { useListenTurn } from './src/hooks/useListenTurn';
import { plainWorld, WorldId, worlds } from './src/engine/worlds';
import { Action, Character, ConversationGoal, Stroke } from './src/model/types';
import { voicePresets } from './src/model/voices';
import { sweepTempFiles } from './src/security/tempFiles';
import { Consent, load, save, wipe } from './src/storage';
import { brushSizes, crayons, theme } from './src/theme/colors';
import Icon, { IconName } from './src/ui/Icon';
import ToyButton from './src/ui/ToyButton';
import { speakLikeCartoon, useBestVoice } from './src/voice/cartoonVoice';

type Mode = 'draw' | 'alive';
const MAX_CHARACTERS = 4;

type Tray = 'story' | 'world' | 'friends' | null;

export default function App() {
  const [fontsReady, fontError] = useFonts({ Fredoka_400Regular, Fredoka_500Medium, Fredoka_600SemiBold });
  if (!fontsReady && !fontError) return <View style={styles.root} />;
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Main />
    </SafeAreaProvider>
  );
}

function Main() {
  const [tray, setTray] = useState<Tray>(null);
  const toggleTray = (t: Tray) => setTray((now) => (now === t ? null : t));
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
  const turnRef = useRef<((t: ChildTurn) => boolean | void) | null>(null);
  const storyWaiter = useRef<((t: ChildTurn) => void) | null>(null);
  const listener = useListenTurn(
    (t) => (storyWaiter.current ? storyWaiter.current(t) : turnRef.current?.(t)),
    consent?.mic === true,
  );

  // how often the child's words are repeated; shared by all characters and kept between uses
  const echoLimit = useRef(createEchoLimit(0, Date.now()));
  const [echoWaitMs, setEchoWaitMs] = useState(0);
  const mayEcho = () => {
    if (!consent?.echo || !echoLimit.current.take(Date.now())) return false;
    setEchoWaitMs(echoLimit.current.left(Date.now()));
    return true;
  };
  const resetEcho = () => {
    echoLimit.current = createEchoLimit(0, Date.now());
    setEchoWaitMs(0);
  };

  // restore characters and goals from the device
  useEffect(() => {
    sweepTempFiles();
    load().then((d) => {
      if (d) {
        setConsent(d.consent);
        setGoals(d.goals);
        setCharacters(d.characters);
        setActiveId(d.activeId);
        echoLimit.current = createEchoLimit(d.echoWaitMs, Date.now());
        setEchoWaitMs(d.echoWaitMs);
        if (d.characters.length) setMode('alive');
      }
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (loaded) save({ characters, activeId, goals, consent, echoWaitMs });
  }, [characters, activeId, goals, consent, echoWaitMs, loaded]);

  // leaving the app turns the microphone off and closes the adult area
  const leaveRef = useRef(() => {});
  leaveRef.current = () => {
    setAdultMode(false);
    setGateOpen(false);
    echoLimit.current.pause(Date.now());
    setEchoWaitMs(echoLimit.current.left(Date.now()));
    if (listener.listening) quiet();
    else {
      listener.forget();
      setMood('idle');
    }
  };
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'background') leaveRef.current();
      else if (s === 'active') echoLimit.current.resume(Date.now());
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
    resetEcho();
    setStrokes([]);
    setBubble(null);
    setWorld('plain');
    setMode('draw');
    setConsent(null); // back to the parent screen
    setAdultMode(false);
  };

  const deleteCharacter = () => {
    setConfirmOpen(false);
    setTray(null);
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
      if ((await listener.start()) !== 'ok') {
        storyWaiter.current = null;
        setMood('idle');
        resolve(null);
      }
    });

  const playStory = async (story: Story) => {
    listener.forget();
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
        choices={{ mic: consent.mic, camera: consent.camera, echo: consent.echo }}
        setChoices={(c) => {
          // switched back on: let the adult hear it on the next turn
          if (c.echo && !consent.echo) resetEcho();
          setConsent({ ...c, acceptedAt: new Date().toISOString() });
        }}
        onWipe={eraseEverything}
        onClose={() => setAdultMode(false)}
      />
    );
  }

  // what opens above the dock: stories, worlds, or actions on the characters
  const trayContent =
    tray === 'story' ? (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tray}>
        {stories.map((s) => (
          <ToyButton
            key={s.id}
            face="sun"
            icon={s.id as IconName}
            label={s.labelHe}
            a11y={`סיפור: ${s.labelHe}`}
            selected={storyId === s.id}
            onPress={() => {
              if (storyId === s.id) return stopStory();
              setTray(null);
              playStory(s);
            }}
          />
        ))}
      </ScrollView>
    ) : tray === 'world' ? (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tray}>
        {[plainWorld, ...worlds].map((w) => (
          <ToyButton
            key={w.id}
            face="sky"
            icon={w.id === 'plain' ? 'paper' : w.id}
            label={w.labelHe}
            a11y={`לעבור לעולם: ${w.labelHe}`}
            selected={world === w.id}
            onPress={() => {
              setTray(null);
              setWorld(w.id);
            }}
          />
        ))}
      </ScrollView>
    ) : tray === 'friends' ? (
      <View style={[styles.tray, { alignSelf: 'center' }]}>
        <ToyButton
          face="leaf"
          icon="pencil"
          label="לצייר"
          a11y="לצייר דמות חדשה"
          disabled={full}
          onPress={() => {
            quiet();
            setTray(null);
            setBubble(null);
            setStrokes([]);
            setMode('draw');
          }}
        />
        {consent?.camera ? (
          <ToyButton
            face="leaf"
            icon="camera"
            label="לצלם"
            a11y="דמות מסרטון או מתמונה"
            disabled={full}
            onPress={() => {
              quiet();
              setTray(null);
              Speech.stop();
              setCaptureOpen(true);
            }}
          />
        ) : null}
        <ToyButton face="rose" icon="trash" label="למחוק" a11y="מחיקת הדמות" onPress={() => setConfirmOpen(true)} />
      </View>
    ) : null;

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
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
                <ToyButton
                  size={52}
                  icon="home"
                  a11y="חזרה לדמויות"
                  style={styles.backBtn}
                  onPress={() => {
                    setStrokes([]);
                    setMode('alive');
                  }}
                />
              ) : null}
            </>
          ) : (
            <>
              <View style={{ flex: 1 }}>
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
              </View>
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
                mayEcho={mayEcho}
                onShow={showSpot}
                closeTray={() => setTray(null)}
                before={
                  <>
                    <ToyButton
                      size={54}
                      face="sky"
                      icon="space"
                      label="עולמות"
                      selected={tray === 'world'}
                      onPress={() => toggleTray('world')}
                    />
                    <ToyButton
                      size={54}
                      face="sun"
                      icon="book"
                      label="סיפור"
                      selected={tray === 'story'}
                      onPress={() => toggleTray('story')}
                    />
                  </>
                }
                after={
                  <ToyButton
                    size={54}
                    icon="friends"
                    label="דמויות"
                    selected={tray === 'friends'}
                    onPress={() => toggleTray('friends')}
                  />
                }
                tray={trayContent}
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
            <Icon name="adults" size={30} />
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
        ) : null}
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
  gear: { position: 'absolute', left: 8, top: 8, padding: 8, opacity: 0.55 },
  backBtn: { position: 'absolute', right: 12, top: 10 },
  tray: { flexDirection: 'row', gap: 14, paddingHorizontal: 16, flexGrow: 1, justifyContent: 'center' },
});
