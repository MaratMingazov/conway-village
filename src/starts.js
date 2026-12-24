// The field the player sees first: a grown village around a patch of chaos, and a glider or two.
// Only places living cells; everything after that follows the rules.
import { N, C, inside, emptyField, evolve, toggleCell } from './life.js';
import { rng } from './random.js';

const BLOCK = ['XX', 'XX'], BLINKER = ['...', 'XXX', '...'];
const POND = ['.XX.', 'X..X', 'X..X', '.XX.'], BEEHIVE = ['.XX.', 'X..X', '.XX.'];
const GLIDER = ['.X.', '..X', 'XXX'];
const GROWN = 30; // generations the village has already lived, enough for houses with smoke
const CHAOS = 9; // side of the patch in the middle

// Every seed is a different start. These were picked by simulation: horses run for almost a minute, the field stays lively
// for minutes. Changing anything above or below changes every start, so then they have to be picked again
const SEEDS = [2472, 1482, 3031, 1570, 760, 49, 2351, 3598];

const flip = (shape, x, y) => (y ? [...shape].reverse() : shape).map(row => x ? [...row].reverse().join('') : row);

// returns the last three generations
export function createStart(seed = SEEDS[Math.floor(Math.random() * SEEDS.length)]) {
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

  const middle = Math.round(C - CHAOS / 2);
  taken.push({ x: middle, y: middle, w: CHAOS, h: CHAOS });
  for (const shape of [BLOCK, BLOCK, BLOCK, BLINKER, BLINKER, r() < .5 ? POND : BEEHIVE]) place(shape);
  for (let i = 0; i < GROWN; i++) field = evolve(field);

  place(flip(GLIDER, r() < .5, r() < .5));
  place(flip(GLIDER, r() < .5, r() < .5));
  put(Array.from({ length: CHAOS }, () => Array.from({ length: CHAOS }, () => r() < .38 ? 'X' : '.').join('')), middle, middle);
  // The last one is the start, by then the gliders are recognized.
  // The two before it tell the picture what the cells that just died looked like
  const next = evolve(field);
  return [field, next, evolve(next)];
}
