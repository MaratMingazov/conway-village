// What a cell looks like. Reads the field, never changes it.
import { N } from './life.js';
import { findBlocks, findBlinkers, findLakes, findGliders, findEights } from './figures.js';
import { P, of } from './parts.js';
import { grass, bush, pine, leafy, reeds, water, G1, G2, G3, FALL, PINE } from './nature.js';
import { tent, hut, house, mill, wheat, ROOF, WALL, ACCENT, LOGS, TENTS, MILL_CAPS } from './buildings.js';
import { horse } from './horse.js';
import { flowers, PINK, LILAC } from './garden.js';

// 0 empty, 1 grass, 2 bush, 3 tree, 4 tent, 5 hut, 6 house with smoke,
// 7 lake shore (living cells), 8 water (empty cells inside a lake),
// 9 windmill (center of a blinker), 10 wheat (its ends), 11 horse (every cell of a glider),
// 12 pink and 13 lilac flowers (the two halves of a figure eight)
const TENT = 4, HUT = 5, HOUSE = 6, SHORE = 7, WATER = 8, MILL = 9, WHEAT = 10, HORSE = 11, FLOWERS = 12;
const isBuilding = stage => stage >= TENT && stage <= HOUSE;
export const isWater = stage => stage === WATER;

// a dead cell keeps the tile color it had in life and slowly returns to the usual green
const FADE = 12; // generations
export const traceLeft = died => Math.max(0, 1 - died / FADE); // 1 fresh, 0 gone

// buildings share one seed, so they keep their color and direction while growing
export const seedStage = stage => isBuilding(stage) ? TENT : stage;
// how the model is turned on its tile
export function turn(stage, r) {
  if (isWater(stage)) return 0;
  if (stage === TENT || stage === MILL) return (Math.floor(r() * 4) + .5) * Math.PI / 2; // diagonally, to show both the front and the side
  if (isBuilding(stage) || stage === WHEAT) return Math.floor(r() * 4) * Math.PI / 2; // along the grid
  return r() * 6.28;
}

const nature = age => !age ? 0 : age < 3 ? 1 : age < 8 ? 2 : 3;

// the stage of every cell. Living cells are nature; figures that have stood long enough get their own look
export function stages(field) {
  const out = Uint8Array.from(field.age, nature);
  const youngest = cells => Math.min(...cells.map(i => field.age[i])); // decides for the whole figure, so it grows together
  for (const { cells } of findBlocks(field)) {
    const age = youngest(cells);
    if (age >= 12) for (const i of cells) out[i] = age < 16 ? TENT : age < 24 ? HUT : HOUSE;
  }
  for (const { cells: [, center] } of findBlinkers(field)) {
    if (field.age[center] < 8) continue; // the ends are newborn every time, only the center gets old
    out[center] = MILL;
    for (const i of [center - 1, center + 1, center - N, center + N]) if (field.age[i]) out[i] = WHEAT;
  }
  for (const { cells, hollow } of findLakes(field)) {
    if (youngest(cells) < 8) continue;
    for (const i of cells) out[i] = SHORE;
    for (const i of hollow) out[i] = WATER;
  }
  for (const { cells } of findGliders(field)) for (const i of cells) out[i] = HORSE;
  for (const halves of findEights(field)) halves.forEach((cells, half) => { for (const i of cells) out[i] = FLOWERS + half; });
  return out;
}

export const ISLAND = {
  soil: ['#b98a5b', '#ad7f53', '#c09466'],
  rock: ['#93806f', '#9d8a78', '#877466'],
  rim: ['#9db262', '#a6b968', '#93a95d'],
  // by stage: tile shades
  tile: [
    ['#b3c46c', '#bcca75', '#adbf67', '#c0cb79'],
    ['#93b757'], ['#7fa84f'], ['#6b9a4c'],
    ['#cbb98a'], ['#d3bd90'], ['#d9c49b'],
    ['#9dbd8f', '#94b588'], ['#5fb0c0'],
    ['#d3bd90'], ['#dcc06a'], ['#dcc083', '#d6b97b'],
    ['#dba9ad', '#d8a0a8'], ['#bba6cf', '#b39cca'],
  ],
  lift: [0, .06, .12, .18, .04, .08, .14, .08, -.1, .1, .05, .03, .04, .04], // by stage: how much the tile rises
  tall: [0, .4, .5, 1.5, .5, .65, 1.1, .65, 0, 1.5, .5, 1.05, .55, .55], // by stage: height of the model, for picking with the mouse
  size: { [HORSE]: .62 }, // by stage: scale of the model, 1 if not listed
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
    [MILL]: r => mill(of(r, MILL_CAPS)),
    [WHEAT]: r => wheat(r),
    [HORSE]: horse,
    [FLOWERS]: r => flowers(r, PINK),
    [FLOWERS + 1]: r => flowers(r, LILAC),
  },
  // what stands on the rim
  deco: r => {
    if (r() < .38) return leafy(r, .8 + r() * .4, r() < .25 ? FALL : G3);
    if (r() < .3) return pine(r, .9, PINE);
    if (r() < .3) return [P('cyl', 0, .18, 0, .24, .34, .24, '#e2ba5c'), P('cone', 0, .42, 0, .28, .2, .28, '#d3a548')]; // haystack
    return grass(r, 3, G1, .22);
  },
};
