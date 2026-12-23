import { ConversationGoal } from '../model/types';
import { ECHO_EVERY, echoIntros, shouldEcho } from './echo';
import { colorEcho } from './keywords';
import { detectWorld, WorldId, worldById } from './worlds';

// On-device conversation engine (v0.2).
// The character does NOT understand words yet: it knows whether the child spoke,
// and for how long, and it can play the child's own recording back (echo.ts). It runs a turn-taking script steered by the adult's active goal:
// praise, model a phrase, ask a simple question, wait for the child's turn.
// A speech-to-text + AI step can later replace `nextLine` without changing the UI.

/** `speech` = where in the recording the child talked, in seconds; missing when that is unknown. */
export type ChildTurn = { spoke: boolean; durationSec: number; speech?: { from: number; to: number } };
export type ConversationState = { turn: number; silentInRow: number; sinceEcho: number; childName?: string; world: WorldId };

export const initialState: ConversationState = { turn: 0, silentInRow: 0, sinceEcho: ECHO_EVERY, world: 'plain' };

const praise = ['כל הכבוד!', 'איזה יופי!', 'כיף לי לשמוע אותך!', 'מעולה!', 'וואו, יפה מאוד!'];
const longPraise = ['איזה משפט ארוך ויפה!', 'וואו, אמרת המון! כל הכבוד!'];

const genericQuestions = [
  'מה הצבע שהכי אהוב עליך?',
  'מה עשית היום?',
  'מי החבר הכי טוב שלך?',
  'מה הכי כיף לך לאכול?',
  'איך מרגישים היום? שמחים, עייפים או מופתעים?',
  'לאן הכי כיף לך ללכת?',
];

const topicQuestions = (topic: string) => [
  `היום נדבר על ${topic}. מה עולה לך בראש כשחושבים על ${topic}?`,
  'אפשר לספר לי עוד קצת?',
  'מי עוד היה שם איתך?',
  'ואיך זה הרגיש? כיף, עצוב או מפתיע?',
  `מה הכי אהוב עליך ב${topic}?`,
];

const pick = <T,>(arr: T[], i: number) => arr[i % arr.length];

export function greeting(goal?: ConversationGoal, name?: string): string {
  const me = name ? `שלום! אני ${name}.` : 'שלום!';
  if (goal?.topic) return `${me} איזה כיף לפגוש אותך. היום נדבר על ${goal.topic}. מה שלומך?`;
  return `${me} איזה כיף לפגוש אותך. מה שלומך היום?`;
}

export function nextLine(
  state: ConversationState,
  child: ChildTurn,
  goal?: ConversationGoal,
): { text: string; state: ConversationState; echoIntro?: string } {
  if (!child.spoke) {
    const silentInRow = state.silentInRow + 1;
    const text =
      silentInRow >= 2
        ? 'זה בסדר. כשמוכנים, לוחצים על המיקרופון ומדברים איתי.'
        : 'אני כאן ומחכה לך. אפשר להגיד אפילו מילה אחת.';
    return { text, state: { ...state, silentInRow } };
  }

  const turn = state.turn + 1;
  const p = child.durationSec >= 3 ? pick(longPraise, turn) : pick(praise, turn);

  // Every third turn, model one of the adult's target phrases.
  const phrases = goal ? [...goal.examplePhrases, goal.title].filter(Boolean) : [];
  if (phrases.length > 0 && turn % 3 === 0) {
    const phrase = pick(phrases, Math.floor(turn / 3) - 1);
    // no echo here: the child should hear only the phrase to practise
    const sinceEcho = state.sinceEcho + 1;
    return { text: `${p} בואו ננסה ביחד: "${phrase}". עכשיו תורך!`, state: { ...state, turn, silentInRow: 0, sinceEcho } };
  }

  const questions = goal?.topic ? topicQuestions(goal.topic) : genericQuestions;
  const echo = shouldEcho(child, state.sinceEcho);
  return {
    text: `${p} ${pick(questions, turn - 1)}`,
    state: { ...state, turn, silentInRow: 0, sinceEcho: echo ? 0 : state.sinceEcho + 1 },
    echoIntro: echo ? pick(echoIntros, turn) : undefined,
  };
}

// ---------------------------------------------------------------------------
// Typed input (v0.3). When an adult or child types instead of speaking, the
// character can react to the actual words. Simple on-device rules, no network.
// Techniques used: warm acknowledgement, "recasting" (repeating the child's idea
// as a full, correct sentence), and modelling the adult's target phrase.

const norm = (t: string) =>
  t
    .replace(/[\u0591-\u05C7]/g, '') // strip nikud
    .replace(/[.,!?״"'׳\-–:;()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const has = (t: string, words: string[]) => words.some((w) => new RegExp(`(^|\\s)${w}($|\\s)`).test(t));

const answerQuestions: { test: RegExp; answer: string }[] = [
  { test: /מה שלומך|מה נשמע|מה קורה|מה העניינים/, answer: 'לי טוב מאוד, כי ציירת אותי! ומה שלומך?' },
  { test: /איך קוראים לך|מה השם שלך|מי אתה/, answer: 'אני הדמות שציירת! אפשר לתת לי שם. איך קוראים לך?' },
  { test: /בן כמה אתה|בת כמה את/, answer: 'נולדתי היום, כשציירת אותי! ובן כמה או בת כמה את או אתה?' },
  { test: /מה אתה אוהב|מה את אוהבת/, answer: 'אני אוהב צבעים, שירים ולדבר איתך! ומה הכי כיף לך?' },
];

export function nextLineFromText(
  state: ConversationState,
  raw: string,
  goal?: ConversationGoal,
): { text: string; state: ConversationState; show?: string } {
  const t = norm(raw);
  if (!t) return nextLine(state, { spoke: false, durationSec: 0 }, goal);
  const words = t.split(' ');
  const turn = state.turn + 1;
  const base = { ...state, turn, silentInRow: 0 };
  const name = state.childName ? `, ${state.childName}` : '';
  const done = (text: string, extra: Partial<ConversationState> = {}) => ({ text, state: { ...base, ...extra } });

  // 1. said the adult's target phrase (or close to it)
  const targets = goal ? [...goal.examplePhrases, goal.title].map(norm).filter(Boolean) : [];
  if (targets.some((g) => g.length > 3 && (t.includes(g) || g.includes(t) && words.length >= 3))) {
    return done(`וואו${name}! אמרת את זה בדיוק נכון, כמו שתרגלנו! אני גאה בך.`);
  }

  // 1b. an interest world: travel there (or keep chatting there)
  const found = detectWorld(t);
  if (found && found.id !== state.world) {
    return done(`${pick(found.enter, turn)} ${pick(found.chat, turn)}`, { world: found.id });
  }

  // 1c. a colour: repeat it and add a matching object/animal for this world
  const col = colorEcho(words, state.world, turn);
  if (col) return { text: col.text, state: base, show: col.show };

  // 2. child tells their name
  const nm = t.match(/(?:קוראים לי|השם שלי|שמי|אני)\s+([א-תa-zA-Z]{2,12})$/);
  if (nm && /קוראים לי|השם שלי|שמי/.test(t)) {
    return done(`נעים מאוד, ${nm[1]}! איזה שם יפה. מה הכי כיף לך לעשות?`, { childName: nm[1] });
  }

  // 3. questions to the character
  for (const q of answerQuestions) if (q.test.test(t)) return done(q.answer);

  // 4. feelings
  if (has(t, ['עצוב', 'עצובה', 'רע', 'כועס', 'כועסת', 'מפחד', 'מפחדת', 'בוכה', 'עייף', 'עייפה']) || /לא טוב|לא כיף/.test(t)) {
    return done(`אוי${name}, אני מבין. תודה שסיפרת לי. מה קרה?`);
  }
  if (has(t, ['טוב', 'מצוין', 'מעולה', 'שמח', 'שמחה', 'בסדר', 'כיף', 'סבבה'])) {
    return done(`איזה כיף לשמוע${name}! מה עשה לך טוב היום?`);
  }

  // 5. greetings
  if (has(t, ['שלום', 'היי', 'הי', 'הלו', 'אהלן']) || /בוקר טוב|ערב טוב|לילה טוב/.test(t)) {
    return done(`שלום גם לך${name}! איזה יופי שאמרת שלום. מה שלומך?`);
  }
  if (has(t, ['ביי', 'להתראות'])) return done(`להתראות${name}! היה לי כיף לדבר איתך. נדבר שוב בקרוב!`);
  if (has(t, ['תודה'])) return done('בכיף! איזה יופי שאמרת תודה.');

  // 6. requests: praise and recast politely
  const want = t.match(/אני רוצה (.+)/);
  if (want) {
    const polite = has(t, ['בבקשה']);
    return polite
      ? done(`איזו בקשה יפה ומנומסת! ביקשת ${want[1].replace(/\s*בבקשה/, '')}. כל הכבוד!`)
      : done(`הבנתי, רוצים ${want[1]}. אפשר לבקש ככה: "אני רוצה ${want[1]} בבקשה". עכשיו תורך!`);
  }

  // 7. likes
  const like = t.match(/אני אוהב(?:ת)? (.+)/);
  if (like) return done(`גם אני אוהב ${like[1]}! מה הכי כיף ב${like[1].split(' ')[0]}?`);

  // 8. yes / no
  if (words.length === 1 && has(t, ['כן'])) return done('יופי! אפשר לספר לי עוד?');
  if (words.length === 1 && has(t, ['לא'])) return done('זה בסדר. רוצה לדבר על משהו אחר?');

  // 9. one word: celebrate and invite a longer sentence
  if (words.length === 1) {
    return done(`${t}! איזו מילה יפה. אפשר להגיד משפט שלם עם המילה "${t}"?`);
  }

  // 10. inside a world (and no goal topic): keep playing there
  if (state.world !== 'plain' && !goal?.topic) {
    const w = worldById(state.world);
    return done(`${pick(praise, turn)} ${pick(w.chat, turn)}`);
  }

  // 11. otherwise: echo back and continue the goal script
  const next = nextLine(state, { spoke: true, durationSec: words.length / 2 }, goal);
  return { text: `אמרת: "${raw.trim()}". ${next.text}`, state: next.state };
}
