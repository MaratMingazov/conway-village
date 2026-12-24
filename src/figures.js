// Recognizes well-known figures. Only for the picture: the rules never look here.
import { N } from './life.js';

const alive = (age, x, y) => x >= 0 && y >= 0 && x < N && y < N && age[y * N + x] > 0;

// blocks: 2×2 living cells with nobody else touching them. Returns the four cell indexes of each
export function findBlocks({ age }) {
  const blocks = [];
  for (let y = 0; y < N - 1; y++) for (let x = 0; x < N - 1; x++) {
    let lonely = true;
    for (let j = -1; j < 3 && lonely; j++) for (let k = -1; k < 3; k++) {
      const inBlock = j >= 0 && j < 2 && k >= 0 && k < 2;
      if (alive(age, x + k, y + j) !== inBlock) { lonely = false; break; }
    }
    const i = y * N + x;
    if (lonely) blocks.push([i, i + 1, i + N, i + N + 1]);
  }
  return blocks;
}
