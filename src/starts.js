// The field the player sees first: a grown village and a glider around a patch of chaos or a flower garden.
// Only places living cells; everything after that follows the rules.
import { N, C, inside, emptyField, evolve, toggleCell } from './life.js';
import { rng } from './random.js';

const BLOCK = ['XX', 'XX'], BLINKER = ['...', 'XXX', '...'];
const POND = ['.XX.', 'X..X', 'X..X', '.XX.'], BEEHIVE = ['.XX.', 'X..X', '.XX.'];
const GLIDER = ['.X.', '..X', 'XXX'], EIGHT = ['XXX...', 'XXX...', 'XXX...', '...XXX', '...XXX', '...XXX'];
const GROWN = 30; // generations the village has already lived, enough for houses with smoke
const CHAOS = 9, GARDEN = 12; // side of the place in the middle

// Every seed is a different start. These were picked by simulation: horses run for almost a minute, the field stays lively
// for minutes. Changing anything above or below changes every start, so then they have to be picked again
const GARDEN_SEEDS = [1523, 1399]; // with a flower garden in the middle, nothing ever runs into it
const SEEDS = [75, 2082, 74, 2079, 583, 1211, 2131, 1442];

const flip = (shape, x, y) => (y ? [...shape].reverse() : shape).map(row => x ? [...row].reverse().join('') : row);

// n: which start to take, random if not given
export function createStart(n = Math.floor(Math.random() * (SEEDS.length + GARDEN_SEEDS.length))) {
  return n < SEEDS.length ? build(SEEDS[n], false) : build(GARDEN_SEEDS[(n - SEEDS.length) % GARDEN_SEEDS.length], true);
}

// returns the last three generations
export function build(seed, garden) {
  const r = rng(seed), taken = [];
  let field = emptyField();
  const put = (shape, x, y) => shape.forEach((row, j) => [...row].forEach((c, k) => { if (c === 'X') field = toggleCell(field, x + k, y + j); }));

  // a random free place, two empty tiles away from everything else so that nothing touches
  function place(shape) {
    const w = shape[0].length, h = shape.length;
    for (let tries = 0; tries < 300; tries++) {
      const x = Math.floor(r() * (N - w)), y = Math.floor(r() * (N - h));
      const corners = [[x - 1, y - 1], [x + w, y - 1], [x - 1, y + h], [x + w, y + h]];
      if (!corners.every(([X, Y]) => inside(X, Y))) continue;
      if (taken.some(t => x < t.x + t.w + 2 && t.x < x + w + 2 && y < t.y + t.h + 2 && t.y < y + h + 2)) continue;
      taken.push({ x, y, w, h });
      put(shape, x, y);
      return;
    }
  }

  const size = garden ? GARDEN : CHAOS, middle = Math.round(C - size / 2);
  taken.push({ x: middle, y: middle, w: size, h: size });
  for (const shape of [BLOCK, BLOCK, BLOCK, BLINKER, BLINKER, r() < .5 ? POND : BEEHIVE]) place(shape);
  for (let i = 0; i < GROWN; i++) field = evolve(field);

  place(flip(GLIDER, r() < .5, r() < .5));
  if (garden) put(flip(EIGHT, r() < .5, false), middle + 3, middle + 3);
  else put(Array.from({ length: CHAOS }, () => Array.from({ length: CHAOS }, () => r() < .38 ? 'X' : '.').join('')), middle, middle);
  // The last one is the start, by then the glider is recognized.
  // The two before it tell the picture what the cells that just died looked like
  const next = evolve(field);
  return [field, next, evolve(next)];
}
