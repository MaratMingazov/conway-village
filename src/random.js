// Seeded random generator (mulberry32): the same seed always gives the same island.
export const rng = s => () => {
  s = (s + 0x6D2B79F5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const seedOf = (x, y, k) => rng(Math.imul(x + 9, 73856093) ^ Math.imul(y + 9, 19349663) ^ Math.imul(k, 83492791));
