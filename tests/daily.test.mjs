import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dayNumber, formatCountdown, msUntilNextDay, puzzleForDay } from '../js/daily.js';

const start = { year: 2026, month: 12, day: 23 };

test('η αρίθμηση ακολουθεί τις ημερολογιακές μέρες', () => {
  assert.equal(dayNumber(new Date(2026, 11, 23, 0, 0), start), 1);
  assert.equal(dayNumber(new Date(2026, 11, 23, 23, 59), start), 1);
  assert.equal(dayNumber(new Date(2026, 11, 24, 0, 0), start), 2);
  assert.equal(dayNumber(new Date(2027, 11, 23, 12, 0), start), 366);
  assert.equal(dayNumber(new Date(2020, 0, 1), start), 1);
});

test('μετά την τελευταία πίστα ξαναρχίζει ο κύκλος', () => {
  const puzzles = ['α', 'β', 'γ'];
  assert.deepEqual([1, 3, 4].map((day) => puzzleForDay(puzzles, day)), ['α', 'γ', 'α']);
});

test('αντίστροφη μέτρηση', () => {
  assert.equal(formatCountdown(msUntilNextDay(new Date(2026, 11, 23, 22, 58, 57))), '01:01:03');
});
