// Tractor driving along +z, about two tiles long at full size. Not used: horses took its place.
import { P, smoke } from './parts.js';

const RED = '#cf4a38', DARK = '#4a4442';
const both = f => [-1, 1].flatMap(f);
const wheel = (x, y, z, q) => [
  P('wheel', x, y, z, .2, q, q, '#3f3a38', { anim: 'wheel' }),
  P('wheel', x * 1.04, y, z, .2, q * .5, q * .5, '#f0c25a', { anim: 'wheel' }),
];

export const TRACTOR = [
  // hood, grille and headlights
  P('rbox', 0, .66, .5, .56, .46, .98, RED), P('box', 0, .68, 1.0, .4, .3, .03, DARK),
  ...both(s => P('gem', s * .19, .74, 1.02, .07, .07, .05, '#ffe9a8', { glow: 1 })),
  // cab
  P('rbox', 0, .66, -.32, .78, .5, .76, '#c24434'), P('box', 0, 1.14, -.32, .62, .52, .6, '#a9d3dc'), P('rbox', 0, 1.45, -.32, .82, .13, .82, RED),
  // exhaust
  P('cyl', .17, 1.12, .62, .045, .55, .045, DARK), ...smoke(.17, 1.4, .62, .13),
  ...both(s => [...wheel(s * .5, .46, -.4, .46), ...wheel(s * .4, .28, .74, .28)]),
  // plough
  P('box', 0, .42, -.98, 1.5, .09, .1, '#6f7f86'), ...[-.6, -.3, 0, .3, .6].map(x => P('tent', x, .2, -1.05, .1, .4, .1, '#8d9ba1')),
];
