// Conway's Game of Life on an island. Knows nothing about graphics: this file must not import anything.
export const N = 32; // the field is N×N, only cells inside the island can live
export const C = (N - 1) / 2;

// distance to the shore: negative on the playing field, positive outside
export function edge(x, y) {
  const dx = x - C, dy = y - C, a = Math.atan2(dy, dx);
  return Math.hypot(dx, dy) - (13.6 + Math.sin(a * 3 + 1) * .9 + Math.sin(a * 5) * .6);
}
export const inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N && edge(x, y) < 0;
const isIn = Uint8Array.from({ length: N * N }, (_, i) => +inside(i % N, i / N | 0));

// age: generations lived, 0 = dead. died: generations since death, 999 = long ago.
// The rules only look at "age is not zero"; the numbers themselves are for the picture.
export const emptyField = () => ({ age: new Int32Array(N * N), died: new Int32Array(N * N).fill(999) });

// the player's move: a living cell is removed, an empty one comes alive
export function toggleCell(field, x, y) {
  if (!inside(x, y)) return field;
  const next = { age: field.age.slice(), died: field.died.slice() }, i = y * N + x;
  next.age[i] = field.age[i] ? 0 : 1;
  next.died[i] = 999;
  return next;
}

export function evolve({ age, died }) {
  const next = emptyField();
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, n = neighbours(age, x, y);
    const live = isIn[i] && (n === 3 || (n === 2 && age[i]));
    next.age[i] = live ? age[i] + 1 : 0;
    next.died[i] = live ? 999 : age[i] ? 1 : Math.min(999, died[i] + 1);
  }
  return next;
}

function neighbours(age, x, y) {
  let n = 0;
  for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) {
    const X = x + k, Y = y + j;
    if ((j || k) && X >= 0 && Y >= 0 && X < N && Y < N && age[Y * N + X]) n++;
  }
  return n;
}
