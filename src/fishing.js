// A fishing village: what a farm by a lake turns into, and its pier. Everything looks along +z, which is turned to the water.
import { P, of, smoke } from './parts.js';
import { grass, G1, G2 } from './nature.js';
import { gabled, windowAt } from './buildings.js';

const BLUE = '#6f9db3', BLUE_DARK = '#5d889d', WHITE = '#f4ecd9', WHITE_DARK = '#dccfb4', TRIM = '#fbf5e6', RED = '#c4593f', TEAL = '#4f8f9d';
const STRAW = '#e3bd62', STRAW_DARK = '#c39a48', WOOD = '#a98461', DARK = '#7c5a42', STONE = '#a59c90', NET = '#5f8a86';
const BOATS = ['#d9604a', '#e9b045', '#4f8f9d'], FISH = ['#c9d6da', '#e0b59a', '#b4c7cf'];

// lines across a straw roof where one layer of straw covers the next, and its ridge
function thatch(w, h, d, rise, t) {
  const a = Math.atan2(rise, w / 2);
  const line = (side, down) => P('box', side * (Math.cos(a) * down + Math.sin(a) * t), h + rise - Math.sin(a) * down + Math.cos(a) * t, 0, .03, .022, d + .15, STRAW_DARK, { tilt: -side * a });
  return [...[-1, 1].flatMap(side => [.2, .34].map(down => line(side, down))), P('box', 0, h + rise + t + .02, 0, .15, .06, d + .19, STRAW_DARK)];
}

// wooden house with a straw roof; back: how far it stands from the middle of the tile
function plankHouse({ w, h, d, back, wall, seam, corner, door }) {
  const rise = .34, thick = .1, front = d / 2, chimney = h + rise;
  return [
    P('box', 0, .04, 0, w + .06, .08, d + .06, STONE), ...gabled(w, h, d, rise, wall, STRAW, thick), ...thatch(w, h, d, rise, thick),
    ...[.14, .22, .3].map(y => P('box', 0, y, 0, w + .012, .012, d + .012, seam)),
    ...[-1, 1].flatMap(x => [-1, 1].map(z => P('box', x * w / 2, h / 2, z * front, .05, h, .05, corner))),
    P('box', .15, .2, front + .008, .18, .29, .02, TRIM), P('box', .15, .19, front + .016, .13, .26, .02, door),
    ...windowAt(-.13, .25, front, 0, 1, .12), ...windowAt(0, h + .11, front, 0, 1, .08), ...windowAt(0, .25, -front, 0, -1), ...windowAt(w / 2, .25, 0, 1, 0), ...windowAt(-w / 2, .25, 0, -1, 0),
    P('box', -.18, chimney - .01, -.1, .1, .36, .1, STONE), ...smoke(-.18, chimney + .2, -.1),
  ].map(p => ({ ...p, z: p.z + back }));
}
const barrel = (x, z) => [P('cyl', x, .08, z, .085, .16, .085, WOOD), P('cyl', x, .13, z, .09, .02, .09, DARK)];

// open boat with its bow to +z; x, y, z: middle of its bottom, k: size
const boat = (x, y, z, k, color) => [
  ...[-1, 1].flatMap(s => [P('box', s * .1, .07, -.07, .025, .12, .34, color, { tilt: -s * .3 }), P('box', s * .055, .08, .19, .025, .12, .23, color, { r: -s * .5 })]),
  P('box', 0, .07, -.23, .2, .12, .025, color), P('box', 0, .025, -.05, .17, .03, .36, DARK), P('box', 0, .025, .17, .08, .03, .14, DARK), P('box', 0, .1, -.05, .2, .02, .07, '#f0dcae'),
].map(p => ({ ...p, x: x + p.x * k, y: y + p.y * k, z: z + p.z * k, sx: p.sx * k, sy: p.sy * k, sz: p.sz * k }));

// blue house, fish dry on a line in front of it
export function fishingHouse(r) {
  const line = .37, high = .36;
  const fish = [-.24, -.12, 0].flatMap(x => [P('gem', x, high - .09, line, .028, .07, .018, of(r, FISH)), P('box', x, high - .165, line, .045, .025, .012, of(r, FISH))]);
  return [
    ...plankHouse({ w: .64, h: .4, d: .5, back: -.14, wall: BLUE, seam: BLUE_DARK, corner: TRIM, door: RED }),
    ...[-.33, .09].map(x => P('box', x, high / 2, line, .03, high, .03, DARK)), P('box', -.12, high, line, .48, .02, .02, DARK), ...fish, ...barrel(.34, .3),
  ];
}
// white house of a neighbour
export const fishingCottage = r => [
  ...plankHouse({ w: .6, h: .36, d: .5, back: -.06, wall: WHITE, seam: WHITE_DARK, corner: TEAL, door: TEAL }),
  ...barrel(-.3, .32), ...grass(r, 4, G1, .2, .42),
];

// a sailing boat ashore, on two beams
export function sailingBoat(r) {
  const color = of(r, BOATS), z = -.03, mast = .06, swing = .8; // swing: how far the sail is turned aside, so that it shows from any side
  const sail = (y, w, h, c) => P('gable', -Math.sin(swing) * .2, y, mast - Math.cos(swing) * .2, w, h, .015, c, { r: swing - Math.PI / 2 });
  return [
    ...[-.2, .16].map(dz => P('box', 0, .03, z + dz, .5, .06, .07, DARK)), ...boat(0, .06, z, 1.55, color),
    P('cyl', 0, .62, mast, .02, 1.05, .02, DARK), P('box', -Math.sin(swing) * .2, .34, mast - Math.cos(swing) * .2, .025, .025, .42, DARK, { r: swing }),
    sail(.37, .38, .68, '#fff6e2'), sail(.8, .141, .252, color),
    ...grass(r, 5, G1, .2, .44),
  ];
}

// a net with floats hung up to dry, a barrel and a box of fish
export function nets(r) {
  const z = -.16, high = .56, sag = x => high - .05 - .06 * Math.cos(x / .4 * 1.57);
  const xs = Array.from({ length: 9 }, (_, i) => (i - 4) * .09);
  return [
    ...[-.42, .42].map(x => P('box', x, .32, z, .045, .64, .045, DARK)), P('box', 0, high + .02, z, .9, .035, .035, DARK),
    ...xs.map(x => P('box', x, (sag(x) + .12) / 2 + .03, z + .02, .012, sag(x) - .06, .012, NET)), ...[.14, .23, .32, .41].map(y => P('box', 0, y, z + .02, .76, .012, .012, NET)),
    ...[-.36, -.18, 0, .18, .36].map(x => P('ball', x, .1, z + .03, .035, .035, .035, '#e58a4a')),
    ...barrel(.3, .22), P('box', -.16, .07, .24, .36, .14, .24, WOOD), P('box', -.16, .142, .24, .3, .01, .18, DARK),
    ...[-.09, 0, .09].map(dx => P('gem', -.16 + dx, .165, .24, .03, .025, .085, of(r, FISH), { r: r() * .5 })), ...grass(r, 4, G1, .2, .42),
  ];
}

// planks on posts that reach from the shore over the water, a boat pulled ashore, a lantern for the night
export function pier(r) {
  const deck = .12, planks = 9, from = -.3, to = .96, step = (to - from) / planks, x = -.14, color = of(r, BOATS);
  return [
    ...Array.from({ length: planks }, (_, i) => P('box', x + (r() - .5) * .02, deck, from + (i + .5) * step, .36, .03, step * .86, i % 2 ? WOOD : '#b8936e', { r: (r() - .5) * .05 })),
    ...[.5, .92].flatMap(z => [-1, 1].map(s => P('cyl', x + s * .17, deck - .08, z, .03, .36, .03, DARK))),
    P('cyl', x - .17, deck + .17, .92, .02, .34, .02, DARK), P('box', x - .17, deck + .36, .92, .065, .08, .065, '#ffd98a', { glow: 1 }), P('cone', x - .17, deck + .425, .92, .065, .05, .065, DARK),
    ...boat(.29, .03, .02, 1, color),
    ...grass(r, 5, G2, .36, .1).map(p => ({ ...p, x: p.x - .4, z: p.z * 3 })),
  ];
}
