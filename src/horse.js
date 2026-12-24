// Galloping horse, looks along +z, about two tiles long at full size.
import { P, of } from './parts.js';

const COATS = [ // coat, mane and tail, lower legs
  ['#a8643a', '#5b3423', '#8a4f2e'], ['#7f4b31', '#2f2624', '#3a2c28'], ['#e6dfd2', '#b5aa9b', '#cfc6b8'],
  ['#d9a857', '#f4e8cc', '#f0e3c6'], ['#554845', '#2c2727', '#3b3231'],
];
const HOOF = '#3a3230', DUST = '#e6cf9a';
const TEMPO = 7.5; // speed of the gallop, radians per second

// A joint bends everything below it around the point y, z. Joints go from the nearest to the part up to the body.
const joint = (y, z, bend) => ({ y, z, bend });

function leg(x, z, thick, phase, coat, low) {
  const hip = joint(.92, z, t => .62 * Math.sin(t + phase));
  const knee = joint(.5, z, t => 1.25 * Math.max(0, -Math.cos(t + phase))); // folds while the leg swings forward
  return [
    P('cyl', x, .72, z, thick, .5, thick * 1.35, coat, { joints: [hip], rx: Math.PI }), // upside down: narrow at the knee
    P('cyl', x, .3, z, .054, .44, .06, low, { joints: [knee, hip] }),
    P('cyl', x, .05, z + .015, .066, .1, .075, HOOF, { joints: [knee, hip] }),
  ];
}

export function horse(r) {
  const [coat, mane, low] = of(r, COATS), start = r() * 6.28;
  const nod = joint(1.1, .4, t => .1 * Math.sin(t + 2.2)), wave = joint(1.12, -.55, t => .2 * Math.sin(t + 1));
  const neck = { joints: [nod] };
  const body = [
    P('ball', 0, .97, 0, .2, .23, .5, coat), P('ball', 0, .99, .3, .2, .25, .25, coat), P('ball', 0, 1.02, -.32, .22, .25, .28, coat),
    P('cyl', 0, 1.29, .56, .105, .58, .15, coat, { ...neck, rx: .6 }),
    P('rbox', 0, 1.51, .86, .16, .19, .42, coat, { ...neck, rx: .55 }),
    P('rbox', 0, 1.42, 1.02, .14, .15, .15, low, { ...neck, rx: .55 }),
    ...[-1, 1].map(s => P('cone', s * .055, 1.67, .72, .035, .13, .035, coat, neck)),
    P('box', 0, 1.38, .46, .055, .56, .13, mane, { ...neck, rx: .6 }),
    P('box', 0, 1.63, .8, .06, .07, .16, mane, { ...neck, rx: .55 }),
    P('ball', 0, 1.04, -.76, .07, .09, .29, mane, { joints: [wave], rx: -.4 }),
    ...leg(-.11, .34, .075, 0, coat, low), ...leg(.11, .34, .075, .8, coat, low),
    ...leg(-.12, -.36, .095, 2.9, coat, low), ...leg(.12, -.36, .095, 3.6, coat, low),
  ];
  const rock = joint(.95, 0, t => .09 * Math.sin(t + .6)); // the whole horse rocks back and forth
  for (const p of body) Object.assign(p, { anim: 'gallop', start, tempo: TEMPO, joints: [...(p.joints || []), rock] });
  const dust = [0, .33, .66].map(q => P('ball', (q - .33) * .5, .08, -.45, .085, .065, .085, DUST, { anim: 'dust', p: q + start, noShadow: 1 }));
  return [...body, ...dust];
}
