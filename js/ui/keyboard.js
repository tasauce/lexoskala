// Πληκτρολόγιο οθόνης και φυσικό πληκτρολόγιο.

import { $, el } from './dom.js';

const ROWS = ['ΕΡΤΥΘΙΟΠ', 'ΑΣΔΦΓΗΞΚΛ', 'ΖΧΨΩΒΝΜ'];
const LETTERS = new Set(ROWS.join(''));

// Θέσεις του ελληνικού πληκτρολογίου, ώστε να παίζεις και με αγγλική διάταξη.
const BY_KEY_CODE = {
  A: 'Α', B: 'Β', C: 'Ψ', D: 'Δ', E: 'Ε', F: 'Φ', G: 'Γ', H: 'Η', I: 'Ι', J: 'Ξ', K: 'Κ', L: 'Λ', M: 'Μ',
  N: 'Ν', O: 'Ο', P: 'Π', R: 'Ρ', S: 'Σ', T: 'Τ', U: 'Θ', V: 'Ω', W: 'Σ', X: 'Χ', Y: 'Υ', Z: 'Ζ',
};

export function letterFromEvent(event) {
  const typed = event.key.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase().replace('ς', 'Σ');
  if (LETTERS.has(typed)) return typed;
  return event.code?.startsWith('Key') ? BY_KEY_CODE[event.code.slice(3)] ?? null : null;
}

export function createKeyboard({ onLetter, onUndo, onMove, onCancel, isActive }) {
  $('#keyboard').replaceChildren(...ROWS.map((row) =>
    el('div', { class: 'key-row' }, ...[...row].map((letter) => {
      const key = el('button', { type: 'button', class: 'key' }, letter);
      key.addEventListener('click', () => onLetter(letter));
      return key;
    }))));

  document.addEventListener('keydown', (event) => {
    if (!isActive() || event.ctrlKey || event.metaKey || event.altKey) return;
    const actions = {
      ArrowLeft: () => onMove(-1),
      ArrowRight: () => onMove(1),
      Backspace: onUndo,
      Escape: onCancel,
    };
    const letter = letterFromEvent(event);
    const action = actions[event.key] ?? (letter && (() => onLetter(letter)));
    if (!action) return;
    event.preventDefault();
    if (!event.repeat || event.key.startsWith('Arrow')) action();
  });
}
