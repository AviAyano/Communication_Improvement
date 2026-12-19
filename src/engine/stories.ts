import { Action } from '../model/types';

// Short original mini-stories the child's characters act out.
// Each step: who acts, what they do, a prop on stage, and one narrated line.
// Steps marked `listen` are the child's part: the microphone opens by itself and
// the story waits for the child to say something out loud before it goes on.
// Every story ends with a question to the child, so the conversation continues.

export type Prop = 'none' | 'ball' | 'hoop' | 'shot' | 'notes' | 'flag' | 'moon' | 'confetti';
export type Who = 'first' | 'second' | 'all';
export type StoryStep = {
  who: Who;
  action: Action;
  props: Prop[];
  line: (a: string, b: string) => string;
  listen?: boolean; // the child answers out loud here
};
export type Story = { id: string; emoji: string; labelHe: string; steps: StoryStep[] };

// what the character says after the child's turn in a story
export const heardYou = ['יופי! שמעתי אותך!', 'איזה קול חזק! כל הכבוד!', 'מעולה, בדיוק ככה!', 'וואו, אמרת את זה נהדר!'];
export const waitingForYou = 'אני מחכה לשמוע אותך... אפשר להגיד בקול!';
export const goOnTogether = 'לא נורא, נמשיך ביחד!';

export const stories: Story[] = [
  {
    id: 'basketball',
    emoji: '🏀',
    labelHe: 'כדורסל',
    steps: [
      { who: 'first', action: 'dribble', props: ['ball', 'hoop'], line: (a) => `${a} מצא כדור כתום! בום, בום, בום, הוא מקפיץ אותו.` },
      { who: 'first', action: 'dribble', props: ['ball', 'hoop'], line: () => 'בואו נספור ביחד את ההקפצות! תגידו בקול: אחת, שתיים, שלוש!', listen: true },
      { who: 'second', action: 'cheer', props: ['ball', 'hoop'], line: (a, b) => (b ? `${b} קורא: "תמסור לי!"` : `${a} מסתכל על הסל ומכוון...`) },
      { who: 'first', action: 'none', props: ['ball', 'hoop'], line: (a) => `כדי ש${a} יזרוק, צריך לצעוק "יאללה!" תגידו בקול!`, listen: true },
      { who: 'first', action: 'jump', props: ['shot', 'hoop'], line: (a) => `${a} קופץ וזורק...` },
      { who: 'all', action: 'cheer', props: ['hoop', 'confetti'], line: () => 'סל! איזה יופי!' },
      { who: 'all', action: 'none', props: ['hoop'], line: () => 'באיזה משחק הכי כיף לך לשחק? ספרו לי!', listen: true },
    ],
  },
  {
    id: 'jump',
    emoji: '🦘',
    labelHe: 'קפיצות',
    steps: [
      { who: 'first', action: 'none', props: [], line: (a) => `${a} רוצה לקפוץ, אבל הוא מחכה לסימן. תגידו בקול: "הופ!"`, listen: true },
      { who: 'first', action: 'jump', props: [], line: (a) => `${a} קופץ! אחת, שתיים, שלוש!` },
      { who: 'all', action: 'none', props: [], line: () => 'עכשיו כולם רוצים לקפוץ! תגידו שוב: "הופ!"', listen: true },
      { who: 'all', action: 'jump', props: [], line: (a, b) => (b ? `גם ${b} מצטרף! כולם קופצים ביחד!` : `${a} קופץ הכי גבוה שיש!`) },
      { who: 'all', action: 'none', props: [], line: () => 'כמה פעמים אפשר לקפוץ? בואו נספור ביחד בקול!', listen: true },
    ],
  },
  {
    id: 'dance',
    emoji: '💃',
    labelHe: 'ריקוד',
    steps: [
      { who: 'first', action: 'none', props: [], line: (a) => `${a} רוצה לרקוד, אבל אין מוזיקה! אפשר לשיר לו? לה לה לה!`, listen: true },
      { who: 'first', action: 'dance', props: ['notes'], line: (a) => `איזה שיר יפה! ${a} מתחיל לרקוד!` },
      { who: 'all', action: 'dance', props: ['notes'], line: () => 'ימינה, שמאלה! תגידו איתי: "ימינה, שמאלה!"', listen: true },
      { who: 'all', action: 'cheer', props: ['notes', 'confetti'], line: () => 'איזו מסיבת ריקודים!' },
      { who: 'all', action: 'none', props: [], line: () => 'איזה שיר הכי כיף לך לשמוע? ספרו לי!', listen: true },
    ],
  },
  {
    id: 'race',
    emoji: '🏃',
    labelHe: 'מרוץ',
    steps: [
      { who: 'all', action: 'none', props: ['flag'], line: () => 'כולם בקו הזינוק! מי שמתחיל את המרוץ זה אתם. תגידו בקול: "היכון, הכון, רוץ!"', listen: true },
      { who: 'all', action: 'run', props: ['flag'], line: (a, b) => (b ? `${a} ו${b} רצים מהר מהר!` : `${a} רץ מהר מהר!`) },
      { who: 'all', action: 'run', props: ['flag'], line: () => 'בואו נעודד אותם! תגידו בקול: "קדימה, קדימה!"', listen: true },
      { who: 'all', action: 'cheer', props: ['flag', 'confetti'], line: () => 'כולם הגיעו לסוף! כל הכבוד!' },
      { who: 'all', action: 'none', props: [], line: () => 'לאן הכי כיף לך לרוץ? ספרו לי!', listen: true },
    ],
  },
  {
    id: 'sleep',
    emoji: '😴',
    labelHe: 'לילה טוב',
    steps: [
      { who: 'all', action: 'none', props: ['moon'], line: (a) => `ירד ערב. ${a} מפהק... אוווה. אפשר לפהק איתו בקול?`, listen: true },
      { who: 'all', action: 'none', props: ['moon'], line: () => 'בואו נגיד ביחד: "לילה טוב!"', listen: true },
      { who: 'all', action: 'sleep', props: ['moon'], line: () => 'כולם נשכבים לישון. חלומות פז.' },
      { who: 'all', action: 'none', props: [], line: () => 'בוקר טוב! מה חלמת בלילה? ספרו לי!', listen: true },
    ],
  },
];
