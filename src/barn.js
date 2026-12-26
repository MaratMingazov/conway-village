// A barnyard: what a farm by a mill turns into, and that mill. Everything looks along +z, which is turned to the mill.
import { P, snow } from './parts.js';
import { grass, G1 } from './nature.js';
import { gabled, windowAt, house, mill } from './buildings.js';

const RED = '#b84a3b', RED_DARK = '#963a30', ROOF = '#6f625c', TRIM = '#fbf5e6', DARK = '#7c5a42', WOOD = '#a98461', STONE = '#a59c90';
const HAY = '#e8c05c', HAY_DARK = '#cf9f44', SACK = '#efe2c4';

const sack = (x, y, z, k = 1) => [P('ball', x, y + .1 * k, z, .1 * k, .13 * k, .1 * k, SACK), P('cone', x, y + .25 * k, z, .05 * k, .07 * k, .05 * k, '#d9c79f')];

// big red barn with white trim, crossed doors and hay in the loft
export function barn() {
  const w = .76, h = .44, d = .62, back = -.1, front = d / 2, rise = .4;
  const door = s => [
    P('box', s * .11, .23, front + .008, .21, .36, .02, TRIM), P('box', s * .11, .23, front + .014, .17, .32, .02, RED_DARK),
    ...[-1, 1].map(t => P('box', s * .11, .23, front + .022, .025, .35, .015, TRIM, { tilt: t * .48 })),
  ];
  return [
    ...[
      P('box', 0, .03, 0, w + .05, .06, d + .05, STONE), ...gabled(w, h, d, rise, RED, ROOF, .065),
      ...[-1, 1].flatMap(x => [-1, 1].map(z => P('box', x * w / 2, h / 2, z * front, .05, h, .05, TRIM))),
      ...door(-1), ...door(1), P('box', 0, h + .15, front + .008, .2, .2, .02, TRIM), P('box', 0, h + .15, front + .014, .15, .15, .02, '#5a3a2e'), P('ball', 0, h + .1, front + .01, .075, .05, .05, HAY),
      ...[-.15, .15].flatMap(z => [...windowAt(w / 2, .26, z, 1, 0), ...windowAt(-w / 2, .26, z, -1, 0)]), ...windowAt(0, .28, -front, 0, -1, .12),
    ].map(p => ({ ...p, z: p.z + back })),
    ...sack(.36, 0, .33), ...sack(-.36, 0, .36, .9),
  ];
}
export const millerHouse = () => house(.52, '#f4e8d0', RED, ROOF);

// a cart loaded with sacks
export function cart(r) {
  const wheel = (s, z) => [P('cyl', s * .25, .15, z, .15, .04, .15, DARK, { tilt: Math.PI / 2 }), P('cyl', s * .25, .15, z, .1, .05, .1, HAY_DARK, { tilt: Math.PI / 2 })];
  return [
    ...[-1, 1].flatMap(s => [...wheel(s, -.24), ...wheel(s, .1), P('box', s * .2, .28, -.07, .025, .12, .6, WOOD), P('box', s * .12, .17, .36, .025, .025, .3, DARK, { rx: .25 })]),
    P('box', 0, .22, -.07, .4, .04, .6, WOOD), ...[-.36, .22].map(z => P('box', 0, .28, z, .4, .12, .025, WOOD)),
    ...sack(-.09, .23, -.24), ...sack(.09, .23, -.2, .95), ...sack(-.08, .23, .02, .95), ...sack(.1, .23, .06), ...sack(0, .4, -.1, .9), ...grass(r, 5, G1, .2, .44),
  ];
}

// two haystacks and a pitchfork
export function haystacks(r) {
  const stack = (x, z, k) => [P('cyl', x, .16 * k, z, .3 * k, .32 * k, .3 * k, HAY), P('cone', x, .47 * k, z, .33 * k, .32 * k, .33 * k, HAY_DARK), P('box', x, .64 * k, z, .02, .16 * k, .02, DARK), snow('cone', x, .55 * k, z, .24 * k, .22 * k, .24 * k)];
  return [
    ...stack(-.12, -.12, 1.1), ...stack(.27, .2, .62),
    P('box', -.2, .27, .27, .022, .54, .022, DARK, { rx: -.3 }), ...[-.04, 0, .04].map(x => P('box', -.2 + x, .57, .18, .012, .12, .012, ROOF, { rx: -.3 })), P('box', -.2, .51, .2, .1, .014, .014, ROOF),
    ...grass(r, 5, [HAY, ...G1], .18, .44),
  ];
}

// a mill with sacks of flour at its door
export const flourMill = cap => [...mill(cap), ...sack(.21, 0, .42), ...sack(.34, 0, .27, .85), ...sack(-.25, 0, .37, .95)];
