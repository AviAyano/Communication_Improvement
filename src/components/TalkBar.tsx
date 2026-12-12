import * as Speech from 'expo-speech';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { voicePresets } from '../model/voices';
import { theme } from '../theme/colors';

type Props = { greeting: string };

// v1: the mic button makes the drawn character greet the child with on-device
// text-to-speech. Speech-to-text and the conversation engine come next.
export default function TalkBar({ greeting }: Props) {
  const [voiceId, setVoiceId] = useState(voicePresets[0].id);
  const [speaking, setSpeaking] = useState(false);
  const voice = voicePresets.find((v) => v.id === voiceId)!;

  const talk = () => {
    Speech.stop();
    setSpeaking(true);
    Speech.speak(greeting, {
      language: 'he-IL',
      pitch: voice.pitch,
      rate: voice.rate,
      onDone: () => setSpeaking(false),
      onStopped: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
  };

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
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="מיקרופון, לדבר עם הדמות"
        onPress={talk}
        style={[styles.mic, speaking && styles.micOn]}
      >
        <Text style={styles.micEmoji}>{speaking ? '💬' : '🎤'}</Text>
      </Pressable>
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
  micOn: { backgroundColor: '#7FB3D5' },
  micEmoji: { fontSize: 38 },
});
