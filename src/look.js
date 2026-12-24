// What a cell looks like. Reads the field, never changes it.
import { P, of, grass, bush, pine, leafy, G1, G2, G3, FALL, PINE } from './models.js';

// 0 empty, 1 grass, 2 bush, 3 tree, 4 just died, 5 died a generation ago
export function stage(field, i) {
  const age = field.age[i], died = field.died[i];
  if (age) return age < 3 ? 1 : age < 8 ? 2 : 3;
  return died === 1 ? 4 : died === 2 ? 5 : 0;
}

export const ISLAND = {
  soil: ['#b98a5b', '#ad7f53', '#c09466'],
  rock: ['#93806f', '#9d8a78', '#877466'],
  rim: ['#9db262', '#a6b968', '#93a95d'],
  // by stage: tile shades. A dead cell only leaves a darker tile that brightens again
  tile: [
    ['#b3c46c', '#bcca75', '#adbf67', '#c0cb79'],
    ['#93b757'], ['#7fa84f'], ['#6b9a4c'],
    ['#90a056', '#97a55e', '#8b9c52', '#9ba661'],
    ['#a3b462', '#abb96b', '#9eb05e', '#afba6f'],
  ],
  lift: [0, .06, .12, .18, 0, 0], // by stage: how much the tile rises
  tall: [0, .4, .5, 1.5, 0, 0], // by stage: height of the model, for picking with the mouse
  // by stage: what stands on the tile. Only living cells have anything
  make: {
    1: r => grass(r, 11, G1, .42),
    2: r => [...bush(r, G2), ...grass(r, 3, G1, .3)],
    3: r => { const S = .95 + r() * .4; return r() < .45 ? pine(r, S, G3) : leafy(r, S, r() < .4 ? FALL : G3); },
  },
  deco: r => r() < .38 ? leafy(r, .8 + r() * .4, r() < .25 ? FALL : G3) : r() < .3 ? pine(r, .9, PINE) : r() < .3 ? [P('cyl', 0, .18, 0, .24, .34, .24, '#e2ba5c'), P('cone', 0, .42, 0, .28, .2, .28, '#d3a548')] : grass(r, 3, G1, .22),
};
