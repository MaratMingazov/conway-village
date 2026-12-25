// Combine harvester driving along +z, about two tiles long at full size (.52 fits one tile). Not used yet:
// it was tried for the lightweight spaceship, with golden tiles '#e3bd4f' and '#dfb748' that leave a harvested trail.
import { P, joint } from './parts.js';

const RED = '#cf4a38', DARK_RED = '#b23d2e', DARK = '#4a4442', CREAM = '#f3e6c8', GLASS = '#a9d3dc', GRAIN = '#eac65a';
const TEMPO = 4; // speed of the wheels and the reel, radians per second
const both = f => [-1, 1].flatMap(f);

function wheel(x, y, z, size, wide) {
  const roll = { joints: [joint(y, z, t => t)] };
  return [
    P('cyl', x, y, z, size, wide, size, DARK, { ...roll, tilt: Math.PI / 2 }),
    P('box', x * 1.05, y, z, wide, size * 1.1, size * .3, GRAIN, roll), P('box', x * 1.05, y, z, wide, size * .3, size * 1.1, GRAIN, roll),
  ];
}

// the reel turns in front and pulls the wheat in
const REEL = { y: .42, z: 1.12, size: .27 };
const bars = [0, 1, 2, 3, 4].map(n => {
  const a = n / 5 * Math.PI * 2;
  return P('box', 0, REEL.y + REEL.size * Math.cos(a), REEL.z + REEL.size * Math.sin(a), 1.36, .05, .1, CREAM, { rx: a, joints: [joint(REEL.y, REEL.z, t => t)] });
});

export function combine(r) {
  const start = r() * 6.28;
  const body = [
    P('rbox', 0, .82, -.3, .74, .62, 1.25, RED), P('box', 0, .5, -.2, .6, .2, 1.1, DARK_RED),
    // grain tank, full
    P('rbox', 0, 1.2, -.42, .7, .2, .74, DARK_RED), P('ball', 0, 1.27, -.42, .29, .15, .32, GRAIN),
    // cab
    P('box', 0, 1.18, .28, .58, .5, .44, GLASS), P('rbox', 0, 1.47, .28, .7, .1, .58, CREAM),
    // header: the feeder, the back wall and the side walls
    P('box', 0, .45, .62, .36, .26, .5, DARK_RED), P('box', 0, .33, .86, 1.5, .34, .1, RED), P('box', 0, .15, 1.08, 1.5, .06, .5, DARK),
    ...both(s => [P('box', s * .74, .32, 1.1, .05, .32, .55, RED)]),
    ...bars,
    ...both(s => [...wheel(s * .46, .36, .22, .36, .22), ...wheel(s * .42, .25, -.72, .25, .18)]),
  ];
  for (const p of body) Object.assign(p, { anim: 'joints', start, tempo: TEMPO, bob: .008, joints: p.joints || [] });
  const chaff = [0, .33, .66].map(q => P('ball', (q - .33) * .6, .35, -.95, .1, .075, .1, GRAIN, { anim: 'dust', p: q + start, noShadow: 1 }));
  return [...body, ...chaff];
}
