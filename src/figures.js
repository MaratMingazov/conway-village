// Recognizes well-known figures. Only for the picture: the rules never look here.
import { N, emptyField, evolve, toggleCell } from './life.js';

// X living cell, o empty cell inside the figure, . any other empty cell
const BLOCK = [['XX', 'XX']];
const BLINKER = [['XXX'], ['X', 'X', 'X']];
const LAKES = [
  ['.XX.', 'XooX', 'XooX', '.XX.'], // pond
  ['.XX.', 'XooX', '.XX.'], // beehive
  ['.X.', 'XoX', 'XoX', '.X.'],
];

// a glider flying right and down, in all its four phases; mirrored for the other directions
const GLIDER = [['.X.', '..X', 'XXX'], ['X.X', '.XX', '.X.'], ['..X', 'X.X', '.XX'], ['X..', '.XX', 'XX.']];
const flipX = shape => shape.map(row => [...row].reverse().join('')), flipY = shape => [...shape].reverse();
const GLIDERS = [
  { dx: 1, dy: 1, shapes: GLIDER },
  { dx: -1, dy: 1, shapes: GLIDER.map(flipX) },
  { dx: 1, dy: -1, shapes: GLIDER.map(flipY) },
  { dx: -1, dy: -1, shapes: GLIDER.map(flipX).map(flipY) },
];

const SPACESHIP = ['.X..X', 'X....', 'X...X', 'XXXX.']; // lightweight spaceship, flies left

const alive = (age, x, y) => x >= 0 && y >= 0 && x < N && y < N && age[y * N + x] > 0;

// a figure counts only when nobody else touches it: every tile next to its living cells must be empty.
// Returns the offsets [x, y] of the living cells and of those empty tiles
function outline(shape) {
  const lives = (k, j) => shape[j]?.[k] === 'X', living = [], empty = [];
  for (let j = -1; j <= shape.length; j++) for (let k = -1; k <= shape[0].length; k++) {
    if (lives(k, j)) living.push([k, j]);
    else if ([-1, 0, 1].some(b => [-1, 0, 1].some(a => lives(k + a, j + b)))) empty.push([k, j]);
  }
  return { living, empty };
}
const outlines = new Map(); // by shape, so that each is worked out once
function matches(age, shape, x, y) {
  if (!outlines.has(shape)) outlines.set(shape, outline(shape));
  const { living, empty } = outlines.get(shape);
  return living.every(([k, j]) => alive(age, x + k, y + j)) && !empty.some(([k, j]) => alive(age, x + k, y + j));
}

// all the forms a figure goes through while it repeats, found by letting it live in the middle of the field
function phases(shape, period) {
  const at = N / 2 - 3, forms = [];
  let field = emptyField();
  shape.forEach((row, j) => [...row].forEach((c, k) => { if (c === 'X') field = toggleCell(field, at + k, at + j); }));
  for (let g = 0; g < period; g++, field = evolve(field)) {
    const cells = [...field.age.keys()].filter(i => field.age[i]), xs = cells.map(i => i % N), ys = cells.map(i => i / N | 0);
    const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0 + 1, h = Math.max(...ys) - y0 + 1;
    forms.push(Array.from({ length: h }, (_, j) => Array.from({ length: w }, (_, k) => field.age[(y0 + j) * N + x0 + k] ? 'X' : '.').join('')));
  }
  return forms;
}
const EIGHT = phases(['XXX...', 'XXX...', 'XXX...', '...XXX', '...XXX', '...XXX'], 8);
const EIGHT_FLIPPED = EIGHT.map(flipX);

const turn = shape => [...shape[0]].map((_, k) => shape.map(row => row[k]).join('')); // x and y change places
const FLIES_LEFT = phases(SPACESHIP, 4);
const SPACESHIPS = [
  { dx: -1, dy: 0, shapes: FLIES_LEFT },
  { dx: 1, dy: 0, shapes: FLIES_LEFT.map(flipX) },
  { dx: 0, dy: -1, shapes: FLIES_LEFT.map(turn) },
  { dx: 0, dy: 1, shapes: FLIES_LEFT.map(turn).map(flipY) },
];

// returns the indexes of the living cells and of the empty cells inside for every figure found
function find({ age }, shapes) {
  const found = [];
  for (const shape of shapes) for (let y = 0; y <= N - shape.length; y++) for (let x = 0; x <= N - shape[0].length; x++) {
    if (!matches(age, shape, x, y)) continue;
    const cells = [], hollow = [];
    shape.forEach((row, j) => [...row].forEach((c, k) => {
      if (c === 'X') cells.push((y + j) * N + x + k);
      if (c === 'o') hollow.push((y + j) * N + x + k);
    }));
    found.push({ cells, hollow });
  }
  return found;
}

export const findBlocks = field => find(field, BLOCK);
// cells of a blinker come in order: end, center, end
export const findBlinkers = field => find(field, BLINKER);
export const findLakes = field => find(field, LAKES);

// Flying figures that were already flying a generation ago, so chance shapes in the chaos don't count.
// shared: how many cells at least live through a generation. dx, dy: where it flies
function findFlying(field, kinds, shared) {
  const before = { age: field.age.map((age, i) => +(age > 1 || field.died[i] === 1)) };
  return kinds.flatMap(({ dx, dy, shapes }) => {
    const old = find(before, shapes);
    return find(field, shapes)
      .filter(({ cells }) => old.some(o => o.cells.filter(i => cells.includes(i)).length >= shared))
      .map(({ cells }) => ({ cells, dx, dy }));
  });
}

export const findGliders = field => findFlying(field, GLIDERS, 3);
export const findSpaceships = field => findFlying(field, SPACESHIPS, 4);

// A figure eight is two squares that keep opening and closing around their common corner.
// Returns its cells in two halves; cells right between the squares go to both in turn
export function findEights(field) {
  return [1, -1].flatMap(way => find(field, way === 1 ? EIGHT : EIGHT_FLIPPED).map(({ cells }) => {
    const middle = f => (Math.min(...cells.map(f)) + Math.max(...cells.map(f))) / 2;
    const X = i => i % N, Y = i => i / N | 0, x = middle(X), y = middle(Y), halves = [[], []];
    for (const i of cells) {
      const side = (X(i) - x) * way + Y(i) - y;
      halves[side ? +(side > 0) : X(i) % 2].push(i);
    }
    return halves;
  }));
}
