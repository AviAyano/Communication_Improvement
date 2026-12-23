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
import { EchoResult, playSegment, Segment } from '../voice/echoPlayer';

// Listens for one child turn. Volume metering tells *that* the child spoke, not what was said.
// The temporary recording never leaves the device. It is deleted when the turn ends, or, when
// the character is going to repeat the child's words, right after they were played.

/** 'off' = the parent has not turned the microphone on, 'denied' = the phone's settings block it. */
export type StartResult = 'ok' | 'off' | 'denied' | 'failed' | 'cancelled';
export type Listener = ReturnType<typeof useListenTurn>;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const deleteRecording = (uri: string) => {
  try {
    if (Platform.OS === 'web') URL.revokeObjectURL(uri);
    else new File(uri).delete();
  } catch {}
};

/** `onTurn` returns true to keep the recording for `playBack`; otherwise it is deleted. */
export function useListenTurn(onTurn: (t: ChildTurn) => boolean | void, allowed: boolean) {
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
  const held = useRef<{ uri: string; speech: Segment } | null>(null); // waiting to be repeated
  const stopPlaying = useRef<(() => void) | null>(null);

  /** Stop repeating the child's words and delete the recording. */
  const forget = () => {
    stopPlaying.current?.();
    stopPlaying.current = null;
    if (held.current) deleteRecording(held.current.uri);
    held.current = null;
  };

  /** Play the child's words once, then delete the recording. */
  const playBack = async (rate: number): Promise<EchoResult> => {
    const clip = held.current;
    if (!clip) return 'stopped'; // cancelled while the character was still speaking
    try {
      const { played, stop } = playSegment(clip.uri, clip.speech, rate);
      stopPlaying.current = stop;
      return await played;
    } catch {
      return 'failed';
    } finally {
      if (held.current === clip) forget();
    }
  };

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
    forget();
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

  // stop the microphone; returns the temporary audio file, which the caller must delete
  const release = async (): Promise<string | null> => {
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
    const uri = recorder.uri;
    // switch audio back to loudspeaker so the character's voice is clear (iOS)
    await playbackMode();
    return uri;
  };

  /** Stop listening without a turn, for example when the app goes to the background. */
  const cancel = async () => {
    generation.current++;
    forget();
    if (listening && !stopping.current) {
      const uri = await release();
      if (uri) deleteRecording(uri);
    }
  };

  const stop = async () => {
    if (stopping.current) return;
    const turn = detector.current.result(Date.now());
    const mine = generation.current;
    const uri = await release();
    if (mine !== generation.current) {
      if (uri) deleteRecording(uri);
      return;
    }
    if (uri && turn.speech) held.current = { uri, speech: turn.speech };
    else {
      if (uri) deleteRecording(uri);
      turn.speech = undefined; // nothing to repeat
    }
    if (!onTurnRef.current(turn)) forget();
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

  return { listening, hearing, start, stop, cancel, playBack, forget };
}
