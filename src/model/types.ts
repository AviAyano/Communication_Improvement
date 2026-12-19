// Data model (draft). Everything is stored on-device for now.

/** A drawn stroke on the canvas. */
export type Stroke = {
  id: string;
  points: { x: number; y: number }[];
  color: string;
  width: number;
  erase: boolean;
};

/** Original voice presets. No imitation of licensed characters. */
export type VoicePreset = {
  id: string;
  labelHe: string;
  emoji: string;
  pitch: number; // 0.5 - 2.0
  rate: number; // 0.1 - 2.0
};

/** Who set a goal. */
export type AdultRole = 'parent' | 'teacher' | 'therapist';

/** A communication goal set by an adult, used to steer the character's conversation. */
export type ConversationGoal = {
  id: string;
  childId: string;
  createdBy: AdultRole;
  title: string; // e.g. "לבקש משהו במשפט מלא"
  topic?: string; // e.g. "ארוחת בוקר", "חברים בגן"
  targetSkill:
    | 'greeting'
    | 'requesting'
    | 'turn_taking'
    | 'describing'
    | 'feelings'
    | 'articulation'
    | 'custom';
  examplePhrases: string[]; // phrases the character should model
  difficulty: 1 | 2 | 3;
  active: boolean;
  createdAt: string; // ISO date
};

/** Child profile. Minimal data on purpose: nickname only, no photo, no birth date. */
export type ChildProfile = {
  id: string;
  nickname: string;
  ageBand: '3-5' | '6-8' | '9-12';
  language: 'he' | 'en' | 'ar';
};

/** Per-session summary for adults. Transcripts are not stored by default. */
export type SessionSummary = {
  id: string;
  childId: string;
  goalIds: string[];
  startedAt: string;
  durationSec: number;
  childTurns: number;
  notes?: string;
};

/**
 * A character on the stage. Either drawn in the app, or cut out of a photo or a
 * video frame the child took (for example their own paper cut-outs).
 * Only the small cut-out image is kept (as a data URI); the video and full frames are deleted.
 */
export type Character = {
  id: string;
  name: string;
  kind: 'drawing' | 'photo';
  strokes?: Stroke[];
  image?: { uri: string; w: number; h: number };
  voiceId: string;
  createdAt: string;
};

/** Story / play actions a character can perform. */
export type Action = 'none' | 'jump' | 'dance' | 'run' | 'sleep' | 'dribble' | 'cheer';
