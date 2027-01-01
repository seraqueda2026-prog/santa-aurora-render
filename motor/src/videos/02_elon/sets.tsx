// 02_elon story sets (kit style: toon ramp, palette-harmonised vertex colours, painted canvas textures, merged meshes).
//   Vault      - the money vault: pallets of $100 bundles piled into a mountain, gold bars, the round door
//   Bay        - pier + superyacht on the sea, the city with the skyscraper, the stadium (+ 31 league flags), the airport (100 jets)
//   Ferraris   - red sports cars streaming down the downtown street (one every half second)
//   Burger     - the giant burger on the diner roof (downtown far side)
//   SodaPyramid- the pyramid of red soda bottles in the grocery aisle
//   Phone      - the phone in his right hand: balance, one-hour clock, worth at the reveal (canvas redrawn per frame)
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookToon, lookColor, LOOK_SKY, LOOK_PREM, type Tod} from '../../engine/look/look';
import {drawWood, drawAsphalt, drawSidewalk} from '../../engine/look/draw';
import {VX, BX, WATER_Y, YACHT, TOWER, STADIUM, FIELD, AIR, PLANE_AT, DINER, FERRARI, ferrariAt, SODA, BLOCKS, balanceAt, clockAt, worthAt} from './places';
import {SHOT_REAL} from './timeline';

type V3 = [number, number, number];
const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const tx = (c: HTMLCanvasElement, rx = 0, ry = 0) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rx) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };
const backOut = (t: number) => { t = cl(t); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

// ---------------- geometry builder (one merged mesh per material key) ----------------
export const G = {
  box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(1, 1, 1, 20), cyl10: new THREE.CylinderGeometry(1, 1, 1, 10),
  sph: new THREE.SphereGeometry(1, 18, 12), hemi: new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2),
  taper: new THREE.CylinderGeometry(0.4, 1, 1, 12), cone: new THREE.ConeGeometry(1, 1, 16), plane: new THREE.PlaneGeometry(1, 1),
};
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
class Bk {
  B: Record<string, THREE.BufferGeometry[]> = {};
  base = new THREE.Matrix4();
  /** add geometry g with colour col at p / scale s / euler r; uvs = world-projected uv metres per tile (else the geometry's own 0..1) */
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
  /** tube between two points (radius r) */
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

// ---------------- painted textures ----------------
function cashTex() {   // a $100 bundle pallet: stacked bill edges + a paper band
  const [c, g] = cv(256, 192), r = R(5);
  g.fillStyle = '#86b46c'; g.fillRect(0, 0, 256, 192);
  for (let y = 0; y < 192; y += 3) { g.fillStyle = r() > 0.5 ? 'rgba(40,80,40,.22)' : 'rgba(230,250,210,.25)'; g.fillRect(0, y, 256, 1.4); }
  for (let y = 0; y < 192; y += 48) { g.fillStyle = 'rgba(30,60,30,.45)'; g.fillRect(0, y, 256, 3); }
  for (const x of [52, 180]) { g.fillStyle = '#f1e6bf'; g.fillRect(x, 0, 26, 192); g.fillStyle = 'rgba(120,80,30,.55)'; g.fillRect(x, 0, 2, 192); g.fillRect(x + 24, 0, 2, 192); }
  g.strokeStyle = 'rgba(36,23,38,.75)'; g.lineWidth = 5; g.strokeRect(2, 2, 252, 188);
  return tx(c);
}
function billTex() {   // the face of a bill (top of the loose bundles)
  const [c, g] = cv(256, 128);
  g.fillStyle = '#9cc785'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#4f7f45'; g.lineWidth = 6; g.strokeRect(8, 8, 240, 112);
  g.fillStyle = '#d9ecc8'; g.beginPath(); g.ellipse(128, 64, 34, 40, 0, 0, 7); g.fill(); g.strokeStyle = '#4f7f45'; g.lineWidth = 4; g.stroke();
  g.fillStyle = '#4f7f45'; g.font = `900 30px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('100', 44, 40); g.fillText('100', 212, 92); g.fillText('$', 128, 66);
  g.fillStyle = '#f1e6bf'; g.fillRect(112, 0, 32, 128); g.fillStyle = 'rgba(120,80,30,.6)'; g.fillRect(112, 0, 2, 128); g.fillRect(142, 0, 2, 128);
  return tx(c);
}
function steelTex() {   // vault wall panels, 1 tile = 2 m
  const [c, g] = cv(256, 256), r = R(9);
  g.fillStyle = '#9aa6b8'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '40,50,70'},${0.04 + r() * 0.05})`; g.fillRect(r() * 256, r() * 256, 2 + r() * 30, 1.5); }
  g.strokeStyle = 'rgba(36,30,50,.7)'; g.lineWidth = 5; g.strokeRect(3, 3, 250, 250);
  g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(8, 8, 240, 6);
  g.fillStyle = '#5a6478'; for (const x of [18, 128, 238]) for (const y of [18, 128, 238]) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }
  return tx(c, 1, 1);
}
function checkerTex(a: string, b: string, n = 4) {   // floor tiles, 1 tile = n checks
  const [c, g] = cv(256, 256), s = 256 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * s, j * s, s, s); }
  g.strokeStyle = 'rgba(36,23,38,.25)'; g.lineWidth = 3; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, 256); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(256, i * s); g.stroke(); }
  return tx(c, 1, 1);
}
function windowsTex() {   // city facade window grid, alpha cut-out: 1 tile = 3 m x 3.4 m (one window)
  const [c, g] = cv(128, 128), r = R(3);
  g.clearRect(0, 0, 128, 128);
  const gr = g.createLinearGradient(0, 22, 0, 106); gr.addColorStop(0, '#9cc4ec'); gr.addColorStop(1, '#3d5f8e'); g.fillStyle = gr; g.fillRect(30, 22, 68, 84);
  g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.moveTo(60, 22); g.lineTo(78, 22); g.lineTo(52, 106); g.lineTo(34, 106); g.closePath(); g.fill();
  g.strokeStyle = '#f4ead6'; g.lineWidth = 6; g.strokeRect(30, 22, 68, 84); g.beginPath(); g.moveTo(64, 22); g.lineTo(64, 106); g.stroke();
  g.fillStyle = '#e8dcc0'; g.fillRect(24, 104, 80, 7);
  void r; return tx(c, 1, 1);
}
function glassTex() {   // skyscraper curtain wall, 1 tile = 4 m
  const [c, g] = cv(256, 256);
  const gr = g.createLinearGradient(0, 0, 256, 256); gr.addColorStop(0, '#7fb6e6'); gr.addColorStop(0.5, '#4e86c4'); gr.addColorStop(1, '#2f5f9e'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(40, 0); g.lineTo(110, 0); g.lineTo(40, 256); g.lineTo(-30, 256); g.closePath(); g.fill();
  g.fillStyle = '#d8e2ee'; g.fillRect(0, 0, 256, 10); g.fillRect(0, 0, 8, 256); g.fillRect(124, 0, 8, 256);
  g.fillStyle = 'rgba(36,23,38,.35)'; g.fillRect(0, 10, 256, 3);
  return tx(c, 1, 1);
}
function fieldTex() {   // American football field: mown stripes, yard lines, two coloured end zones, centre logo
  const [c, g] = cv(1024, 512);
  for (let i = 0; i < 24; i++) { g.fillStyle = i % 2 ? '#4f9a3e' : '#5cab47'; g.fillRect(i * 1024 / 24, 0, 1024 / 24 + 1, 512); }
  g.fillStyle = '#c8432a'; g.fillRect(0, 0, 86, 512); g.fillStyle = '#2a5f9a'; g.fillRect(938, 0, 86, 512);
  g.fillStyle = '#fbf6ea'; for (let i = 0; i <= 10; i++) { const x = 86 + i * 85.2; g.fillRect(x - 3, 14, 6, 484); }
  for (let i = 0; i < 50; i++) { const x = 86 + i * 17.04; g.fillRect(x - 1.5, 150, 3, 14); g.fillRect(x - 1.5, 348, 3, 14); g.fillRect(x - 1.5, 14, 3, 12); g.fillRect(x - 1.5, 486, 3, 12); }
  g.strokeStyle = '#fbf6ea'; g.lineWidth = 8; g.strokeRect(6, 6, 1012, 500);
  g.fillStyle = '#f2b234'; g.beginPath(); g.arc(512, 256, 52, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.fillStyle = INK; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 16 : 36; g.lineTo(512 + Math.cos(a) * rr, 256 + Math.sin(a) * rr); } g.closePath(); g.fill();
  return tx(c);
}
function crowdTex() {   // a packed crowd in the stands: heads + shirts on stepped seats, 1 tile = 4 m
  const [c, g] = cv(256, 256), r = R(17), shirts = ['#c8432a', '#f2b234', '#2a5f9a', '#fbf6ea', '#3f8a86', '#e8483a', '#8a3a5a', '#f6e7b4'];
  g.fillStyle = '#3a3448'; g.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) { g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, row * 32 + 28, 256, 4);
    for (let i = 0; i < 12; i++) { const x = i * 21.3 + 10 + (row % 2) * 10 + (r() - 0.5) * 4, y = row * 32 + 16;
      g.fillStyle = shirts[Math.floor(r() * shirts.length)]; g.fillRect(x - 8, y, 16, 12); g.fillStyle = r() > 0.25 ? '#fbf3e6' : '#e8c8a8'; g.beginPath(); g.arc(x, y - 3, 6, 0, 7); g.fill();
      if (r() > 0.7) { g.fillStyle = shirts[Math.floor(r() * shirts.length)]; g.fillRect(x - 10, y - 14, 4, 12); } } }
  return tx(c, 1, 1);
}
function waterTex() {   // sea: blue with light ripple dashes, 1 tile = 12 m
  const [c, g] = cv(512, 512), r = R(23);
  g.fillStyle = '#3f86c8'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { const x = r() * 512, y = r() * 512, w = 8 + r() * 40; g.fillStyle = `rgba(${r() > 0.35 ? '200,232,255' : '30,70,140'},${0.18 + r() * 0.3})`; g.fillRect(x, y, w, 2 + r() * 2.5); }
  return tx(c, 1, 1);
}
function boardTex() {   // stadium scoreboard: a star + team stripes (no words)
  const [c, g] = cv(512, 256);
  g.fillStyle = '#1c1a2a'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#c8432a'; g.fillRect(0, 196, 512, 22); g.fillStyle = '#fbf6ea'; g.fillRect(0, 218, 512, 10); g.fillStyle = '#2a5f9a'; g.fillRect(0, 228, 512, 28);
  g.fillStyle = '#f2b234'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 34 : 80; g.lineTo(256 + Math.cos(a) * rr, 100 + Math.sin(a) * rr); } g.closePath(); g.fill();
  g.strokeStyle = '#fbf6ea'; g.lineWidth = 6; g.stroke();
  return tx(c);
}
function skyTex(tod: Tod) {   // sky cylinder (top -> bottom; horizon at ~0.86) + soft cartoon clouds
  const S = LOOK_SKY[tod === 'golden' ? 'golden' : 'day'], [c, g] = cv(1024, 512), r = R(tod === 'golden' ? 41 : 29);
  const gr = g.createLinearGradient(0, 0, 0, 512); for (const [a, col] of S.stops) gr.addColorStop(a, col); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  if (S.glow) { const gl = g.createRadialGradient(512, S.glow[0] * 512, 10, 512, S.glow[0] * 512, 380); gl.addColorStop(0, S.glow[1]); gl.addColorStop(1, 'rgba(255,220,170,0)'); g.fillStyle = gl; g.fillRect(0, 0, 1024, 512); }
  for (let i = 0; i < 16; i++) { const x = r() * 1024, y = 70 + r() * 230, w = 50 + r() * 100;
    for (let k = 0; k < 6; k++) { const cx = x + (k - 2.5) * w * 0.28, cy = y - Math.sin((k / 5) * Math.PI) * w * 0.16, rr = w * (0.18 + r() * 0.12);
      g.fillStyle = S.cloudShade; g.beginPath(); g.arc(cx, cy + rr * 0.25, rr, 0, 7); g.fill(); g.fillStyle = S.cloud; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill(); } }
  return tx(c, 2, 1);
}

// ---------------- sky dome for the story's own outdoor sets ----------------
const SkyDome: React.FC<{tod: Tod; at: [number, number]}> = ({tod, at}) => {
  const o = useMemo(() => {
    const day = skyTex('day'), gold = skyTex('golden');
    const m = new THREE.MeshBasicMaterial({map: day, side: THREE.BackSide, fog: false});
    const sky = new THREE.Mesh(new THREE.CylinderGeometry(395, 395, 300, 64, 1, true), m);
    const capM = new THREE.MeshBasicMaterial({color: LOOK_SKY.day.cap, side: THREE.DoubleSide, fog: false});
    const cap = new THREE.Mesh(new THREE.CircleGeometry(395, 48), capM); cap.rotation.x = Math.PI / 2; cap.position.y = 150;
    const grp = new THREE.Group(); grp.add(sky, cap); sky.frustumCulled = cap.frustumCulled = false;
    return {grp, m, capM, day, gold};
  }, []);
  const gold = tod === 'golden', want = gold ? o.gold : o.day; if (o.m.map !== want) { o.m.map = want; o.m.needsUpdate = true; }
  o.capM.color.set(gold ? LOOK_SKY.golden.cap : LOOK_SKY.day.cap);
  o.grp.position.set(at[0], 110, at[1]);
  return <primitive object={o.grp} />;
};

// ---------------- the vault ----------------
export const Vault: React.FC<{f: number}> = ({f}) => {
  const o = useMemo(() => {
    const b = new Bk(); b.base = new THREE.Matrix4().makeTranslation(VX, 0, 0);
    // shell: floor, walls, ceiling with coffers (no shadows from the shell: the sun stands in for the ceiling lamps)
    b.box('floor', '#ffffff', [0, -0.05, -8], [30, 0.1, 46], undefined, [4, 4]);
    b.box('steel', '#ffffff', [0, 5, -30.2], [30, 10, 0.4], undefined, [2, 2]);
    b.box('steel', '#ffffff', [-14.2, 5, -8], [0.4, 10, 46], undefined, [2, 2]); b.box('steel', '#ffffff', [14.2, 5, -8], [0.4, 10, 46], undefined, [2, 2]);
    b.box('steel', '#ffffff', [0, 5, 14.6], [30, 10, 0.4], undefined, [2, 2]);
    b.box('ceil', '#4a4a62', [0, 10.1, -8], [30, 0.2, 46]);
    for (let x = -12; x <= 12; x += 4) b.box('ceil', '#3a3a50', [x, 9.85, -8], [0.3, 0.3, 45]);
    for (const x of [-14, 14]) for (let z = -28; z <= 12; z += 4) b.box('trim', '#c9a24a', [x * 0.985, 5, z], [0.25, 10, 0.3]);
    b.box('trim', '#c9a24a', [0, 0.25, -29.95], [29, 0.5, 0.2]); for (const x of [-13.95, 13.95]) b.box('trim', '#c9a24a', [x, 0.25, -8], [0.2, 0.5, 45]);
    // money mountain: pallets of bundles, highest at the back, a little loose on top
    const r = R(11);
    for (let ix = 0; ix < 20; ix++) for (let iz = 0; iz < 21; iz++) {
      const x = -12.35 + ix * 1.3, z = -29 + iz * 1.15, back = sm((-z - 3.5) / 22), side = 1 - 0.45 * Math.pow(x / 13.5, 2);
      const h = 1.2 + 6.8 * back * side + (r() - 0.5) * 1.1, n = Math.max(1, Math.round(h / 0.88));
      if (z > -4.5 && Math.abs(x) < 6) continue;   // clear floor around the people
      for (let l = 0; l < n; l++) { const top = l === n - 1, j = top ? (r() - 0.5) * 0.25 : 0;
        b.box('cash', '#ffffff', [x + j, 0.44 + l * 0.88, z + j], [1.22, 0.84, 1.08], [0, top ? (r() - 0.5) * 0.5 : 0, 0]); }
    }
    // loose bundles spilling toward the front
    for (let i = 0; i < 60; i++) { const a = r() * Math.PI, rr = 5 + r() * 4, x = Math.cos(a) * rr * 1.3, z = -4.5 - Math.sin(a) * rr * 0.5;
      if (Math.abs(x) < 3 && z > -6) continue; b.box('bill', '#ffffff', [x, 0.09 + (i % 3) * 0.13, z], [0.62, 0.12, 0.3], [0, r() * 3, 0]); }
    // gold bar pyramids by the side walls
    for (const sx of [-1, 1]) for (let l = 0; l < 5; l++) for (let i = 0; i < 5 - l; i++) for (let k = 0; k < 3; k++)
      b.box('gold', '#f2b234', [sx * 10.6 + (i - (4 - l) / 2) * 0.62, 0.13 + l * 0.24, 1.8 + k * 0.34 - l * 0.02], [0.56, 0.22, 0.3]);
    // the round door, open against the right wall + its frame + wheel
    b.base = new THREE.Matrix4().makeTranslation(VX + 14, 0, 2.2);
    b.add('door', G.cyl, '#b8c0cc', [0, 4.2, 0], [4.1, 0.6, 4.1], [0, 0, Math.PI / 2]);
    b.add('trim', G.cyl, '#c9a24a', [-0.05, 4.2, 0], [4.4, 0.5, 4.4], [0, 0, Math.PI / 2]);
    b.base = new THREE.Matrix4().makeTranslation(VX + 10.6, 0, 3.8).multiply(new THREE.Matrix4().makeRotationY(-1.15));
    b.add('door', G.cyl, '#cfd6e0', [0, 4.2, 0], [3.9, 1.0, 3.9], [Math.PI / 2, 0, 0]);
    b.add('trim', G.cyl, '#8a94a6', [0, 4.2, -0.55], [2.6, 0.12, 2.6], [Math.PI / 2, 0, 0]);
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; b.tube('trim', '#c9a24a', [0, 4.2, -0.7], [Math.cos(a) * 1.4, 4.2 + Math.sin(a) * 1.4, -0.7], 0.09); b.add('trim', G.sph, '#c9a24a', [Math.cos(a) * 1.45, 4.2 + Math.sin(a) * 1.45, -0.7], [0.16, 0.16, 0.16]); }
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; b.add('trim', G.cyl10, '#8a94a6', [Math.cos(a) * 3.7, 4.2 + Math.sin(a) * 3.7, 0], [0.22, 1.4, 0.22], [Math.PI / 2, 0, 0]); }
    // hanging lamps
    b.base = new THREE.Matrix4().makeTranslation(VX, 0, 0);
    const lamps: V3[] = []; for (const x of [-8, 0, 8]) for (const z of [-22, -12, -2]) { lamps.push([x, 8.1, z]); b.tube('ceil', '#2e2a33', [x, 8.6, z], [x, 10, z], 0.04); b.add('trim', G.cone, '#c9a24a', [x, 8.55, z], [0.7, 0.45, 0.7]); }
    const M: Record<string, THREE.Material> = {
      col: lookToon({vertexColors: true}), floor: lookToon({map: checkerTex('#efe2bd', '#c9a24a', 2), vertexColors: true}),
      steel: lookToon({map: steelTex(), vertexColors: true}), ceil: lookToon({vertexColors: true}), trim: lookToon({vertexColors: true}, 0.6),
      cash: lookToon({map: cashTex(), vertexColors: true}), bill: lookToon({map: billTex(), vertexColors: true}), gold: lookToon({vertexColors: true}, 0.8), door: lookToon({vertexColors: true}, 0.5),
    };
    const out = b.meshes(M, ['floor', 'steel', 'ceil'], []);
    const glow = new THREE.MeshBasicMaterial({color: new THREE.Color(2.2, 1.8, 1.1)});
    for (const p of lamps) { const s = new THREE.Mesh(G.sph, glow); s.position.set(VX + p[0], p[1] + 0.25, p[2]); s.scale.setScalar(0.22); out.push(s); }
    return out;
  }, []);
  void f; return <Prims o={o} />;
};

// ---------------- the bay ----------------
const PAL = ['#c8432a', '#2a5f9a', '#f2b234', '#3f8a86', '#8a3a5a', '#e8483a', '#27493f', '#f2992a'];
const WALLS = ['#e9b0a0', '#efe0c0', '#a8d0b8', '#d8cdb4', '#c99a5a', '#f2d27a', '#b9552f', '#9fc2d8', '#e4d8c0'];
/** one passenger jet (local: nose toward -z, wheels on the ground) */
function jet(b: Bk, x: number, z: number, tail: string) {
  const y = 1.45, W = (k: string, g: THREE.BufferGeometry, c: string, p: V3, s: V3, r?: V3) => b.add(k, g, c, [x + p[0], p[1], z + p[2]], s, r);
  W('col', G.cyl, '#f6f3ec', [0, y, 0], [0.62, 6.0, 0.62], [Math.PI / 2, 0, 0]);
  W('col', G.sph, '#f6f3ec', [0, y, -3.0], [0.62, 0.62, 1.05]);
  W('col', G.taper, '#f6f3ec', [0, y + 0.12, 3.75], [0.62, 1.5, 0.5], [-Math.PI / 2, 0, 0]);
  W('col', G.box, '#dcd8d0', [0, y - 0.25, 0.3], [8.2, 0.14, 1.55], [0, 0, 0]);
  W('col', G.box, tail, [0, y - 0.26, 0.3], [0.9, 0.16, 1.6]);
  W('col', G.box, '#dcd8d0', [0, y + 0.3, 4.1], [3.0, 0.1, 0.8]);
  W('col', G.box, tail, [0, y + 1.25, 4.15], [0.14, 1.9, 1.25], [-0.35, 0, 0]);
  for (const s of [-1, 1]) { W('col', G.cyl10, '#8a8f9c', [s * 2.0, y - 0.62, -0.1], [0.3, 1.25, 0.3], [Math.PI / 2, 0, 0]); W('col', G.cyl10, '#2b2a33', [s * 2.0, y - 0.62, -0.74], [0.22, 0.04, 0.22], [Math.PI / 2, 0, 0]); }
  W('col', G.box, tail, [0, y - 0.45, 0], [1.0, 0.14, 5.6]);
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) W('col', G.box, '#24324a', [s * 0.6, y + 0.16, -2.1 + i * 0.52], [0.06, 0.18, 0.2]);
  W('col', G.box, '#24324a', [0, y + 0.22, -3.55], [0.8, 0.2, 0.3], [0.5, 0, 0]);
  for (const [gx, gz] of [[0, -2.6], [-1.1, 0.6], [1.1, 0.6]]) { W('col', G.cyl10, '#2e2a33', [gx, 0.45, gz], [0.06, 0.9, 0.06]); W('col', G.cyl10, '#2b2a33', [gx, 0.2, gz], [0.2, 0.18, 0.2], [0, 0, Math.PI / 2]); }
}
export const Bay: React.FC<{f: number; tod: Tod; t: number}> = ({f, tod, t}) => {
  const o = useMemo(() => {
    const b = new Bk(); b.base = new THREE.Matrix4().makeTranslation(BX, 0, 0); const r = R(31);
    // ground: plaza by the water, grass behind, roads
    b.box('walk', '#ffffff', [0, -0.05, 3], [140, 0.1, 18], undefined, [1.4, 1.4]);
    b.box('grass', '#8fbf5a', [0, -0.1, 150], [560, 0.1, 280]);
    b.box('street', '#ffffff', [0, -0.04, 13], [200, 0.1, 6], undefined, [3, 3]);
    b.box('street', '#ffffff', [-4, -0.04, 30], [8, 0.1, 34], undefined, [3, 3]);
    for (let x = -96; x < 96; x += 5) b.box('col', '#e9d79a', [x, 0.02, 13], [2.6, 0.02, 0.14]);
    // sea wall + railing along the water (gap for the pier)
    b.box('col', '#c9bfa8', [0, -0.7, -6.2], [160, 1.4, 0.6]);
    for (let x = -60; x <= 60; x += 2) { if (Math.abs(x) < 3) continue; b.tube('col', '#2e2a33', [x, 0, -5.9], [x, 1.05, -5.9], 0.05); }
    for (const [a, c] of [[-60, -3], [3, 60]]) b.tube('col', '#2f6f73', [a, 1.05, -5.9], [c, 1.05, -5.9], 0.07);
    for (let x = -54; x <= 54; x += 12) { b.add('col', G.taper, '#2e2a33', [x, 1.8, -4.8], [0.08, 3.6, 0.08]); b.add('col', G.cone, '#2f6f73', [x, 3.7, -4.8], [0.45, 0.3, 0.45]); b.add('lamp', G.sph, '#ffffff', [x, 3.5, -4.8], [0.14, 0.14, 0.14]); }
    for (let x = -50; x <= 50; x += 8) { b.add('col', G.cyl10, '#f2b234', [x + 4, 0.45, 9.6], [0.7, 0.9, 0.7]); b.add('col', G.sph, '#3f8a86', [x + 4, 1.25, 9.6], [0.9, 0.8, 0.9]); }   // planters with round shrubs
    // the pier
    b.box('wood', '#ffffff', [0, -0.15, -18], [4.2, 0.3, 24], undefined, [1.5, 1.5]);
    for (let z = -29; z <= -7; z += 3) for (const s of [-1, 1]) { b.add('col', G.cyl10, '#6a4a32', [s * 1.9, -1.4, z], [0.16, 2.6, 0.16]); b.add('col', G.cyl10, '#6a4a32', [s * 1.95, 0.45, z], [0.13, 0.9, 0.13]); }
    for (const s of [-1, 1]) b.box('col', '#8a6040', [s * 1.95, 0.85, -18], [0.12, 0.12, 24]);
    for (const z of [-26, -20, -14]) b.add('col', G.cyl10, '#2e2a33', [2.3, 0.15, z], [0.18, 0.4, 0.18]);
    // the superyacht (hull along x, bow toward +x)
    b.base = new THREE.Matrix4().makeTranslation(YACHT.x, 0, YACHT.z).multiply(new THREE.Matrix4().makeRotationY(YACHT.ry));
    const W = WATER_Y, top = YACHT.deck;
    b.box('col', '#f6f2ea', [-1, (W - 1.3 + top) / 2, 0], [26, top - W + 1.3, 7.2]);
    b.box('col', '#f6f2ea', [12, (W - 1.3 + top) / 2, 0], [5.1, top - W + 1.3, 5.1], [0, Math.PI / 4, 0]);
    b.box('col', '#233a6a', [-1, W + 0.55, 0], [26.1, 0.7, 7.3]); b.box('col', '#233a6a', [12, W + 0.55, 0], [5.2, 0.7, 5.2], [0, Math.PI / 4, 0]);
    b.box('col', '#c8432a', [-1, W - 0.05, 0], [26.05, 0.3, 7.25]);
    b.box('wood', '#ffffff', [3, top + 0.04, 0], [22, 0.08, 6.9], undefined, [1.2, 1.2]); b.box('wood', '#ffffff', [12, top + 0.04, 0], [4.6, 0.08, 4.6], [0, Math.PI / 4, 0], [1.2, 1.2]);
    const deck = (x0: number, x1: number, y: number, h: number, w: number) => { b.box('col', '#fbf8f2', [(x0 + x1) / 2, y + h / 2, 0], [x1 - x0, h, w]);
      b.box('col', '#24324a', [(x0 + x1) / 2 + 0.05, y + h * 0.55, 0], [x1 - x0 - 0.8, h * 0.42, w + 0.06]);
      b.box('col', '#24324a', [x1 + 0.02, y + h * 0.55, 0], [0.1, h * 0.42, w - 1.0]);
      b.box('col', '#e4ded2', [(x0 + x1) / 2, y + h + 0.06, 0], [x1 - x0 + 0.6, 0.12, w + 0.5]); };
    deck(-13, 3, top, 2.5, 6.2); deck(-11, -0.5, top + 2.62, 2.3, 5.3); deck(-8.5, -2.5, top + 5.04, 2.1, 4.4);
    b.add('col', G.cyl10, '#e4ded2', [-5.5, top + 8.3, 0], [0.12, 2.3, 0.12]); b.add('col', G.box, '#e4ded2', [-5.5, top + 9.1, 0], [0.12, 0.12, 2.2]);
    b.add('col', G.hemi, '#fbf8f2', [-5.5, top + 7.3, 0], [0.8, 0.7, 0.8]);
    for (const x of [4, 6, 8, 10]) for (const s of [-1, 1]) b.tube('col', '#d8dde6', [x, top, s * 3.3], [x, top + 0.95, s * 3.3], 0.04);
    for (const s of [-1, 1]) b.tube('col', '#d8dde6', [3.2, top + 0.95, s * 3.3], [11, top + 0.95, s * 2.2], 0.05);
    b.box('col', '#5b8fb5', [-11.5, top + 0.3, 0], [2.4, 0.5, 2.6]); b.box('col', '#f6f2ea', [-11.5, top + 0.12, 0], [2.8, 0.25, 3.0]);   // hot tub on the aft deck
    b.add('col', G.cyl10, '#f2b234', [8, top + 0.4, -2.2], [0.55, 0.8, 0.55]); b.add('col', G.cyl10, '#f2b234', [8, top + 0.4, 2.2], [0.55, 0.8, 0.55]);
    // the city: blocks with window grids + rooftop tanks, the skyscraper among them
    b.base = new THREE.Matrix4().makeTranslation(BX, 0, 0);
    const winQuads: [V3, V3, V3][] = [];
    const bldg = (x: number, z: number, w: number, d: number, h: number, col: string) => {
      b.box('col', col, [x, h / 2, z], [w, h, d]); b.box('col', '#f4ead6', [x, h + 0.25, z], [w + 0.4, 0.5, d + 0.4]); b.box('col', '#3a3448', [x, 0.6, z], [w + 0.1, 1.2, d + 0.1]);
      winQuads.push([[x, h / 2 + 0.6, z - d / 2 - 0.03], [w, h - 2.2, 0], [0, 0, 0]], [[x, h / 2 + 0.6, z + d / 2 + 0.03], [w, h - 2.2, 0], [0, Math.PI, 0]],
        [[x - w / 2 - 0.03, h / 2 + 0.6, z], [d, h - 2.2, 0], [0, -Math.PI / 2, 0]], [[x + w / 2 + 0.03, h / 2 + 0.6, z], [d, h - 2.2, 0], [0, Math.PI / 2, 0]]);
      if (r() > 0.45) { const tx0 = x + (r() - 0.5) * w * 0.4, tz = z + (r() - 0.5) * d * 0.4; b.add('col', G.cyl, '#8a6040', [tx0, h + 2.0, tz], [1.0, 1.9, 1.0]); b.add('col', G.cone, '#5a3a2a', [tx0, h + 3.25, tz], [1.05, 0.6, 1.05]);
        for (const [a, c] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) b.box('col', INK, [tx0 + a, h + 0.55, tz + c], [0.1, 1.1, 0.1]); }
    };
    for (const [x, z, w, d, h, ci] of BLOCKS) bldg(x, z, w, d, h, WALLS[ci % WALLS.length]);
    for (let x = -70; x <= -20; x += 15) bldg(x + 3, 54, 10, 10, 9 + r() * 10, WALLS[Math.floor(r() * WALLS.length)]);
    // the skyscraper: stepped glass tower + spire
    const tX = TOWER.x - BX, tZ = TOWER.z, tw = TOWER.w;
    b.box('glass', '#ffffff', [tX, TOWER.h * 0.36, tZ], [tw, TOWER.h * 0.72, tw], undefined, [4, 4]);
    b.box('glass', '#ffffff', [tX, TOWER.h * 0.72 + TOWER.h * 0.1, tZ], [tw * 0.74, TOWER.h * 0.2, tw * 0.74], undefined, [4, 4]);
    b.box('glass', '#ffffff', [tX, TOWER.h * 0.92 + 2, tZ], [tw * 0.48, 4 + TOWER.h * 0.04, tw * 0.48], undefined, [4, 4]);
    for (const [y, s] of [[TOWER.h * 0.72, 1.02], [TOWER.h * 0.92, 0.76]] as [number, number][]) b.box('col', '#e8eef6', [tX, y, tZ], [tw * s, 0.7, tw * s]);
    b.add('col', G.taper, '#d8e2ee', [tX, TOWER.h + 8, tZ], [0.7, 14, 0.7]); b.add('lamp', G.sph, '#ffffff', [tX, TOWER.h + 15.2, tZ], [0.35, 0.35, 0.35]);
    b.box('col', '#3a3448', [tX, 1.6, tZ], [tw + 0.4, 3.2, tw + 0.4]);
    // the stadium: stepped stands of crowd, outer wall with arches, light towers, the pitch, goalposts, scoreboard
    const sX = STADIUM.x - BX, sZ = STADIUM.z, N = 56, inR = [FIELD.w / 2 + 3.5, FIELD.d / 2 + 3.5], outR = [STADIUM.rx, STADIUM.rz];
    for (let i = 0; i < N; i++) { const a = (i + 0.5) / N * Math.PI * 2;
      for (let k = 0; k < 4; k++) { const u = (k + 0.5) / 4, rx = inR[0] + (outR[0] - inR[0]) * u, rz = inR[1] + (outR[1] - inR[1]) * u;
        const x = sX + Math.cos(a) * rx, z = sZ + Math.sin(a) * rz, tx0 = -Math.sin(a) * rx, tz = Math.cos(a) * rz, ry = -Math.atan2(tz, tx0);
        const seg = Math.hypot(tx0, tz) * Math.PI * 2 / N + 0.25, dep = Math.hypot((outR[0] - inR[0]) * Math.cos(a), (outR[1] - inR[1]) * Math.sin(a)) / 4 + 0.1, h = 2 + k * 3.2;
        b.box('crowd', '#ffffff', [x, h / 2, z], [seg, h, dep], [0, ry, 0], [4, 4]); }
      const x = sX + Math.cos(a) * (outR[0] + 0.6), z = sZ + Math.sin(a) * (outR[1] + 0.6), tx0 = -Math.sin(a) * outR[0], tz = Math.cos(a) * outR[1], ry = -Math.atan2(tz, tx0), seg = Math.hypot(tx0, tz) * Math.PI * 2 / N + 0.3;
      b.box('col', i % 2 ? '#f4ead6' : '#e8dcc0', [x, STADIUM.h / 2, z], [seg, STADIUM.h, 1.2], [0, ry, 0]);
      b.box('col', '#2a5f9a', [x + Math.cos(a) * 0.62, 6.5, z + Math.sin(a) * 0.62], [seg * 0.55, 6, 0.1], [0, ry, 0]);
      b.box('col', '#c8432a', [x, STADIUM.h + 0.3, z], [seg + 0.05, 0.6, 1.4], [0, ry, 0]);
    }
    b.box('field', '#ffffff', [sX, 0.03, sZ], [FIELD.w + 5, 0.06, FIELD.d + 5]);
    for (const s of [-1, 1]) { const gx = sX + s * (FIELD.w / 2 + 0.6);
      b.tube('col', '#f2c23a', [gx, 0, sZ], [gx, 2.6, sZ], 0.12); b.tube('col', '#f2c23a', [gx, 2.6, sZ - 2.4], [gx, 2.6, sZ + 2.4], 0.1);
      for (const q of [-2.4, 2.4]) b.tube('col', '#f2c23a', [gx, 2.6, sZ + q], [gx, 8, sZ + q], 0.09); }
    for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const lx = sX + a * (outR[0] - 1), lz = sZ + c * (outR[1] - 1);
      b.tube('col', '#4a4a5a', [lx, 0, lz], [lx, STADIUM.h + 12, lz], 0.4); b.box('col', '#2e2a33', [lx, STADIUM.h + 12.5, lz], [4.4, 2.6, 0.6], [0, Math.atan2(a, c), 0]);
      for (let k = 0; k < 6; k++) b.add('lamp', G.sph, '#ffffff', [lx + Math.cos(Math.atan2(a, c)) * (-1.6 + (k % 3) * 1.6), STADIUM.h + 12.0 + Math.floor(k / 3) * 1.1, lz - Math.sin(Math.atan2(a, c)) * (-1.6 + (k % 3) * 1.6) + c * 0.32], [0.38, 0.38, 0.38]); }
    b.box('col', '#2e2a33', [sX, STADIUM.h + 4, sZ + outR[1] - 0.6], [12, 7, 1.0]);
    b.tube('col', '#4a4a5a', [sX - 4, 0, sZ + outR[1]], [sX - 4, STADIUM.h + 1, sZ + outR[1]], 0.3); b.tube('col', '#4a4a5a', [sX + 4, 0, sZ + outR[1]], [sX + 4, STADIUM.h + 1, sZ + outR[1]], 0.3);
    // the airport: tarmac, taxi lines, 100 jets, terminal, tower
    b.box('street', '#ffffff', [-4, -0.03, AIR.z0 + 34], [124, 0.06, 92], undefined, [3, 3]);
    for (let c = 0; c < AIR.cols; c++) b.box('col', '#f2c23a', [AIR.x0 - BX + c * AIR.dx, 0.02, AIR.z0 + 33], [0.22, 0.02, 80]);
    b.box('col', '#f6f3ec', [-4, 0.02, AIR.z0 - 4.6], [118, 0.02, 0.4]);
    for (let i = 0; i < AIR.cols * AIR.rows; i++) { const [x, z] = PLANE_AT(i); jet(b, x - BX, z, PAL[i % 7 === 3 ? 1 : (i * 5) % PAL.length]); }
    b.box('col', '#d8cdb4', [-4, 5, AIR.z0 + 86], [120, 10, 14]); b.box('col', '#5b8fb5', [-4, 5.5, AIR.z0 + 78.9], [116, 4, 0.2]); b.box('col', '#c8432a', [-4, 10.4, AIR.z0 + 86], [121, 0.8, 15]);
    { const cx = 64, cz = AIR.z0 - 2; b.add('col', G.taper, '#e8dcc0', [cx, 11, cz], [2.2, 22, 2.2]); b.add('col', G.cyl, '#24324a', [cx, 23.2, cz], [3.4, 2.6, 3.4]); b.add('col', G.cyl, '#f4ead6', [cx, 24.9, cz], [3.8, 0.8, 3.8]); b.add('col', G.cone, '#c8432a', [cx, 26.3, cz], [2.4, 2.0, 2.4]); }
    const asph = drawAsphalt(LOOK_PREM.asphalt), walk = drawSidewalk(LOOK_PREM.sidewalk); asph.wrapS = asph.wrapT = walk.wrapS = walk.wrapT = THREE.RepeatWrapping;
    const wood = drawWood('#b98a55', {planks: 6, seed: 4}); wood.wrapS = wood.wrapT = THREE.RepeatWrapping;
    const M: Record<string, THREE.Material> = {
      col: lookToon({vertexColors: true}), walk: lookToon({map: walk, vertexColors: true}), street: lookToon({map: asph, vertexColors: true}), grass: lookToon({vertexColors: true}),
      wood: lookToon({map: wood, vertexColors: true}), glass: lookToon({map: glassTex(), vertexColors: true}, 0.7), crowd: lookToon({map: crowdTex(), vertexColors: true}),
      field: lookToon({map: fieldTex(), vertexColors: true}), lamp: new THREE.MeshBasicMaterial({color: new THREE.Color(1.9, 1.6, 1.0)}),
    };
    const out = b.meshes(M, ['walk', 'street', 'grass', 'field', 'lamp', 'glass'], ['lamp']);
    // window cut-outs on the city blocks (one merged mesh)
    const wb = new Bk(); for (const [p, s, rr] of winQuads) wb.add('win', G.plane, '#ffffff', [BX + p[0], p[1], p[2]], [s[0], s[1], 1], rr);
    const wg = wb.merged('win')!; { const P = wg.attributes.position, uv = wg.attributes.uv as THREE.BufferAttribute; let k = 0;
      for (const [, s] of winQuads) { for (let i = 0; i < 6; i++, k++) { const u0 = uv.getX(k), v0 = uv.getY(k); uv.setXY(k, u0 * Math.max(1, Math.round(s[0] / 3)), v0 * Math.max(1, Math.round(s[1] / 3.4))); } } void P; }
    const wm = new THREE.Mesh(wg, new THREE.MeshToonMaterial({map: windowsTex(), transparent: false, alphaTest: 0.5, gradientMap: (M.col as THREE.MeshToonMaterial).gradientMap})); wm.frustumCulled = false; wm.receiveShadow = true; out.push(wm);
    // scoreboard face (unlit so it stays readable)
    const sb = new THREE.Mesh(G.plane, new THREE.MeshBasicMaterial({map: boardTex()})); sb.position.set(BX + sX, STADIUM.h + 4, sZ + outR[1] - 1.12); sb.rotation.y = Math.PI; sb.scale.set(11, 6, 1); out.push(sb);
    // the sea (scrolled per frame)
    const wt = waterTex(); wt.repeat.set(60, 30);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(760, 380), lookToon({map: wt, color: '#ffffff'})); water.rotation.x = -Math.PI / 2; water.position.set(BX, WATER_Y, -6 - 190); water.receiveShadow = true; out.push(water);
    return {out, wt};
  }, []);
  o.wt.offset.set((f * 0.0011) % 1, (f * 0.0007) % 1);
  return <><SkyDome tod={tod} at={[BX, 60]} /><Prims o={o.out} /><Yachtwake f={f} /><LeagueFlags t={t} /></>;
};
/** white foam at the yacht's waterline (breathes a little) */
const Yachtwake: React.FC<{f: number}> = ({f}) => {
  const m = useMemo(() => { const g = new THREE.Mesh(new THREE.RingGeometry(0.96, 1.12, 48), new THREE.MeshBasicMaterial({color: '#f4f8fc', transparent: true, opacity: 0.8, depthWrite: false})); g.rotation.x = -Math.PI / 2; return g; }, []);
  const k = 1 + Math.sin(f * 0.12) * 0.015; m.position.set(YACHT.x + 1.2 * Math.cos(YACHT.ry), WATER_Y + 0.03, YACHT.z - 1.2 * Math.sin(YACHT.ry)); m.rotation.set(-Math.PI / 2, 0, YACHT.ry); m.scale.set(16.5 * k, 5.2 * k, 1); return <primitive object={m} />;
};
/** 31 team flags pop up around the stadium rim on "Os outros trinta e um" */
const LeagueFlags: React.FC<{t: number}> = ({t}) => {
  const o = useMemo(() => {
    const grp = new THREE.Group(), flags: THREE.Group[] = [], pole = lookToon({color: '#2e2a33'});
    for (let i = 0; i < 31; i++) { const a = (i / 31) * Math.PI * 2 + 0.1, g = new THREE.Group();
      g.position.set(STADIUM.x + Math.cos(a) * (STADIUM.rx + 0.4), STADIUM.h + 0.6, STADIUM.z + Math.sin(a) * (STADIUM.rz + 0.4));
      const p = new THREE.Mesh(G.cyl10, pole); p.scale.set(0.09, 4.2, 0.09); p.position.y = 2.1; p.castShadow = true;
      const c1 = PAL[i % PAL.length], c2 = ['#fbf6ea', '#f2b234', '#241726'][i % 3];
      const fl = new THREE.Mesh(G.box, lookToon({color: c1, side: THREE.DoubleSide})); fl.scale.set(2.4, 1.5, 0.06); fl.position.set(1.25, 3.4, 0);
      const st = new THREE.Mesh(G.box, lookToon({color: c2})); st.scale.set(2.42, 0.36, 0.08); st.position.set(1.25, 3.4, 0);
      g.add(p, fl, st); g.rotation.y = -a + Math.PI / 2; grp.add(g); flags.push(g); }
    return {grp, flags};
  }, []);
  const t0 = SHOT_REAL.league + 2.96;   // "Os"
  o.flags.forEach((g, i) => { const u = (t - t0 - i * 0.045) / 0.35, s = u <= 0 ? 0.0001 : backOut(u); g.scale.set(1, s, 1); g.visible = u > 0;
    const fl = g.children[1], st = g.children[2]; fl.rotation.y = st.rotation.y = Math.sin(t * 5 + i) * 0.18; });
  return <primitive object={o.grp} />;
};

// ---------------- Ferraris (downtown street) ----------------
function ferrariGeo() {
  const b = new Bk(), red = '#e8231e';
  b.box('c', red, [0, 0.5, 0], [4.4, 0.52, 1.95]); b.box('c', red, [1.35, 0.8, 0], [1.75, 0.24, 1.86], [0, 0, -0.12]);
  b.box('c', '#1d2433', [-0.35, 1.0, 0], [1.9, 0.48, 1.55]); b.box('c', red, [-0.45, 1.27, 0], [1.3, 0.08, 1.42]);
  b.box('c', red, [-1.7, 0.84, 0], [1.0, 0.26, 1.9]); b.box('c', '#1d1b24', [-2.15, 1.16, 0], [0.32, 0.06, 1.95]);
  for (const s of [-0.7, 0.7]) b.box('c', '#1d1b24', [-2.0, 1.02, s], [0.08, 0.24, 0.08]);
  for (const s of [-1, 1]) { b.box('c', '#1d1b24', [-0.6, 0.55, s * 0.98], [0.9, 0.22, 0.04]); b.box('c', '#fff3c0', [2.17, 0.62, s * 0.66], [0.08, 0.14, 0.42]); b.box('c', '#b2160f', [-2.2, 0.7, s * 0.62], [0.06, 0.14, 0.4]); }
  b.box('c', '#f2c23a', [2.0, 0.93, 0], [0.18, 0.04, 0.12]);
  for (const x of [-1.42, 1.42]) for (const s of [-1, 1]) { b.add('c', G.cyl, '#1d1b24', [x, 0.37, s * 0.92], [0.37, 0.3, 0.37], [Math.PI / 2, 0, 0]); b.add('c', G.cyl10, '#d8dde6', [x, 0.37, s * 1.075], [0.2, 0.02, 0.2], [Math.PI / 2, 0, 0]); }
  return b.merged('c')!;
}
export const Ferraris: React.FC<{t: number}> = ({t}) => {
  const o = useMemo(() => { const g = ferrariGeo(), m = lookToon({vertexColors: true}, 0.7);
    return Array.from({length: FERRARI.n}, () => { const k = new THREE.Mesh(g, m); k.castShadow = k.receiveShadow = true; k.frustumCulled = false; return k; }); }, []);
  o.forEach((k, i) => { const q = ferrariAt(i, t); k.visible = !!q; if (q) { k.position.set(q.x, 0, q.z); k.rotation.y = q.ry; } });
  return <Prims o={o} />;
};

// ---------------- giant burger on the diner roof ----------------
export const Burger: React.FC<{t: number}> = ({t}) => {
  const o = useMemo(() => {
    const b = new Bk(), r = R(7);
    b.add('c', G.cyl, '#d9963e', [0, 0.35, 0], [2.3, 0.7, 2.3]); b.add('c', G.cyl, '#6a3a22', [0, 1.0, 0], [2.45, 0.6, 2.45]);
    b.box('c', '#f2c23a', [0, 1.36, 0], [4.3, 0.12, 4.3], [0, Math.PI / 4, 0]); b.add('c', G.cyl, '#6fb04a', [0, 1.5, 0], [2.6, 0.16, 2.6]);
    b.add('c', G.cyl, '#e8483a', [0, 1.66, 0], [2.3, 0.14, 2.3]); b.add('c', G.hemi, '#e0a04a', [0, 1.72, 0], [2.4, 1.5, 2.4]);
    for (let i = 0; i < 26; i++) { const a = r() * 7, u = Math.sqrt(r()) * 0.85, yy = Math.sqrt(1 - u * u); b.add('c', G.sph, '#fbf3e0', [Math.cos(a) * u * 2.4, 1.72 + yy * 1.5, Math.sin(a) * u * 2.4], [0.12, 0.07, 0.2], [0, a, 0]); }
    b.add('c', G.cyl10, '#2e2a33', [0, -0.9, 0], [0.18, 1.8, 0.18]);
    const m = new THREE.Mesh(b.merged('c')!, lookToon({vertexColors: true}, 0.4)); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; return m;
  }, []);
  o.position.set(DINER.x, DINER.roofY + 1.9 + Math.sin(t * 2.2) * 0.08, DINER.z + 2.6); o.rotation.y = t * 0.9;
  return <primitive object={o} />;
};

// ---------------- soda pyramid (grocery aisle) ----------------
export const SodaPyramid: React.FC = () => {
  const o = useMemo(() => {
    const b = new Bk(), S = SODA.step;
    for (let l = 0; l < SODA.layers; l++) { const n = SODA.layers - l;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = SODA.x + (i - (n - 1) / 2) * S, z = SODA.z + (j - (n - 1) / 2) * S, y = l * 0.36;
        b.add('c', G.cyl10, '#d81e2a', [x, y + 0.13, z], [0.072, 0.26, 0.072]); b.add('c', G.cyl10, '#fbf6ea', [x, y + 0.15, z], [0.075, 0.07, 0.075]);
        b.add('c', G.taper, '#d81e2a', [x, y + 0.3, z], [0.06, 0.08, 0.06]); b.add('c', G.cyl10, '#f2c23a', [x, y + 0.35, z], [0.03, 0.025, 0.03]); } }
    b.box('c', '#8a6040', [SODA.x, 0.01, SODA.z], [SODA.layers * S + 0.3, 0.02, SODA.layers * S + 0.3]);
    const m = new THREE.Mesh(b.merged('c')!, lookToon({vertexColors: true}, 0.6)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m;
  }, []);
  return <primitive object={o} />;
};

// ---------------- the phone ----------------
const fmt = (v: number) => { const s = Math.round(v).toString(); let o = ''; for (let i = 0; i < s.length; i++) { if (i && (s.length - i) % 3 === 0) o += '.'; o += s[i]; } return o; };
const mmss = (s: number) => { s = Math.ceil(s - 1e-6); const m = Math.floor(s / 60), r = s % 60; return `${m < 10 ? '0' : ''}${m}:${r < 10 ? '0' : ''}${r}`; };
function paintPhone(g: CanvasRenderingContext2D, t: number) {
  const W = 300, H = 600, bal = balanceAt(t), clk = clockAt(t), worth = worthAt(t), started = t >= 15.54, zero = bal <= 0;
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#1f3f7a'); bg.addColorStop(1, '#0f1d3c'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(140, 0); g.lineTo(0, 260); g.closePath(); g.fill();
  g.fillStyle = '#0b1226'; g.beginPath(); g.roundRect(W / 2 - 44, 14, 88, 22, 11); g.fill();
  // bank badge
  g.fillStyle = '#f2b234'; g.beginPath(); g.arc(W / 2, 98, 40, 0, 7); g.fill(); g.fillStyle = '#1f3f7a'; g.font = `900 50px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', W / 2, 101);
  // balance (auto-fit)
  const txt = '$' + fmt(bal); let fs = 52; g.font = `900 ${fs}px ${FONT}`; while (g.measureText(txt).width > W - 26 && fs > 10) { fs -= 2; g.font = `900 ${fs}px ${FONT}`; }
  g.fillStyle = zero ? '#ff6a5a' : '#fbf6ea'; g.fillText(txt, W / 2, 196);
  // one-hour clock: ring + mm:ss
  const cx = W / 2, cy = 352, rr = 74, k = clk / 3600;
  g.lineWidth = 16; g.strokeStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.stroke();
  g.strokeStyle = clk < 61 && started ? '#ff6a5a' : '#f2b234'; g.beginPath(); g.arc(cx, cy, rr, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); g.stroke();
  g.fillStyle = '#fbf6ea'; g.font = `900 40px ${FONT}`; g.fillText(mmss(clk), cx, cy + 2);
  // worth (reveal): green, climbing
  if (worth > 0) { const w = '+$' + fmt(worth); let f2 = 46; g.font = `900 ${f2}px ${FONT}`; while (g.measureText(w).width > W - 26 && f2 > 10) { f2 -= 2; g.font = `900 ${f2}px ${FONT}`; }
    g.fillStyle = 'rgba(80,220,120,.18)'; g.beginPath(); g.roundRect(10, 470, W - 20, 84, 18); g.fill(); g.fillStyle = '#5be07e'; g.fillText(w, W / 2, 513); }
  else { g.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 3; i++) { g.beginPath(); g.roundRect(24 + i * 88, 486, 76, 56, 14); g.fill(); } }
}
export const Phone: React.FC<{at: THREE.Vector3; cam: THREE.Vector3; t: number; up?: number}> = ({at, cam, t, up = 0.17}) => {
  const o = useMemo(() => {
    const [c, g] = cv(300, 600), tex = tx(c); const grp = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.39, 0.03), lookToon({color: '#1d1b24'}, 0.8)); body.castShadow = true;
    const scr = new THREE.Mesh(G.plane, new THREE.MeshBasicMaterial({map: tex, toneMapped: false})); scr.scale.set(0.182, 0.364, 1); scr.position.z = 0.0158;
    const rim = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.4, 0.024), lookToon({color: '#c8ccd6'}, 0.8));
    grp.add(rim, body, scr); return {grp, g, tex};
  }, []);
  paintPhone(o.g, t); o.tex.needsUpdate = true;
  const toCam = new THREE.Vector3(cam.x - at.x, 0, cam.z - at.z).normalize().multiplyScalar(0.12);   // in front of the character card
  o.grp.position.set(at.x + toCam.x, at.y + up, at.z + toCam.z); o.grp.lookAt(cam.x, cam.y, cam.z); o.grp.rotateX(-0.12);
  return <primitive object={o.grp} />;
};
export {SkyDome, sm, cl};
