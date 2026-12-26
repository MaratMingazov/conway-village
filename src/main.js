// Ties everything together: the field, the time, the buttons and the picture.
import { emptyField, evolve, toggleCell } from './life.js';
import { createStart } from './starts.js';
import { createScene } from './scene.js';
import { createAbout } from './about.js';
import { createShare } from './share.js';
import { createMusic } from './music.js';
import { createVisits } from './visits.js';
import { DAY_LENGTH, START_HOUR } from './daylight.js';
import { SEASONS, SEASON_DAYS } from './seasons.js';

const STEP = 2.4; // seconds per generation
const $ = q => document.querySelector(q);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

let field = emptyField(), generation = 0;
let startDay = START_HOUR / 24; // when the game started, in days since the beginning of summer
let playing = true, sinceStep = 0, last = 0;

const scene = createScene({ calm });
function start(n) {
  createStart(n).forEach((f, i) => scene.sync(field = f, { instant: true, anew: i === 0 }));
}
start();

/* ───────── Controls ───────── */
function toggle() {
  playing = !playing;
  $('#play').textContent = playing ? 'Pause' : 'Resume';
}
$('#play').onclick = toggle;
addEventListener('keydown', e => {
  if (e.code !== 'Space' || e.repeat || e.target.closest?.('button')) return; // a focused button handles Space itself
  e.preventDefault();
  toggle();
});

// after a mouse click a button lets go of the focus, so that Space pauses again and does not press it once more
addEventListener('click', e => { if (e.detail) e.target.closest?.('button')?.blur(); });

$('#clear').onclick = () => {
  field = emptyField();
  scene.sync(field, { anew: true });
};

createAbout();
createShare(scene.picture);
createMusic();
const visits = createVisits();

scene.onCellClick((x, y) => {
  visits.firstClick();
  field = toggleCell(field, x, y);
  scene.sync(field, { byHand: true });
});

const today = () => startDay + (generation + sinceStep / STEP) / DAY_LENGTH;
function goTo(day) { startDay = day; generation = sinceStep = 0; }

// the middle of a season, at the same hour
const setSeason = name => goTo(SEASONS.indexOf(name) * SEASON_DAYS + 1 + today() % 1);

function step() {
  generation++;
  field = evolve(field);
  scene.sync(field);
}

/* ───────── Main loop ───────── */
scene.onFrame(ms => {
  const now = ms / 1000, dt = Math.max(0, Math.min(.05, now - last));
  last = now;
  if (playing) {
    sinceStep += dt;
    if (sinceStep > STEP) {
      sinceStep -= STEP;
      step();
    }
  }
  const days = today();
  const night = scene.draw({ dt, time: calm ? 0 : now, days, hour: days % 1 * 24 });
  document.body.classList.add('ready'); // the first frame is there, the title may go
  document.body.classList.toggle('dark', night > .2); // light text on dark buttons
});

// for console debugging: life.hour = 20, life.season = 'winter', life.weather = 'snow', life.live, life.put([15, 15], [16, 15]), life.skip(12),
// life.start(8): one of the starts, 0-7 with chaos, 8 and 9 with the flower garden
window.life = {
  set hour(h) { goTo(Math.floor(today()) + h / 24); },
  get hour() { return today() % 1 * 24; },
  set season(name) { setSeason(name); },
  get season() { return SEASONS[Math.floor(today() / SEASON_DAYS) % 4]; },
  set weather(kind) { scene.weather = kind; }, // null: whatever the day brings
  put(...cells) { for (const [x, y] of cells) field = toggleCell(field, x, y); scene.sync(field, { byHand: true }); },
  start,
  skip(generations) { while (generations-- > 0) step(); },
  get live() { return field.age.filter(a => a).length; },
};

// buttons for the seasons and the weather, to check them on a phone: only at the address with #try
if (location.hash === '#try') import('./try.js');
