// Ties everything together: the field, the clock, the buttons and the picture.
import { emptyField, evolve, toggleCell } from './life.js';
import { createStart } from './starts.js';
import { createScene } from './scene.js';
import { DAY_LENGTH, START_HOUR } from './daylight.js';

const STEP = 2.4; // seconds per generation
const $ = q => document.querySelector(q);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const start = createStart();
let field = start.at(-1), generation = 0, startHour = START_HOUR;
let playing = true, sinceStep = 0, last = 0;

const scene = createScene({ calm });
for (const f of start) scene.sync(f, { instant: true });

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

$('#clear').onclick = e => {
  if (e.detail) e.target.blur(); // after a mouse click Space should pause again, not clear once more
  field = emptyField();
  scene.sync(field);
};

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

// for console debugging: life.hour = 20, life.live, life.put([15, 15], [16, 15]), life.skip(12)
window.life = {
  set hour(h) { startHour = h; generation = sinceStep = 0; },
  put(...cells) { for (const [x, y] of cells) field = toggleCell(field, x, y); scene.sync(field, { eager: true }); },
  skip(generations) { while (generations-- > 0) step(); },
  get live() { return field.age.filter(a => a).length; },
};
