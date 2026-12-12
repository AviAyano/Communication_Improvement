import * as Speech from 'expo-speech';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { ChildTurn, greeting, initialState, nextLine } from '../engine/conversation';
import { useListenTurn } from '../hooks/useListenTurn';
import { ConversationGoal } from '../model/types';
import { voicePresets } from '../model/voices';
import { theme } from '../theme/colors';
import { Mood } from './AliveCharacter';

type Props = {
  goal?: ConversationGoal;
  voiceId: string;
  setVoiceId: (id: string) => void;
  onMood: (m: Mood) => void;
  onBubble: (text: string | null) => void;
};

// Conversation controls shown once the character is alive.
// Flow: character greets -> mic pulses "your turn" -> child talks -> the turn ends
// by itself after a pause (or by tapping again) -> character answers -> repeat.
export default function TalkBar({ goal, voiceId, setVoiceId, onMood, onBubble }: Props) {
  const [speaking, setSpeaking] = useState(false);
  const [yourTurn, setYourTurn] = useState(false);
  const conv = useRef(initialState);
  const voice = voicePresets.find((v) => v.id === voiceId) ?? voicePresets[0];
  const voiceRef = useRef(voice);
  voiceRef.current = voice;
  const pulse = useRef(new Animated.Value(1)).current;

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
    Speech.speak(text, {
      language: 'he-IL',
      pitch: voiceRef.current.pitch,
      rate: voiceRef.current.rate,
      onDone: done,
      onStopped: done,
      onError: done,
    });
  };

  const onTurn = (t: ChildTurn) => {
    const { text, state } = nextLine(conv.current, t, goal);
    conv.current = state;
    say(text);
  };

  const { listening, denied, start, stop } = useListenTurn(onTurn);

  // greet as soon as the character comes alive
  useEffect(() => {
    const id = setTimeout(() => say(greeting(goal)), 700);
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
    if (listening) {
      stop();
      return;
    }
    if (speaking) Speech.stop();
    setYourTurn(false);
    onMood('listening');
    onBubble(null);
    await start();
  };

  useEffect(() => {
    if (denied) {
      onMood('idle');
      onBubble('כדי לדבר איתי צריך לאשר את המיקרופון בהגדרות.');
    }
  }, [denied]);

  return (
    <View style={styles.wrap}>
      <View style={styles.voices}>
        {voicePresets.map((v) => (
          <Pressable
            key={v.id}
            accessibilityRole="button"
            accessibilityLabel={`קול ${v.labelHe}`}
            onPress={() => setVoiceId(v.id)}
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
    </View>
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
});
