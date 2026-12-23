import * as Speech from 'expo-speech';
import { useEffect, useState } from 'react';
import { VoicePreset } from '../model/types';

// Makes the on-device voice sound less robotic:
// 1. picks the best-quality installed voice for the language ("Enhanced" / premium on iOS),
// 2. speaks sentence by sentence with small natural pauses,
// 3. adds lively intonation: questions rise, exclamations are brighter, pitch varies a little.
// Everything stays on the device: Android also lists voices that send the text to a
// server (their names end in "-network"), and those are never chosen.

// Android may report Hebrew by its old code, "iw"
const SPOKEN: Record<string, RegExp> = { he: /^(he|iw)/i };

export function useBestVoice(lang: string): string | undefined {
  const [id, setId] = useState<string | undefined>();
  useEffect(() => {
    Speech.getAvailableVoicesAsync()
      .then((voices) => {
        const mine = voices.filter(
          (v) => SPOKEN[lang]?.test(v.language ?? '') && !/network/i.test(`${v.identifier} ${v.name}`),
        );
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

// Hebrew without vowels is ambiguous for speech engines. For words the device voice
// tends to misread we give it a vowelled (nikud) spelling. Speech only: the bubble
// text the child reads stays as written. Add words here when a misreading is reported.
// Only gender-neutral words, so a girl is not addressed in the masculine by the vowels.
const PRONOUNCE: Record<string, string> = {
  'בבקשה': 'בְּבַקָּשָׁה',
  'מפתיע': 'מַפְתִּיעַ',
  'הרגיש': 'הִרְגִּישׁ',
  'לספר': 'לְסַפֵּר',
  'מכוון': 'מְכַוֵּן',
  'מקפיץ': 'מַקְפִּיץ',
  'גבוה': 'גָּבוֹהַּ',
};

export function forSpeech(text: string): string {
  return text
    .replace(/[\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200D]|[\uD83C-\uDBFF][\uDC00-\uDFFF]/g, '') // never read emoji names aloud
    .replace(/[א-ת]+/g, (w) => PRONOUNCE[w] ?? w);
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
    const lift = robot ? 0 : part.endsWith('?') ? 0.06 : part.endsWith('!') ? 0.04 : 0;
    Speech.speak(forSpeech(part), {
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
