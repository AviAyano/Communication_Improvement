import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { File } from 'expo-file-system';
import * as Speech from 'expo-speech';
import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { ChildTurn } from '../engine/conversation';

// Listens for one child turn. Audio is used only to detect *that* the child spoke
// (volume metering); the temporary recording is deleted right away and never leaves the device.
const SPEECH_DB = -38; // louder than this counts as speech (or 10 dB above the room noise)
const END_SILENCE_MS = 1600; // silence after speech that ends the turn
const NO_SPEECH_MS = 7000; // give up waiting
const MAX_MS = 15000;

export type Listener = ReturnType<typeof useListenTurn>;

export function useListenTurn(onTurn: (t: ChildTurn) => void) {
  const recorder = useAudioRecorder({ ...RecordingPresets.HIGH_QUALITY, isMeteringEnabled: true });
  const state = useAudioRecorderState(recorder, 120);
  const [listening, setListening] = useState(false);
  const [denied, setDenied] = useState(false);
  const [failed, setFailed] = useState(false);
  const t = useRef({ start: 0, firstLoud: 0, lastLoud: 0, stopping: false, readings: 0, floor: 0 });
  const onTurnRef = useRef(onTurn);
  onTurnRef.current = onTurn;

  const start = async (): Promise<boolean> => {
    if (listening) return true;
    setFailed(false);
    try {
      const perm = await requestRecordingPermissionsAsync();
      if (!perm.granted) {
        setDenied(true);
        return false;
      }
      setDenied(false);
      // let the character's voice release the audio session first (iOS)
      await Speech.stop();
      await new Promise((r) => setTimeout(r, 200));
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      t.current = { start: Date.now(), firstLoud: 0, lastLoud: 0, stopping: false, readings: 0, floor: 0 };
      setListening(true);
      return true;
    } catch (e) {
      console.warn('mic start failed', e);
      setFailed(true);
      try {
        await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
      } catch {}
      return false;
    }
  };

  const stop = async () => {
    if (t.current.stopping) return;
    t.current.stopping = true;
    const { firstLoud, lastLoud, start: s } = t.current;
    try {
      await recorder.stop();
    } catch {}
    setListening(false);
    // delete the temporary audio file
    try {
      if (recorder.uri && Platform.OS !== 'web') new File(recorder.uri).delete();
    } catch {}
    // switch audio back to loudspeaker so the character's voice is clear (iOS)
    await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
    // if no volume readings arrived at all (some devices / web), fall back to "held the turn long enough"
    const meteringWorks = t.current.readings > 2;
    const spoke = meteringWorks ? firstLoud > 0 : Date.now() - s > 1200;
    const durationSec = spoke && firstLoud ? Math.max(0.3, (lastLoud - firstLoud) / 1000) : 0;
    onTurnRef.current({ spoke, durationSec });
  };

  // latest volume reading, checked on a timer (state updates can be sparse on some platforms)
  const meterRef = useRef<number | undefined>(undefined);
  meterRef.current = state.metering;
  const stopRef = useRef(stop);
  stopRef.current = stop;

  useEffect(() => {
    if (!listening) return;
    const id = setInterval(() => {
      if (t.current.stopping) return;
      const now = Date.now();
      const m = meterRef.current;
      if (typeof m === 'number' && isFinite(m)) {
        const r = t.current;
        r.readings++;
        // learn the room noise in the first half second
        if (now - r.start < 500) r.floor = r.readings === 1 ? m : Math.min(r.floor, m);
      }
      const threshold = t.current.readings > 3 ? Math.min(SPEECH_DB, Math.max(-50, t.current.floor + 10)) : SPEECH_DB;
      if (typeof m === 'number' && now - t.current.start > 300 && m > threshold) {
        if (!t.current.firstLoud) t.current.firstLoud = now;
        t.current.lastLoud = now;
      }
      const { start: s, firstLoud, lastLoud } = t.current;
      if (
        (firstLoud && now - lastLoud > END_SILENCE_MS) ||
        (!firstLoud && now - s > NO_SPEECH_MS) ||
        now - s > MAX_MS
      ) {
        stopRef.current();
      }
    }, 150);
    return () => clearInterval(id);
  }, [listening]);

  return { listening, denied, failed, start, stop, level: state.metering };
}
