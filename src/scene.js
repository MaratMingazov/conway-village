// The 3D scene: camera, ground and whatever stands on the tiles. Shows the field, never changes it.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { N, C, edge, inside } from './life.js';
import { createRuins } from './ruins.js';
import { ISLAND, lookAt, lookAfterClicks, modelOf, isWater, isTree, traceLeft } from './look.js';
import { of } from './parts.js';
import { rng, seedOf } from './random.js';
import { GEO, MAT, coloredInstances, createInstances } from './instances.js';
import { createClouds, createBirds } from './scenery.js';
import { createSeasons } from './seasons.js';
import { createWeather } from './weather.js';
import { createDaylight } from './daylight.js';
import { createPointer } from './pointer.js';
import { createTouch } from './touch.js';
import { SHADOW_EVERY, createQuality } from './quality.js';

const PICTURE_FOV = 36; // a square picture that holds the whole island at the usual distance
const RIM = 2.7; // width of the decorative rim around the playing field
const HOVER = new THREE.Color('#fff6e2');
const O = new THREE.Object3D(), tint = new THREE.Color();
const groundHeight = (x, y) => Math.round((Math.sin(x * .33 + 1) * Math.cos(y * .29) + Math.sin((x + y) * .19)) * 2) * .1;
const spring = q => 1 + 2.2 * (q - 1) ** 3 + 1.2 * (q - 1) ** 2; // slight overshoot while growing
const smooth = q => q * q * (3 - 2 * q);

// every part of a model gets its color for the season, slightly different from the others
const recolor = (p, seasons) => {
  seasons.part(p.col, p);
  if (p.vary) p.col.offsetHSL(p.vary[0], 0, p.vary[1]);
};
function colored(parts, r, seasons) {
  for (const p of parts) {
    p.col = new THREE.Color();
    if (!p.glow && !p.water && !p.snow) p.vary = [(r() - .5) * .02, (r() - .5) * .04];
    recolor(p, seasons);
  }
  return parts;
}
function cellModel(look, x, y, seasons) {
  const { parts, rot, size, r } = modelOf(look, x, y);
  return { parts: colored(parts, r, seasons), rot, size };
}
function rimModel(x, y, seasons) {
  const r = seedOf(x, y, 1), parts = colored(ISLAND.deco(r), r, seasons);
  return { parts, rot: r() * 6.28 };
}

export function createScene({ calm }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  document.body.prepend(renderer.domElement);

  const camera = new THREE.PerspectiveCamera(28, 1, 1, 300);
  camera.position.set(26, 43, 44);
  const controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enableDamping: true, autoRotate: !calm, autoRotateSpeed: .2, maxPolarAngle: 1.35, minDistance: 18, maxDistance: 100 });
  controls.target.set(0, -2.5, 0);

  const scene = new THREE.Scene();
  const seasons = createSeasons();
  const { tiles, tileMesh, dressRim } = createGround(scene, seasons);
  const things = createInstances(scene, 7000), standing = new Set(); // what stands on the tiles, including what is withering
  const clouds = createClouds(scene), birds = createBirds(scene);
  const weather = createWeather(scene, camera, { calm });
  const daylight = createDaylight(scene, clouds.material, birds.material);

  let ruins = createRuins(), last; // last: the looks of the last generation

  const touch = calm ? null : createTouch(scene, tiles, isTree, birds.material);
  const pointer = createPointer(renderer.domElement, camera, tiles, tileMesh);

  const quality = createQuality(() => size());
  let frame = 0;
  function size() {
    renderer.setPixelRatio(quality.ratio);
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.fov = camera.aspect < 1 ? 50 : 28;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', size);
  size();

  function drawTiles(dt, hovered) {
    const f = 1 - Math.exp(-dt * 2.6), quick = 1 - Math.exp(-dt * 14);
    O.rotation.set(0, 0, 0);
    O.scale.set(1, 1, 1);
    tiles.forEach((t, i) => {
      t.color.lerp(t.toColor, f);
      t.top += (t.level + (t.play ? t.look.lift : 0) - t.top) * f;
      t.hover += ((t === hovered ? 1 : 0) - t.hover) * quick;
      t.shown = t.top + (touch && t.play ? touch.lift(t) : 0);
      O.position.set(t.X, t.shown - .3, t.Z);
      O.updateMatrix();
      tileMesh.setMatrixAt(i, O.matrix);
      tileMesh.setColorAt(i, tint.copy(t.color).lerp(HOVER, t.hover * .6));
    });
    tileMesh.instanceMatrix.needsUpdate = tileMesh.instanceColor.needsUpdate = true;
  }
  function drawThings(dt, time, night) {
    things.begin();
    for (const o of standing) {
      if (o.wait > 0) o.wait -= dt;
      else if (o.dying) { o.grown -= dt / .9; if (o.grown <= 0) { standing.delete(o); continue; } }
      else if (o.grown < 1) o.grown = Math.min(1, o.grown + dt / 1.1);
      if (o.grown <= .01) continue;
      const grow = Math.max(.001, o.dying ? smooth(o.grown) : spring(o.grown)) * o.size;
      for (const p of o.parts) {
        const color = p.water ? tint.copy(p.col).lerp(HOVER, o.tile.hover * .6) : p.col; // water covers the tile, so it shows the highlight itself
        things.put(p, o.tile.X, o.tile.shown, o.tile.Z, o.rot, grow, time, night, color);
      }
    }
    things.end();
  }

  // the color a tile should have: its own, or what is left of the one it had while its cell was alive
  const trace = new THREE.Color();
  function tintTile(t) {
    seasons.tile(t.toColor, t.hex);
    if (t.fresh) t.toColor.lerp(seasons.tile(trace, t.trace), t.fresh);
  }
  // days: since the beginning of summer
  function changeSeason(days) {
    if (!seasons.update(days)) return;
    tiles.forEach(tintTile);
    for (const o of standing) for (const p of o.parts) if (p.kind) recolor(p, seasons);
    things.snow = seasons.snow;
    dressRim();
  }

  // a lake is level: its tiles take the lowest ground among the water around them
  function levelOf(t, looks) {
    if (!isWater(looks[t.i])) return t.h;
    return Math.min(...tiles.filter(o => o.play && isWater(looks[o.i]) && Math.abs(o.x - t.x) < 2 && Math.abs(o.y - t.y) < 2).map(o => o.h));
  }

  return {
    // compare field and picture: old things wither, new ones sprout, each with its own delay.
    // instant: skip the animation, byHand: a click, not a generation, so there is no delay and only the clicked cells change,
    // anew: a different field, forget what was there
    sync(field, { instant = false, byHand = false, anew = false } = {}) {
      if (anew) ruins = createRuins();
      if (!byHand) last = lookAt(field, ruins);
      const { looks, heading } = byHand ? lookAfterClicks(last, field) : last;
      for (const t of tiles) if (t.play) {
        const look = looks[t.i];
        t.hex = look.tile[Math.floor(t.v * look.tile.length)];
        if (field.age[t.i]) t.trace = t.hex;
        t.fresh = field.age[t.i] || isWater(look) ? 0 : traceLeft(field.died[t.i]);
        tintTile(t);
        t.level = levelOf(t, looks);
        if (instant) { t.color.copy(t.toColor); t.top = t.level + look.lift; }
        if (look === t.look) continue;
        if (t.thing && instant) standing.delete(t.thing);
        else if (t.thing) { t.thing.dying = true; t.thing.wait = byHand ? 0 : t.v * .7; }
        t.thing = null;
        t.look = look;
        if (byHand) touch?.at(t, field.age[t.i] > 0);
        if (look.make) {
          t.thing = { tile: t, grown: instant ? 1 : 0, wait: instant || byHand ? 0 : .35 + t.v * .8, ...cellModel(look, t.x, t.y, seasons) };
          if (heading.has(t.i)) t.thing.rot = heading.get(t.i);
          standing.add(t.thing);
        }
      }
    },
    // returns how dark it is, 0..1
    draw({ dt, time, days, hour }) {
      changeSeason(days);
      quality.frame();
      const night = daylight.update(hour, time, weather.gloom);
      weather.update({ dt, time, days, night, snow: seasons.snow, water: tiles.filter(t => t.look && isWater(t.look)) });
      const hovered = pointer.hovered();
      controls.autoRotate = !calm && !hovered; // hold still while the player aims
      touch?.update(dt);
      drawTiles(dt, hovered);
      drawThings(dt, time, night);
      clouds.update(time);
      birds.update(time);
      controls.update();
      renderer.shadowMap.needsUpdate = frame++ % SHADOW_EVERY === 0;
      // Three.js sends instances to the GPU once per frame number, and drawing shadows already takes the next number.
      // Without this the frame after the shadows would show old data, and new parts as black stones in the middle
      renderer.info.render.frame++;
      renderer.render(scene, camera);
      return night;
    },
    // a square canvas with what the camera sees now
    picture(side) {
      renderer.setPixelRatio(1);
      renderer.setSize(side, side, false);
      Object.assign(camera, { aspect: 1, fov: PICTURE_FOV });
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
      const canvas = Object.assign(document.createElement('canvas'), { width: side, height: side });
      canvas.getContext('2d').drawImage(renderer.domElement, 0, 0);
      size();
      renderer.render(scene, camera);
      return canvas;
    },
    // one of the KINDS in weather.js, null: whatever the day brings
    set weather(kind) { weather.forced = kind; },
    onCellClick: f => pointer.onClick(t => f(t.x, t.y)),
    onFrame: f => renderer.setAnimationLoop(f),
  };
}

// tiles of the playing field and the rim, with soil and rock hanging below
function createGround(scene, seasons) {
  const tiles = [], under = [], rim = [], r = rng(3), decor = createInstances(scene, 2600);
  for (let y = -5; y < N + 5; y++) for (let x = -5; x < N + 5; x++) {
    const e = edge(x, y);
    if (e >= RIM) continue;
    const play = inside(x, y), X = x - C, Z = y - C, h = groundHeight(x, y), depth = Math.max(0, 1 - Math.hypot(X, Z) / 18);
    // v: the tile's own random number, picks its shade and delays
    const t = { x, y, X, Z, h, play, i: play ? y * N + x : -1, v: r(), top: h, shown: h, level: h, hover: 0, look: null, thing: null, hex: '#000000', trace: '#000000', fresh: 0, color: new THREE.Color(), toColor: new THREE.Color() };
    tiles.push(t);
    if (!play) {
      t.hex = of(r, ISLAND.rim);
      seasons.tile(t.color, t.hex);
      rim.push({ X, Y: h, Z, ...rimModel(x, y, seasons) });
    }
    const soil = 1.1 + depth * 2 + r() * .7, rock = 1 + depth * 8 + r() * 1.7;
    under.push([X, h - .55 - soil / 2, Z, .985, soil, of(r, ISLAND.soil)]);
    if (e < .6) under.push([X, h - .5 - soil - rock / 2, Z, .965, rock, of(r, ISLAND.rock)]);
  }
  // the rim stands still, so it is drawn again only when the season changes
  function dressRim() {
    decor.snow = seasons.snow;
    decor.begin();
    for (const { X, Y, Z, rot, parts } of rim) for (const p of parts) {
      if (p.kind) recolor(p, seasons);
      decor.put(p, X, Y, Z, rot, 1, 0, 0);
    }
    decor.end();
  }

  const underMesh = coloredInstances(GEO.box, MAT.std, under.length), color = new THREE.Color();
  O.rotation.set(0, 0, 0);
  under.forEach(([X, Y, Z, w, h, c], i) => {
    O.position.set(X, Y, Z);
    O.scale.set(w, h, w);
    O.updateMatrix();
    underMesh.setMatrixAt(i, O.matrix);
    underMesh.setColorAt(i, color.set(c));
  });
  const tileMesh = coloredInstances(new RoundedBoxGeometry(.985, .6, .985, 1, .07), MAT.smooth, tiles.length);
  // Three.js measures the mesh once, the first time the mouse looks for a tile. If that happens before the first frame,
  // the tiles have no places yet, and no tile would ever be found again. So the size is given here
  tileMesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(), N);
  for (const mesh of [underMesh, tileMesh]) { mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh); }
  return { tiles, tileMesh, dressRim };
}
