// What answers a click: a ripple through the ground, flying petals, birds leaving a nearby tree. Only for the eye.
import * as THREE from 'three';
import { GEO, coloredInstances } from './instances.js';
import { createBird, flap } from './scenery.js';

const PETALS = ['#f6b6c1', '#fbd3d9', '#fff4e2', '#f7d676', '#c9b3e6', '#a9cf6b'], LEAVES = ['#c9a45c', '#b98a4a', '#9fb25a', '#d9b978'];
const MANY = 240; // petals in the air at once
const REACH = 3.4; // tiles the ripple runs through
const TREE_REACH = 3.5, REST = 8; // how far a click scares birds; seconds before the same tree has birds again
const FLIGHT = 4; // seconds a scared bird is seen
const O = new THREE.Object3D();
const pick = list => list[Math.floor(Math.random() * list.length)], spread = n => (Math.random() - .5) * n;

export function createTouch(scene, tiles, isTree, birdMaterial) {
  const material = new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true });
  const mesh = coloredInstances(GEO.gem, material, MANY), color = new THREE.Color();
  mesh.count = 0;
  scene.add(mesh);
  let petals = [], birds = [], ripples = [], now = 0;

  function throwPetals({ X, Z, top }, planted) {
    for (let n = planted ? 14 : 7; n--;) {
      const a = Math.random() * 6.28, out = planted ? .25 + Math.random() * .5 : .15 + Math.random() * .3;
      petals.push({ x: X, y: top + .25, z: Z, vx: Math.cos(a) * out, vy: planted ? .8 + Math.random() * .7 : .4 + Math.random() * .3, vz: Math.sin(a) * out,
        ground: top, age: 0, life: 2.6 + Math.random() * 1.6, size: .085 + Math.random() * .06, turn: spread(3.5), color: pick(planted ? PETALS : LEAVES) });
    }
    petals = petals.slice(-MANY);
  }
  function scareBirds({ X, Z }) {
    const far = t => Math.hypot(t.X - X, t.Z - Z);
    const tree = tiles.filter(t => t.look && isTree(t.look) && far(t) < TREE_REACH && !(now - t.birdsLeft < REST)).sort((a, b) => far(a) - far(b))[0];
    if (!tree) return;
    tree.birdsLeft = now;
    const away = Math.atan2(tree.Z - Z, tree.X - X) || Math.random() * 6.28;
    for (let i = 0; i < 3; i++) {
      const body = createBird(birdMaterial), a = away + (i - 1) * .55 + spread(.3);
      body.position.set(tree.X, tree.top + 1.3, tree.Z);
      body.rotation.y = Math.atan2(Math.cos(a), Math.sin(a));
      scene.add(body);
      birds.push({ body, vx: Math.cos(a) * 1.8, vz: Math.sin(a) * 1.8, age: 0, start: Math.random() * 6 });
    }
  }

  return {
    // planted: the cell came alive, otherwise it was removed
    at(tile, planted) {
      ripples.push({ tile, start: now });
      throwPetals(tile, planted);
      scareBirds(tile);
    },
    // how much a tile is lifted by the ripples right now
    lift(tile) {
      let y = 0;
      for (const r of ripples) {
        const far = Math.hypot(tile.X - r.tile.X, tile.Z - r.tile.Z), t = now - r.start - far * .14;
        if (far < REACH && t > 0) y -= .13 * (1 - far / REACH) * Math.exp(-2.4 * t) * Math.sin(5 * t);
      }
      return y;
    },
    update(dt) {
      now += dt;
      ripples = ripples.filter(r => now - r.start < 3);
      petals = petals.filter(p => (p.age += dt) < p.life);
      petals.forEach((p, i) => {
        const slow = Math.exp(-.8 * dt);
        p.vx *= slow; p.vz *= slow;
        p.vy = Math.max(-.32, p.vy - .9 * dt); // petals are light: they float up and sink slowly
        p.x += (p.vx + Math.sin(p.age * 1.8 + p.turn * 2) * .28) * dt; p.z += p.vz * dt;
        p.y = Math.max(p.ground + .03, p.y + p.vy * dt);
        const k = p.size * Math.min(1, p.age * 3, (p.life - p.age) * 1.2);
        O.position.set(p.x, p.y, p.z);
        O.rotation.set(p.age * p.turn, p.turn, p.age * p.turn * .6);
        O.scale.set(k, k * .25, k * .7);
        O.updateMatrix();
        mesh.setMatrixAt(i, O.matrix);
        mesh.setColorAt(i, color.set(p.color));
      });
      mesh.count = petals.length;
      mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = petals.length > 0;

      birds = birds.filter(b => {
        b.age += dt;
        const t = b.age;
        b.body.position.x += b.vx * dt; b.body.position.z += b.vz * dt;
        b.body.position.y += (1.7 - t * .15) * dt;
        b.body.scale.setScalar(.7 * Math.min(1, t * 2, Math.max(0, FLIGHT - t) * .8));
        flap(b.body, t * 10 + b.start, .55);
        if (b.age < FLIGHT) return true;
        scene.remove(b.body);
        for (const wing of b.body.children) wing.geometry.dispose();
        return false;
      });
    },
  };
}
