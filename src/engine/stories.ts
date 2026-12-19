import { Action } from '../model/types';

// Short original mini-stories the child's characters act out.
// Each step: who acts, what they do, a prop on stage, and one narrated line.
// Every story ends with a question to the child, so the conversation continues.

export type Prop = 'none' | 'ball' | 'hoop' | 'shot' | 'notes' | 'flag' | 'moon' | 'confetti';
export type Who = 'first' | 'second' | 'all';
export type StoryStep = { who: Who; action: Action; props: Prop[]; line: (a: string, b: string) => string };
export type Story = { id: string; emoji: string; labelHe: string; steps: StoryStep[] };

export const stories: Story[] = [
  {
    id: 'basketball',
    emoji: '🏀',
    labelHe: 'כדורסל',
    steps: [
      { who: 'first', action: 'dribble', props: ['ball', 'hoop'], line: (a) => `${a} מצא כדור כתום! בום, בום, בום, הוא מקפיץ אותו.` },
      { who: 'second', action: 'cheer', props: ['ball', 'hoop'], line: (a, b) => (b ? `${b} קורא: "תמסור לי!"` : `${a} מסתכל על הסל ומכוון...`) },
      { who: 'first', action: 'jump', props: ['shot', 'hoop'], line: (a) => `${a} קופץ וזורק...` },
      { who: 'all', action: 'cheer', props: ['hoop', 'confetti'], line: () => 'סל! איזה יופי!' },
      { who: 'all', action: 'none', props: ['hoop'], line: () => 'באיזה משחק הכי כיף לך לשחק?' },
    ],
  },
  {
    id: 'jump',
    emoji: '🦘',
    labelHe: 'קפיצות',
    steps: [
      { who: 'first', action: 'jump', props: [], line: (a) => `${a} מתחיל לקפוץ! אחת, שתיים, שלוש!` },
      { who: 'all', action: 'jump', props: [], line: (a, b) => (b ? `גם ${b} מצטרף! כולם קופצים ביחד!` : `${a} קופץ הכי גבוה שיש!`) },
      { who: 'all', action: 'none', props: [], line: () => 'כמה פעמים אפשר לקפוץ? בואו נספור ביחד!' },
    ],
  },
  {
    id: 'dance',
    emoji: '💃',
    labelHe: 'ריקוד',
    steps: [
      { who: 'first', action: 'dance', props: ['notes'], line: (a) => `שומעים מוזיקה? ${a} מתחיל לרקוד!` },
      { who: 'all', action: 'dance', props: ['notes'], line: () => 'ימינה, שמאלה, ימינה, שמאלה!' },
      { who: 'all', action: 'cheer', props: ['notes', 'confetti'], line: () => 'איזו מסיבת ריקודים!' },
      { who: 'all', action: 'none', props: [], line: () => 'איזה שיר הכי כיף לך לשמוע?' },
    ],
  },
  {
    id: 'race',
    emoji: '🏃',
    labelHe: 'מרוץ',
    steps: [
      { who: 'all', action: 'none', props: ['flag'], line: () => 'היכון, הכון... רוץ!' },
      { who: 'all', action: 'run', props: ['flag'], line: (a, b) => (b ? `${a} ו${b} רצים מהר מהר!` : `${a} רץ מהר מהר!`) },
      { who: 'all', action: 'cheer', props: ['flag', 'confetti'], line: () => 'כולם הגיעו לסוף! כל הכבוד!' },
      { who: 'all', action: 'none', props: [], line: () => 'לאן היית רוצה לרוץ הכי מהר?' },
    ],
  },
  {
    id: 'sleep',
    emoji: '😴',
    labelHe: 'לילה טוב',
    steps: [
      { who: 'all', action: 'none', props: ['moon'], line: (a) => `ירד ערב. ${a} מפהק... אוווה.` },
      { who: 'all', action: 'sleep', props: ['moon'], line: () => 'כולם נשכבים לישון. לילה טוב, חלומות פז.' },
      { who: 'all', action: 'none', props: [], line: () => 'בוקר טוב! מה חלמת בלילה?' },
    ],
  },
];
