import {
  getRecordingPermissionsAsync,
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
} from 'expo-audio';
import { File } from 'expo-file-system';
import * as Speech from 'expo-speech';
import { useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { ChildTurn } from '../engine/conversation';
import { createTurnDetector } from '../engine/turnDetector';

// Listens for one child turn. Audio is used only to detect *that* the child spoke
// (volume metering); the temporary recording is deleted right away and never leaves the device.

/** 'off' = the parent has not turned the microphone on, 'denied' = the phone's settings block it. */
export type StartResult = 'ok' | 'off' | 'denied' | 'failed' | 'cancelled';
export type Listener = ReturnType<typeof useListenTurn>;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function useListenTurn(onTurn: (t: ChildTurn) => void, allowed: boolean) {
  const recorder = useAudioRecorder({ ...RecordingPresets.HIGH_QUALITY, isMeteringEnabled: true });
  const [listening, setListening] = useState(false);
  const [hearing, setHearing] = useState(false); // the child's voice is coming in right now
  const detector = useRef(createTurnDetector(0));
  const starting = useRef(false);
  const stopping = useRef(false);
  const onTurnRef = useRef(onTurn);
  onTurnRef.current = onTurn;
  // goes up when listening is cancelled, so a start that is still waiting for the permission dialog gives up
  const generation = useRef(0);

  const playbackMode = async () => {
    try {
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
    } catch {}
  };

  const open = async () => {
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    await recorder.prepareToRecordAsync();
  };

  /** Close a microphone that opened but is not recording. Android refuses to open it again otherwise. */
  const discard = async () => {
    try {
      await recorder.stop();
    } catch {}
    try {
      if (recorder.uri && Platform.OS !== 'web') new File(recorder.uri).delete();
    } catch {}
  };

  const start = async (): Promise<StartResult> => {
    if (!allowed) return 'off';
    if (listening) return 'ok';
    if (starting.current) return 'cancelled'; // a second tap while the microphone is opening
    starting.current = true;
    const mine = generation.current;
    try {
      // On Android even a granted request opens a system screen, which counts as leaving the app:
      // it cancels this turn or crashes the recorder. Ask only when the permission is missing.
      let perm = await getRecordingPermissionsAsync();
      if (!perm.granted) perm = await requestRecordingPermissionsAsync();
      if (!perm.granted) return 'denied';
      // let the character's voice release the audio session first (iOS)
      await Speech.stop();
      await wait(200);
      if (mine !== generation.current) return 'cancelled';
      try {
        await open();
      } catch {
        // iOS can refuse while the voice is still closing: try once more
        await wait(500);
        await open();
      }
      if (mine !== generation.current || AppState.currentState === 'background') {
        await discard();
        await playbackMode();
        return 'cancelled';
      }
      recorder.record();
      detector.current = createTurnDetector(Date.now());
      stopping.current = false;
      setListening(true);
      return 'ok';
    } catch (e) {
      if (__DEV__) console.warn('mic start failed', e);
      await discard();
      await playbackMode();
      return 'failed';
    } finally {
      starting.current = false;
    }
  };

  // stop the microphone and delete the temporary audio file
  const release = async () => {
    stopping.current = true;
    try {
      // On Android the app crashes when it goes to the background, or comes back, while the recorder
      // is still closing: expo-audio pauses or resumes it in the middle. It skips a paused recorder.
      if (Platform.OS === 'android') recorder.pause();
    } catch {}
    try {
      await recorder.stop();
    } catch {}
    setListening(false);
    setHearing(false);
    try {
      if (recorder.uri && Platform.OS !== 'web') new File(recorder.uri).delete();
    } catch {}
    // switch audio back to loudspeaker so the character's voice is clear (iOS)
    await playbackMode();
  };

  /** Stop listening without a turn, for example when the app goes to the background. */
  const cancel = async () => {
    generation.current++;
    if (listening && !stopping.current) await release();
  };

  const stop = async () => {
    if (stopping.current) return;
    const turn = detector.current.result(Date.now());
    await release();
    onTurnRef.current(turn);
  };
  const stopRef = useRef(stop);
  stopRef.current = stop;

  useEffect(() => {
    if (!listening) return;
    const id = setInterval(() => {
      if (stopping.current) return;
      // read the volume straight from the recorder, so an old reading is never used
      const { loud, ended } = detector.current.add(recorder.getStatus().metering, Date.now());
      setHearing(loud);
      if (ended) stopRef.current();
    }, 120);
    return () => clearInterval(id);
  }, [listening, recorder]);

  return { listening, hearing, start, stop, cancel };
}
