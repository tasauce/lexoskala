// Σύντομα μηνύματα προς τον παίκτη.

import { $ } from './dom.js';

let timer;

export function toast(message) {
  const box = $('#toast');
  box.textContent = message;
  box.classList.add('is-visible');
  clearTimeout(timer);
  timer = setTimeout(() => box.classList.remove('is-visible'), 2600);
}
