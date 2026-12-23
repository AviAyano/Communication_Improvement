import type { ChildTurn } from './conversation';

// Decides when the character first plays the child's own words back, before answering.
// Now and then only: every time would feel like mockery and slow the conversation down.
export const ECHO_EVERY = 3; // spoken turns
const MAX_SEC = 6; // longer talk would make the child wait too long

export const echoIntros = [
  'שמעתי אותך! הנה המילים שלך:',
  'הקשבתי לך! ככה זה נשמע:',
  'איזה כיף, עכשיו גם אני אגיד את זה:',
];

/** `turnsSinceEcho` counts spoken turns after the last repeat, not including this one. */
export const shouldEcho = (child: ChildTurn, turnsSinceEcho: number) =>
  !!child.speech && child.durationSec <= MAX_SEC && turnsSinceEcho + 1 >= ECHO_EVERY;
