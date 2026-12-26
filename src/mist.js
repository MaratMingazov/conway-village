// Mist: soft patches that drift low over the ground, so that trees and roofs stick out of them.
import * as THREE from 'three';
import { rng } from './random.js';

const PATCHES = 34, LAKES = 90; // most patches over the island and over the water at once

export function createMist(scene) {
  const r = rng(31), quad = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute('position', quad.attributes.position);
  geometry.setIndex(quad.index);
  // place: x, y, z and size, look: strength and own number
  const place = new THREE.InstancedBufferAttribute(new Float32Array((PATCHES + LAKES) * 4), 4), look = new THREE.InstancedBufferAttribute(new Float32Array((PATCHES + LAKES) * 2), 2);
  geometry.setAttribute('place', place);
  geometry.setAttribute('look', look);
  const U = { time: { value: 0 }, color: { value: new THREE.Color() } };
  const mesh = new THREE.Mesh(geometry, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `
      attribute vec4 place; attribute vec2 look; varying vec2 c, w, l;
      void main() { c = position.xz; vec3 p = place.xyz + position * place.w; w = p.xz; l = look; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: `
      varying vec2 c, w, l; uniform float time; uniform vec3 color;
      float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
        return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
      void main() {
        vec2 q = w * .55 + l.y * 9. + time * vec2(.05, .03);
        float a = l.x * smoothstep(1., .1, length(c)) * smoothstep(.15, .85, noise(q) * .65 + noise(q * 2.3) * .35);
        if (a < .004) discard;
        gl_FragColor = vec4(color, a);
      }` }));
  mesh.frustumCulled = false;
  scene.add(mesh);

  const patches = Array.from({ length: PATCHES }, () => {
    const a = r() * 6.283, far = Math.sqrt(r()) * 13;
    return { x: Math.cos(a) * far, z: Math.sin(a) * far, y: .45 + r() * .9, size: 3.5 + r() * 3, own: r(), way: r() * 6.283 };
  });
  const lakes = new Map(); // tile with water → how much mist is over it, 0..1
  return {
    // water: tiles that are water now, ground: mist over the whole island, lake: over the water, 0..1; color: of the light, in sRGB
    update({ dt, time, water, ground, lake, color }) {
      const f = 1 - Math.exp(-dt * .8);
      for (const t of water) if (!lakes.has(t) && lakes.size * 2 < LAKES) lakes.set(t, 0);
      for (const [t, there] of lakes) {
        const next = there + (+water.includes(t) - there) * f;
        if (next < .01 && !water.includes(t)) lakes.delete(t); else lakes.set(t, next);
      }
      let n = 0;
      const put = (x, y, z, size, strength, own) => { if (strength > .004) { place.setXYZW(n, x, y, z, size); look.setXY(n++, strength, own); } };
      for (const p of patches) put(p.x + Math.sin(time * .03 + p.way) * 2, p.y, p.z + Math.cos(time * .025 + p.way) * 2, p.size, ground * .6, p.own);
      for (const [t, there] of lakes) for (const k of [0, 1]) {
        const own = t.v + k * .37;
        put(t.X + Math.sin(time * .11 + own * 20) * .35, t.shown + .3 + k * .32, t.Z + Math.cos(time * .09 + own * 30) * .35, 1.7 - k * .3, lake * there * .62, own);
      }
      geometry.instanceCount = n;
      mesh.visible = n > 0;
      place.needsUpdate = look.needsUpdate = n > 0;
      U.time.value = time % 3600;
      U.color.value.copy(color);
    },
  };
}
