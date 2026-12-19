import * as Speech from 'expo-speech';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ChildTurn, greeting, initialState, nextLine, nextLineFromText } from '../engine/conversation';
import { worldById, WorldId } from '../engine/worlds';
import { Listener } from '../hooks/useListenTurn';
import { speakLikeCartoon, useBestVoice } from '../voice/cartoonVoice';
import { ConversationGoal } from '../model/types';
import { voicePresets } from '../model/voices';
import { theme } from '../theme/colors';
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
  turnRef: React.MutableRefObject<((t: ChildTurn) => void) | null>;
};

// Conversation controls shown once the character is alive.
// Flow: character greets -> mic pulses "your turn" -> child talks -> the turn ends
// by itself after a pause (or by tapping again) -> character answers -> repeat.
export default function TalkBar({ goal, voiceId, setVoiceId, onMood, onBubble, world, setWorld, characterName, onInteract, listener, turnRef }: Props) {
  const [speaking, setSpeaking] = useState(false);
  const [yourTurn, setYourTurn] = useState(false);
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState('');
  const conv = useRef({ ...initialState, world });
  const voice = voicePresets.find((v) => v.id === voiceId) ?? voicePresets[0];
  const voiceRef = useRef(voice);
  voiceRef.current = voice;
  const pulse = useRef(new Animated.Value(1)).current;

  const bestVoice = useBestVoice('he');

  const say = (text: string) => {
    Speech.stop();
    setSpeaking(true);
    setYourTurn(false);
    onMood('talking');
    onBubble(text);
    const done = () => {
      setSpeaking(false);
      setYourTurn(true);
      onMood('idle');
    };
    speakLikeCartoon(text, { preset: voiceRef.current, voice: bestVoice, onDone: done });
  };

  const onTurn = (t: ChildTurn) => {
    const { text, state } = nextLine(conv.current, t, goal);
    conv.current = state;
    say(text);
  };

  // typed turn: the character reacts to the actual words
  const sendTyped = () => {
    const text = draft.trim();
    if (!text) return;
    onInteract?.('type');
    setDraft('');
    const { text: reply, state } = nextLineFromText(conv.current, text, goal);
    conv.current = state;
    if (state.world !== world) setWorld(state.world);
    say(reply);
  };

  // world picked from the bar (not from words): announce the trip
  useEffect(() => {
    if (world === conv.current.world) return;
    conv.current = { ...conv.current, world };
    const w = worldById(world);
    say(w.chat.length ? `${w.enter[0]} ${w.chat[0]}` : w.enter[0]);
  }, [world]);

  turnRef.current = onTurn;
  const { listening, denied, failed, start, stop } = listener;

  // greet as soon as the character comes alive
  useEffect(() => {
    const id = setTimeout(() => say(greeting(goal, characterName)), 700);
    return () => {
      clearTimeout(id);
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
    if (listening) {
      stop();
      return;
    }
    if (speaking) Speech.stop();
    setYourTurn(false);
    onMood('listening');
    onBubble(null);
    const ok = await start();
    if (!ok) onMood('idle');
  };

  useEffect(() => {
    if (failed) onBubble('המיקרופון לא נפתח. אפשר לסגור את האפליקציה ולפתוח שוב, או לכתוב לי עם המקלדת ⌨️.');
  }, [failed]);

  useEffect(() => {
    if (denied) {
      onMood('idle');
      onBubble('כדי לדבר איתי צריך לאשר את המיקרופון בהגדרות.');
    }
  }, [denied]);

  return (
    <>
    <View style={styles.wrap}>
      <View style={styles.voices}>
        {voicePresets.map((v) => (
          <Pressable
            key={v.id}
            accessibilityRole="button"
            accessibilityLabel={`קול ${v.labelHe}`}
            onPress={() => {
              onInteract?.('type'); // stops a running story
              if (listening) stop();
              setVoiceId(v.id);
              voiceRef.current = v;
              say('זה הקול החדש שלי! מה דעתך?');
            }}
            style={[styles.voice, v.id === voiceId && styles.voiceOn]}
          >
            <Text style={styles.voiceEmoji}>{v.emoji}</Text>
          </Pressable>
        ))}
      </View>
      <Animated.View style={{ transform: [{ scale: pulse }] }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={listening ? 'סיימתי לדבר' : 'מיקרופון, לדבר עם הדמות'}
          onPress={onMic}
          style={[styles.mic, listening && styles.micListening, speaking && styles.micSpeaking]}
        >
          <Text style={styles.micEmoji}>{listening ? '👂' : speaking ? '💬' : '🎤'}</Text>
        </Pressable>
      </Animated.View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={typing ? 'סגירת ההקלדה' : 'לכתוב לדמות במקום לדבר'}
        onPress={() => setTyping(!typing)}
        style={[styles.voice, typing && styles.voiceOn]}
      >
        <Text style={styles.voiceEmoji}>⌨️</Text>
      </Pressable>
    </View>
    {typing ? (
      <View style={styles.typeBar}>
        <Pressable
          onPress={sendTyped}
          style={[styles.send, !draft.trim() && { opacity: 0.4 }]}
          accessibilityRole="button"
          accessibilityLabel="שליחה לדמות"
        >
          <Text style={styles.sendText}>שליחה</Text>
        </Pressable>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={sendTyped}
          placeholder="מה רוצים להגיד לדמות?"
          returnKeyType="send"
          autoFocus
          style={styles.typeInput}
          accessibilityLabel="כתיבה לדמות"
        />
      </View>
    ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', right: 16, top: 16, alignItems: 'center', gap: 12 },
  voices: { gap: 8 },
  voice: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'transparent',
  },
  voiceOn: { borderColor: theme.accent },
  voiceEmoji: { fontSize: 24 },
  mic: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: theme.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  micListening: { backgroundColor: '#81C784' },
  micSpeaking: { backgroundColor: '#7FB3D5' },
  micEmoji: { fontSize: 38 },
  typeBar: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    flexDirection: 'row',
    gap: 8,
    backgroundColor: 'white',
    borderRadius: 18,
    padding: 8,
    borderWidth: 2,
    borderColor: theme.toolbarBorder,
  },
  typeInput: { flex: 1, minWidth: 0, fontSize: 20, paddingHorizontal: 10, textAlign: 'right', color: theme.text },
  send: { backgroundColor: theme.accent, borderRadius: 12, paddingHorizontal: 16, justifyContent: 'center' },
  sendText: { color: 'white', fontSize: 18, fontWeight: '700' },
});
