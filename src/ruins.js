// Remembers where houses stood, so that a broken one can leave ruins. Only for the picture: the rules never look here.
// step() is called once per generation, clicks do not get here.
import { N } from './life.js';

const RUINS = 6; // generations that whatever lives on the place of a broken house looks like ruins
const OVER = RUINS + 8; // by then new nature has grown up and the place is like any other
const around = i => [-N - 1, -N, -N + 1, -1, 0, 1, N - 1, N, N + 1].map(d => i + d);

export function createRuins() {
  let homes = new Map(); // cell → look of the house that stood there a generation ago
  let yards = new Set(); // those of them where something else stood, a boat or a haystack
  const broken = new Map(); // cell of a broken house or next to it → { since: generations, home: look of the house, if one stood right here }
  return {
    homeAt: i => homes.get(i),
    // now: the houses of this generation, cell → look
    step(now) {
      for (const [i, place] of broken) if (++place.since >= OVER) broken.delete(i);
      for (const i of homes.keys()) if (!now.has(i)) for (const j of around(i)) broken.set(j, { since: 0, home: yards.has(j) ? undefined : homes.get(j) });
      homes = now;
      yards = new Set();
    },
    // there is no house on this cell of a farm. Has to be said again after every step
    noHouse(i) { yards.add(i); },
    // what a living cell is here: { home } in ruins, with the look of its house if it is a part of it that survived;
    // { age } otherwise, because nature starts anew after the ruins
    at(i, age) {
      const place = broken.get(i);
      if (!place) return { age };
      if (place.since >= RUINS) return { age: Math.min(age, place.since - RUINS + 1) };
      return { ruins: true, home: age > place.since + 1 ? place.home : undefined };
    },
  };
}
