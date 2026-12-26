// Time of day: sky, sun, moon and stars. Follows the generations, never affects the cells.
import * as THREE from 'three';
import { SHADOW_SIZE } from './quality.js';

export const DAY_LENGTH = 100, START_HOUR = 6; // DAY_LENGTH: generations per day
const DAWN = 5, DUSK = 21; // the sun is up between DAWN and DUSK
// [hour, sky top / middle / bottom, ambient from sky / from ground / strength, sun or moon color / strength, cloud color / own light, night 0..1]
const NIGHT = ['#0c1430', '#1d2a52', '#46466f', '#6d86c9', '#3a3358', 1.35, '#a9c3ff', 1.7, '#8287a0', '#1b1e30', 1];
const NOON = ['#9cc4d4', '#e6e3cf', '#f8d3ae', '#d8ecf5', '#a98a5c', 1.7, '#ffd9a0', 3.1, '#fffaf0', '#3a3631', 0];
const HOURS = [
  [0, ...NIGHT],
  [4.3, ...NIGHT],
  [6, '#7f93bd', '#e6b3b4', '#ffcf9f', '#c3bfe0', '#a07a68', 1.45, '#ffb08a', 2.4, '#ffdcd0', '#40302f', .15],
  [8.5, ...NOON],
  [16.5, ...NOON],
  [19.3, '#7d9cc0', '#f0bf94', '#ff9f6b', '#e3c7c4', '#a8764f', 1.45, '#ff9a54', 3, '#ffd3ae', '#46302a', .05],
  [20.6, '#3f4a80', '#b06f8c', '#f08a68', '#a596c8', '#7a5258', 1.35, '#ff7f5a', 2, '#d99aa0', '#3a2632', .5],
  [22, ...NIGHT],
  [24, ...NIGHT],
].map(([h, ...v]) => [h, v.map((q, i) => typeof q === 'number' ? q : i < 3 ? new THREE.Color().setStyle(q, THREE.LinearSRGBColorSpace) : new THREE.Color(q))]); // the sky is mixed in sRGB, like a CSS gradient

export function createDaylight(scene, clouds, birds) {
  const now = HOURS[0][1].map(q => q.isColor ? q.clone() : q), [top, mid, low, ambientSky, ambientGround, , lightColor, , cloudColor, cloudGlow] = now;
  const ambient = new THREE.HemisphereLight(), light = new THREE.DirectionalLight(); // one light plays both the sun and the moon
  light.castShadow = true; light.shadow.mapSize.set(SHADOW_SIZE, SHADOW_SIZE); light.shadow.radius = 5; light.shadow.normalBias = .04;
  Object.assign(light.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 95 });
  const U = { top: { value: top }, mid: { value: mid }, low: { value: low }, night: { value: 0 }, gloom: { value: 0 }, time: { value: 0 }, aspect: { value: 1 }, sun: { value: new THREE.Vector2() }, moon: { value: new THREE.Vector2() }, glow: { value: new THREE.Vector3() } };
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false,
    vertexShader: `varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 1., 1.); }`,
    fragmentShader: `
      varying vec2 v; uniform vec3 top, mid, low, glow; uniform vec2 sun, moon; uniform float night, time, aspect, gloom;
      float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float blob(vec2 p, vec2 c, float r) { return 1. - smoothstep(r * .8, r, length(p - c)); }
      void main() {
        vec3 c = v.y > .5 ? mix(mid, top, v.y * 2. - 1.) : mix(low, mid, v.y * 2.);
        vec2 p = vec2(v.x * aspect, v.y), s = vec2(sun.x * aspect, sun.y), m = vec2(moon.x * aspect, moon.y);
        // sun: soft disc with a wide halo
        float d = length(p - s); c = mix(c, glow, (1. - gloom) * (1. - night) * .45 * exp(-d * d * 14.)); c = mix(c, vec3(1., .97, .86), (1. - gloom * .95) * (1. - night) * (1. - smoothstep(.036, .044, d)));
        // stars: at most one per grid square, twinkling slowly
        vec2 g = p * 34., id = floor(g); float a = hash(id), b = hash(id + 17.3), size = .025 + .05 * b * b;
        float star = step(.45, a) * (1. - smoothstep(size * .4, size, length(fract(g) - .15 - .7 * vec2(hash(id + 3.1), hash(id + 9.7)))));
        star *= (.35 + .65 * b) * (.8 + .2 * sin(time * (.6 + a) + b * 40.)) * smoothstep(.05, .7, v.y);
        // moon: disc with a few craters
        d = length(p - m); float disc = 1. - smoothstep(.040, .043, d); vec2 q = (p - m) / .042;
        float crater = max(max(blob(q, vec2(-.3, .25), .3), blob(q, vec2(.35, -.1), .22)), max(blob(q, vec2(-.1, -.45), .18), blob(q, vec2(.25, .5), .13)));
        c += (1. - gloom * .9) * night * (star * smoothstep(.45, 1., night) * (1. - disc) * vec3(.87, .91, 1.) + .22 * exp(-d * 9.) * vec3(.65, .75, 1.));
        c = mix(c, vec3(.96, .95, .88) - crater * .09, disc * night * (1. - gloom * .85));
        gl_FragColor = vec4(c + (hash(gl_FragCoord.xy * .01) - .5) / 255., 1.);
      }` }));
  sky.onBeforeRender = (renderer, scene, camera) => { U.aspect.value = camera.aspect; }; // the picture for sharing is square
  sky.frustumCulled = false; sky.renderOrder = -1; scene.add(ambient, light, sky);
  const arc = (u, out) => out.set(.08 + u * .84, .5 + Math.sin(u * Math.PI) * .4); // path across the screen
  const grey = new THREE.Color();
  // clouds take the color out of the sky
  const dull = (c, gloom) => { const v = (c.r * .3 + c.g * .59 + c.b * .11) * .86; c.lerp(grey.setRGB(v * .95, v, v * 1.06), gloom * .75); };
  // gloom: how much the clouds hide the sun, 0..1
  return { update(hour, time, gloom) {
    const i = HOURS.findIndex(q => q[0] > hour), [h0, a] = HOURS[i - 1], [h1, b] = HOURS[i], f = THREE.MathUtils.smoothstep(hour, h0, h1);
    a.forEach((q, j) => { if (q.isColor) now[j].lerpColors(q, b[j], f); else now[j] = q + (b[j] - q) * f; });
    for (const c of [top, mid, low, lightColor, cloudColor]) dull(c, gloom);
    scene.fog.color.copy(low).lerp(mid, .6).convertSRGBToLinear(); // the sky is in sRGB already
    const isDay = hour >= DAWN && hour < DUSK, sunU = (hour - DAWN) / (DUSK - DAWN), moonU = ((hour - DUSK + 24) % 24) / (24 - DUSK + DAWN), u = isDay ? sunU : moonU, up = Math.sin(u * Math.PI);
    light.position.set(-Math.cos(u * Math.PI) * 32, 7 + up * 27, 12); light.color.copy(lightColor);
    light.intensity = now[7] * (1 - gloom * .6) * THREE.MathUtils.smoothstep(up, 0, .22); // fades out before the sun and the moon swap
    ambient.color.copy(ambientSky); ambient.groundColor.copy(ambientGround); ambient.intensity = now[5] * (1 + gloom * .12);
    clouds.color.copy(cloudColor); clouds.emissive.copy(cloudGlow); birds.opacity = (1 - now[10]) * (1 - gloom); birds.visible = birds.opacity > .01;
    const c = low.clone().lerp(mid, .3); U.glow.value.set(Math.min(1, c.r * 1.12), c.g, c.b); U.night.value = now[10]; U.gloom.value = gloom; U.time.value = time;
    // outside its hours each disc waits below the screen
    if (isDay) arc(sunU, U.sun.value); else U.sun.value.set(0, -9); if (isDay) U.moon.value.set(0, -9); else arc(moonU, U.moon.value);
    return now[10];
  } };
}
