// A bakers' yard: what a farm next to a barnyard turns into. Everything looks along +z, which is turned to the barnyard.
import { P, of, smoke, snow } from './parts.js';
import { grass, G1 } from './nature.js';
import { gabled, windowAt, house } from './buildings.js';

const WALL = '#f8e6c4', ROOF = '#e39a94', FRAME = '#fffaf0', DOOR = '#8a5a3c', WOOD = '#a8764c', BRICK = '#b9694f', STONE = '#a59c90';
const AWNING = ['#d9604a', '#fffaf0'], BREAD = ['#dc9a4c', '#c98238', '#e5ad62'];

// pink roof, striped awning over a table with bread, a big brick oven that smokes at the side
export function bakery(r) {
  const w = .6, h = .46, d = .48, x = .07, back = -.16, front = back + d / 2;
  const moved = parts => parts.map(p => ({ ...p, x: p.x + x, z: p.z + back }));
  const stripes = Array.from({ length: 7 }, (_, i) => P('box', x + (i - 3) * .09, .4, front + .1, .09, .025, .25, AWNING[i % 2], { rx: .5 }));
  const loaves = [-.27, -.17, -.07].map((dx, i) => P('ball', x + dx, .235, front + .22, .045, .035, i % 2 ? .045 : .075, of(r, BREAD)));
  return [
    P('box', x, .04, back, w + .06, .08, d + .06, STONE), ...moved(gabled(w, h, d, .34, WALL, ROOF, .07)),
    ...moved([...windowAt(-.14, .28, d / 2, 0, 1, .17), ...windowAt(0, h + .12, d / 2, 0, 1, .08), ...windowAt(w / 2, .26, 0, 1, 0), ...windowAt(-.13, .26, -d / 2, 0, -1), ...windowAt(.13, .26, -d / 2, 0, -1)]),
    P('box', x + .16, .2, front + .006, .19, .28, .02, FRAME), P('box', x + .16, .19, front + .014, .14, .25, .02, DOOR),
    ...stripes, P('box', x - .17, .185, front + .22, .34, .03, .16, WOOD), ...[-.31, -.03].map(dx => P('box', x + dx, .09, front + .22, .03, .18, .12, WOOD)), ...loaves,
    // the oven
    P('ball', -.3, .14, back + .02, .17, .2, .2, BRICK), P('box', -.32, .5, back - .04, .15, .76, .15, BRICK), P('box', -.32, .89, back - .04, .19, .05, .19, STONE), ...smoke(-.32, .97, back - .04, .14),
    // a loaf on a post by the road
    P('box', .39, .25, .34, .03, .5, .03, DOOR), P('ball', .39, .55, .34, .13, .08, .07, '#dc9a4c'), ...[-.05, .01, .07].map(dx => P('box', .38 + dx, .6, .34, .018, .05, .09, '#f6dfae', { tilt: .4 })),
  ];
}

export const bakersHouse = () => house(.5, WALL, ROOF, '#d9705a');

// a stall under a striped roof, with bread and a cake
export function breadStall(r) {
  const z = -.02, top = .56;
  return [
    ...[-.33, .33].flatMap(x => [-.2, .2].map(dz => P('box', x, top / 2, z + dz, .035, top, .035, DOOR))),
    ...Array.from({ length: 7 }, (_, i) => P('gable', (i - 3) * .115, top, z, .56, .22, .115, AWNING[i % 2], { r: Math.PI / 2 })),
    snow('gable', 0, top + .08, z, .37, .17, .82, { r: Math.PI / 2 }),
    P('box', 0, .13, z + .06, .62, .24, .3, WOOD), P('box', 0, .26, z + .06, .68, .03, .36, FRAME),
    ...[-.24, -.12, 0].flatMap((x, i) => [.0, .14].map(dz => P('ball', x, .305, z + dz, .045, .035, i % 2 ? .045 : .06, of(r, BREAD)))),
    P('cyl', .2, .31, z + .07, .09, .07, .09, ROOF), P('cyl', .2, .355, z + .07, .092, .025, .092, FRAME), P('ball', .2, .385, z + .07, .025, .025, .025, '#c4593f'),
    ...grass(r, 5, G1, .2, .44),
  ];
}

// firewood for the oven, a stump with an axe
export function woodpile(r) {
  const logs = [4, 3, 2].flatMap((n, row) => Array.from({ length: n }, (_, i) => {
    const x = -.06 + (i - (n - 1) / 2) * .155, y = .08 + row * .135, z = -.15 + (r() - .5) * .04;
    return [P('cyl', x, y, z, .078, .46, .078, of(r, [DOOR, '#7c5a42', '#96684a']), { rx: Math.PI / 2 }), P('cyl', x, y, z, .055, .47, .055, '#e6c79a', { rx: Math.PI / 2 })];
  }).flat());
  return [
    ...logs, P('cyl', .2, .07, .28, .12, .14, .12, DOOR), P('cyl', .2, .143, .28, .1, .012, .1, '#e6c79a'),
    P('box', .26, .27, .28, .025, .3, .025, WOOD, { tilt: -.5 }), P('box', .2, .17, .28, .04, .09, .03, '#8d979b', { tilt: -.5 }),
    ...[-.28, -.1].map(x => P('box', x, .03, .3 + (r() - .5) * .1, .15, .04, .05, '#e6c79a', { r: r() * 3 })), ...grass(r, 4, G1, .2, .44),
  ];
}
