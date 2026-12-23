// Ο στόχος, η τρέχουσα λέξη και η σκάλα με τις προηγούμενες λέξεις.

import { currentWord } from '../game.js';
import { $, el } from './dom.js';
import { wordView } from './word.js';

export function createBoard({ onSelect }) {
  const target = $('#target');
  const current = $('#current');
  const stairs = $('#stairs');
  const scroller = $('#climb');

  function render({ puzzle, state, selected, changed }) {
    target.replaceChildren(wordView(puzzle.target, 'word-target'));

    const word = currentWord(state);
    current.replaceChildren(...[...word].map((letter, i) => {
      const correct = letter === puzzle.target[i];
      const classes = ['tile', correct && 'is-correct', i === changed && 'is-changed'].filter(Boolean);
      const tile = el('button', {
        type: 'button',
        class: classes.join(' '),
        'aria-pressed': String(i === selected),
        'aria-label': `Γράμμα ${i + 1}: ${letter}${correct ? ', ίδιο με τον στόχο' : ''}`,
      }, letter);
      tile.addEventListener('click', () => onSelect(i));
      return tile;
    }));

    // Η πιο πρόσφατη λέξη είναι ψηλότερα και κάθε σκαλί από κάτω είναι φαρδύτερο.
    const previous = state.trail.slice(0, -1).reverse();
    stairs.replaceChildren(...previous.map((step, i) =>
      el('li', { class: 'step', style: `--depth: ${i + 1}` },
        wordView(step, 'word-step', (k) => (step[k] === puzzle.target[k] ? 'is-correct' : '')))));
  }

  return {
    render,
    scrollToCurrent: () => { scroller.scrollTop = 0; },
    shake(index) {
      const tile = current.children[index];
      tile?.classList.remove('is-wrong');
      void tile?.offsetWidth; // ξαναρχίζει το animation
      tile?.classList.add('is-wrong');
    },
  };
}
