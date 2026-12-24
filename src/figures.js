// Recognizes well-known figures. Only for the picture: the rules never look here.
import { N } from './life.js';

// X living cell, o empty cell inside the figure, . any other empty cell
const BLOCK = [['XX', 'XX']];
const BLINKER = [['XXX'], ['X', 'X', 'X']];
const LAKES = [
  ['.XX.', 'XooX', 'XooX', '.XX.'], // pond
  ['.XX.', 'XooX', '.XX.'], // beehive
  ['.X.', 'XoX', 'XoX', '.X.'],
];

const alive = (age, x, y) => x >= 0 && y >= 0 && x < N && y < N && age[y * N + x] > 0;

// a figure counts only when nobody else touches it, so the ring around it must be empty too
function matches(age, shape, x, y) {
  for (let j = -1; j <= shape.length; j++) for (let k = -1; k <= shape[0].length; k++) {
    if (alive(age, x + k, y + j) !== (shape[j]?.[k] === 'X')) return false;
  }
  return true;
}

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
