import assert from 'node:assert/strict';
import { test } from 'node:test';
import { summarize } from '../js/stats.js';

const solved = (moves, min) => ({ moves, min, solved: true });
const history = { 1: solved(4, 4), 2: { moves: 3, min: 5, solved: false }, 3: solved(12, 5), 4: solved(6, 5) };

test('σύνοψη ιστορικού', () => {
  const summary = summarize(history, 4);
  assert.deepEqual(summary, {
    played: 4, solved: 3, perfect: 1, gaveUp: 1, streak: 2, distribution: [1, 1, 0, 0, 1],
  });
});

test('το σερί κρατάει ως το τέλος της επόμενης μέρας', () => {
  assert.equal(summarize(history, 5).streak, 2);
  assert.equal(summarize(history, 6).streak, 0);
});
