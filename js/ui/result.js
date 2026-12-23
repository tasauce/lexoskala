// Η οθόνη μετά το τέλος της πίστας.

import { formatCountdown, msUntilNextDay } from '../daily.js';
import { undoneMoves } from '../game.js';
import { $, el } from './dom.js';
import { countMoves } from './text.js';
import { wordView } from './word.js';

export function renderResult({ puzzle, state }) {
  $('#result-title').textContent = title(state, puzzle);
  $('#result-detail').textContent = detail(state, puzzle);
  $('#own-path').replaceChildren(...path(state.trail));
  $('#best-path').replaceChildren(...path(puzzle.solution));
  $('#own-count').textContent = countMoves(state.trail.length - 1);
  $('#best-count').textContent = countMoves(puzzle.min);
}

function title(state, puzzle) {
  if (state.status === 'gaveUp') return `Ο στόχος ήταν ${countMoves(puzzle.min)} μακριά`;
  if (state.moves === puzzle.min) return `Τέλεια! ${countMoves(state.moves)}, το ελάχιστο`;
  return `Έφτασες σε ${countMoves(state.moves)}`;
}

function detail(state, puzzle) {
  const undone = undoneMoves(state);
  const undoneNote = undone ? ` Μετράνε και ${undone === 1 ? 'μία που πήρες' : `${undone} που πήρες`} πίσω.` : '';
  if (state.status === 'gaveUp') return `Σταμάτησες μετά από ${countMoves(state.moves)}.${undoneNote}`;
  if (state.moves === puzzle.min) return 'Δεν υπάρχει συντομότερος δρόμος.';
  return `Γινόταν και με ${puzzle.min}.${undoneNote}`;
}

function path(words) {
  return words.map((word, i) => el('li', {},
    wordView(word, 'word-path', (k) => (i > 0 && word[k] !== words[i - 1][k] ? 'is-changed' : ''))));
}

/** Αντίστροφη μέτρηση ως την επόμενη πίστα. Στο μηδέν εμφανίζει το κουμπί της νέας πίστας. */
export function startCountdown() {
  const midnight = Date.now() + msUntilNextDay(new Date());
  const tick = () => {
    const left = midnight - Date.now();
    $('#countdown').textContent = formatCountdown(left);
    if (left > 0) return;
    clearInterval(timer);
    $('#next-in').hidden = true;
    $('#play-next').hidden = false;
  };
  const timer = setInterval(tick, 1000);
  tick();
}
