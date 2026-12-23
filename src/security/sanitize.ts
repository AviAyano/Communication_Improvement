import { ECHO_GAP_MS } from '../engine/echo.ts';
import type { Character, ConversationGoal, Stroke } from '../model/types';

// Everything read back from storage is treated as untrusted input: only known
// fields with the expected type and size are kept. In particular an image may
// only be an inline picture, never a web address the app would then load.

/** `echo` = the character may play the child's own words back. */
export type Consent = { mic: boolean; camera: boolean; echo: boolean; acceptedAt: string };
export type Saved = {
  characters: Character[];
  activeId: string | null;
  goals: ConversationGoal[];
  consent: Consent | null;
  echoWaitMs: number; // time of use left until the next repeat
};

export const LIMITS = { characters: 4, goals: 50, strokes: 2000, points: 20000, text: 200, name: 24, image: 2_000_000 };

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const text = (v: unknown, max = LIMITS.text): string => (typeof v === 'string' ? v.slice(0, max) : '');
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const COLOR = /^#[0-9A-Fa-f]{6}$/;
const IMAGE = /^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=\s]+$/;

function stroke(v: unknown): Stroke | null {
  if (!isObj(v)) return null;
  const width = num(v.width);
  if (width === null || width <= 0 || width > 200 || typeof v.color !== 'string' || !COLOR.test(v.color)) return null;
  const points: Stroke['points'] = [];
  for (const p of list(v.points).slice(0, LIMITS.points)) {
    if (!isObj(p)) continue;
    const x = num(p.x);
    const y = num(p.y);
    if (x !== null && y !== null) points.push({ x, y });
  }
  return points.length ? { id: text(v.id, 64), points, color: v.color, width, erase: v.erase === true } : null;
}

const strokes = (v: unknown): Stroke[] =>
  list(v)
    .slice(0, LIMITS.strokes)
    .map(stroke)
    .filter((s): s is Stroke => s !== null);

function character(v: unknown): Character | null {
  if (!isObj(v)) return null;
  const base = {
    id: text(v.id, 64),
    name: text(v.name, LIMITS.name),
    voiceId: text(v.voiceId, 32),
    createdAt: text(v.createdAt, 40),
  };
  if (!base.id) return null;
  if (v.kind === 'photo') {
    const im = v.image;
    if (!isObj(im) || typeof im.uri !== 'string' || im.uri.length > LIMITS.image || !IMAGE.test(im.uri)) return null;
    const w = num(im.w);
    const h = num(im.h);
    if (w === null || h === null || w <= 0 || h <= 0) return null;
    return { ...base, kind: 'photo', image: { uri: im.uri, w, h } };
  }
  const s = strokes(v.strokes);
  return s.length ? { ...base, kind: 'drawing', strokes: s } : null;
}

const SKILLS = ['greeting', 'requesting', 'turn_taking', 'describing', 'feelings', 'articulation', 'custom'] as const;
const ROLES = ['parent', 'teacher', 'therapist'] as const;

function goal(v: unknown): ConversationGoal | null {
  if (!isObj(v)) return null;
  const title = text(v.title);
  const id = text(v.id, 64);
  if (!title || !id) return null;
  return {
    id,
    childId: text(v.childId, 64),
    createdBy: ROLES.find((r) => r === v.createdBy) ?? 'parent',
    title,
    topic: text(v.topic) || undefined,
    targetSkill: SKILLS.find((s) => s === v.targetSkill) ?? 'custom',
    examplePhrases: list(v.examplePhrases).slice(0, 20).map((p) => text(p)).filter(Boolean),
    difficulty: v.difficulty === 2 || v.difficulty === 3 ? v.difficulty : 1,
    active: v.active === true,
    createdAt: text(v.createdAt, 40),
  };
}

export function sanitize(raw: unknown): Saved | null {
  if (!isObj(raw)) return null;
  let characters = list(raw.characters)
    .slice(0, LIMITS.characters)
    .map(character)
    .filter((c): c is Character => c !== null);
  if (!Array.isArray(raw.characters)) {
    // v0.2-v0.4 format: a single drawing
    const old = strokes(raw.character);
    if (old.length) {
      characters = [
        { id: 'first', name: 'החבר שלי', kind: 'drawing', strokes: old, voiceId: text(raw.voiceId, 32) || 'friendly', createdAt: new Date().toISOString() },
      ];
    }
  }
  const activeId = characters.find((c) => c.id === raw.activeId)?.id ?? characters[0]?.id ?? null;
  const c = raw.consent;
  return {
    characters,
    activeId,
    goals: list(raw.goals).slice(0, LIMITS.goals).map(goal).filter((g): g is ConversationGoal => g !== null),
    consent: isObj(c) && typeof c.acceptedAt === 'string'
      ? { mic: c.mic === true, camera: c.camera === true, echo: c.echo !== false, acceptedAt: text(c.acceptedAt, 40) }
      : null,
    echoWaitMs: Math.min(ECHO_GAP_MS, Math.max(0, num(raw.echoWaitMs) ?? 0)),
  };
}
