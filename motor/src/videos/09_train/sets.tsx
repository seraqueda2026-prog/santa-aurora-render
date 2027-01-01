// 09_train sets: the car interiors (tail, front, greenhouse, aquarium, school, office), the snow outside and the window scenery.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookToon, lookColor} from '../../engine/look/look';
import {W, CH, ZB, ZF, WIN_Y0, WIN_Y1, TRAIN_W} from './places';
import {type PersonP} from '../../engine/chars/rig';

type V3 = [number, number, number];
const FONT = '"Archivo Black", Impact, sans-serif';
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const tx = (c: HTMLCanvasElement, rx = 0, ry = 0) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rx) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
const rep = (t: THREE.Texture) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };
const hz = (n: number) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };

// ---------------- geometry builder (one merged mesh per material key; same as 02_elon) ----------------
export const G = {
  box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(1, 1, 1, 20), cyl10: new THREE.CylinderGeometry(1, 1, 1, 10),
  sph: new THREE.SphereGeometry(1, 18, 12), cone: new THREE.ConeGeometry(1, 1, 16), plane: new THREE.PlaneGeometry(1, 1),
  tor: new THREE.TorusGeometry(1, 0.06, 8, 32),
};
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
class Bk {
  B: Record<string, THREE.BufferGeometry[]> = {};
  base = new THREE.Matrix4();
  add(k: string, g: THREE.BufferGeometry, col: string, p: V3, s: V3, r: V3 = [0, 0, 0], uvs?: [number, number]) {
    const c = g.index ? g.toNonIndexed() : g.clone();
    _m.compose(_v.set(...p), _q.setFromEuler(_e.set(r[0], r[1], r[2])), _s.set(...s)); c.applyMatrix4(this.base.clone().multiply(_m));
    const n = c.attributes.position.count, P = c.attributes.position, N = c.attributes.normal, colA = new Float32Array(n * 3); _c.copy(lookColor(col));
    for (let i = 0; i < n; i++) colA.set([_c.r, _c.g, _c.b], i * 3);
    c.setAttribute('color', new THREE.BufferAttribute(colA, 3));
    if (uvs) { const uv = c.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < n; i++) { const nx = Math.abs(N.getX(i)), ny = Math.abs(N.getY(i)), x = P.getX(i), y = P.getY(i), z = P.getZ(i);
        if (ny > 0.7) uv.setXY(i, x / uvs[0], z / uvs[1]); else if (nx > 0.7) uv.setXY(i, z / uvs[0], y / uvs[1]); else uv.setXY(i, x / uvs[0], y / uvs[1]); } }
    (this.B[k] ??= []).push(c);
  }
  box(k: string, col: string, p: V3, s: V3, r?: V3, uvs?: [number, number]) { this.add(k, G.box, col, p, s, r, uvs); }
  tube(k: string, col: string, a: V3, b: V3, r: number, g = G.cyl10) {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    const c = g.index ? g.toNonIndexed() : g.clone(); _m.compose(_v.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, _s.set(r, len, r)); c.applyMatrix4(this.base.clone().multiply(_m));
    const n = c.attributes.position.count, colA = new Float32Array(n * 3); _c.copy(lookColor(col)); for (let i = 0; i < n; i++) colA.set([_c.r, _c.g, _c.b], i * 3);
    c.setAttribute('color', new THREE.BufferAttribute(colA, 3)); (this.B[k] ??= []).push(c);
  }
  merged(k: string) { const l = this.B[k]; if (!l || !l.length) return null; return mergeGeometries(l.map((g) => { if (g.attributes.uv1) g.deleteAttribute('uv1'); return g; }))!; }
  meshes(M: Record<string, THREE.Material>, noShadow: string[] = [], noRecv: string[] = []) {
    const out: THREE.Mesh[] = [];
    for (const k of Object.keys(this.B)) { const g = this.merged(k); if (!g) continue; const m = new THREE.Mesh(g, M[k] ?? M.col);
      m.castShadow = !noShadow.includes(k); m.receiveShadow = !noRecv.includes(k); m.frustumCulled = false; out.push(m); }
    return out;
  }
}
const Prims: React.FC<{o: THREE.Object3D[]}> = ({o}) => <>{o.map((x, i) => <primitive key={i} object={x} />)}</>;


// ---------------- the landscape seen through the windows and around the train: a forest, hills and snow ----------------
let FOREST: THREE.CanvasTexture | null = null;
const forestTex = () => {
  if (FOREST) return FOREST;
  const [c, g] = cv(2048, 256);
  const sky = g.createLinearGradient(0, 0, 0, 160);
  sky.addColorStop(0, '#7fa6c6'); sky.addColorStop(1, '#e9f1f7');
  g.fillStyle = sky; g.fillRect(0, 0, 2048, 256);
  // far hills
  g.fillStyle = '#c6d6e4'; g.beginPath(); g.moveTo(0, 170);
  for (let x = 0; x <= 2048; x += 32) g.lineTo(x, 146 + 16 * Math.sin(x / 190) + 9 * Math.sin(x / 61 + 1));
  g.lineTo(2048, 256); g.lineTo(0, 256); g.closePath(); g.fill();
  // two rows of pines (far, near) with snow on the tips
  for (let row = 0; row < 2; row++) {
    const base = row ? 222 : 236;
    for (let i = 0; i < 110; i++) {
      const x = (i / 110) * 2048 + (hz(i * 7 + row) - 0.5) * 16;
      const h = (row ? 40 : 66) + hz(i * 3 + row * 11) * (row ? 30 : 48);
      const w = h * 0.3;
      g.fillStyle = row ? '#3e6050' : '#22392f';
      g.beginPath(); g.moveTo(x, base - h); g.lineTo(x - w, base); g.lineTo(x + w, base); g.closePath(); g.fill();
      g.fillStyle = '#eef5fa';
      g.beginPath(); g.moveTo(x, base - h); g.lineTo(x - w * 0.36, base - h * 0.64); g.lineTo(x + w * 0.36, base - h * 0.64); g.closePath(); g.fill();
    }
  }
  g.fillStyle = '#eef4f9'; g.fillRect(0, 236, 2048, 20);
  FOREST = tx(c); FOREST.wrapS = FOREST.wrapT = THREE.RepeatWrapping; FOREST.repeat.set(2, 1);
  return FOREST;
};
/** two big backdrop planes outside the side walls: what the windows show */
const backdrops = (g: THREE.Group) => {
  const mat = new THREE.MeshBasicMaterial({map: forestTex(), color: new THREE.Color(1, 1, 1)});
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(G.plane, mat);
    p.scale.set(110, 10, 1); p.position.set(s * (W + 10), 3.4, (ZF + ZB) / 2);
    p.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; p.frustumCulled = false; g.add(p);
  }
};
// ---------------- one shell per car kind: floor, ceiling, end walls, and side walls with real window openings ----------------
const BAY = 4, PIER = 0.45;
const shell = (b: Bk, wall: string, floor: string, ceil: string, winSides: number[] = [-1, 1]) => {
  const len = ZF - ZB, zc = (ZF + ZB) / 2;
  b.box('floor', floor, [0, -0.05, zc], [2 * W + 0.4, 0.1, len + 0.4]);
  b.box('ceil', ceil, [0, CH + 0.05, zc], [2 * W + 0.4, 0.1, len + 0.4]);
  b.box('wall', wall, [0, CH / 2, ZB - 0.1], [2 * W + 0.4, CH, 0.2]);
  b.box('wall', wall, [0, CH / 2, ZF + 0.1], [2 * W + 0.4, CH, 0.2]);
  const nb = Math.round(len / BAY);
  for (const s of [-1, 1]) {
    const x = s * (W + 0.1), xs = s * (W - 0.03);
    if (!winSides.includes(s)) { b.box('wall', wall, [x, CH / 2, zc], [0.2, CH, len]); continue; }
    for (let i = 0; i < nb; i++) {
      const z0 = ZB + i * BAY, zo = z0 + PIER + (BAY - PIER) / 2, ow = BAY - PIER;
      b.box('wall', wall, [x, CH / 2, z0 + PIER / 2], [0.2, CH, PIER]);                 // pier
      b.box('wall', wall, [x, WIN_Y0 / 2, zo], [0.2, WIN_Y0, ow]);                       // below the window
      b.box('wall', wall, [x, (WIN_Y1 + CH) / 2, zo], [0.2, CH - WIN_Y1, ow]);           // above the window
      b.box('sash', '#25272c', [xs, WIN_Y1 + 0.04, zo], [0.07, 0.1, ow]);                // frame top
      b.box('sash', '#25272c', [xs, WIN_Y0 - 0.04, zo], [0.07, 0.1, ow]);                // frame bottom
      b.box('sash', '#25272c', [xs, (WIN_Y0 + WIN_Y1) / 2, zo], [0.07, WIN_Y1 - WIN_Y0, 0.09]); // mullion
    }
    b.box('wall', wall, [x, CH / 2, ZF - PIER / 2], [0.2, CH, PIER]);
  }
};
const lamps = (b: Bk, every = 6, col = '#ffd58a') => {
  for (let z = -15; z <= 15; z += every) {
    b.add('lampB', G.cyl10, '#5a5a60', [0, CH - 0.14, z], [0.22, 0.12, 0.22]);     // fitting
    b.add('lampB', G.sph, col, [0, CH - 0.26, z], [0.26, 0.14, 0.26]);             // glowing globe
  }
};
const pickSide = (b: Bk, kind: string) => { void b; void kind; };
const buildCar = (kind: string): {g: THREE.Group; anim?: (t: number, f: number) => void; items?: THREE.Object3D[]; tex?: THREE.Texture} => {
  const b = new Bk(), g = new THREE.Group();
  let anim: ((t: number, f: number) => void) | undefined; let items: THREE.Object3D[] | undefined;
  if (kind === 'tail') {
    shell(b, '#6d7178', '#4a4d53', '#50545a');
    // bunks in two lengths on each side, with a gap across the middle of the car so the camera never looks through a bed
    for (const s of [-1, 1]) for (const y of [0.5, 1.4, 2.3]) for (const [z0, z1] of [[-20, -9], [9, 20]] as [number, number][]) {
      const x = s * (W - 0.6), zc = (z0 + z1) / 2, len = z1 - z0;
      b.box('bunk', '#5b5148', [x, y, zc], [0.9, 0.1, len]);                     // the bed frame
      b.box('mattress', '#8f8a80', [x, y + 0.1, zc], [0.84, 0.14, len]);         // mattress
      b.box('blanket', ['#7d7f86', '#8a7c6a', '#6a6f78'][Math.round(y * 3) % 3], [x, y + 0.2, zc], [0.8, 0.06, len]);
      for (let z = z0 + 1.5; z <= z1 - 1.5; z += 3.4) b.box('pillow', '#d8d2c6', [x, y + 0.27, z], [0.5, 0.1, 0.7]);
      for (let z = z0; z <= z1; z += 4.5) b.box('post', '#3a3d42', [s * (W - 0.18), y - 0.45, z], [0.1, 0.95, 0.1]); }
    for (const s of [-1, 1]) for (let z = -18; z <= 18; z += 4.5) b.box('post', '#3a3d42', [s * (W - 0.2), 1.45, z], [0.12, 2.9, 0.12]);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
      const cy = 0.3 + r * 0.6, cx = -1.6 + c * 0.75;
      b.box('crate', ['#8a6a3a', '#7a5c32'][(r + c) % 2], [cx, cy, 5], [0.7, 0.58, 0.9]);
      b.box('strap', '#3a2a1a', [cx, cy, 5], [0.72, 0.6, 0.06]); }
    b.box('door', '#3a3f46', [0, 1.2, ZB + 0.1], [2.4, 2.4, 0.1]);
    b.box('doorwin', '#1b2430', [0, 1.9, ZB + 0.16], [0.9, 0.5, 0.04]);
    lamps(b, 6, '#ffb36b');
  } else if (kind === 'front') {
    shell(b, '#e9dcc0', '#d9c9a7', '#f1e6cf');
    b.box('carpet', '#8a1f2a', [0, 0.01, 0], [1.6, 0.02, 40]);
    for (const s of [-1, 1]) {
      b.box('gold', '#c9a24a', [s * (W - 0.05), 2.9, 0], [0.1, 0.12, 40]);
      b.box('panel', '#d8c39b', [s * (W - 0.04), 1.5, 0], [0.04, 2.4, 40]); }
    for (const [x, z] of [[-1.0, -6], [1.0, 0], [-1.0, 6], [1.0, 12]] as [number, number][]) {
      b.add('table', G.cyl10, '#f4f1ea', [x, 0.92, z], [0.62, 0.06, 0.62]);                // round table top
      b.add('table', G.cyl10, '#5a4a3a', [x, 0.45, z], [0.09, 0.9, 0.09]);                 // pedestal
      b.add('table', G.cyl10, '#4a3a2a', [x, 0.02, z], [0.42, 0.04, 0.42]);                // foot
      for (const [px, pz] of [[0.25, 0.12], [-0.22, -0.2], [0.02, -0.3]] as [number, number][]) {
        b.add('plate', G.cyl10, '#fbfbf7', [x + px, 0.97, z + pz], [0.17, 0.02, 0.17]);     // plate
        b.add('roll', G.cyl10, '#f3f3ea', [x + px, 1.02, z + pz], [0.06, 0.08, 0.06], [0, 0, Math.PI / 2]); // rice roll
        b.add('salmon', G.cyl10, '#f0875e', [x + px + 0.02, 1.06, z + pz], [0.05, 0.02, 0.05], [0, 0, Math.PI / 2]); }
    }
    // a chair behind each table (the seat faces the table): the rich sit at them
    for (const [x, z] of [[-1.0, -6], [1.0, 0], [-1.0, 6], [1.0, 12]] as [number, number][]) {
      const cz = z - 0.85;
      b.add('chair', G.cyl10, '#5a3a24', [x, 0.46, cz], [0.3, 0.07, 0.3]);             // seat
      for (const [lx, lz] of [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]] as [number, number][])
        b.add('chair', G.cyl10, '#3e2818', [x + lx, 0.22, cz + lz], [0.04, 0.44, 0.04]); // legs
      b.add('chair', G.box, '#5a3a24', [x, 0.95, cz - 0.26], [0.56, 0.9, 0.06]);       // back rest
    }
    b.add('lampB', G.sph, '#fff2c4', [0, 2.7, 0], [0.5, 0.25, 0.5]);
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; b.add('gold', G.sph, '#e8c77a', [Math.cos(a) * 0.55, 2.52, Math.sin(a) * 0.55], [0.09, 0.09, 0.09]); }
    b.add('gold', G.cyl10, '#c9a24a', [0, 2.82, 0], [0.9, 0.04, 0.9]);
    lamps(b, 8, '#fff0c0');
  } else if (kind === 'green') {
    shell(b, '#8fb878', '#9c6b43', '#f4f9d8');
    for (const s of [-1, 1]) for (let z = -18; z <= 18; z += 2.6) {
      const x = s * (W - 0.6);
      b.add('pot', G.cyl10, '#8a5a3a', [x, 0.22, z], [0.34, 0.44, 0.34]);
      b.add('plant', G.cone, ['#3fae4a', '#63c255', '#2e9a48'][Math.round(Math.abs(z)) % 3], [x, 1.0, z], [0.5, 1.1, 0.5]);
      b.add('plant', G.sph, '#7ccf5a', [x - s * 0.1, 1.8, z + 0.4], [0.42, 0.5, 0.42]); }
    lamps(b, 8, '#fff7d6');
  } else if (kind === 'aqua') {
    shell(b, '#1f4f78', '#264b63', '#2a3f52', [-1]);
    b.box('tankBase', '#2a2f35', [W - 0.2, 0.25, 0], [0.5, 0.5, 14.4]);
    for (let i = 0; i < 26; i++) b.add('pebble', G.sph, ['#6f6a62', '#8a847a', '#5a5650'][i % 3], [W - 0.45 + hz(i) * 0.3, 0.06, -6.5 + hz(i + 9) * 13], [0.18, 0.08, 0.16]);
    const glass = new THREE.Mesh(G.box, new THREE.MeshBasicMaterial({color: new THREE.Color(0.25, 0.7, 0.95), transparent: true, opacity: 0.22}));
    glass.scale.set(0.03, 2.6, 14); glass.position.set(W - 0.06, 1.6, 0); g.add(glass);
    const fishes: THREE.Object3D[] = [];
    for (let i = 0; i < 10; i++) {
      const m = new THREE.Mesh(G.sph, lookToon({color: i % 2 ? '#ff8a3a' : '#d9e6ee'}, 0.4));
      m.scale.set(0.22, 0.12, 0.1); fishes.push(m); g.add(m); }
    const bubbles: THREE.Object3D[] = [];
    for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(G.sph, new THREE.MeshBasicMaterial({color: '#dff4ff'})); m.scale.setScalar(0.05); bubbles.push(m); g.add(m); }
    items = [...fishes, ...bubbles];
    anim = (t) => {
      fishes.forEach((m, i) => {
        const u = (t * 0.05 + i / 10) % 1;
        m.position.set(W - 0.6, 1.2 + 0.5 * Math.sin(t * 1.3 + i), -6 + 12 * u); m.rotation.y = Math.sin(t * 2 + i) * 0.3; });
      bubbles.forEach((m, i) => { const u = (t * 0.25 + i / 12) % 1; m.position.set(W - 0.5 + 0.1 * Math.sin(i), 0.4 + 2.4 * u, -6 + hz(i) * 12); });
    };
    lamps(b, 6, '#9fdcff');
  } else if (kind === 'school') {
    shell(b, '#e8e2cf', '#8c7b66', '#f4f4ee', [-1, 1]);
    b.box('boardframe', '#8a6a4a', [0, 1.9, ZB + 0.22], [3.9, 1.9, 0.08]);
    b.box('board', '#24402f', [0, 1.9, ZB + 0.26], [3.6, 1.6, 0.06]);
    b.box('chalktray', '#8a6a4a', [0, 1.0, ZB + 0.36], [3.0, 0.06, 0.12]);
    b.box('rug', '#a8453a', [0, 0.01, -9], [4.2, 0.02, 6]);
    b.box('teacher', '#5a4a3a', [0, 0.45, -16.0], [1.4, 0.9, 0.7]);
    lamps(b, 6, '#fff7d6');
  } else if (kind === 'office') {
    shell(b, '#3e2a1c', '#3a2a20', '#2d1f15');
    b.box('desk', '#6b4628', [0, 0.8, -3.2], [2.4, 0.1, 1.2]);
    b.box('desk', '#4a3220', [0, 0.4, -3.2], [2.2, 0.8, 1.0]);
    b.add('chair', G.cyl10, '#2a1c14', [0, 0.45, -4.6], [0.26, 0.9, 0.26]);
    for (let k = 0; k < 4; k++) for (let j = 0; j < 5; j++) {
      const cols = ['#8a2a2a', '#2a5a8a', '#c9a24a', '#3a7a4a', '#5a3a7a'];
      b.box('book', cols[(j + k) % 5], [-W + 0.22, 0.4 + k * 0.7, -10 + j * 0.42], [0.2, 0.5, 0.36]); }
    for (const s of [-1, 1]) for (let z = -15; z <= 15; z += 6) b.box('panel', '#4a3220', [s * (W - 0.05), 1.6, z], [0.05, 3, 0.9]);
    const dial = new THREE.Mesh(G.cyl, lookToon({color: '#f3ead2'}, 0.5)); dial.scale.set(0.6, 0.05, 0.6); dial.rotation.z = Math.PI / 2; dial.position.set(-W + 0.1, 1.9, 2); g.add(dial);
    const pivot = new THREE.Group(); pivot.position.set(-W + 0.14, 1.9, 2); g.add(pivot);
    const needle = new THREE.Mesh(G.box, lookToon({color: '#c0392b'}, 0.5)); needle.scale.set(0.03, 0.5, 0.03); needle.position.set(0, 0.22, 0); pivot.add(needle);
    items = [pivot];
    lamps(b, 7, '#ffcf8a');
  } else { // 'out': the snow, the train on its track, and a forest with hills far away
    const ground = new THREE.Mesh(G.plane, lookToon({color: '#dfe8f1'}, 0.9)); ground.scale.set(1200, 1200, 1); ground.rotation.x = -Math.PI / 2; g.add(ground);
    for (let i = 0; i < 90; i++) { const x = (hz(i * 3 + 1) - 0.5) * 90, z = (hz(i * 3 + 2) - 0.5) * 220; if (Math.abs(x) < 14) continue; const r = 0.8 + hz(i * 3 + 3) * 3; b.add('drift', G.sph, ['#f7fbff', '#e6eef6', '#d2dde8'][i % 3], [x, 0.05, z], [r, 0.3 * r, r * 0.8]); }
    // sky: a gradient dome, warm at the horizon, deeper blue overhead (no fog, so the colours hold)
    const stops: [number, string][] = [[0, '#f6e6d2'], [0.1, '#d6e4f0'], [0.45, '#94b8dc'], [1, '#4f7fb8']];
    const dome = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 16), new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false}));
    const dp = dome.geometry.attributes.position as THREE.BufferAttribute;
    const dc = new Float32Array(dp.count * 3), tmp = new THREE.Color(), ca = new THREE.Color(), cb = new THREE.Color();
    for (let i = 0; i < dp.count; i++) {
      const t = Math.max(0, Math.min(1, dp.getY(i) / 420));
      let k = 0; while (k < stops.length - 2 && t > stops[k + 1][0]) k++;
      const u = (t - stops[k][0]) / (stops[k + 1][0] - stops[k][0]);
      ca.set(stops[k][1]); cb.set(stops[k + 1][1]); tmp.copy(ca).lerp(cb, Math.max(0, Math.min(1, u)));
      dc.set([tmp.r, tmp.g, tmp.b], i * 3);
    }
    dome.geometry.setAttribute('color', new THREE.BufferAttribute(dc, 3));
    dome.frustumCulled = false; g.add(dome);
    // mountains: two layers of ridges with snow, lighter the further they are (aerial haze)
    for (let k = 0; k < 16; k++) {
      const side = k % 2 ? 1 : -1, z = -250 + k * 34, hgt = 26 + hz(k + 5) * 22;
      b.add('ridge', G.sph, '#a9bfd4', [side * (130 + hz(k + 40) * 40), -8, z], [70, hgt, 34]);
    }
    b.add('ridgeFar', G.sph, '#c2d4e5', [0, -20, -340], [440, 110, 60]);
    // forest: clusters of tiered pines on both sides, with snow on each tier and a trunk; thicker and smaller far off
    const tier = (x: number, y: number, z: number, r: number, hh: number, col: string) => {
      b.add('pine', G.cone, col, [x, y + hh * 0.5, z], [r, hh, r]);
      b.add('snow', G.cone, '#f2f8fc', [x, y + hh * 0.82, z], [r * 0.38, hh * 0.36, r * 0.38]);
    };
    const pineAt = (x: number, z: number, h: number, k: number) => {
      const r = h * 0.19 * (0.9 + hz(k) * 0.2);
      const col = ['#0f2c26', '#133a31', '#17423a', '#10302a'][k % 4];
      b.add('trunk', G.cyl10, '#4a3626', [x, h * 0.1, z], [r * 0.14, h * 0.22, r * 0.14]);
      tier(x, h * 0.12, z, r * 1.0, h * 0.42, col);
      tier(x, h * 0.34, z, r * 0.78, h * 0.36, col);
      tier(x, h * 0.54, z, r * 0.55, h * 0.3, col);
    };
    for (let i = 0; i < 360; i++) {
      const side = i % 2 ? 1 : -1;
      const d = 26 + Math.pow(hz(i * 5 + 1), 1.5) * 170;
      const z = (hz(i * 5 + 2) - 0.5) * 540;
      const h = 7 + hz(i * 5 + 3) * 7 + d * 0.03;
      pineAt(side * d, z, h, i);
    }

    b.box('train', '#8a96a3', [0, 1.6, 0], [2 * TRAIN_W, 2.4, 140]);
    b.box('train', '#6a7480', [0, 2.95, 0], [2 * TRAIN_W + 0.1, 0.12, 140]);
    b.box('train', '#2f3740', [0, 0.25, 0], [2 * TRAIN_W + 0.6, 0.5, 140]);
    b.box('rail', '#3a3a3a', [-0.7, 0.05, 0], [0.1, 0.1, 400]);
    b.box('rail', '#3a3a3a', [0.7, 0.05, 0], [0.1, 0.1, 400]);
    for (const s of [-1, 1]) for (let z = -60; z <= 60; z += 6) {
      b.box('darkwin', (Math.round(z / 6) % 3 ? '#ffd98a' : '#243041'), [s * (TRAIN_W + 0.01), 2.1, z], [0.02, 0.9, 3.4]);
      b.box('bar', '#2a2a30', [s * (TRAIN_W + 0.02), 2.1, z + 2.6], [0.04, 1.0, 0.05]); }
    const flakes = new Float32Array(900 * 3);
    for (let i = 0; i < 900; i++) { flakes[i * 3] = (hz(i + 3) - 0.5) * 60; flakes[i * 3 + 1] = hz(i + 5) * 30; flakes[i * 3 + 2] = (hz(i + 7) - 0.5) * 60; }
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(flakes, 3));
    const pts = new THREE.Points(fg, new THREE.PointsMaterial({color: '#ffffff', size: 0.07, transparent: true, opacity: 0.9}));
    g.add(pts); items = [pts];
    anim = (t) => { pts.position.y = -((t * 2.5) % 30); pts.position.z = -((t * 16) % 60) + 30; };
  }
  const meshes = b.meshes({col: lookToon({vertexColors: true}), lampB: new THREE.MeshBasicMaterial({vertexColors: true}), darkwin: new THREE.MeshBasicMaterial({vertexColors: true}), train: lookToon({vertexColors: true}), pine: lookToon({color: '#1d4a3c'}, 0.9), snow: lookToon({vertexColors: true}), hill: lookToon({vertexColors: true}), hillback: lookToon({vertexColors: true})});
  meshes.forEach((m) => g.add(m));
  if (kind !== 'out') backdrops(g);
  return {g, anim, items, tex: kind === 'out' ? undefined : forestTex()};
};
const KINDS = ['tail', 'front', 'green', 'aqua', 'school', 'office', 'out'];
export const Train: React.FC<{f: number; car: string; gauge: number}> = ({f, car, gauge}) => {
  const t = f / 30;
  const built = useMemo(() => {
    const m: Record<string, ReturnType<typeof buildCar>> = {};
    for (const k of KINDS) m[k] = buildCar(k);
    return m;
  }, []);
  for (const k of KINDS) built[k].g.visible = k === car;
  const tex = forestTex(); tex.offset.x = (t * 0.03) % 1;
  for (const k of KINDS) if (built[k].anim) built[k].anim!(t, f);
  const off = built.office.items?.[0] as THREE.Group | undefined;
  if (off) off.rotation.x = -(-0.7 + 1.4 * cl(gauge));
  return <>{KINDS.map((k) => <primitive key={k} object={built[k].g} />)}</>;
};

// ---------------- the guards carry rifles held across the chest: barrel, receiver, wooden stock, grip, magazine, front sight ----------------
export const Armed: React.FC<{people: PersonP[]}> = ({people}) => {
  const steel = useMemo(() => new THREE.MeshStandardMaterial({color: '#1b1b20', roughness: 0.45, metalness: 0.35}), []);
  const wood = useMemo(() => new THREE.MeshStandardMaterial({color: '#3a2a1e', roughness: 0.8, metalness: 0}), []);
  const cops = people.filter((p) => p.who === 'cop');
  const groups = useMemo(() => cops.map((c) => {
    const g = new THREE.Group(); g.position.set(c.p[0], 0, c.p[2]);
    const rifle = new THREE.Group(); rifle.position.set(0, 0.66, 0.26); rifle.rotation.z = -0.12; g.add(rifle);
    const part = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, sx: number, sy: number, sz: number, rz = 0) => {
      const mesh = new THREE.Mesh(geo, m); mesh.position.set(x, y, z); mesh.scale.set(sx, sy, sz); mesh.rotation.z = rz; rifle.add(mesh); };
    part(G.box, wood, -0.2, -0.02, 0, 0.2, 0.11, 0.08);             // stock
    part(G.box, wood, -0.31, -0.02, 0, 0.03, 0.14, 0.09);           // butt plate
    part(G.box, steel, 0.0, 0.0, 0, 0.2, 0.1, 0.085);               // receiver
    part(G.cyl10, steel, 0.2, 0.02, 0, 0.02, 0.24, 0.02, Math.PI / 2); // barrel
    part(G.box, steel, 0.31, 0.06, 0, 0.012, 0.035, 0.012);         // front sight
    part(G.box, wood, -0.07, -0.13, 0, 0.04, 0.13, 0.05, -0.3);     // pistol grip
    part(G.box, steel, 0.02, -0.12, 0, 0.05, 0.13, 0.05, 0.1);      // magazine
    return g;
  }), [people]);
  return <>{groups.map((g, i) => <primitive key={i} object={g} />)}</>;
};
