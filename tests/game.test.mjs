import assert from 'node:assert/strict';
import { test } from 'node:test';
import { canUndo, changeLetter, currentWord, giveUp, newGame, undo, undoneMoves } from '../js/game.js';

const puzzle = { start: 'ΓΑΤΑ', target: 'ΓΕΛΑ', min: 2 };
const dictionary = new Set(['ΓΑΤΑ', 'ΓΑΛΑ', 'ΓΕΛΑ', 'ΜΑΛΑ']);
const play = (state, index, letter) => changeLetter(state, puzzle, dictionary, index, letter);

test('μια έγκυρη αλλαγή μετράει και προχωρά', () => {
  const { state } = play(newGame(puzzle), 2, 'Λ');
  assert.equal(currentWord(state), 'ΓΑΛΑ');
  assert.equal(state.moves, 1);
  assert.equal(state.status, 'playing');
});

test('οι άκυρες αλλαγές απορρίπτονται χωρίς χρέωση', () => {
  const start = newGame(puzzle);
  assert.deepEqual(play(start, 0, 'Ξ'), { error: 'unknownWord', word: 'ΞΑΤΑ' });
  assert.equal(play(start, 0, 'Γ').error, 'sameLetter');
  assert.equal(start.moves, 0);
});

test('η αναίρεση γυρίζει πίσω αλλά κρατά το σκορ', () => {
  let { state } = play(newGame(puzzle), 2, 'Λ');
  state = undo(state);
  assert.equal(currentWord(state), 'ΓΑΤΑ');
  assert.equal(state.moves, 1);
  assert.equal(undoneMoves(state), 1);
  assert.equal(canUndo(state), false);
  assert.equal(undo(state), state);
});

test('η πίστα κλείνει στον στόχο ή με παραίτηση', () => {
  let { state } = play(newGame(puzzle), 2, 'Λ');
  ({ state } = play(state, 1, 'Ε'));
  assert.equal(state.status, 'solved');
  assert.equal(play(state, 0, 'Μ').error, 'finished');
  assert.equal(giveUp(state), state);
  assert.equal(giveUp(newGame(puzzle)).status, 'gaveUp');
});
