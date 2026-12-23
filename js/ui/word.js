// Μια λέξη ως σειρά γραμμάτων (μόνο για εμφάνιση).

import { el } from './dom.js';

/** mark(i) επιστρέφει την κλάση του γράμματος στη θέση i, ή κενό. */
export function wordView(word, className, mark = () => '') {
  const letters = [...word].map((letter, i) =>
    el('span', { class: `letter ${mark(i)}`.trim(), 'aria-hidden': 'true' }, letter));
  return el('span', { class: `word ${className}`, role: 'img', 'aria-label': word }, ...letters);
}
