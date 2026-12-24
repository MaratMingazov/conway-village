// The field the player sees first: a grown village around a patch of chaos or a flower garden.
// No gliders are placed: horses are a surprise that the chaos or the player may bring.
// Only places living cells; everything after that follows the rules.
import { N, C, inside, emptyField, evolve, toggleCell } from './life.js';
import { rng } from './random.js';

const BLOCK = ['XX', 'XX'], BLINKER = ['...', 'XXX', '...'];
const POND = ['.XX.', 'X..X', 'X..X', '.XX.'], BEEHIVE = ['.XX.', 'X..X', '.XX.'];
const LOAF = ['.XX.', 'X..X', '.X.X', '..X.'], SHIP = ['XX.', 'X.X', '.XX'], BOAT = ['XX.', 'X.X', '.X.']; // these are groves
const EIGHT = ['XXX...', 'XXX...', 'XXX...', '...XXX', '...XXX', '...XXX'];
const GROWN = 30; // generations the village has already lived, enough for houses with smoke
const CHAOS = 9, GARDEN = 12; // side of the place in the middle
const SPARK = 4; // side of the small chaos next to a garden

// Every seed is a different start. These were picked by simulation: the field stays lively for minutes
// and much of the village survives. Changing anything above or below changes every start, so then they have to be picked again
const GARDEN_SEEDS = [123536, 33085]; // with a flower garden in the middle, nothing ever runs into it
const SEEDS = [20647, 69821, 26980, 55560, 26769, 69676, 143472, 148526];

const flip = (shape, x, y) => (y ? [...shape].reverse() : shape).map(row => x ? [...row].reverse().join('') : row);

// n: which start to take, random if not given
export function createStart(n = Math.floor(Math.random() * (SEEDS.length + GARDEN_SEEDS.length))) {
  return n < SEEDS.length ? build(SEEDS[n], false) : build(GARDEN_SEEDS[(n - SEEDS.length) % GARDEN_SEEDS.length], true);
}

// returns the last three generations, or null if there was not enough room for everything
export function build(seed, garden) {
  const r = rng(seed), taken = [];
  let field = emptyField(), fits = true;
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
    fits = false;
  }

  const size = garden ? GARDEN : CHAOS, middle = Math.round(C - size / 2);
  taken.push({ x: middle, y: middle, w: size, h: size });
  const mess = side => Array.from({ length: side }, () => Array.from({ length: side }, () => r() < .38 ? 'X' : '.').join(''));
  const village = [BLINKER, BLINKER, BLOCK, BLOCK, BLOCK, BLOCK], grove = r() < .5 ? SHIP : BOAT;
  // a garden takes more room, so there is less of everything else
  for (const shape of garden ? [r() < .5 ? POND : BEEHIVE, ...village] : [POND, BEEHIVE, BLINKER, ...village]) place(shape);
  for (const shape of garden ? [grove] : [LOAF, grove]) place(flip(shape, r() < .5, r() < .5));
  for (let i = 0; i < GROWN; i++) field = evolve(field);

  if (garden) {
    put(flip(EIGHT, r() < .5, false), middle + 3, middle + 3);
    place(mess(SPARK));
  } else put(mess(CHAOS), middle, middle);
  if (!fits) return null;
  // The last one is the start, the two before it tell the picture what the cells that just died looked like
  const next = evolve(field);
  return [field, next, evolve(next)];
}
