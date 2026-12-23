import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sanitize } from '../src/security/sanitize.ts';

const drawing = { id: 'a', name: 'דג', kind: 'drawing', voiceId: 'tiny', createdAt: 'x', strokes: [{ id: 's', points: [{ x: 1, y: 2 }], color: '#E57373', width: 6, erase: false }] };
const photo = (uri: string) => ({ id: 'p', name: 'n', kind: 'photo', voiceId: 'big', createdAt: 'x', image: { uri, w: 10, h: 20 } });

test('keeps valid data unchanged', () => {
  const goal = { id: 'g', childId: 'local', createdBy: 'parent', title: 'לבקש', topic: 'אוכל', targetSkill: 'custom', examplePhrases: ['אני רוצה מים'], difficulty: 1, active: true, createdAt: 'x' };
  const data = { characters: [drawing, photo('data:image/jpeg;base64,AAAA')], activeId: 'p', goals: [goal], consent: { mic: true, camera: false, echo: false, acceptedAt: 'x' }, echoWaitMs: 5000 };
  assert.deepEqual(sanitize(data), data);
});

test('drops pictures that are not inline images', () => {
  for (const uri of ['https://example.com/a.jpg', 'file:///data/x.jpg', 'data:image/svg+xml;base64,AAAA', 'data:text/html;base64,AAAA']) {
    assert.deepEqual(sanitize({ characters: [photo(uri)] })?.characters, [], uri);
  }
});

test('limits sizes and drops bad strokes', () => {
  const bad = { ...drawing, strokes: [{ ...drawing.strokes[0], color: 'url(#x)' }] };
  assert.equal(sanitize({ characters: [bad] })?.characters.length, 0);
  assert.equal(sanitize({ characters: Array(9).fill(drawing) })?.characters.length, 4);
  assert.equal(sanitize({ characters: [{ ...drawing, name: 'א'.repeat(500) }] })?.characters[0].name.length, 24);
});

test('microphone and camera are off unless a parent chose them', () => {
  assert.equal(sanitize({ characters: [] })?.consent, null);
  assert.deepEqual(sanitize({ characters: [], consent: { mic: 'yes', acceptedAt: 'x' } })?.consent, { mic: false, camera: false, echo: true, acceptedAt: 'x' });
});

test('migrates the old single-drawing format', () => {
  const r = sanitize({ character: drawing.strokes, voiceId: 'robot' });
  assert.equal(r?.characters[0].voiceId, 'robot');
  assert.equal(r?.activeId, 'first');
});

test('rejects data of the wrong shape', () => {
  for (const v of [null, 1, 'x', []]) assert.equal(sanitize(v), null);
});
