// Models are lists of parts: P(shape, position, size, color, options). `r` is a seeded random generator.
export const P = (geo, x, y, z, sx, sy, sz, c, o = {}) => ({ geo, x, y, z, sx, sy, sz, c, ...o });
export const of = (r, a) => a[Math.floor(r() * a.length)];
export const grass = (r, n, cols, h = .34, sp = .36) => Array.from({ length: n }, () => { const q = h * (.7 + r() * .6); return P('blade', (r() - .5) * 2 * sp, q / 2, (r() - .5) * 2 * sp, .07, q, .07, of(r, cols), { sway: .16 }); });
export const pine = (r, S, cols) => { const c = of(r, cols); return [P('cyl', 0, .25 * S, 0, .1 * S, .5 * S, .1 * S, '#7c5a42'), ...[0, 1, 2].map(i => P('cone', 0, (.75 + i * .42) * S, 0, (.5 - i * .12) * S, .7 * S, (.5 - i * .12) * S, c, { sway: .03, r: i }))]; };
export const leafy = (r, S, cols) => { const c = of(r, cols); return [P('cyl', 0, .3 * S, 0, .09 * S, .7 * S, .09 * S, '#8a6548'), P('ball', 0, 1.02 * S, 0, .48 * S, .54 * S, .48 * S, c, { sway: .03, r: r() * 6 }), P('ball', .2 * S, 1.32 * S, .1 * S, .3 * S, .3 * S, .3 * S, c, { sway: .03 })]; };
export const bush = (r, cols, n = 3) => Array.from({ length: n }, (_, i) => { const q = .21 + r() * .1, a = i * 2.1 + r(); return P('ball', Math.cos(a) * .19, q * .75, Math.sin(a) * .19, q, q * .92, q, of(r, cols), { r: a, sway: .03 }); });
// reeds and cattails for a lake shore
export const reeds = r => [
  ...grass(r, 10, G2, .42, .4),
  ...Array.from({ length: 4 }, () => { const x = (r() - .5) * .7, z = (r() - .5) * .7, h = .5 + r() * .2; return [P('cyl', x, h / 2, z, .013, h, .013, '#7f9a4a', { sway: .06 }), P('cyl', x, h, z, .036, .15, .036, '#7a5236', { sway: .06 })]; }).flat(),
  P('gem', (r() - .5) * .6, .04, (r() - .5) * .6, .1, .07, .08, '#b3a998'),
];
// flat water surface with glints; full width, so neighbouring tiles join into one lake
export const water = r => [
  P('box', 0, .01, 0, 1.01, .02, 1.01, '#62b4c4', { water: 1, noShadow: 1 }),
  ...Array.from({ length: 3 }, () => P('box', (r() - .5) * .6, .024, (r() - .5) * .8, .1 + r() * .14, .008, .022, '#d9f3ef', { anim: 'glint', p: r() * 6.28, noShadow: 1 })),
];
export const rocks = (r, cols) => Array.from({ length: 3 }, () => { const q = .15 + r() * .28; return P('gem', (r() - .5) * .6, q * .5, (r() - .5) * .6, q, q * (.8 + r() * .5), q, of(r, cols), { r: r() * 6 }); });
export const smoke = (x, y, z) => [0, .33, .66].map(p => P('ball', x, y, z, .11, .11, .11, '#f7f2e8', { anim: 'smoke', p, noShadow: 1 }));
export const MILL_CAPS = ['#b8583f', '#4f7b8c', '#c4703f'];
export const LOGS = ['#c99a68', '#bd8c5c', '#d2a676'], ACCENT = ['#5f8f8c', '#6f8fb0', '#8a9a5b', '#a8683f'];
export const TENTS = [['#f6ead0', '#d9705a'], ['#f3e3c3', '#6f9fa8'], ['#e9b06c', '#fbf3e0'], ['#d9705a', '#fbf3e0']]; // canvas and stripes
export const G1 = ['#7fb04c', '#92bd55', '#6fa14a'], G2 = ['#86ab4f', '#76a04e', '#98b558'], G3 = ['#5f8f4e', '#6f9d50', '#4f8053', '#7ba656'], FALL = ['#e2a044', '#d98245', '#e8b957', '#cf6f4a'], PINE = ['#4c7a58', '#5a8658', '#416e55'], ROOF = ['#c4593f', '#cf6e48', '#b34d44', '#4f7b8c', '#d08a45'], WALL = ['#f4e8d0', '#efdcbc', '#f8f0e0'];

export const two = f => [-1, 1].flatMap(f);
export const wheel = (x, y, z, q, c = '#3f3a38') => [P('wheel', x, y, z, .2, q, q, c, { anim: 'wheel' }), P('wheel', x * 1.04, y, z, .2, q * .5, q * .5, '#f0c25a', { anim: 'wheel' })];
export const TRACTOR = [P('rbox', 0, .66, .5, .56, .46, .98, '#cf4a38'), P('box', 0, .68, 1.0, .4, .3, .03, '#4a4442'), ...two(a => P('gem', a * .19, .74, 1.02, .07, .07, .05, '#ffe9a8', { glow: 1 })), P('rbox', 0, .66, -.32, .78, .5, .76, '#c24434'), P('box', 0, 1.14, -.32, .62, .52, .6, '#a9d3dc'), P('rbox', 0, 1.45, -.32, .82, .13, .82, '#cf4a38'), P('cyl', .17, 1.12, .62, .045, .55, .045, '#4a4442'), ...[0, .33, .66].map(p => P('ball', .17, 1.4, .62, .13, .13, .13, '#f7f2e8', { anim: 'smoke', p, noShadow: 1 })),
      ...two(a => [...wheel(a * .5, .46, -.4, .46), ...wheel(a * .4, .28, .74, .28)]), P('box', 0, .42, -.98, 1.5, .09, .1, '#6f7f86'), ...[-.6, -.3, 0, .3, .6].map(x => P('tent', x, .2, -1.05, .1, .4, .1, '#8d9ba1'))];

/* ───────── Buildings: the front looks along +z ───────── */
const GLASS = '#f5dc93', FRAME = '#fffaf0', STONE = '#a59c90', DOOR = '#6d4c3a';

// window in a wall that looks along (nx, nz)
function windowAt(x, y, z, nx, nz, size = .1) {
  const pane = (s, out, color, o) => P('box', x + nx * out, y, z + nz * out, nx ? .02 : s, s, nz ? .02 : s, color, o);
  return [pane(size + .05, .004, FRAME), pane(size, .012, GLASS, { glow: 1 })];
}
// walls up to the ridge and two sloping sides that hang over them
function gabled(w, h, d, rise, wall, roof) {
  const a = Math.atan2(rise, w / 2), len = Math.hypot(w / 2, rise) + .09, t = .055;
  const slope = side => P('box', side * (Math.cos(a) * len / 2 + Math.sin(a) * t / 2), h + rise - Math.sin(a) * len / 2 + Math.cos(a) * t / 2, 0, len, t, d + .14, roof, { tilt: -side * a });
  return [P('box', 0, h / 2, 0, w, h, d, wall), P('gable', 0, h, 0, w, rise, d, wall), slope(-1), slope(1), P('box', 0, h + rise + .045, 0, .07, .05, d + .16, roof)];
}

// ridge tent with stripes, an open entrance and a campfire
export function tent(canvas, stripe) {
  const w = .6, h = .46, d = .52, z = -.1;
  const logs = [0, 1, 2].map(i => P('box', .24, .03, .34, .17, .035, .035, '#7c5a42', { r: i * 1.05 }));
  return [
    P('gable', 0, 0, z, w, h, d, canvas),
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
    P('ball', -.38, .09, .3, .1, .1, .1, '#76a04e'), P('ball', .38, .08, .27, .085, .085, .085, '#86ab4f'),
  ];
}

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
    P('cyl', 0, .09, 0, .33, .18, .33, STONE), P('cyl', 0, .56, 0, .285, .8, .285, '#f4ead6'), P('cyl', 0, .955, 0, .29, .05, .29, '#8a6548'), P('cone', 0, 1.17, 0, .33, .4, .33, cap),
    P('box', 0, .22, .27, .15, .28, .06, DOOR), ...windowAt(0, .6, .275, 0, 1, .09), ...windowAt(.275, .55, 0, 1, 0, .09), ...windowAt(-.275, .55, 0, -1, 0, .09), ...windowAt(0, .55, -.275, 0, -1, .09),
    P('box', 0, hub.y, .29, .05, .05, .16, '#7c5a42'), ...sails, P('gem', 0, hub.y, hub.z + .02, .05, .05, .05, '#7c5a42'),
  ];
}

// ripe wheat in rows, swaying in the wind
export const wheat = r => {
  const parts = [];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
    const x = (i - 2) * .18 + (r() - .5) * .05, z = (j - 2) * .18 + (r() - .5) * .09, h = .34 + r() * .12, color = of(r, ['#e2b64f', '#d9a941', '#ecc766']);
    parts.push(P('blade', x, h / 2, z, .028, h, .028, '#cfae58', { sway: .1, rooted: 1 }), P('gem', x, h, z, .036, .1, .036, color, { sway: .1, rooted: 1 }));
  }
  return parts;
};
