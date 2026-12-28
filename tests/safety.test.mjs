// The rules that decide when a video is blurred. Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LIMITS, START, next, recheck } from '../src/features/call/safety/policy.ts';

const scan = (explicit = 0, { mirror = explicit, sexy = 0, close = 0, face = 0.8 } = {}) => ({
  views: [{ explicit, sexy }, { explicit: mirror, sexy }],
  close: close === null ? null : { explicit: close, sexy: 0 },
  face,
});
const run = (state, scans, from = 0, every = 600) => scans.reduce((s, x, i) => next(s, x, from + i * every), state);
const times = (n, x) => Array(n).fill(x);
const clear = run(START, times(2, scan()));

test('starts blurred and clears once a face and clean pictures are seen', () => {
  assert.equal(START.phase, 'checking');
  assert.equal(run(START, [scan()]).phase, 'checking');
  assert.equal(clear.phase, 'clear');
});
test('without a face it waits longer, but not for ever', () => {
  const dark = scan(0, { face: 0.1 });
  assert.equal(run(START, times(LIMITS.cleanWithoutFace - 1, dark)).phase, 'checking');
  assert.equal(run(START, times(LIMITS.cleanWithoutFace, dark)).phase, 'clear');
});
test('a call that opens on nudity is never shown', () => {
  let s = START;
  for (let i = 0; i < 50; i++) assert.notEqual((s = next(s, scan(0.9), i * 600)).phase, 'clear');
});
test('a sure find blurs on the very first picture, in either view', () => {
  assert.equal(next(clear, scan(0.95), 0).phase, 'hidden');
  assert.equal(next(clear, scan(0.7, { mirror: 0.05 }), 0).phase, 'hidden');
  assert.equal(next(clear, scan(0.05, { mirror: 0.7 }), 0).phase, 'hidden');
  assert.equal(next(clear, scan(0.5), 0).phase, 'hidden');
});
test('a doubtful picture needs a second one', () => {
  for (const x of [scan(0.3), scan(0, { close: 0.97 }), scan(0, { sexy: 0.95 })]) {
    assert.equal(next(clear, x, 0).phase, 'clear');
    assert.equal(run(clear, [x, x]).phase, 'hidden');
    assert.equal(run(clear, [x, scan(), x, scan()]).phase, 'clear');
  }
});
test('close-ups alone (a clothed face filling the picture) do not blur', () => {
  assert.equal(run(clear, times(20, scan(0.05, { close: 0.93 }))).phase, 'clear');
});
test('works without the close-up on slow devices', () => {
  assert.equal(next(clear, scan(0.9, { close: null }), 0).phase, 'hidden');
  assert.equal(run(START, times(2, scan(0, { close: null }))).phase, 'clear');
});
test('comes back by itself, later each time', () => {
  let s = clear;
  let now = 0;
  const waits = [];
  for (let round = 0; round < 4; round++) {
    s = next(s, scan(0.9), now);
    const at = now;
    while (s.phase === 'hidden') s = next(s, scan(), (now += 500));
    waits.push(now - at);
  }
  assert.deepEqual(waits, [4000, 10000, 20000, 20000]);
});
test('a new find while hidden starts the wait again', () => {
  let s = next(clear, scan(0.9), 0);
  s = run(s, times(6, scan()), 500, 500);
  s = next(s, scan(0.9), 3600);
  assert.equal(run(s, times(5, scan()), 4000, 500).phase, 'hidden');
  assert.equal(s.times, 1);
});
test('switching the camera off and on does not lift a blur, and re-checks a clear video', () => {
  assert.equal(recheck(next(clear, scan(0.9), 0)).phase, 'hidden');
  assert.equal(recheck(clear).phase, 'checking');
  assert.equal(recheck(next(clear, scan(0.9), 0)).times, 1);
});
