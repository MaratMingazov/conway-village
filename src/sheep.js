// Trotting sheep, looks along +z, about a tile and a half long at full size.
import { P, of, joint } from './parts.js';

const COATS = [ // wool, face and legs
  ['#f6f1e6', '#4a403c'], ['#f1e9d8', '#4a403c'], ['#fbf8f0', '#3d3533'], ['#f3ecdf', '#d8b99a'], ['#5b504b', '#2f2927'],
];
const TEMPO = 8; // speed of the trot, radians per second

export function sheep(r) {
  const [wool, skin] = of(r, COATS), start = r() * 6.28;
  const nod = joint(.95, .4, t => .12 * Math.sin(t + 1)), rock = joint(.7, 0, t => .05 * Math.sin(t));
  const head = { joints: [nod] };
  const leg = (x, z, phase) => P('cyl', x, .22, z, .06, .46, .07, skin, { joints: [joint(.5, z, t => .55 * Math.sin(t + phase))] });
  const body = [
    P('ball', 0, .76, 0, .4, .36, .55, wool),
    ...[[-.2, .92, .22], [.2, .9, .18], [0, 1.0, -.08], [-.2, .88, -.28], [.2, .9, -.3], [0, .8, .42], [0, .8, -.46]]
      .map(([x, y, z]) => P('ball', x, y, z, .24, .22, .24, wool, { r: r() * 6.28 })),
    P('rbox', 0, .98, .72, .23, .26, .4, skin, { ...head, rx: .45 }),
    P('ball', 0, 1.15, .56, .18, .13, .17, wool, head),
    ...[-1, 1].map(s => P('ball', s * .2, 1.05, .6, .13, .045, .07, skin, { ...head, tilt: -s * .35 })),
    // a trot: legs move in crossed pairs
    leg(-.19, .3, 0), leg(.19, -.32, 0), leg(.19, .3, Math.PI), leg(-.19, -.32, Math.PI),
  ];
  for (const p of body) Object.assign(p, { anim: 'joints', start, tempo: TEMPO, bob: .04, joints: [...(p.joints || []), rock] });
  return body;
}
