// Clouds and birds drifting around the island.
import * as THREE from 'three';
import { rng } from './random.js';

export function createClouds(scene) {
  const clouds = [], r = rng(8), puff = new THREE.IcosahedronGeometry(1, 3);
  const material = new THREE.MeshStandardMaterial({ roughness: 1 }); // colors come from the time of day
  for (let i = 0; i < 9; i++) {
    const cloud = new THREE.Group(), n = 4 + Math.floor(r() * 3);
    for (let j = 0; j < n; j++) {
      const m = new THREE.Mesh(puff, material), q = 1.35 - Math.abs(j - (n - 1) / 2) * .3 + r() * .3;
      m.scale.set(q * 1.25, q * .72, q);
      m.position.set((j - (n - 1) / 2) * 1.3, q * .3, (r() - .5) * .9);
      cloud.add(m);
    }
    cloud.userData = { a: i / 9 * 6.283 + r() * .4, r: 25 + r() * 13, y: -12 + r() * 8 };
    clouds.push(cloud);
    scene.add(cloud);
  }
  return { material, update(time) {
    for (const cloud of clouds) {
      const u = cloud.userData, a = u.a + time * .007;
      cloud.position.set(Math.cos(a) * u.r, u.y + Math.sin(time * .2 + u.a) * .3, Math.sin(a) * u.r);
      cloud.rotation.y = -a + 1.57;
    }
  } };
}

// a bird is two wings, it looks along +z
export function createBird(material) {
  const bird = new THREE.Group();
  for (const side of [1, -1]) {
    const wing = new THREE.BufferGeometry();
    wing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -.13, 0, 0, .13, side * .5, 0, .08], 3));
    bird.add(new THREE.Mesh(wing, material));
  }
  return bird;
}
export function flap(bird, t, wide) {
  bird.children[0].rotation.z = Math.sin(t) * wide;
  bird.children[1].rotation.z = -Math.sin(t) * wide;
}

export function createBirds(scene) {
  const birds = [];
  const material = new THREE.MeshBasicMaterial({ color: '#fffdf5', side: THREE.DoubleSide, transparent: true }); // fades out at night
  for (let i = 0; i < 5; i++) {
    const bird = createBird(material);
    birds.push(bird);
    scene.add(bird);
  }
  return { material, update(time) {
    birds.forEach((bird, i) => {
      const a = -time * .13 - i * .07, r = 12 + (i % 2) * 1.3;
      bird.position.set(Math.cos(a) * r, 6.5 + Math.sin(time * .4 + i) * .4, Math.sin(a) * r);
      bird.rotation.y = -a + Math.PI;
      flap(bird, time * 5 + i, .45);
    });
  } };
}
