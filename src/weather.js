// Weather: rain with a rainbow after it, snowfall, fog. Follows the days, never affects the cells.
import * as THREE from 'three';
import { rng } from './random.js';
import { SEASONS, SEASON_DAYS } from './seasons.js';
import { PHONE } from './quality.js';
import { createMist } from './mist.js';

export const KINDS = ['clear', 'rain', 'rainbow', 'fog', 'snow'];
// how likely a day has some weather; the rest of the days are clear
const CHANCES = {
  summer: { rain: .4 },
  autumn: { rain: .4, fog: .3 },
  winter: { snow: .65, fog: .1 },
  spring: { rain: .45, fog: .15 },
};
const DROPS = PHONE ? 500 : 900, WIDE = 15.5, HIGH = 15; // they fall only over the island

// What a day brings, at most one thing. luck: a number of this game, so that every game has its own weather
function forecast(day, luck) {
  if (day < 1) return { kind: 'clear' }; // the first day is always clear
  const r = rng(luck + day * 7919), chances = CHANCES[SEASONS[Math.floor(day / SEASON_DAYS) % 4]];
  let dice = r();
  const kind = Object.keys(chances).find(k => (dice -= chances[k]) < 0) ?? 'clear';
  const from = kind === 'fog' ? 4.5 + r() : 7 + r() * 6, long = kind === 'fog' ? 4 : 5 + r() * 3; // hours
  return { kind, from, to: from + long };
}
const RAINBOW = 3; // hours it stays after the rain
function kindAt(days, luck) {
  const hour = days % 1 * 24, { kind, from, to } = forecast(Math.floor(days), luck);
  if (hour >= from && hour < to) return kind;
  return kind === 'rain' && hour >= to && hour < to + RAINBOW ? 'rainbow' : 'clear';
}

// on every morning without ice there is a little mist over the water, 0..1
function morningMist(days, snow) {
  const hour = days % 1 * 24;
  return THREE.MathUtils.smoothstep(hour, 3.5, 5) * (1 - THREE.MathUtils.smoothstep(hour, 7.5, 9.5)) * (1 - snow);
}

// drops or flakes, moved by the graphics card. Every one turns to the camera
function createFalling(scene, { width, height, speed, drift, color, round, opacity }) {
  const r = rng(21), at = [], corner = [], index = [], own = [];
  for (let i = 0; i < DROPS; i++) {
    const a = r() * 6.283, far = Math.sqrt(r()) * WIDE, seed = r(), y = r() * HIGH;
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { at.push(Math.cos(a) * far, y, Math.sin(a) * far); corner.push(u, v); own.push(seed); }
    index.push(...[0, 1, 2, 0, 2, 3].map(k => i * 4 + k));
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  geometry.setAttribute('corner', new THREE.Float32BufferAttribute(corner, 2));
  geometry.setAttribute('own', new THREE.Float32BufferAttribute(own, 1));
  geometry.setIndex(index);
  const U = { time: { value: 0 }, amount: { value: 0 }, light: { value: 1 }, color: { value: new THREE.Color().setStyle(color, THREE.LinearSRGBColorSpace) } }; // written to the screen as it is
  const mesh = new THREE.Mesh(geometry, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `
      attribute vec2 corner; attribute float own; uniform float time, amount; varying vec2 c; varying float show;
      void main() {
        vec3 p = position; float fall = time * ${speed.toFixed(2)} * (.8 + .4 * own);
        p.y = mod(p.y - fall, ${HIGH.toFixed(1)});
        p.x += sin(time * .7 + own * 40.) * ${drift.toFixed(2)}; p.z += cos(time * .5 + own * 60.) * ${drift.toFixed(2)};
        c = corner; show = step(own, amount) * smoothstep(0., 3., ${HIGH.toFixed(1)} - p.y) * smoothstep(0., .6, p.y);
        vec4 q = viewMatrix * vec4(p, 1.);
        vec3 up = ${round ? 'vec3(0., 1., 0.)' : 'normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz)'}, side = ${round ? 'vec3(1., 0., 0.)' : 'normalize(cross(up, vec3(0., 0., 1.)))'};
        q.xyz += (side * corner.x * ${width.toFixed(3)} + up * corner.y * ${height.toFixed(3)}) * (.7 + .6 * own);
        gl_Position = projectionMatrix * q;
      }`,
    fragmentShader: `
      varying vec2 c; varying float show; uniform vec3 color; uniform float light;
      void main() { float a = show * ${opacity.toFixed(2)} * ${round ? '(1. - smoothstep(.6, 1., length(c)))' : '(1. - abs(c.y) * .6)'}; if (a < .01) discard; gl_FragColor = vec4(color * light, a); }`,
  }));
  mesh.frustumCulled = false;
  scene.add(mesh);
  return (amount, time, night) => {
    mesh.visible = amount > .01;
    U.amount.value = amount; U.time.value = time % 3600; U.light.value = 1 - night * .35;
  };
}

// an arch that stands behind the island, whichever way the camera looks
function createRainbow(scene) {
  const U = { strength: { value: 0 } };
  const arch = new THREE.Mesh(new THREE.RingGeometry(17, 19.8, 96, 1, 0, Math.PI), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `varying vec2 p; void main() { p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `
      varying vec2 p; uniform float strength;
      void main() {
        float q = clamp((length(p) - 17.) / 2.8, 0., 1.); // 0 violet inside, 1 red outside
        vec3 c = .72 + .28 * cos(6.283 * ((1. - q) * .8 - vec3(0., .33, .67)));
        gl_FragColor = vec4(c, strength * .42 * smoothstep(0., .25, q) * smoothstep(1., .75, q) * smoothstep(0., 7., p.y));
      }` }));
  scene.add(arch);
  return (strength, camera) => {
    arch.visible = strength > .01;
    U.strength.value = strength;
    const a = Math.atan2(camera.position.x, camera.position.z);
    arch.position.set(-Math.sin(a) * 7, -6.5, -Math.cos(a) * 7);
    arch.rotation.y = a;
  };
}

export function createWeather(scene, camera, { calm }) {
  const rain = createFalling(scene, { width: .019, height: .32, speed: 11, drift: 0, color: '#e4f1fa', opacity: .6 });
  const snow = createFalling(scene, { width: .075, height: .075, speed: 1.1, drift: .5, color: '#ffffff', round: true, opacity: .95 });
  const rainbow = createRainbow(scene), mist = createMist(scene), light = new THREE.Color(), WHITE = new THREE.Color(1, 1, 1), luck = Math.floor(Math.random() * 1e6);
  const now = { rain: 0, snow: 0, fog: 0, rainbow: 0 };
  scene.fog = new THREE.FogExp2('#ffffff', 0); // a light haze, the mist itself lies on the ground
  const weather = {
    forced: null, // one of KINDS to have it now, null to follow the days
    gloom: 0, // how much the clouds hide the sun, 0..1
    // snow: how much of it lies, water: tiles that are water now
    update({ dt, time, days, night, snow: lying, water }) {
      const kind = weather.forced ?? kindAt(days, luck), f = 1 - Math.exp(-dt * .7); // changes within a few seconds
      for (const k in now) now[k] += ((k === kind ? 1 : 0) - now[k]) * f;
      weather.gloom = Math.min(1, now.rain + now.snow * .55 + now.fog * .3);
      rain(calm ? 0 : now.rain, time, night); // nothing falls when the system asks for less motion
      snow(calm ? 0 : now.snow, time, night);
      rainbow(now.rainbow * (1 - night), camera);
      scene.fog.density = now.fog * .3 / camera.position.length(); // the same haze from near and from afar
      light.copy(scene.fog.color).convertLinearToSRGB().lerp(WHITE, .55 - night * .2);
      mist.update({ dt, time, water, ground: now.fog, lake: Math.max(now.fog, morningMist(days, lying) * (1 - now.rain)), color: light });
    },
  };
  return weather;
}
