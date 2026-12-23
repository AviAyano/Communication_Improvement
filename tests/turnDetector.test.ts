import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createTurnDetector } from '../src/engine/turnDetector.ts';

// Plays readings every 120 ms and returns when the turn ended and what was heard.
function play(volume: (ms: number) => number | undefined) {
  const d = createTurnDetector(1000);
  for (let ms = 120; ; ms += 120) {
    if (d.add(volume(ms), 1000 + ms).ended) return { ms, ...d.result(1000 + ms) };
  }
}
// iOS: the first reading comes before any sound and is -120
const room = (noise: number, voice: (ms: number) => boolean) => (ms: number) =>
  ms < 200 ? -120 : voice(ms) ? -20 : noise + (ms % 5) - 2;
const talking = (ms: number) => ms > 1000 && ms < 2500;

for (const noise of [-60, -45, -38]) {
  test(`speech ends the turn soon after the child stops (room noise ${noise} dB)`, () => {
    const r = play(room(noise, talking));
    assert.equal(r.spoke, true);
    assert.ok(r.ms < 4500, `ended after ${r.ms} ms`);
    assert.ok(r.durationSec > 1 && r.durationSec < 2);
  });
  test(`room noise alone is not speech (${noise} dB)`, () => {
    assert.equal(play(room(noise, () => false)).spoke, false);
  });
}

test('a child who talks right away is heard', () => {
  assert.equal(play(room(-55, (ms) => ms < 1500)).spoke, true);
});

test('a microphone that delivers only silence is not speech', () => {
  assert.equal(play(() => -120).spoke, false);
});

test('without volume readings, waiting long enough counts as a turn', () => {
  assert.equal(play(() => undefined).spoke, true);
});

test('the place of the speech in the recording is known, so it can be repeated', () => {
  const { speech } = play(room(-55, talking));
  assert.ok(speech && Math.abs(speech.from - 1) < 0.2 && Math.abs(speech.to - 2.5) < 0.2);
});

test('a single knock is not repeated', () => {
  assert.equal(play(room(-55, (ms) => ms > 1000 && ms < 1100)).speech, undefined);
});
