import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ECHO_EVERY, shouldEcho } from '../src/engine/echo.ts';

const said = (durationSec: number) => ({ spoke: true, durationSec, speech: { from: 1, to: 1 + durationSec } });

test('the first words are repeated, and then every third turn', () => {
  let since = ECHO_EVERY;
  const repeated = [1, 2, 3, 4, 5, 6, 7].filter(() => {
    const echo = shouldEcho(said(1), since);
    since = echo ? 0 : since + 1;
    return echo;
  });
  assert.deepEqual(repeated, [1, 4, 7]);
});

test('long talk is not repeated', () => {
  assert.equal(shouldEcho(said(9), ECHO_EVERY), false);
});

test('nothing is repeated when it is unknown where the child talked', () => {
  assert.equal(shouldEcho({ spoke: true, durationSec: 1 }, ECHO_EVERY), false);
});
