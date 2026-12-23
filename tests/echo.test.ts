import assert from 'node:assert/strict';
import { test } from 'node:test';
import { canEcho, createEchoLimit, ECHO_GAP_MS } from '../src/engine/echo.ts';

const MIN = 60_000;
const said = (durationSec: number) => ({ spoke: true, durationSec, speech: { from: 1, to: 1 + durationSec } });

test('a child who talks all the time hears a repeat at most twice in any half hour', () => {
  const limit = createEchoLimit(0, 0);
  const at: number[] = [];
  for (let t = 0; t < 120 * MIN; t += 7_000) if (limit.take(t)) at.push(t);
  assert.equal(at[0], 0);
  assert.ok(at.length >= 7);
  for (const t of at) assert.ok(at.filter((x) => x >= t && x < t + 30 * MIN).length <= 2);
});

test('time away from the app does not count', () => {
  const limit = createEchoLimit(0, 0);
  assert.equal(limit.take(0), true);
  limit.pause(5 * MIN);
  limit.resume(65 * MIN);
  assert.equal(limit.take(74 * MIN), false);
  assert.equal(limit.take(75 * MIN), true);
});

test('closing and opening the app does not bring the next repeat closer', () => {
  const first = createEchoLimit(0, 0);
  first.take(0);
  const again = createEchoLimit(first.left(4 * MIN), 0);
  assert.equal(again.take(ECHO_GAP_MS - 4 * MIN - 1), false);
  assert.equal(again.take(ECHO_GAP_MS - 4 * MIN), true);
});

test('long talk is not repeated', () => {
  assert.equal(canEcho(said(1)), true);
  assert.equal(canEcho(said(9)), false);
});

test('nothing is repeated when it is unknown where the child talked', () => {
  assert.equal(canEcho({ spoke: true, durationSec: 1 }), false);
});
