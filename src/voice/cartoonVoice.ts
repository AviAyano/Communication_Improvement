import * as Speech from 'expo-speech';
import { useEffect, useState } from 'react';
import { VoicePreset } from '../model/types';

// Makes the on-device voice sound less robotic:
// 1. picks the best-quality installed voice for the language ("Enhanced" / premium on iOS),
// 2. speaks sentence by sentence with small natural pauses,
// 3. adds lively intonation: questions rise, exclamations are brighter, pitch varies a little.
// Everything stays on the device.

export function useBestVoice(lang: string): string | undefined {
  const [id, setId] = useState<string | undefined>();
  useEffect(() => {
    Speech.getAvailableVoicesAsync()
      .then((voices) => {
        const mine = voices.filter((v) => v.language?.toLowerCase().startsWith(lang));
        if (!mine.length) return;
        const score = (v: Speech.Voice) =>
          (v.quality === Speech.VoiceQuality.Enhanced ? 10 : 0) +
          (/premium|enhanced|neural|wavenet/i.test(`${v.identifier} ${v.name}`) ? 5 : 0) +
          (/compact|eloquence|robot/i.test(`${v.identifier} ${v.name}`) ? -5 : 0);
        mine.sort((a, b) => score(b) - score(a));
        setId(mine[0].identifier);
      })
      .catch(() => {});
  }, [lang]);
  return id;
}

/** Splits text into short spoken chunks (sentences and comma phrases). */
export function chunk(text: string): string[] {
  return (text.match(/[^.!?,]+[.!?,]*/g) ?? [])
    .map((s) => s.trim())
    .filter((s) => s.replace(/[.!?,\s"]/g, '').length > 0);
}

export function speakLikeCartoon(
  text: string,
  opts: { preset: VoicePreset; voice?: string; onDone: () => void; lang?: string },
) {
  const parts = chunk(text);
  const robot = opts.preset.id === 'robot';
  let finished = false;
  const finish = () => {
    if (!finished) {
      finished = true;
      opts.onDone();
    }
  };
  parts.forEach((part, i) => {
    const last = i === parts.length - 1;
    // lively intonation, except for the robot voice which stays flat on purpose
    const lift = robot ? 0 : part.endsWith('?') ? 0.12 : part.endsWith('!') ? 0.08 : (i % 2) * 0.04;
    Speech.speak(part, {
      language: opts.lang ?? 'he-IL',
      voice: opts.voice,
      pitch: Math.min(2, opts.preset.pitch + lift),
      rate: opts.preset.rate * (part.endsWith('!') && !robot ? 1.05 : 1),
      onDone: last ? finish : undefined,
      onStopped: finish,
      onError: finish,
    });
  });
  if (parts.length === 0) finish();
}
