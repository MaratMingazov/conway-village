// Ties everything together: the field, the clock, the buttons and the picture.
import { emptyField, evolve, toggleCell } from './life.js';
import { createStart } from './starts.js';
import { createScene } from './scene.js';
import { createAbout } from './about.js';
import { DAY_LENGTH, START_HOUR } from './daylight.js';

const STEP = 2.4; // seconds per generation
const $ = q => document.querySelector(q);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

let field = emptyField(), generation = 0, startHour = START_HOUR;
let playing = true, sinceStep = 0, last = 0;

const scene = createScene({ calm });
function start(n) {
  for (field of createStart(n)) scene.sync(field, { instant: true });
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
  scene.sync(field);
};

createAbout();

scene.onCellClick((x, y) => {
  field = toggleCell(field, x, y);
  scene.sync(field, { eager: true });
});

/* ───────── Clock ───────── */
function showClock(hour, dark) {
  const m = Math.floor(hour * 6) * 10; // in steps of 10 minutes, so the digits stay calm
  const text = `${String(m / 60 | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  if ($('#clock').textContent === text) return;
  $('#clock').textContent = text;
  document.body.classList.toggle('dark', dark);
}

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
  const hour = (startHour + (generation + sinceStep / STEP) / DAY_LENGTH * 24) % 24;
  const night = scene.draw({ dt, time: calm ? 0 : now, hour });
  showClock(hour, night > .2);
});

// for console debugging: life.hour = 20, life.live, life.put([15, 15], [16, 15]), life.skip(12),
// life.start(8): one of the starts, 0-7 with chaos, 8 and 9 with the flower garden
window.life = {
  set hour(h) { startHour = h; generation = sinceStep = 0; },
  put(...cells) { for (const [x, y] of cells) field = toggleCell(field, x, y); scene.sync(field, { eager: true }); },
  start,
  skip(generations) { while (generations-- > 0) step(); },
  get live() { return field.age.filter(a => a).length; },
};
