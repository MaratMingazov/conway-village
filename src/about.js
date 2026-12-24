// The card that explains the game.
import { createCard } from './card.js';

const $ = q => document.querySelector(q);

// draws <i data-shape="XX/XX"> as little tiles
function drawShape(box) {
  const rows = box.dataset.shape.split('/');
  box.style.setProperty('--columns', rows[0].length);
  for (const c of rows.join('')) box.append(Object.assign(document.createElement('b'), { className: c === 'X' ? 'on' : '' }));
}

export function createAbout() {
  const card = $('#about');
  card.querySelectorAll('[data-shape]').forEach(drawShape);
  createCard(card, $('#help'));
}
