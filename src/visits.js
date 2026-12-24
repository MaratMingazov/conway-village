// Counts visits with GoatCounter: no cookies, no personal data. Sends that the page was opened,
// that the first tile was clicked, and that the game has been on the screen for 1, 5 and 15 minutes.
const HOST = 'maratmingazov.github.io'; // local copies and forks are not counted
const COUNTER = 'https://maratmingazov.goatcounter.com/count';
const SCRIPT = 'https://gc.zgo.at/count.js';
const NAME = 'conway-village';
const MINUTES = [1, 5, 15];

export function createVisits() {
  if (location.hostname !== HOST) return { firstClick() {} };

  // the path is fixed, so that links with ?something are not counted as other pages
  window.goatcounter = { path: `/${NAME}/` };
  const script = Object.assign(document.createElement('script'), { src: SCRIPT, async: true });
  script.dataset.goatcounter = COUNTER;
  const loaded = new Promise(resolve => { script.onload = resolve; }); // if it is blocked, nothing is ever sent
  document.head.append(script);
  const send = what => loaded.then(() => window.goatcounter.count({ path: `${NAME}: ${what}`, title: what, event: true }));

  let seconds = 0;
  const timer = setInterval(() => {
    if (document.hidden) return;
    seconds++;
    if (MINUTES.includes(seconds / 60)) send(`played ${seconds / 60} min`);
    if (seconds >= MINUTES.at(-1) * 60) clearInterval(timer);
  }, 1000);

  let clicked = false;
  return {
    firstClick() {
      if (!clicked) send('first click');
      clicked = true;
    },
  };
}
