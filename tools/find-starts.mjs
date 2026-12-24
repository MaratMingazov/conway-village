// Finds good seeds for src/starts.js by letting many starts live. Needed again whenever the layout,
// the shape of the island or the rules change. Takes about 40 seconds:
//   node tools/find-starts.mjs            seeds with chaos
//   node tools/find-starts.mjs garden     seeds with a flower garden
// Prints the best ones first: copy the ones you like into SEEDS or GARDEN_SEEDS.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { evolve } from '../src/life.js';
import { build } from '../src/starts.js';
import { findBlocks, findBlinkers, findLakes, findGliders, findEights } from '../src/figures.js';

const WORKERS = 4, SECONDS = 38, LONGEST = 500; // LONGEST: generations to watch
const count = f => ({ hamlets: findBlocks(f).length, mills: findBlinkers(f).length, herds: findGliders(f).length });

// null if the start is not good enough
function judge(seed, garden) {
  let field = build(seed, garden).at(-1);
  const first = count(field);
  if (first.hamlets < 3 || first.mills < 2 || first.herds < 1 || !findLakes(field).length) return null; // something did not fit
  const history = [field], seen = [];
  let run = 0, life = 0; // run: how long the first herd keeps running, life: when the field settles down
  for (let g = 1; g <= LONGEST; g++) {
    history.push(field = evolve(field));
    if (run === g - 1 && g <= 60 && findGliders(field).length) run = g;
    if (g === 30 && run < (garden ? 14 : 20)) return null;
    if (garden && !findEights(field).length) return null; // the garden must never be touched
    const key = field.age.map(a => +(a > 0)).join('');
    if (g > 30 && [2, 8].some(period => seen[g - period] === key)) break;
    seen[g] = key;
    life = g;
  }
  if (life < (garden ? 60 : 150)) return null;
  const sample = history.filter((_, g) => g % 4 === 0).map(count);
  const mean = name => sample.reduce((sum, c) => sum + c[name], 0) / sample.length;
  const herds = mean('herds'), mills = mean('mills'), hamlets = mean('hamlets');
  const score = Math.min(life, 400) / 400 + Math.min(herds, 1) * 1.5 + Math.min(mills, 3) / 3 + Math.min(hamlets, 3) / 3;
  return { seed, score, life, run, herds, mills, hamlets };
}

if (isMainThread) {
  const garden = process.argv[2] === 'garden';
  const parts = await Promise.all(Array.from({ length: WORKERS }, (_, i) => new Promise((resolve, reject) => {
    new Worker(new URL(import.meta.url), { workerData: { first: i + 1, garden } }).once('message', resolve).once('error', reject);
  })));
  const good = parts.flatMap(p => p.good).sort((a, b) => b.score - a.score);
  console.log(`${parts.reduce((n, p) => n + p.tried, 0)} starts tried, ${good.length} good`);
  console.table(good.slice(0, 15).map(g => Object.fromEntries(Object.entries(g).map(([k, v]) => [k, +v.toFixed(2)]))));
} else {
  const { first, garden } = workerData, end = Date.now() + SECONDS * 1000, good = [];
  let tried = 0;
  for (let seed = first; Date.now() < end; seed += WORKERS, tried++) {
    const found = judge(seed, garden);
    if (found) good.push(found);
  }
  parentPort.postMessage({ good, tried });
}
