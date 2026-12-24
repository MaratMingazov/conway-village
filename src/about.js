// The card that explains the game.
const $ = q => document.querySelector(q);

// draws <i data-shape="XX/XX"> as little tiles
function drawShape(box) {
  const rows = box.dataset.shape.split('/');
  box.style.setProperty('--columns', rows[0].length);
  for (const c of rows.join('')) box.append(Object.assign(document.createElement('b'), { className: c === 'X' ? 'on' : '' }));
}

export function createAbout() {
  const card = $('#about'), button = $('#help');
  const show = open => { card.hidden = !open; button.setAttribute('aria-expanded', open); };
  card.querySelectorAll('[data-shape]').forEach(drawShape);
  button.onclick = () => show(card.hidden);
  $('#close').onclick = () => show(false);
  addEventListener('keydown', e => { if (e.key === 'Escape') show(false); });
}
