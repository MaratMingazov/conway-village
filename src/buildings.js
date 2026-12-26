// Models of what people build and grow. The front of a building looks along +z.
import { P, of, smoke, snow } from './parts.js';
import { grass, G1 } from './nature.js';

export const ROOF = ['#c4593f', '#cf6e48', '#b34d44', '#4f7b8c', '#d08a45'];
export const WALL = ['#f4e8d0', '#efdcbc', '#f8f0e0'];
export const ACCENT = ['#5f8f8c', '#6f8fb0', '#8a9a5b', '#a8683f']; // doors and shutters
export const LOGS = ['#c99a68', '#bd8c5c', '#d2a676'];
export const TENTS = [['#f6ead0', '#d9705a'], ['#f3e3c3', '#6f9fa8'], ['#e9b06c', '#fbf3e0'], ['#d9705a', '#fbf3e0']]; // canvas and stripes
export const MILL_CAPS = ['#b8583f', '#4f7b8c', '#c4703f'];
const GLASS = '#f5dc93', FRAME = '#fffaf0', STONE = '#a59c90', DOOR = '#6d4c3a';

// window in a wall that looks along (nx, nz)
export function windowAt(x, y, z, nx, nz, size = .1) {
  const pane = (s, out, color, o) => P('box', x + nx * out, y, z + nz * out, nx ? .02 : s, s, nz ? .02 : s, color, o);
  return [pane(size + .05, .004, FRAME), pane(size, .012, GLASS, { glow: 1 })];
}
// walls up to the ridge and two sloping sides that hang over them; t: how thick the roof is
export function gabled(w, h, d, rise, wall, roof, t = .055) {
  const a = Math.atan2(rise, w / 2), len = Math.hypot(w / 2, rise) + .09;
  const slope = side => P('box', side * (Math.cos(a) * len / 2 + Math.sin(a) * t / 2), h + rise - Math.sin(a) * len / 2 + Math.cos(a) * t / 2, 0, len, t, d + .14, roof, { tilt: -side * a });
  // snow lies on the upper part of each side and over the ridge
  const cover = side => { const l = len * .86, up = t + .02; return snow('box', side * (Math.cos(a) * l / 2 + Math.sin(a) * up), h + rise - Math.sin(a) * l / 2 + Math.cos(a) * up, 0, l, .05, d + .1, { tilt: -side * a }); };
  return [cover(-1), cover(1), snow('box', 0, h + rise + t + .035, 0, .12, .07, d + .1), P('box', 0, h / 2, 0, w, h, d, wall), P('gable', 0, h, 0, w, rise, d, wall), slope(-1), slope(1), P('box', 0, h + rise + .045, 0, .07, .05, d + .16, roof)];
}

// ridge tent with stripes, an open entrance and a campfire
export function tent(canvas, stripe) {
  const w = .6, h = .46, d = .52, z = -.1;
  const logs = [0, 1, 2].map(i => P('box', .24, .03, .34, .17, .035, .035, '#7c5a42', { r: i * 1.05 }));
  return [
    P('gable', 0, 0, z, w, h, d, canvas), snow('gable', 0, h * .5, z, w * .56, h * .57, d * 1.03),
    ...[-.17, .17].map(dz => P('gable', 0, 0, z + dz, w * 1.03, h * 1.03, .09, stripe)),
    P('gable', 0, 0, z + d / 2, w * .52, h * .78, .02, '#4f3d33'),
    ...[-1, 1].map(s => P('box', 0, h * .98, z + s * d / 2, .03, .1, .03, '#8a6548')),
    ...logs, P('cone', .24, .11, .34, .055, .17, .055, '#ff9d42', { glow: 1 }), P('cone', .24, .09, .34, .03, .11, .03, '#ffe08a', { glow: 1 }),
  ];
}

// small log cabin
export function hut(logs, roof) {
  const w = .56, h = .3, d = .5;
  const seams = [.1, .2].map(y => P('box', 0, y, 0, w + .015, .018, d + .015, '#8a6548'));
  const corners = [-1, 1].flatMap(x => [-1, 1].map(z => P('box', x * w / 2, h / 2, z * d / 2, .06, h, .06, '#8a6548')));
  return [
    ...gabled(w, h, d, .27, logs, roof), ...seams, ...corners,
    P('box', -.1, .115, d / 2 + .01, .14, .23, .02, DOOR), ...windowAt(.13, .17, d / 2, 0, 1),
    ...windowAt(0, .17, -d / 2, 0, -1), ...windowAt(w / 2, .17, 0, 1, 0), ...windowAt(-w / 2, .17, 0, -1, 0),
  ];
}

// plastered house on a stone base: shutters, flowers, a chimney with smoke
export function house(h, wall, roof, accent) {
  const w = .62, d = .56, rise = .36, up = h - .15, chimney = h + rise + .02;
  const shutters = [-1, 1].flatMap(s => [-1, 1].map(e => P('box', s * .17 + e * .085, up, d / 2 + .012, .035, .15, .02, accent)));
  const flowers = [-1, 1].flatMap(s => [P('box', s * .17, up - .095, d / 2 + .03, .15, .035, .05, DOOR), ...[-.045, 0, .045].map(x => P('gem', s * .17 + x, up - .06, d / 2 + .035, .026, .026, .026, '#ee8f8c'))]);
  return [
    P('box', 0, .04, 0, w + .06, .08, d + .06, STONE), ...gabled(w, h, d, rise, wall, roof),
    P('box', 0, .16, d / 2 + .006, .19, .28, .02, FRAME), P('box', 0, .15, d / 2 + .014, .14, .25, .02, accent), P('box', 0, .035, d / 2 + .07, .22, .05, .1, STONE),
    ...[-.17, .17].flatMap(x => [...windowAt(x, up, d / 2, 0, 1), ...windowAt(x, up, -d / 2, 0, -1)]), ...windowAt(0, h + .12, d / 2, 0, 1, .07), ...windowAt(0, h + .12, -d / 2, 0, -1, .07),
    ...[-1, 1].flatMap(s => [-.13, .13].flatMap(z => windowAt(s * w / 2, up, z, s, 0))),
    ...shutters, ...flowers,
    P('box', .17, chimney - .14, -.12, .11, .36, .11, '#a8806a'), P('box', .17, chimney + .05, -.12, .14, .04, .14, STONE), ...smoke(.17, chimney + .1, -.12),
    P('ball', -.38, .09, .3, .1, .1, .1, '#76a04e', { kind: 'bush' }), P('ball', .38, .08, .27, .085, .085, .085, '#86ab4f', { kind: 'bush' }),
  ];
}

// what is left of a house: corners of the walls, a piece of the roof on the ground
export function brokenHouse(r, wall, roof) {
  const w = .62, d = .56;
  // a wall crumbles in steps from its high corner; x, z: that corner, dx, dz: where the wall goes from it
  const crumbling = (x, z, dx, dz, heights) => heights.map((h, i) => {
    const step = (dx ? w : d) / heights.length, at = (i + .5) * step;
    return P('box', x + dx * at, .06 + h / 2, z + dz * at, dx ? step : .07, h, dz ? step : .07, wall);
  });
  const low = () => .1 + r() * .1;
  return [
    P('box', 0, .04, 0, w + .06, .08, d + .06, STONE),
    ...crumbling(-w / 2, -d / 2, 1, 0, [.62 + r() * .15, .5, .3, low()]), ...crumbling(-w / 2, -d / 2, 0, 1, [.62, .4, low()]), ...crumbling(w / 2, d / 2, 0, -1, [.26, low()]),
    P('box', .06, .2, .08, .46, .055, .4, roof, { rx: .3, tilt: .45, r: r() * .6 }), P('box', -.1, .16, .2, .05, .05, .5, '#7c5a42', { rx: .25, r: .9 }),
    ...stones(r, 4, wall), ...grass(r, 5, G1, .24, .42),
  ];
}
const stones = (r, n, color) => Array.from({ length: n }, () => {
  const size = .06 + r() * .06;
  return P('gem', (r() - .5) * .85, size * .6, (r() - .5) * .85, size, size * .8, size, color, { r: r() * 6 });
});
// stones, planks and roof tiles that flew off a broken house
export const rubble = r => [
  ...stones(r, 5, STONE), ...stones(r, 3, of(r, WALL)),
  ...[0, 1].map(i => P('box', (r() - .5) * .5, .07 + i * .05, (r() - .5) * .5, .5, .045, .09, '#8a6548', { r: r() * 6, tilt: .12 + r() * .15 })),
  P('box', (r() - .5) * .4, .11, (r() - .5) * .4, .26, .045, .22, of(r, ROOF), { r: r() * 6, tilt: .4 }),
  ...grass(r, 3, G1, .2, .42),
];

// windmill: stone base, plastered tower, turning sails
export function mill(cap) {
  const hub = { y: 1.0, z: .36 };
  const spin = (arm, side, w, h, d, z, color, turn) => P('box', 0, hub.y, hub.z + z, w, h, d, color, { anim: 'spin', p: turn, arm, side });
  const sails = [0, 1, 2, 3].flatMap(i => {
    const a = i * Math.PI / 2;
    return [
      spin(.3, 0, .035, .62, .03, 0, '#7c5a42', a), spin(.37, .075, .13, .42, .012, 0, '#fff6e2', a),
      ...[.22, .37, .52].map(arm => spin(arm, .075, .14, .014, .02, .002, '#a8806a', a)),
    ];
  });
  return [
    P('cyl', 0, .09, 0, .33, .18, .33, STONE), P('cyl', 0, .56, 0, .285, .8, .285, '#f4ead6'), P('cyl', 0, .955, 0, .29, .05, .29, '#8a6548'), P('cone', 0, 1.17, 0, .33, .4, .33, cap), snow('cone', 0, 1.27, 0, .25, .29, .25),
    P('box', 0, .22, .27, .15, .28, .06, DOOR), ...windowAt(0, .6, .275, 0, 1, .09), ...windowAt(.275, .55, 0, 1, 0, .09), ...windowAt(-.275, .55, 0, -1, 0, .09), ...windowAt(0, .55, -.275, 0, -1, .09),
    P('box', 0, hub.y, .29, .05, .05, .16, '#7c5a42'), ...sails, P('gem', 0, hub.y, hub.z + .02, .05, .05, .05, '#7c5a42'),
  ];
}

// ripe wheat in rows, swaying in the wind
export const wheat = r => {
  const parts = [];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
    const x = (i - 2) * .18 + (r() - .5) * .05, z = (j - 2) * .18 + (r() - .5) * .09, h = .34 + r() * .12, color = of(r, ['#e2b64f', '#d9a941', '#ecc766']);
    parts.push(P('blade', x, h / 2, z, .028, h, .028, '#cfae58', { sway: .1, rooted: 1, kind: 'wheat' }), P('gem', x, h, z, .036, .1, .036, color, { sway: .1, rooted: 1, kind: 'wheat' }));
  }
  return parts;
};
