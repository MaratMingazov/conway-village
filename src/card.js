// A card in the corner of the screen: its button opens and closes it, so do × and Esc. Only one is open at a time.
const cards = [];

export function createCard(card, button, onOpen = () => {}) {
  const show = open => {
    if (open) cards.forEach(other => other(false));
    card.hidden = !open;
    button.setAttribute('aria-expanded', open);
    if (open) onOpen();
  };
  cards.push(show);
  button.onclick = () => show(card.hidden);
  card.querySelector('.close').onclick = () => show(false);
  addEventListener('keydown', e => { if (e.key === 'Escape') show(false); });
}
