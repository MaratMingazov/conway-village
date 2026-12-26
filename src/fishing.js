// A fishing house by a lake and its pier. Both look along +z, which is turned to the water.
import { P, of, smoke } from './parts.js';
import { grass, G2 } from './nature.js';
import { gabled, windowAt } from './buildings.js';

const PLANKS = '#6f9db3', TRIM = '#fbf5e6', STRAW = '#e3bd62', STRAW_DARK = '#c39a48', WOOD = '#a98461', DARK = '#7c5a42', STONE = '#a59c90';
const BOATS = ['#d9604a', '#e9b045', '#4f8f9d'], FISH = ['#c9d6da', '#e0b59a', '#b4c7cf'];

// lines across a straw roof where one layer of straw covers the next, and its ridge
function thatch(w, h, d, rise, t) {
  const a = Math.atan2(rise, w / 2);
  const line = (side, down) => P('box', side * (Math.cos(a) * down + Math.sin(a) * t), h + rise - Math.sin(a) * down + Math.cos(a) * t, 0, .03, .022, d + .15, STRAW_DARK, { tilt: -side * a });
  return [...[-1, 1].flatMap(side => [.2, .34].map(down => line(side, down))), P('box', 0, h + rise + t + .02, 0, .15, .06, d + .19, STRAW_DARK)];
}

// blue wooden house with white corners and a straw roof; fish dry on a line in front of it
export function fishingHouse(r) {
  const w = .64, h = .4, d = .5, back = -.14, front = back + d / 2, rise = .34, thick = .1, chimney = h + rise;
  const shifted = parts => parts.map(p => ({ ...p, z: p.z + back }));
  const seams = [.14, .22, .3].map(y => P('box', 0, y, back, w + .012, .012, d + .012, '#5d889d'));
  const corners = [-1, 1].flatMap(x => [-1, 1].map(z => P('box', x * w / 2, h / 2, back + z * d / 2, .05, h, .05, TRIM)));
  const line = .37, high = .36;
  const fish = [-.24, -.12, 0].map(x => [
    P('gem', x, high - .09, line, .028, .07, .018, of(r, FISH)), P('box', x, high - .165, line, .045, .025, .012, of(r, FISH)),
  ]).flat();
  return [
    P('box', 0, .04, back, w + .06, .08, d + .06, STONE), ...shifted([...gabled(w, h, d, rise, PLANKS, STRAW, thick), ...thatch(w, h, d, rise, thick)]), ...seams, ...corners,
    P('box', .15, .2, front + .008, .18, .29, .02, TRIM), P('box', .15, .19, front + .016, .13, .26, .02, '#c4593f'),
    ...shifted([...windowAt(-.13, .25, d / 2, 0, 1, .12), ...windowAt(0, h + .11, d / 2, 0, 1, .08), ...windowAt(0, .25, -d / 2, 0, -1), ...windowAt(w / 2, .25, 0, 1, 0), ...windowAt(-w / 2, .25, 0, -1, 0)]),
    P('box', -.18, chimney - .01, back - .1, .1, .36, .1, STONE), ...smoke(-.18, chimney + .2, back - .1),
    ...[-.33, .09].map(x => P('box', x, high / 2, line, .03, high, .03, DARK)), P('box', -.12, high, line, .48, .02, .02, DARK), ...fish,
    P('cyl', .34, .08, .3, .085, .16, .085, WOOD), P('cyl', .34, .13, .3, .09, .02, .09, DARK),
  ];
}

// planks on posts that reach from the shore over the water, a boat pulled ashore, a lantern for the night
export function pier(r) {
  const deck = .12, planks = 9, from = -.3, to = .96, step = (to - from) / planks;
  const x = -.14, boat = .29, color = of(r, BOATS);
  // sides of the boat: a straight one and one that closes to the bow
  const side = s => [P('box', boat + s * .1, .1, -.05, .025, .12, .34, color, { tilt: -s * .3 }), P('box', boat + s * .055, .11, .21, .025, .12, .23, color, { r: -s * .5 })];
  return [
    ...Array.from({ length: planks }, (_, i) => P('box', x + (r() - .5) * .02, deck, from + (i + .5) * step, .36, .03, step * .86, i % 2 ? WOOD : '#b8936e', { r: (r() - .5) * .05 })),
    ...[.5, .92].flatMap(z => [-1, 1].map(s => P('cyl', x + s * .17, deck - .08, z, .03, .36, .03, DARK))),
    P('cyl', x - .17, deck + .17, .92, .02, .34, .02, DARK), P('box', x - .17, deck + .36, .92, .065, .08, .065, '#ffd98a', { glow: 1 }), P('cone', x - .17, deck + .425, .92, .065, .05, .065, DARK),
    ...side(-1), ...side(1), P('box', boat, .055, -.03, .17, .03, .36, DARK), P('box', boat, .055, .19, .08, .03, .14, DARK), P('box', boat, .13, -.03, .2, .02, .07, '#f0dcae'),
    P('box', boat, .1, -.21, .2, .12, .025, color),
    ...grass(r, 5, G2, .36, .1).map(p => ({ ...p, x: p.x - .4, z: p.z * 3 })),
  ];
}
