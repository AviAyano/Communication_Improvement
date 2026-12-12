import AsyncStorage from '@react-native-async-storage/async-storage';
import { ConversationGoal, Stroke } from './model/types';

// Local, on-device storage only. Holds the drawing, chosen voice and adult goals.
// No audio, no names, nothing sent anywhere.
const KEY = 'kids-talk:v1';

export type Saved = {
  character: Stroke[] | null;
  voiceId: string;
  goals: ConversationGoal[];
};

export async function load(): Promise<Saved | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Saved) : null;
  } catch {
    return null;
  }
}

export async function save(data: Saved): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(data));
  } catch {}
}
