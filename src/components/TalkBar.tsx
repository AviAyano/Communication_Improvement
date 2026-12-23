import * as Speech from 'expo-speech';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Keyboard, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { ChildTurn, greeting, initialState, nextLine, nextLineFromText } from '../engine/conversation';
import { worldById, WorldId } from '../engine/worlds';
import { Listener } from '../hooks/useListenTurn';
import { speakLikeCartoon, useBestVoice } from '../voice/cartoonVoice';
import { echoRate } from '../voice/echoPlayer';
import { ConversationGoal } from '../model/types';
import { LIMITS } from '../security/sanitize';
import { voicePresets } from '../model/voices';
import { faces, theme } from '../theme/colors';
import Icon, { IconName } from '../ui/Icon';
import T, { fonts } from '../ui/T';
import ToyButton from '../ui/ToyButton';
import { Mood } from './CharacterSprite';

type Props = {
  goal?: ConversationGoal;
  voiceId: string;
  setVoiceId: (id: string) => void;
  onMood: (m: Mood) => void;
  onBubble: (text: string | null) => void;
  world: WorldId;
  setWorld: (w: WorldId) => void;
  characterName?: string;
  onInteract?: (source: 'mic' | 'type') => void; // child takes a turn
  listener: Listener; // shared microphone (also used by stories)
  turnRef: React.MutableRefObject<((t: ChildTurn) => boolean | void) | null>;
  mayEcho: () => boolean; // asked right before a repeat; a yes uses it up
  onShow?: (emoji: string) => void; // show an object on stage (e.g. an orange fish)
  before: React.ReactNode; // dock buttons on each side of the microphone
  after: React.ReactNode;
  tray: React.ReactNode; // opens above the dock
  closeTray: () => void;
};

// Said in the bubble every time the microphone button cannot work, so it never looks dead.
const MIC_PROBLEM = {
  off: 'כדי לדבר בקול, צריך שמבוגר ידליק את המיקרופון באזור המבוגרים. אפשר גם לכתוב לי.',
  denied: 'הטלפון חוסם את המיקרופון. מבוגר יכול לאשר אותו בהגדרות הטלפון. אפשר גם לכתוב לי.',
  failed: 'המיקרופון לא נפתח. אפשר לנסות שוב, או לכתוב לי.',
};

// Conversation controls shown once the character is alive.
// Flow: character greets -> mic pulses "your turn" -> child talks -> the turn ends
// by itself after a pause (or by tapping again) -> character answers -> repeat.
export default function TalkBar({
  goal,
  voiceId,
  setVoiceId,
  onMood,
  onBubble,
  world,
  setWorld,
  characterName,
  onInteract,
  listener,
  turnRef,
  mayEcho,
  onShow,
  before,
  after,
  tray,
  closeTray,
}: Props) {
  const [speaking, setSpeaking] = useState(false);
  const [yourTurn, setYourTurn] = useState(false);
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState('');
  const [voicesOpen, setVoicesOpen] = useState(false);
  const conv = useRef({ ...initialState, world });
  const voice = voicePresets.find((v) => v.id === voiceId) ?? voicePresets[0];
  const voiceRef = useRef(voice);
  voiceRef.current = voice;
  const pulse = useRef(new Animated.Value(1)).current;

  const bestVoice = useBestVoice('he');

  // goes up with everything new that happens, so an interrupted repeat does not continue
  const utterance = useRef(0);

  const say = (text: string, then?: () => void) => {
    const mine = ++utterance.current;
    Speech.stop();
    setSpeaking(true);
    setYourTurn(false);
    onMood('talking');
    onBubble(text);
    const done = () => {
      if (then) {
        if (mine === utterance.current) then();
        return;
      }
      setSpeaking(false);
      setYourTurn(true);
      onMood('idle');
    };
    speakLikeCartoon(text, { preset: voiceRef.current, voice: bestVoice, onDone: done });
  };

  const onTurn = (t: ChildTurn) => {
    const { text, state, echoIntro } = nextLine(conv.current, t, goal);
    conv.current = state;
    if (!echoIntro || !mayEcho()) {
      say(text);
      return false;
    }
    // "I heard you" -> the child's own words, while the character's mouth moves -> the answer
    say(echoIntro, async () => {
      const mine = utterance.current;
      const result = await listener.playBack(echoRate(voiceRef.current));
      if (mine !== utterance.current) return;
      if (result !== 'stopped') return say(text);
      setSpeaking(false);
      setYourTurn(true);
    });
    return true;
  };

  // typed turn: the character reacts to the actual words
  const sendTyped = () => {
    const text = draft.trim();
    if (!text) return;
    onInteract?.('type');
    listener.forget();
    setDraft('');
    Keyboard.dismiss();
    const { text: reply, state, show } = nextLineFromText(conv.current, text, goal);
    if (show) onShow?.(show);
    conv.current = state;
    if (state.world !== world) setWorld(state.world);
    say(reply);
  };

  // world picked from the bar (not from words): announce the trip
  useEffect(() => {
    if (world === conv.current.world) return;
    conv.current = { ...conv.current, world };
    listener.forget();
    const w = worldById(world);
    say(w.chat.length ? `${w.enter[0]} ${w.chat[0]}` : w.enter[0]);
  }, [world]);

  turnRef.current = onTurn;
  const { listening, hearing, start, stop } = listener;

  // greet as soon as the character comes alive
  useEffect(() => {
    const id = setTimeout(() => say(greeting(goal, characterName)), 700);
    return () => {
      clearTimeout(id);
      utterance.current++;
      listener.forget();
      Speech.stop();
    };
  }, []);

  // gentle "your turn" pulse on the mic
  useEffect(() => {
    if (!yourTurn || listening) {
      pulse.setValue(1);
      return;
    }
    const a = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.12, duration: 700, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: true }),
      ]),
    );
    a.start();
    return () => a.stop();
  }, [yourTurn, listening]);

  const onMic = async () => {
    onInteract?.('mic');
    closeTray();
    if (listening) {
      stop();
      return;
    }
    if (speaking) {
      utterance.current++;
      listener.forget();
      Speech.stop();
      setSpeaking(false);
    }
    setYourTurn(false);
    onMood('listening');
    onBubble(null);
    const result = await start();
    // stopping the character's voice above also sets the mood, so set it again once the microphone is open
    onMood(result === 'ok' ? 'listening' : 'idle');
    if (result !== 'ok' && result !== 'cancelled') onBubble(MIC_PROBLEM[result]);
  };

  return (
    <>
      {/* one small button with the current voice; tap to choose another */}
      <View style={styles.voices}>
        {voicesOpen
          ? voicePresets
              .filter((v) => v.id !== voiceId)
              .map((v) => (
                <ToyButton
                  key={v.id}
                  size={52}
                  icon={v.id as IconName}
                  a11y={`קול ${v.labelHe}`}
                  onPress={() => {
                    onInteract?.('type'); // stops a running story
                    if (listening) stop();
                    listener.forget();
                    setVoiceId(v.id);
                    voiceRef.current = v;
                    setVoicesOpen(false);
                    say('זה הקול החדש שלי! מה דעתך?');
                  }}
                />
              ))
          : null}
        <ToyButton
          size={52}
          icon={voice.id as IconName}
          a11y={`החלפת קול, עכשיו: ${voice.labelHe}`}
          selected={voicesOpen}
          onPress={() => setVoicesOpen(!voicesOpen)}
        />
      </View>

      {typing ? (
        <View style={styles.typeBar}>
          <ToyButton
            size={52}
            icon="close"
            a11y="סגירת המקלדת"
            onPress={() => {
              Keyboard.dismiss();
              setTyping(false);
            }}
          />
          <ToyButton size={52} face="lilac" icon="send" a11y="שליחה לדמות" disabled={!draft.trim()} onPress={sendTyped} />
          <TextInput
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={sendTyped}
            placeholder="מה רוצים להגיד?"
            placeholderTextColor="#6B7A89"
            returnKeyType="send"
            submitBehavior="blurAndSubmit"
            autoFocus
            maxLength={LIMITS.text}
            autoComplete="off"
            style={styles.typeInput}
            accessibilityLabel="כתיבה לדמות"
          />
        </View>
      ) : (
        <View style={styles.dock}>
          {tray ? <View style={styles.tray}>{tray}</View> : null}
          <View style={styles.dockRow}>
            <View style={styles.side}>{before}</View>
            <Animated.View style={{ transform: [{ scale: pulse }], marginTop: -34 }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={listening ? 'סיימתי לדבר' : 'מיקרופון, לדבר עם הדמות'}
                onPress={onMic}
                style={[styles.mic, listening && { backgroundColor: faces.leaf.face, borderColor: faces.leaf.edge }]}
              >
                <Icon name={listening ? 'ear' : speaking ? 'talking' : 'mic'} size={54} />
              </Pressable>
              <T weight="bold" center style={{ fontSize: 15, marginTop: 2 }}>
                {hearing ? 'שומע אותך!' : listening ? 'מקשיב' : speaking ? 'מדבר' : 'לדבר'}
              </T>
            </Animated.View>
            <View style={styles.side}>
              <ToyButton
                size={54}
                face="lilac"
                icon="write"
                label="לכתוב"
                a11y="לכתוב לדמות במקום לדבר"
                onPress={() => {
                  closeTray();
                  setTyping(true);
                }}
              />
              {after}
            </View>
          </View>
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  voices: { position: 'absolute', right: 12, top: 10, flexDirection: 'row', gap: 6 },
  dock: { backgroundColor: theme.toolbar, borderTopWidth: 5, borderColor: theme.toolbarBorder, paddingBottom: 8 },
  tray: { paddingTop: 12, paddingBottom: 34 },
  dockRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-start', paddingTop: 10 },
  side: { flex: 1, maxWidth: 190, flexDirection: 'row', justifyContent: 'space-evenly' },
  mic: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: faces.coral.face,
    borderColor: faces.coral.edge,
    borderWidth: 3,
    borderBottomWidth: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeBar: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    backgroundColor: theme.toolbar,
    borderTopWidth: 5,
    borderColor: theme.toolbarBorder,
    padding: 10,
  },
  typeInput: {
    flex: 1,
    minWidth: 0,
    height: 56,
    fontSize: 21,
    fontFamily: fonts.regular,
    backgroundColor: 'white',
    borderRadius: 18,
    paddingHorizontal: 14,
    textAlign: 'right',
    color: theme.text,
  },
});
