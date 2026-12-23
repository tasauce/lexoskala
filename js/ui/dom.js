// Μικρές βοήθειες για το DOM.

export const $ = (selector) => document.querySelector(selector);

/** el('p', { class: 'note' }, 'κείμενο', παιδί...) */
export function el(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (value === false || value == null) continue;
    node.setAttribute(name, value === true ? '' : value);
  }
  node.append(...children);
  return node;
}
