import type { ChildTurn } from './conversation';

// Decides when the character first plays the child's own words back, before answering.
// Rarely: once in 15 minutes of use, so at most twice in any half hour.
export const ECHO_GAP_MS = 15 * 60 * 1000;
const MAX_SEC = 6; // longer talk would make the child wait too long

export const echoIntros = [
  'שמעתי אותך! הנה המילים שלך:',
  'הקשבתי לך! ככה זה נשמע:',
  'איזה כיף, עכשיו גם אני אגיד את זה:',
];

/** Can these words be played back? Needs to be known where in the recording they are. */
export const canEcho = (child: ChildTurn) => !!child.speech && child.durationSec <= MAX_SEC;

/** Counts down between repeats, only while the app is in use. Starts with `waitMs` left. */
export function createEchoLimit(waitMs: number, now: number) {
  let left = waitMs;
  let since: number | null = now; // null while the app is in the background
  const count = (t: number) => {
    if (since === null) return;
    left = Math.max(0, left - Math.max(0, t - since));
    since = t;
  };
  return {
    /** True when a repeat is allowed now; the next one then has to wait. */
    take(t: number): boolean {
      count(t);
      if (left > 0) return false;
      left = ECHO_GAP_MS;
      return true;
    },
    pause(t: number) {
      count(t);
      since = null;
    },
    resume(t: number) {
      since ??= t;
    },
    /** How long is left, to be saved for the next time the app opens. */
    left(t: number): number {
      count(t);
      return left;
    },
  };
}
