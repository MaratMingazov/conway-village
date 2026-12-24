// Flower garden for the figure eight. In the evening the flowers close and their buds light up like lanterns,
// fireflies come out. Parts marked with day or night are only there at that time.
import { P, of } from './parts.js';
import { grass, G1 } from './nature.js';

export const PINK = { petals: ['#ee7f9f', '#f6a9bd', '#e2607f', '#fbe3e6'], light: '#ffb7a0' };
export const LILAC = { petals: ['#a67fdc', '#c6a8ee', '#8b68cc', '#efe6fa'], light: '#d9bcff' };
const STALK = '#6f9d50', HEART = '#f6cf5c', WARM = '#ffe09a', FIREFLY = '#f4ff9c';

function flower(r, x, z, size, { petals, light }) {
  const color = of(r, petals), h = (.3 + r() * .14) * size, turn = r() * 6.28, sway = { sway: .07 };
  return [
    P('cyl', x, h / 2, z, .016, h, .016, STALK, sway),
    P('gem', x + Math.cos(turn) * .06, h * .35, z + Math.sin(turn) * .06, .07 * size, .02, .035 * size, STALK, { ...sway, r: -turn }),
    ...Array.from({ length: 6 }, (_, i) => {
      const a = turn + i * Math.PI / 3, q = .095 * size;
      return P('ball', x + Math.cos(a) * q, h, z + Math.sin(a) * q, .085 * size, .028 * size, .055 * size, color, { ...sway, r: -a, day: 1 });
    }),
    P('ball', x, h + .02 * size, z, .055 * size, .04 * size, .055 * size, HEART, { ...sway, day: 1 }),
    // the lantern: a glowing bud in a small green cup
    P('ball', x, h + .06 * size, z, .075 * size, .105 * size, .075 * size, r() < .5 ? WARM : light, { ...sway, night: 1, glow: 1 }),
    P('cone', x, h - .02 * size, z, .06 * size, .07 * size, .06 * size, STALK, { ...sway, night: 1, tilt: Math.PI }),
  ];
}

export const flowers = (r, colors) => [
  ...flower(r, (r() - .5) * .2, (r() - .5) * .2, 1.35, colors),
  ...[0, 1, 2].flatMap(i => { const a = i * 2.1 + r(); return flower(r, Math.cos(a) * .31, Math.sin(a) * .31, .75 + r() * .3, colors); }),
  ...grass(r, 4, G1, .2),
  ...(r() < .6 ? [P('gem', 0, .75 + r() * .35, 0, .042, .042, .042, FIREFLY, { anim: 'firefly', p: r() * 6.28, night: 1, glow: 1 })] : []),
];
