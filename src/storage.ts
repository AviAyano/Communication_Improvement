import AsyncStorage from '@react-native-async-storage/async-storage';
import { Character, ConversationGoal, Stroke } from './model/types';

// Local, on-device storage only: characters (drawings or small cut-out images),
// the adult goals and settings. No audio, no video, nothing sent anywhere.
const KEY = 'kids-talk:v1';

export type Saved = {
  characters: Character[];
  activeId: string | null;
  goals: ConversationGoal[];
  // v0.2-v0.4 format, migrated on load
  character?: Stroke[] | null;
  voiceId?: string;
};

export async function load(): Promise<Saved | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return null;
    const d = JSON.parse(raw) as Saved;
    if (!d.characters) {
      d.characters = d.character?.length
        ? [{ id: 'first', name: 'החבר שלי', kind: 'drawing', strokes: d.character, voiceId: d.voiceId ?? 'friendly', createdAt: new Date().toISOString() }]
        : [];
      d.activeId = d.characters[0]?.id ?? null;
    }
    return d;
  } catch {
    return null;
  }
}

export async function save(data: Saved): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify({ characters: data.characters, activeId: data.activeId, goals: data.goals }));
  } catch {}
}
