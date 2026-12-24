// What a cell looks like. Reads the field, never changes it.
import { P, of, grass, pine, leafy, house, smoke, mill, G1, G3, FALL, PINE, ROOF, WALL, TRACTOR } from './models.js';

// 1 young, 2 grown, 3 old, 4 recently died, 5 trace almost gone, 0 empty
export function stage(field, i) {
  const age = field.age[i], died = field.died[i];
  if (age) return age < 3 ? 1 : age < 8 ? 2 : 3;
  return died < 4 ? 4 : died < 9 ? 5 : 0;
}

// lift, tile and make are indexed by stage; 6 is the tractor
export const VILLAGE = {
  soil: ['#b98a5b', '#ad7f53', '#c09466'], rock: ['#93806f', '#9d8a78', '#877466'],
  lift: [0, .04, .08, .14, 0, 0, .03, 0],
  tile: [['#b3c46c', '#bcca75', '#adbf67', '#c0cb79'], ['#cbb98a'], ['#d3bd90'], ['#d9c49b'], ['#e3bf5f', '#dcb755'], ['#cdc36b'], ['#c9a765'], ['#c2bf6b']], rim: ['#9db262', '#a6b968', '#93a95d'],
  make(k, r) {
    if (k === 6) return TRACTOR.map(p => ({ ...p, x: p.x * .46, y: p.y * .46, z: p.z * .46 + .04, sx: p.sx * .46, sy: p.sy * .46, sz: p.sz * .46 }));
    if (k === 1) return [P('tent', 0, .24, 0, .4, .5, .4, of(r, ['#f3e3c3', '#e9b98c', '#d9d8c0']), { r: .785 }), P('gem', .3, .05, .3, .07, .08, .07, '#ff9d42', { glow: 1 })];
    if (k === 2) return house(r, .56, .36, .5, of(r, WALL), of(r, ROOF));
    if (k === 3) { if (r() < .14) return mill(r); const h = .62 + r() * .25; return [...house(r, .66, h, .58, of(r, WALL), of(r, ROOF)), P('box', .2, h + .28, -.12, .11, .42, .11, '#9b7462'), ...smoke(.2, h + .55, -.12)]; }
    return k === 4 ? grass(r, 20, ['#e8c25c', '#dcae48', '#f0d07a'], .3, .44) : grass(r, 7, ['#dcc466', '#c3c266'], .2, .44);
  },
  deco: r => r() < .38 ? leafy(r, .8 + r() * .4, r() < .25 ? FALL : G3) : r() < .3 ? pine(r, .9, PINE) : r() < .3 ? [P('cyl', 0, .18, 0, .24, .34, .24, '#e2ba5c'), P('cone', 0, .42, 0, .28, .2, .28, '#d3a548')] : grass(r, 3, G1, .22) };
