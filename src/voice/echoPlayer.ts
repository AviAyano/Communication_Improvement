import { createAudioPlayer } from 'expo-audio';
import { VoicePreset } from '../model/types';

// Plays the child's own words back in a voice close to the character's.
// No speech recognition: this is the child's recording, a little higher or lower.

/** Where in the recording the child was talking, in seconds. */
export type Segment = { from: number; to: number };
export type EchoResult = 'done' | 'stopped' | 'failed';

const PAD_SEC = 0.4; // volume is read every 120 ms, so keep soft first and last sounds
const LOAD_MS = 2000;
const EXTRA_MS = 1500; // a phone that never reports the end must not freeze the conversation

/** Speed changes pitch too. Kept small so the words stay clear and still sound like the child. */
export const echoRate = (preset: VoicePreset) => Math.min(1.15, Math.max(0.9, 1 + (preset.pitch - 1) * 0.5));

export function playSegment(uri: string, segment: Segment, rate: number) {
  let finish: (r: EchoResult) => void = () => {};
  const result = new Promise<EchoResult>((resolve) => {
    finish = resolve;
  });
  const from = Math.max(0, segment.from - PAD_SEC);
  const to = segment.to + PAD_SEC;

  const player = createAudioPlayer(
    { uri },
    { updateInterval: 50, keepAudioSessionActive: true, allowsExternalPlayback: false },
  );
  let playing = false;
  let timer = setTimeout(() => finish('failed'), LOAD_MS);

  const begin = async () => {
    if (playing) return;
    playing = true;
    clearTimeout(timer);
    timer = setTimeout(() => finish('done'), ((to - from) / rate) * 1000 + EXTRA_MS);
    try {
      player.shouldCorrectPitch = false;
      player.setPlaybackRate(rate);
      await player.seekTo(from, 0, 0);
      if (!closed) player.play();
    } catch {
      finish('failed');
    }
  };
  const sub = player.addListener('playbackStatusUpdate', (s) => {
    if (s.error) finish('failed');
    else if (s.didJustFinish || (playing && s.currentTime >= to)) finish('done');
    else if (s.isLoaded) begin();
  });

  let closed = false;
  const played = result.then((r) => {
    closed = true;
    clearTimeout(timer);
    sub.remove();
    try {
      player.pause();
      player.remove();
    } catch {}
    return r;
  });
  if (player.isLoaded) begin();

  return { played, stop: () => finish('stopped') };
}
