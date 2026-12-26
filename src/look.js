// What a cell looks like. Reads the field, never changes it.
import { N } from './life.js';
import { findBlocks, findBlinkers, findLakes, findGliders, findSpaceships, findEights } from './figures.js';
import { P, of } from './parts.js';
import { seedOf } from './random.js';
import { grass, bush, pine, leafy, reeds, water, G1, G2, G3, FALL, PINE } from './nature.js';
import { tent, hut, house, brokenHouse, rubble, mill, wheat, ROOF, WALL, ACCENT, LOGS, TENTS, MILL_CAPS } from './buildings.js';
import { fishingHouse, pier } from './fishing.js';
import { horse } from './horse.js';
import { sheep } from './sheep.js';
import { flowers, PINK, LILAC } from './garden.js';

// how a model is turned on its tile
const anyWay = r => r() * 6.28;
const alongGrid = r => Math.floor(r() * 4) * Math.PI / 2;
const diagonally = r => (Math.floor(r() * 4) + .5) * Math.PI / 2; // shows both the front and the side
const straight = () => 0;

// Everything a cell can look like:
// tile: shades of the tile, lift: how much it rises,
// make: what stands on it (only living cells have anything, except for the flat water), turn: how that is turned, any way if not given,
// tall: height of the model, for picking with the mouse, size: its scale, 1 if not given,
// seed: starts the random numbers of the model. Buildings share one, so they keep their color and direction while growing
const LOOKS = {
  empty: { tile: ['#b3c46c', '#bcca75', '#adbf67', '#c0cb79'], lift: 0 },
  // any living cell, by age
  grass: { tile: ['#93b757'], lift: .06, tall: .4, seed: 2, make: r => grass(r, 11, G1, .42) },
  bush: { tile: ['#7fa84f'], lift: .12, tall: .5, seed: 3, make: r => [...bush(r, G2), ...grass(r, 3, G1, .3)] },
  tree: { tile: ['#6b9a4c'], lift: .18, tall: 1.5, seed: 4,
    make: r => { const S = .95 + r() * .4; return r() < .45 ? pine(r, S, G3) : leafy(r, S, r() < .4 ? FALL : G3); } },
  // block. The roof is picked first, so a hut keeps its color when it grows into a house
  tent: { tile: ['#cbb98a'], lift: .04, tall: .5, seed: 5, turn: diagonally, make: r => tent(...of(r, TENTS)) },
  hut: { tile: ['#d3bd90'], lift: .08, tall: .65, seed: 5, turn: alongGrid,
    make: r => { const roof = of(r, ROOF); return hut(of(r, LOGS), roof); } },
  house: { tile: ['#d9c49b'], lift: .14, tall: 1.1, seed: 5, turn: alongGrid,
    make: r => { const roof = of(r, ROOF); return house(.5 + r() * .16, of(r, WALL), roof, of(r, ACCENT)); } },
  // a house that broke: cells of it that are still alive, and those that live around them
  brokenHouse: { tile: ['#cdb98f'], lift: .06, tall: .7, seed: 5, turn: alongGrid,
    make: r => { const roof = of(r, ROOF); r(); return brokenHouse(r, of(r, WALL), roof); } }, // same colors as the house had
  rubble: { tile: ['#cbbd8c'], lift: .03, tall: .3, seed: 17, make: rubble },
  // pond and beehive: living cells are the shore, empty cells inside are the water
  shore: { tile: ['#9dbd8f', '#94b588'], lift: .08, tall: .65, seed: 8, make: r => r() < .25 ? leafy(r, .8, G3) : reeds(r) },
  water: { tile: ['#5fb0c0'], lift: -.1, tall: 0, seed: 9, turn: straight, make: r => water(r) },
  // a house near a lake, and the shore in front of it
  fishingHouse: { tile: ['#d3c39a'], lift: .14, tall: 1, seed: 16, make: fishingHouse },
  pier: { tile: ['#b9b58a'], lift: .08, tall: .5, seed: 18, make: pier },
  // blinker: its center and its ends
  mill: { tile: ['#d3bd90'], lift: .1, tall: 1.5, seed: 10, turn: diagonally, make: r => mill(of(r, MILL_CAPS)) },
  wheat: { tile: ['#dcc06a'], lift: .05, tall: .5, seed: 11, turn: alongGrid, make: r => wheat(r) },
  // glider
  horse: { tile: ['#dcc083', '#d6b97b'], lift: .03, tall: 1.05, size: .62, seed: 12, make: horse },
  // lightweight spaceship
  sheep: { tile: ['#a3bd62', '#9cb75d'], lift: .04, tall: .8, size: .62, seed: 15, make: sheep },
  // the two halves of a figure eight
  pink: { tile: ['#dba9ad', '#d8a0a8'], lift: .04, tall: .55, seed: 13, make: r => flowers(r, PINK) },
  lilac: { tile: ['#bba6cf', '#b39cca'], lift: .04, tall: .55, seed: 14, make: r => flowers(r, LILAC) },
};
export const isWater = look => look === LOOKS.water, isTree = look => look === LOOKS.tree;

// a dead cell keeps the tile color it had in life and slowly returns to the usual green
const FADE = 12; // generations
export const traceLeft = died => Math.max(0, 1 - died / FADE); // 1 fresh, 0 gone

const nature = age => !age ? LOOKS.empty : age < 3 ? LOOKS.grass : age < 8 ? LOOKS.bush : LOOKS.tree;

const HOMES = [LOOKS.tent, LOOKS.hut, LOOKS.house]; // from the youngest to the oldest
const homeByAge = age => age < 12 ? -1 : age < 16 ? 0 : age < 24 ? 1 : 2;

const NEAR = 2; // tiles from a house to the shore, so one empty tile between them
const column = i => i % N, row = i => i / N | 0;
// the closest pair [one, other] of two groups of cells
function closest(ones, others) {
  const far = ([a, b]) => Math.hypot(column(a) - column(b), row(a) - row(b));
  return ones.flatMap(a => others.map(b => [a, b])).reduce((best, pair) => far(pair) < far(best) ? pair : best);
}
const isNear = ([a, b]) => Math.max(Math.abs(column(a) - column(b)), Math.abs(row(a) - row(b))) <= NEAR;
// how to turn a model on cell a to look at cell b, along the grid
function towards(a, b) {
  const dx = column(b) - column(a), dy = row(b) - row(a);
  return Math.abs(dx) > Math.abs(dy) ? Math.atan2(dx, 0) : Math.atan2(0, dy);
}

// The look of every cell in a new generation, layer over layer: nature, ruins, houses, other figures that have stood long enough,
// and what neighbours make of each other.
// ruins: remembers the houses, see ruins.js
// heading: which way the cells that run or look at something are facing, by index of the cell
export function lookAt(field, ruins) {
  const looks = [], heading = new Map();
  const youngest = cells => Math.min(...cells.map(i => field.age[i])); // decides for the whole figure, so it grows together
  const paint = (cells, look) => { for (const i of cells) looks[i] = look; };

  const homes = new Map(), farms = [], lakes = [];
  for (const { cells } of findBlocks(field)) {
    // a house that lost a cell and got it back is still a house
    const before = Math.min(...cells.map(i => HOMES.indexOf(ruins.homeAt(i))));
    const look = HOMES[Math.max(before, homeByAge(youngest(cells)))];
    if (look) for (const i of cells) homes.set(i, look);
    if (look === LOOKS.house) farms.push(cells);
  }
  ruins.step(homes);

  field.age.forEach((living, i) => {
    const cell = living ? ruins.at(i, living) : { age: 0 };
    looks[i] = !cell.ruins ? nature(cell.age) : cell.home && cell.home !== LOOKS.tent ? LOOKS.brokenHouse : LOOKS.rubble;
  });
  for (const [i, look] of homes) looks[i] = look;
  for (const { cells } of findBlinkers(field)) {
    const [end, center, otherEnd] = cells;
    if (field.age[center] < 8) continue; // the ends are newborn every time, only the center gets old
    paint([center], LOOKS.mill);
    paint([end, otherEnd], LOOKS.wheat);
  }
  for (const { cells, hollow } of findLakes(field)) {
    if (youngest(cells) < 8) continue;
    paint(cells, LOOKS.shore);
    paint(hollow, LOOKS.water);
    lakes.push({ cells, hollow });
  }
  for (const { cells, dx, dy } of findGliders(field)) {
    paint(cells, LOOKS.horse);
    for (const i of cells) heading.set(i, Math.atan2(dx, dy));
  }
  for (const { cells, dx, dy } of findSpaceships(field)) {
    paint(cells, LOOKS.sheep);
    for (const i of cells) heading.set(i, Math.atan2(dx, dy));
  }
  for (const [one, other] of findEights(field)) {
    paint(one, LOOKS.pink);
    paint(other, LOOKS.lilac);
  }
  // in every farm the house closest to a lake belongs to a fisherman
  for (const farm of farms) {
    const near = lakes.map(({ cells, hollow }) => ({ pair: closest(farm, cells), hollow })).find(({ pair }) => isNear(pair));
    if (!near) continue;
    const [home, shore] = near.pair;
    paint([home], LOOKS.fishingHouse);
    paint([shore], LOOKS.pier);
    heading.set(home, towards(home, shore));
    heading.set(shore, towards(...closest([shore], near.hollow)));
  }
  return { looks, heading, field };
}

// The look after the player's clicks. Time stands still, so only the clicked cells differ from the generation before them.
// last: what lookAt returned for that generation
export function lookAfterClicks(last, field) {
  const looks = last.looks.map((look, i) => !last.field.age[i] === !field.age[i] ? look : nature(field.age[i]));
  return { looks, heading: last.heading };
}

// the model of a look for the tile x, y: always the same one for the same tile
export function modelOf({ seed, turn = anyWay, make, size = 1 }, x, y) {
  const r = seedOf(x, y, seed), rot = turn(r);
  return { parts: make(r), rot, size, r };
}

export const ISLAND = {
  soil: ['#b98a5b', '#ad7f53', '#c09466'],
  rock: ['#93806f', '#9d8a78', '#877466'],
  rim: ['#9db262', '#a6b968', '#93a95d'],
  // what stands on the rim
  deco: r => {
    if (r() < .38) return leafy(r, .8 + r() * .4, r() < .25 ? FALL : G3);
    if (r() < .3) return pine(r, .9, PINE);
    if (r() < .3) return [P('cyl', 0, .18, 0, .24, .34, .24, '#e2ba5c'), P('cone', 0, .42, 0, .28, .2, .28, '#d3a548')]; // haystack
    return grass(r, 3, G1, .22);
  },
};
