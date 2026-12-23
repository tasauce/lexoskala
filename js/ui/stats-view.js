// Το περιεχόμενο του παραθύρου στατιστικών.

import { $, el } from './dom.js';

export function renderStats(summary) {
  const figures = [
    [summary.played, 'πίστες'],
    [summary.solved, 'λυμένες'],
    [summary.perfect, 'στο ελάχιστο'],
    [summary.streak, 'μέρες σερί'],
  ];
  $('#stat-figures').replaceChildren(...figures.map(([value, label]) =>
    el('div', {}, el('dt', {}, label), el('dd', {}, String(value)))));

  const last = summary.distribution.length - 1;
  const rows = summary.distribution.map((count, extra) => [
    extra === 0 ? 'Ελάχιστο' : `+${extra}${extra === last ? ' και πάνω' : ''}`, count,
  ]);
  rows.push(['Παραίτηση', summary.gaveUp]);
  const max = Math.max(1, ...rows.map(([, count]) => count));
  $('#stat-bars').replaceChildren(...rows.map(([label, count]) =>
    el('li', {},
      el('span', { class: 'bar-label' }, label),
      el('span', { class: 'bar', style: `--share: ${count / max}` }),
      el('span', { class: 'bar-count' }, String(count)))));
}
