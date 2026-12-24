// The 3D scene: camera, ground and whatever stands on the tiles. Shows the field, never changes it.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { N, C, edge, inside } from './life.js';
import { VILLAGE, stage } from './look.js';
import { of } from './models.js';
import { rng, seedOf } from './random.js';
import { GEO, MAT, coloredInstances, createInstances } from './instances.js';
import { createClouds, createBirds } from './scenery.js';
import { createDaylight } from './daylight.js';

const RIM = 2.7; // width of the decorative rim around the playing field
const O = new THREE.Object3D();
const groundHeight = (x, y) => Math.round((Math.sin(x * .33 + 1) * Math.cos(y * .29) + Math.sin((x + y) * .19)) * 2) * .1;
const spring = q => 1 + 2.2 * (q - 1) ** 3 + 1.2 * (q - 1) ** 2; // slight overshoot while growing
const smooth = q => q * q * (3 - 2 * q);

function colored(parts, r) {
  for (const p of parts) {
    p.col = new THREE.Color(p.c);
    if (!p.glow) p.col.offsetHSL((r() - .5) * .02, 0, (r() - .5) * .04);
  }
  return parts;
}
function cellModel(x, y, k) {
  const r = seedOf(x, y, k + 1), parts = colored(VILLAGE.make(k, r), r);
  return { parts, rot: k < 4 ? Math.floor(r() * 4) * 1.5708 : 0 }; // buildings follow the grid
}
function rimModel(x, y) {
  const r = seedOf(x, y, 1), parts = colored(VILLAGE.deco(r), r);
  return { parts, rot: r() * 6.28 };
}

export function createScene({ calm }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.prepend(renderer.domElement);

  const camera = new THREE.PerspectiveCamera(28, 1, 1, 300);
  camera.position.set(26, 43, 44);
  const controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enableDamping: true, autoRotate: !calm, autoRotateSpeed: .2, maxPolarAngle: 1.35, minDistance: 18, maxDistance: 100 });
  controls.target.set(0, -2.5, 0);

  const scene = new THREE.Scene();
  const { tiles, tileMesh } = createGround(scene);
  const things = createInstances(scene, 7000), standing = new Set(); // what stands on the tiles, including what is withering
  const clouds = createClouds(scene), birds = createBirds(scene);
  const daylight = createDaylight(scene, clouds.material, birds.material);

  function size() {
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.fov = camera.aspect < 1 ? 50 : 28;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', size);
  size();

  function drawTiles(dt) {
    const f = 1 - Math.exp(-dt * 2.6);
    O.rotation.set(0, 0, 0);
    O.scale.set(1, 1, 1);
    tiles.forEach((t, i) => {
      t.color.lerp(t.toColor, f);
      t.top += (t.h + (t.play ? VILLAGE.lift[t.stage] : 0) - t.top) * f;
      O.position.set(t.X, t.top - .3, t.Z);
      O.updateMatrix();
      tileMesh.setMatrixAt(i, O.matrix);
      tileMesh.setColorAt(i, t.color);
    });
    tileMesh.instanceMatrix.needsUpdate = tileMesh.instanceColor.needsUpdate = true;
  }
  function drawThings(dt, time, runTime) {
    things.begin();
    for (const o of standing) {
      if (o.wait > 0) o.wait -= dt;
      else if (o.dying) { o.grown -= dt / .9; if (o.grown <= 0) { standing.delete(o); continue; } }
      else if (o.grown < 1) o.grown = Math.min(1, o.grown + dt / 1.1);
      if (o.grown <= .01) continue;
      const grow = Math.max(.001, o.dying ? smooth(o.grown) : spring(o.grown));
      for (const p of o.parts) things.put(p, o.tile.X, o.tile.top, o.tile.Z, o.rot, grow, time, runTime);
    }
    things.end();
  }

  return {
    // compare field and picture: old things wither, new ones sprout, each with its own delay
    sync(field, instant = false) {
      for (const t of tiles) if (t.play) {
        const k = stage(field, t.i), palette = VILLAGE.tile[k];
        t.toColor.set(palette[Math.floor(t.v * palette.length)]);
        if (instant) { t.color.copy(t.toColor); t.top = t.h + VILLAGE.lift[k]; }
        if (k === t.stage) continue;
        if (t.thing) { t.thing.dying = true; t.thing.wait = t.v * .7; }
        t.thing = null;
        t.stage = k;
        if (k) {
          t.thing = { tile: t, grown: instant ? 1 : 0, wait: instant ? 0 : .35 + t.v * .8, ...cellModel(t.x, t.y, k) };
          standing.add(t.thing);
        }
      }
    },
    // returns how dark it is, 0..1
    draw({ dt, time, runTime, hour }) {
      const night = daylight.update(hour, time);
      drawTiles(dt);
      drawThings(dt, time, runTime);
      clouds.update(time);
      birds.update(time);
      controls.update();
      renderer.render(scene, camera);
      return night;
    },
    onFrame: f => renderer.setAnimationLoop(f),
  };
}

// tiles of the playing field and the rim, with soil and rock hanging below
function createGround(scene) {
  const tiles = [], under = [], r = rng(3), decor = createInstances(scene, 2600);
  decor.begin();
  for (let y = -5; y < N + 5; y++) for (let x = -5; x < N + 5; x++) {
    const e = edge(x, y);
    if (e >= RIM) continue;
    const play = inside(x, y), X = x - C, Z = y - C, h = groundHeight(x, y), depth = Math.max(0, 1 - Math.hypot(X, Z) / 18);
    // v: the tile's own random number, picks its shade and delays
    const t = { x, y, X, Z, h, play, i: play ? y * N + x : -1, v: r(), top: h, stage: -1, thing: null, color: new THREE.Color(), toColor: new THREE.Color() };
    tiles.push(t);
    if (!play) {
      t.color.set(of(r, VILLAGE.rim));
      t.toColor.copy(t.color);
      const m = rimModel(x, y);
      for (const p of m.parts) decor.put(p, X, h, Z, m.rot, 1, 0, 0);
    }
    const soil = 1.1 + depth * 2 + r() * .7, rock = 1 + depth * 8 + r() * 1.7;
    under.push([X, h - .55 - soil / 2, Z, .985, soil, of(r, VILLAGE.soil)]);
    if (e < .6) under.push([X, h - .5 - soil - rock / 2, Z, .965, rock, of(r, VILLAGE.rock)]);
  }
  decor.end();

  const underMesh = coloredInstances(GEO.box, MAT.std, under.length), color = new THREE.Color();
  O.rotation.set(0, 0, 0);
  under.forEach(([X, Y, Z, w, h, c], i) => {
    O.position.set(X, Y, Z);
    O.scale.set(w, h, w);
    O.updateMatrix();
    underMesh.setMatrixAt(i, O.matrix);
    underMesh.setColorAt(i, color.set(c));
  });
  const tileMesh = coloredInstances(new RoundedBoxGeometry(.985, .6, .985, 2, .07), MAT.smooth, tiles.length);
  for (const mesh of [underMesh, tileMesh]) { mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh); }
  return { tiles, tileMesh };
}
