import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { File } from 'expo-file-system';
import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { ChildTurn } from '../engine/conversation';

// Listens for one child turn. Audio is used only to detect *that* the child spoke
// (volume metering); the temporary recording is deleted right away and never leaves the device.
const SPEECH_DB = -38; // louder than this counts as speech
const END_SILENCE_MS = 1600; // silence after speech that ends the turn
const NO_SPEECH_MS = 7000; // give up waiting
const MAX_MS = 15000;

export function useListenTurn(onTurn: (t: ChildTurn) => void) {
  const recorder = useAudioRecorder({ ...RecordingPresets.HIGH_QUALITY, isMeteringEnabled: true });
  const state = useAudioRecorderState(recorder, 120);
  const [listening, setListening] = useState(false);
  const [denied, setDenied] = useState(false);
  const t = useRef({ start: 0, firstLoud: 0, lastLoud: 0, stopping: false });
  const onTurnRef = useRef(onTurn);
  onTurnRef.current = onTurn;

  const start = async () => {
    if (listening) return;
    const perm = await requestRecordingPermissionsAsync();
    if (!perm.granted) {
      setDenied(true);
      return;
    }
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    await recorder.prepareToRecordAsync();
    recorder.record();
    t.current = { start: Date.now(), firstLoud: 0, lastLoud: 0, stopping: false };
    setListening(true);
  };

  const stop = async () => {
    if (t.current.stopping) return;
    t.current.stopping = true;
    const { firstLoud, lastLoud, start: s } = t.current;
    try {
      await recorder.stop();
    } catch {}
    // delete the temporary audio file
    try {
      if (recorder.uri && Platform.OS !== 'web') new File(recorder.uri).delete();
    } catch {}
    // switch audio back to loudspeaker so the character's voice is clear (iOS)
    await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
    setListening(false);
    const meteringWorks = firstLoud > 0 || Platform.OS !== 'web';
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
      if (typeof m === 'number' && m > SPEECH_DB) {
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

  return { listening, denied, start, stop, level: state.metering };
}
