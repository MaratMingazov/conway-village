// Buttons that change the season, the weather and the hour. Loaded only at the address with #try, players never see them.
import { SEASONS } from './seasons.js';
import { KINDS } from './weather.js';

const { life } = window, skies = [null, ...KINDS]; // null: whatever the day brings
let sky = 0;

const box = document.createElement('div');
box.style.cssText = 'position: fixed; left: 16px; top: 16px; display: grid; gap: 6px; justify-items: start';
function button(label, press) {
  const b = document.createElement('button');
  b.style.background = 'var(--button)';
  b.onclick = () => { press(); b.textContent = label(); };
  b.textContent = label();
  box.append(b);
}
button(() => `Season: ${life.season}`, () => { life.season = SEASONS[(SEASONS.indexOf(life.season) + 1) % 4]; });
button(() => `Weather: ${skies[sky] ?? 'auto'}`, () => { sky = (sky + 1) % skies.length; life.weather = skies[sky]; });
button(() => '+6 hours', () => { life.hour += 6; });
document.body.append(box);
