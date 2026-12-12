import { ConversationGoal } from '../model/types';

// On-device conversation engine (v0.2).
// The character does NOT understand words yet: it knows whether the child spoke,
// and for how long. It runs a turn-taking script steered by the adult's active goal:
// praise, model a phrase, ask a simple question, wait for the child's turn.
// A speech-to-text + AI step can later replace `nextLine` without changing the UI.

export type ChildTurn = { spoke: boolean; durationSec: number };
export type ConversationState = { turn: number; silentInRow: number };

export const initialState: ConversationState = { turn: 0, silentInRow: 0 };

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

export function greeting(goal?: ConversationGoal): string {
  if (goal?.topic) return `שלום! איזה כיף שציירת אותי. היום נדבר על ${goal.topic}. מה שלומך?`;
  return 'שלום! איזה כיף שציירת אותי. מה שלומך היום?';
}

export function nextLine(
  state: ConversationState,
  child: ChildTurn,
  goal?: ConversationGoal,
): { text: string; state: ConversationState } {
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
    return { text: `${p} בואו ננסה ביחד: "${phrase}". עכשיו תורך!`, state: { turn, silentInRow: 0 } };
  }

  const questions = goal?.topic ? topicQuestions(goal.topic) : genericQuestions;
  return { text: `${p} ${pick(questions, turn - 1)}`, state: { turn, silentInRow: 0 } };
}
