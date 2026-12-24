// Draws many model parts cheaply: one InstancedMesh per shape, refilled from scratch when needed.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const triangle = new THREE.Shape([new THREE.Vector2(-.5, 0), new THREE.Vector2(.5, 0), new THREE.Vector2(0, 1)]);
export const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1),
  rbox: new RoundedBoxGeometry(1, 1, 1, 2, .09),
  cone: new THREE.ConeGeometry(1, 1, 8),
  tent: new THREE.ConeGeometry(1, 1, 4),
  blade: new THREE.ConeGeometry(1, 1, 4),
  ball: new THREE.IcosahedronGeometry(1, 1),
  gem: new THREE.IcosahedronGeometry(1, 0),
  cyl: new THREE.CylinderGeometry(.85, 1, 1, 10),
  wheel: new THREE.CylinderGeometry(1, 1, 1, 9).rotateZ(Math.PI / 2),
  gable: new THREE.ExtrudeGeometry(triangle, { depth: 1, bevelEnabled: false }).translate(0, 0, -.5),
};
export const MAT = {
  std: new THREE.MeshStandardMaterial({ roughness: .95, flatShading: true }),
  smooth: new THREE.MeshStandardMaterial({ roughness: .92 }),
  glow: new THREE.MeshBasicMaterial(),
};

export function coloredInstances(geometry, material, count) {
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3);
  mesh.frustumCulled = false;
  return mesh;
}

const O = new THREE.Object3D();
O.rotation.order = 'YXZ';

export function createInstances(scene, capacity) {
  const meshes = new Map();
  function meshFor(p) {
    const key = p.geo + (p.glow ? 'G' : '') + (p.noShadow ? 'N' : '');
    let mesh = meshes.get(key);
    if (!mesh) {
      mesh = coloredInstances(GEO[p.geo], p.glow ? MAT.glow : MAT.std, capacity);
      mesh.castShadow = !p.noShadow && !p.glow;
      mesh.receiveShadow = !p.glow;
      mesh.count = 0;
      meshes.set(key, mesh);
      scene.add(mesh);
    }
    return mesh;
  }
  return {
    begin() { for (const m of meshes.values()) m.count = 0; },
    // part p of a model standing at X, Y, Z; rot: turn of the model, grow: its scale,
    // time: always runs, runTime: stops on pause
    put(p, X, Y, Z, rot, grow, time, runTime, color = p.col) {
      const mesh = meshFor(p);
      if (mesh.count >= capacity) return;
      const c = Math.cos(rot), s = Math.sin(rot);
      let x = p.x * c + p.z * s, y = p.y, z = -p.x * s + p.z * c, k = grow, rx = 0, rz = p.tilt || 0;
      if (p.sway) { rz = -Math.sin(time * 1.1 + X * .35 + Z * .25) * p.sway; x -= rz * p.y * .6; }
      if (p.anim === 'smoke') { const q = (time * .22 + p.p) % 1; y += q * .9; x += q * .3; k *= Math.sin(q * Math.PI) * (.6 + q); }
      else if (p.anim === 'spin') { // turns around the point x, y, z, shifted from it by arm (outwards) and side
        rz = time * .7 + p.p;
        const dx = Math.cos(rz) * p.side - Math.sin(rz) * p.arm;
        x += dx * c; z -= dx * s; y += Math.sin(rz) * p.side + Math.cos(rz) * p.arm;
      }
      else if (p.anim === 'glint') k *= Math.max(.001, Math.sin(time * .8 + p.p));
      else if (p.anim === 'wheel') rx = runTime * 2;
      const spread = p.rooted ? 1 : grow; // rooted parts grow out of the ground in place, others together from the center of the tile
      O.position.set(X + x * spread, Y + y * grow, Z + z * spread);
      O.rotation.set(rx, rot + (p.r || 0), rz);
      O.scale.set(p.sx * k, p.sy * k, p.sz * k);
      O.updateMatrix();
      mesh.setMatrixAt(mesh.count, O.matrix);
      mesh.setColorAt(mesh.count++, color);
    },
    end() { for (const m of meshes.values()) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; },
  };
}
