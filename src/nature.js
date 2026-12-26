// Models of plants and water. r is a seeded random generator, S is the size of a tree.
import { P, of, snow } from './parts.js';

export const G1 = ['#7fb04c', '#92bd55', '#6fa14a'];
export const G2 = ['#86ab4f', '#76a04e', '#98b558'];
export const G3 = ['#5f8f4e', '#6f9d50', '#4f8053', '#7ba656'];
export const FALL = ['#e2a044', '#d98245', '#e8b957', '#cf6f4a'];
export const PINE = ['#4c7a58', '#5a8658', '#416e55'];

const times = (n, f) => Array.from({ length: n }, (_, i) => f(i));

export const grass = (r, n, colors, height = .34, spread = .36) => times(n, () => {
  const h = height * (.7 + r() * .6);
  return P('blade', (r() - .5) * 2 * spread, h / 2, (r() - .5) * 2 * spread, .07, h, .07, of(r, colors), { sway: .16, kind: 'grass' });
});

export const bush = (r, colors) => times(3, i => {
  const q = .21 + r() * .1, a = i * 2.1 + r();
  return P('ball', Math.cos(a) * .19, q * .75, Math.sin(a) * .19, q, q * .92, q, of(r, colors), { r: a, sway: .03, kind: 'bush' });
});

export function pine(r, S, colors) {
  const color = of(r, colors);
  return [
    P('cyl', 0, .25 * S, 0, .1 * S, .5 * S, .1 * S, '#7c5a42'),
    ...times(3, i => P('cone', 0, (.75 + i * .42) * S, 0, (.5 - i * .12) * S, .7 * S, (.5 - i * .12) * S, color, { sway: .03, r: i })),
    ...times(3, i => { const R = .5 - i * .12; return snow('cone', 0, (.93 + i * .42) * S, 0, R * .62 * S, .4 * S, R * .62 * S, { sway: .03, r: i }); }),
  ];
}

export function leafy(r, S, colors) {
  const color = of(r, colors);
  return [
    P('cyl', 0, .3 * S, 0, .09 * S, .7 * S, .09 * S, '#8a6548'),
    P('ball', 0, 1.02 * S, 0, .48 * S, .54 * S, .48 * S, color, { sway: .03, r: r() * 6, kind: 'leaves' }),
    P('ball', .2 * S, 1.32 * S, .1 * S, .3 * S, .3 * S, .3 * S, color, { sway: .03, kind: 'leaves' }),
    snow('ball', -.04 * S, 1.16 * S, 0, .42 * S, .45 * S, .42 * S, { sway: .03 }), snow('ball', .2 * S, 1.39 * S, .1 * S, .27 * S, .27 * S, .27 * S, { sway: .03 }),
  ];
}

// reeds, cattails and a stone for a lake shore
export const reeds = r => [
  ...grass(r, 10, G2, .42, .4),
  ...times(4, () => {
    const x = (r() - .5) * .7, z = (r() - .5) * .7, h = .5 + r() * .2;
    return [P('cyl', x, h / 2, z, .013, h, .013, '#7f9a4a', { sway: .06, kind: 'grass' }), P('cyl', x, h, z, .036, .15, .036, '#7a5236', { sway: .06 })];
  }).flat(),
  P('gem', (r() - .5) * .6, .04, (r() - .5) * .6, .1, .07, .08, '#b3a998'),
];

// flat water surface with glints; full width, so neighbouring tiles join into one lake
export const water = r => [
  P('box', 0, .01, 0, 1.01, .02, 1.01, '#62b4c4', { water: 1, noShadow: 1, kind: 'water' }),
  ...times(3, () => P('box', (r() - .5) * .6, .024, (r() - .5) * .8, .1 + r() * .14, .008, .022, '#d9f3ef', { anim: 'glint', p: r() * 6.28, noShadow: 1 })),
];
