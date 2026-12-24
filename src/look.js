// What a cell looks like. Reads the field, never changes it.
import { findBlocks, findLakes } from './figures.js';
import { P, of, grass, bush, pine, leafy, tent, hut, house, reeds, water, G1, G2, G3, FALL, PINE, ROOF, WALL, LOGS, TENTS, ACCENT } from './models.js';

// 0 empty, 1 grass, 2 bush, 3 tree, 4 just died, 5 died a generation ago, 6 tent, 7 hut, 8 house with smoke,
// 9 lake shore (living cells), 10 water (empty cells inside a lake)
const TENT = 6, HUT = 7, HOUSE = 8, SHORE = 9, WATER = 10;
const isBuilding = stage => stage >= TENT && stage <= HOUSE;
export const isWater = stage => stage === WATER;

// buildings share one seed, so they keep their color and direction while growing
export const seedStage = stage => isBuilding(stage) ? TENT : stage;
// buildings follow the grid, tents stand diagonally to show both the entrance and the side
export const turn = (stage, r) => isWater(stage) ? 0 : isBuilding(stage) ? (Math.floor(r() * 4) + (stage === TENT ? .5 : 0)) * Math.PI / 2 : r() * 6.28;

function nature(age, died) {
  if (age) return age < 3 ? 1 : age < 8 ? 2 : 3;
  return died === 1 ? 4 : died === 2 ? 5 : 0;
}

// the stage of every cell. Living cells are nature; figures that have stood long enough get their own look
export function stages(field) {
  const out = Uint8Array.from(field.age, (age, i) => nature(age, field.died[i]));
  const youngest = cells => Math.min(...cells.map(i => field.age[i])); // decides for the whole figure, so it grows together
  for (const { cells } of findBlocks(field)) {
    const age = youngest(cells);
    if (age >= 12) for (const i of cells) out[i] = age < 16 ? TENT : age < 24 ? HUT : HOUSE;
  }
  for (const { cells, hollow } of findLakes(field)) {
    if (youngest(cells) < 8) continue;
    for (const i of cells) out[i] = SHORE;
    for (const i of hollow) out[i] = WATER;
  }
  return out;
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
    ['#cbb98a'], ['#d3bd90'], ['#d9c49b'],
    ['#b5bb74', '#adb66d'], ['#5fb0c0'],
  ],
  lift: [0, .06, .12, .18, 0, 0, .04, .08, .14, .08, -.1], // by stage: how much the tile rises
  tall: [0, .4, .5, 1.5, 0, 0, .5, .65, 1.1, .65, 0], // by stage: height of the model, for picking with the mouse
  // by stage: what stands on the tile. Only living cells have anything, except for the flat water
  make: {
    1: r => grass(r, 11, G1, .42),
    2: r => [...bush(r, G2), ...grass(r, 3, G1, .3)],
    3: r => { const S = .95 + r() * .4; return r() < .45 ? pine(r, S, G3) : leafy(r, S, r() < .4 ? FALL : G3); },
    [TENT]: r => tent(...of(r, TENTS)),
    // the roof is picked first, so a hut keeps its color when it grows into a house
    [HUT]: r => { const roof = of(r, ROOF); return hut(of(r, LOGS), roof); },
    [HOUSE]: r => { const roof = of(r, ROOF); return house(.5 + r() * .16, of(r, WALL), roof, of(r, ACCENT)); },
    [SHORE]: r => r() < .25 ? leafy(r, .8, G3) : reeds(r),
    [WATER]: r => water(r),
  },
  deco: r => r() < .38 ? leafy(r, .8 + r() * .4, r() < .25 ? FALL : G3) : r() < .3 ? pine(r, .9, PINE) : r() < .3 ? [P('cyl', 0, .18, 0, .24, .34, .24, '#e2ba5c'), P('cone', 0, .42, 0, .28, .2, .28, '#d3a548')] : grass(r, 3, G1, .22),
};
