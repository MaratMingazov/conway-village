// Models are lists of parts: P(shape, position, size, color, options). Shapes live in instances.js.
export const P = (geo, x, y, z, sx, sy, sz, c, o = {}) => ({ geo, x, y, z, sx, sy, sz, c, ...o });

// random element of a list; r is a seeded random generator
export const of = (r, list) => list[Math.floor(r() * list.length)];

export const SNOW = '#f1f7fc';
// a part that only lies there in winter
export const snow = (geo, x, y, z, sx, sy, sz, o) => P(geo, x, y, z, sx, sy, sz, SNOW, { ...o, snow: 1 });

export const smoke = (x, y, z, size = .11) => [0, .33, .66].map(p => P('ball', x, y, z, size, size, size, '#f7f2e8', { anim: 'smoke', p, noShadow: 1 }));

// A joint bends everything below it around the point y, z. Joints go from the nearest to the part up to the body.
// For parts with anim: joints, bend gets the time in radians.
export const joint = (y, z, bend) => ({ y, z, bend });
