// 04_gravity story sets (kit style: toon ramp, palette-harmonised vertex colours, painted canvas textures, merged meshes).
//   Square  - cobbled European square: painted house fronts with tiled roofs, the town hall clock tower (hands + bell),
//             lamp-post grid, trees, pots, cafe tables chained down, a sofa roped to pegs, bunting, the doghouse, floating props
//   Truck   - red delivery truck that drives in, tips over on its side and swings its rear doors open
//   Balls   - 3000 instanced bowling balls (spill, rest, rise at noon, fall on the sheets, bounce like popcorn)
//   Sheets  - six patterned bed sheets between the lamp posts (gathered, then pulled taut; sag when the balls land)
//   Dog     - the sleeping dog floating on its leash;  Cab - the cab interior with the driver on the ceiling;  Effects
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookToon, lookColor, LOOK_SKY} from '../../engine/look/look';
import {SX, TOWER, CORETO, RIVER, WT} from './places';
import {rnd} from './motion';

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
const glowMat = (r: number, g: number, b: number) => new THREE.MeshBasicMaterial({color: new THREE.Color(r, g, b), toneMapped: true});
const softTex = (() => { if (typeof document === 'undefined') return null as any; const [c, g] = cv(128, 128);
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); return tx(c); })();
const shaftTex = (() => { if (typeof document === 'undefined') return null as any; const [c, g] = cv(64, 256);
  const v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, 'rgba(255,255,255,0.95)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 64, 256);
  g.globalCompositeOperation = 'destination-in'; const h = g.createLinearGradient(0, 0, 64, 0); h.addColorStop(0, 'rgba(0,0,0,0)'); h.addColorStop(0.5, 'rgba(0,0,0,1)'); h.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = h; g.fillRect(0, 0, 64, 256);
  return tx(c); })();
const addMat = (col: string, o: number, map = softTex) => new THREE.MeshBasicMaterial({color: col, map, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, fog: false});

function stoneTexC(base = '#8f8a86') {   // cell / wall stones: irregular blocks with dark mortar, 1 tile = 2 m
  const [c, g] = cv(512, 512), r = R(23); g.fillStyle = '#4a4440'; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 8; row++) { let x = -r() * 60; const h = 64; while (x < 512) { const w = 70 + r() * 70, col = new THREE.Color(base).offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.06, (r() - 0.5) * 0.12);
    g.fillStyle = '#' + col.getHexString(); g.beginPath(); g.roundRect(x + 4, row * h + 4, w - 8, h - 8, 9); g.fill();
    g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 8, row * h + 6, w - 16, 5); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + 8, row * h + h - 12, w - 16, 6); x += w; } }
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.15})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 4); }
  return rep(tx(c));
}
function skyTex() {   // sky cylinder for the gate (top -> bottom; horizon at ~0.86) + soft cartoon clouds
  const S = LOOK_SKY.day, [c, g] = cv(1024, 512), r = R(29);
  const gr = g.createLinearGradient(0, 0, 0, 512); for (const [a, col] of S.stops) gr.addColorStop(a, col); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 16; i++) { const x = r() * 1024, y = 70 + r() * 230, w = 50 + r() * 100;
    for (let k = 0; k < 6; k++) { const cx = x + (k - 2.5) * w * 0.28, cy = y - Math.sin((k / 5) * Math.PI) * w * 0.16, rr = w * (0.18 + r() * 0.12);
      g.fillStyle = S.cloudShade; g.beginPath(); g.arc(cx, cy + rr * 0.25, rr, 0, 7); g.fill(); g.fillStyle = S.cloud; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill(); } }
  return tx(c, 2, 1);
}



// ---------------- painted textures (the square) ----------------
function cobbleTex() {   // rounded cobbles in arcs, warm grey, 1 tile = 2 m
  const [c, g] = cv(512, 512), r = R(41); g.fillStyle = '#6f665e'; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 16; row++) for (let k = -1; k < 17; k++) { const x = k * 32 + (row % 2) * 16 + (r() - 0.5) * 6, y = row * 32 + (r() - 0.5) * 5, col = new THREE.Color('#b7aa98').offsetHSL((r() - 0.5) * 0.04, (r() - 0.5) * 0.1, (r() - 0.5) * 0.16);
    g.fillStyle = '#' + col.getHexString(); g.beginPath(); g.ellipse(x + 16, y + 16, 13 + r() * 2, 12 + r() * 2, r(), 0, 7); g.fill();
    g.fillStyle = 'rgba(255,250,235,.22)'; g.beginPath(); g.ellipse(x + 13, y + 12, 7, 5, 0, 0, 7); g.fill(); }
  return rep(tx(c));
}
function roofTex() {   // terracotta roof tiles in rows, 1 tile = 2 m
  const [c, g] = cv(256, 256), r = R(7); g.fillStyle = '#7a2e1c'; g.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) for (let k = -1; k < 9; k++) { const x = k * 32 + (row % 2) * 16, y = row * 32, col = new THREE.Color('#c8583a').offsetHSL((r() - 0.5) * 0.03, 0, (r() - 0.5) * 0.12);
    g.fillStyle = '#' + col.getHexString(); g.beginPath(); g.moveTo(x + 2, y); g.lineTo(x + 30, y); g.lineTo(x + 30, y + 26); g.quadraticCurveTo(x + 16, y + 34, x + 2, y + 26); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,220,190,.25)'; g.fillRect(x + 4, y + 2, 8, 22); g.fillStyle = 'rgba(40,10,5,.35)'; g.fillRect(x + 2, y + 26, 28, 4); }
  return rep(tx(c));
}
/** a house facade: 3 floors of shuttered windows with flower boxes, a door, plaster colour; 1 texture = one house front */
function facadeTex(wall: string, shut: string, floors: number, seed: number, shop?: {bg: string; awn: [string, string]; bakery?: boolean}) {
  const [c, g] = cv(512, 512 * floors / 3 * 1.0), r = R(seed), H = c.height, fh = H / floors;
  g.fillStyle = wall; g.fillRect(0, 0, 512, H);
  for (let i = 0; i < 60; i++) { const x = r() * 512, y = r() * H, rr = 20 + r() * 60, gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(${r() > 0.5 ? '120,90,60' : '255,250,240'},${0.05 + r() * 0.06})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, 2 * rr, 2 * rr); }
  g.fillStyle = 'rgba(60,40,30,.25)'; g.fillRect(0, H - fh * 0.1, 512, fh * 0.1);
  for (let f = 0; f < floors; f++) { const y0 = f * fh;
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, y0 + fh - 10, 512, 6);
    if (f === floors - 1) {   // ground floor: shop or door + windows
      if (shop) { g.fillStyle = shop.bg; g.fillRect(30, y0 + fh * 0.18, 452, fh * 0.82);
        g.fillStyle = '#fbeed6'; g.fillRect(56, y0 + fh * 0.36, 240, fh * 0.5); g.fillStyle = '#2b2920'; g.lineWidth = 6; g.strokeRect(56, y0 + fh * 0.36, 240, fh * 0.5);
        if (shop.bakery) for (let k = 0; k < 7; k++) { g.fillStyle = ['#d89a4a', '#c8803a', '#e8b86a'][k % 3]; g.beginPath(); g.ellipse(84 + k * 30, y0 + fh * 0.62 + (k % 2) * 18, 16, 9, 0.3, 0, 7); g.fill(); g.strokeStyle = '#6a3a1a'; g.lineWidth = 3; g.stroke(); }
        g.fillStyle = '#5a3a2a'; g.fillRect(330, y0 + fh * 0.3, 120, fh * 0.7); g.fillStyle = '#e2b13c'; g.beginPath(); g.arc(436, y0 + fh * 0.66, 6, 0, 7); g.fill();
        for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? shop.awn[0] : shop.awn[1]; g.fillRect(30 + k * 56.5, y0 + fh * 0.12, 56.5, fh * 0.16); } }
      else { g.fillStyle = '#5a3a2a'; g.fillRect(206, y0 + fh * 0.3, 100, fh * 0.7); g.fillStyle = '#8a5a3a'; g.fillRect(216, y0 + fh * 0.36, 80, fh * 0.6);
        for (const x of [50, 360]) { g.fillStyle = '#3a5a7a'; g.fillRect(x, y0 + fh * 0.32, 100, fh * 0.45); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x + 8, y0 + fh * 0.35, 20, fh * 0.38); g.strokeStyle = '#2b2920'; g.lineWidth = 6; g.strokeRect(x, y0 + fh * 0.32, 100, fh * 0.45); } }
      continue; }
    for (const x of [46, 206, 366]) {   // shuttered windows with flower boxes
      g.fillStyle = '#e8eef6'; g.fillRect(x + 20, y0 + fh * 0.22, 60, fh * 0.55); g.fillStyle = '#4a6a8a'; g.fillRect(x + 26, y0 + fh * 0.26, 48, fh * 0.47);
      g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(x + 30, y0 + fh * 0.28, 12, fh * 0.42); g.strokeStyle = '#2b2920'; g.lineWidth = 5; g.strokeRect(x + 20, y0 + fh * 0.22, 60, fh * 0.55);
      for (const sx of [0, 82]) { g.fillStyle = shut; g.fillRect(x + sx, y0 + fh * 0.22, 18, fh * 0.55); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; for (let k = 1; k < 6; k++) { g.beginPath(); g.moveTo(x + sx, y0 + fh * (0.22 + k * 0.09)); g.lineTo(x + sx + 18, y0 + fh * (0.22 + k * 0.09)); g.stroke(); } }
      if (r() > 0.25) { g.fillStyle = '#7a4a2a'; g.fillRect(x + 14, y0 + fh * 0.78, 72, 14); for (let k = 0; k < 6; k++) { g.fillStyle = ['#e8483a', '#f2b234', '#d06a9a', '#ffffff'][(k + seed) % 4]; g.beginPath(); g.arc(x + 20 + k * 12, y0 + fh * 0.78, 7, 0, 7); g.fill(); g.fillStyle = '#4f8f3a'; g.fillRect(x + 18 + k * 12, y0 + fh * 0.78 + 3, 5, 6); } }
    }
  }
  return tx(c);
}
function patternTex(k: number) {   // bed sheets: stripes / polka dots / checks / flowers
  const [c, g] = cv(256, 256), P = [['#f2b234', '#fff6e0'], ['#3f8ad8', '#ffffff'], ['#e8584a', '#fff0e8'], ['#5ab06a', '#f6fff0'], ['#d06a9a', '#fff2f8'], ['#7a5ac8', '#f4f0ff']][k % 6];
  g.fillStyle = P[1]; g.fillRect(0, 0, 256, 256); g.fillStyle = P[0];
  if (k % 3 === 0) for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 16, 256);
  else if (k % 3 === 1) for (let y = 16; y < 256; y += 40) for (let x = (y / 40) % 2 ? 36 : 16; x < 256; x += 40) { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); }
  else for (let y = 0; y < 256; y += 32) for (let x = (y / 32) % 2 ? 32 : 0; x < 256; x += 64) g.fillRect(x, y, 32, 32);
  g.strokeStyle = '#2b2920'; g.lineWidth = 8; g.strokeRect(4, 4, 248, 248);
  return rep(tx(c));
}
function clockTex() {
  const [c, g] = cv(512, 512); g.translate(256, 256);
  g.beginPath(); g.arc(0, 0, 250, 0, 7); g.fillStyle = '#2b2920'; g.fill(); g.beginPath(); g.arc(0, 0, 232, 0, 7); g.fillStyle = '#d9a63a'; g.fill();
  g.beginPath(); g.arc(0, 0, 210, 0, 7); g.fillStyle = '#fbf3dc'; g.fill();
  for (let k = 0; k < 60; k++) { g.save(); g.rotate(k * Math.PI / 30); g.fillStyle = '#2b2920'; if (k % 5 === 0) g.fillRect(-7, -200, 14, 36); else g.fillRect(-2, -198, 4, 14); g.restore(); }
  g.beginPath(); g.arc(0, 0, 16, 0, 7); g.fillStyle = '#2b2920'; g.fill();
  return tx(c);
}
function truckSideTex() {   // the delivery truck's cargo side: a big bowling ball + pins, stripes (no words)
  const [c, g] = cv(1024, 512); g.fillStyle = '#d8322c'; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = '#f2b234'; g.fillRect(0, 380, 1024, 40); g.fillStyle = '#fbf3dc'; g.fillRect(0, 430, 1024, 16);
  for (let k = 0; k < 3; k++) { const x = 600 + k * 90; g.fillStyle = '#fbf8f0'; g.beginPath(); g.ellipse(x, 230, 34, 110, 0, 0, 7); g.fill(); g.beginPath(); g.arc(x, 110, 30, 0, 7); g.fill(); g.strokeStyle = '#2b2920'; g.lineWidth = 8; g.beginPath(); g.ellipse(x, 230, 34, 110, 0, 0, 7); g.stroke();
    g.fillStyle = '#d8322c'; g.fillRect(x - 30, 150, 60, 12); g.fillRect(x - 32, 172, 64, 12); }
  g.fillStyle = '#1c1a24'; g.beginPath(); g.arc(330, 240, 140, 0, 7); g.fill(); g.strokeStyle = '#2b2920'; g.lineWidth = 10; g.stroke();
  g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(280, 180, 50, 30, -0.6, 0, 7); g.fill();
  g.fillStyle = '#4a4656'; for (const [x, y] of [[330, 190], [380, 230], [300, 250]]) { g.beginPath(); g.arc(x, y, 18, 0, 7); g.fill(); }
  g.strokeStyle = '#2b2920'; g.lineWidth = 14; g.strokeRect(7, 7, 1010, 498); return tx(c);
}
function ballTex() {   // bowling ball: glossy with three finger holes + faint swirl
  const [c, g] = cv(256, 128); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = 'rgba(120,120,140,.25)'; g.lineWidth = 10; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(0, 20 + k * 30); g.bezierCurveTo(80, 0 + k * 30, 170, 60 + k * 30, 256, 30 + k * 30); g.stroke(); }
  g.fillStyle = '#16141c'; for (const [x, y, r] of [[60, 50, 11], [84, 40, 11], [74, 74, 13]] as [number, number, number][]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  return tx(c);
}
function dogTex() {   // a sleeping cartoon dog curled up (card, anchor centre), collar + little z's
  const [c, g] = cv(512, 384); g.translate(256, 210); g.lineJoin = 'round'; g.lineCap = 'round';
  const ink = (w = 10) => { g.lineWidth = w; g.strokeStyle = '#2b2920'; g.stroke(); };
  g.beginPath(); g.ellipse(10, 40, 170, 95, 0, 0, 7); g.fillStyle = '#c98a4a'; g.fill(); ink();
  g.beginPath(); g.ellipse(60, 60, 90, 50, 0.1, 0, 7); g.fillStyle = '#f4e2c6'; g.fill();
  g.beginPath(); g.moveTo(170, 40); g.quadraticCurveTo(240, -10, 205, -60); g.lineWidth = 34; g.strokeStyle = '#2b2920'; g.stroke(); g.lineWidth = 22; g.strokeStyle = '#c98a4a'; g.stroke();
  g.beginPath(); g.ellipse(-120, 0, 92, 78, -0.2, 0, 7); g.fillStyle = '#d99a5a'; g.fill(); ink();
  g.beginPath(); g.ellipse(-170, 30, 45, 32, 0, 0, 7); g.fillStyle = '#f4e2c6'; g.fill(); ink(8);
  g.beginPath(); g.ellipse(-205, 18, 16, 12, 0, 0, 7); g.fillStyle = '#2b2920'; g.fill();
  g.beginPath(); g.ellipse(-80, -40, 34, 70, 0.6, 0, 7); g.fillStyle = '#8a5a2e'; g.fill(); ink(8);
  for (const x of [-150, -105]) { g.beginPath(); g.arc(x, -8, 14, 0.2, Math.PI - 0.2); ink(7); }
  g.beginPath(); g.moveTo(-150, 60); g.quadraticCurveTo(-120, 78, -95, 62); g.lineWidth = 14; g.strokeStyle = '#d8322c'; g.stroke(); g.beginPath(); g.arc(-118, 78, 9, 0, 7); g.fillStyle = '#e2b13c'; g.fill();
  g.beginPath(); g.ellipse(-40, 118, 48, 22, 0, 0, 7); g.fillStyle = '#c98a4a'; g.fill(); ink(8); g.beginPath(); g.ellipse(70, 120, 48, 22, 0, 0, 7); g.fill(); ink(8);
  g.fillStyle = '#ffffff'; g.strokeStyle = '#2b2920'; g.lineWidth = 6; g.font = '900 52px "Archivo Black", Impact, sans-serif';
  for (const [x, y, s] of [[-200, -110, 1], [-160, -150, 0.8], [-130, -185, 0.6]] as [number, number, number][]) { g.save(); g.translate(x, y); g.scale(s, s); g.strokeText('z', 0, 0); g.fillText('z', 0, 0); g.restore(); }
  return tx(c);
}
function cabViewTex(evening: boolean) {   // the square seen through the windshield (painted): houses, the tower clock
  const [c, g] = cv(512, 256); const s = g.createLinearGradient(0, 0, 0, 256);
  if (evening) { s.addColorStop(0, '#5a5ab8'); s.addColorStop(0.5, '#f08a6a'); s.addColorStop(1, '#ffc884'); } else { s.addColorStop(0, '#5f9ae2'); s.addColorStop(1, '#d8e8f6'); }
  g.fillStyle = s; g.fillRect(0, 0, 512, 256);
  const cols = evening ? ['#9a6a7a', '#b07a6a', '#8a6a8a', '#a8806a'] : ['#e9b0a0', '#efe0c0', '#a8d0b8', '#f2d27a'];
  for (let k = 0; k < 8; k++) { g.fillStyle = cols[k % 4]; g.fillRect(k * 64, 120 + (k % 3) * 12, 64, 140); g.fillStyle = evening ? '#7a3a2a' : '#c8583a'; g.beginPath(); g.moveTo(k * 64 - 4, 122 + (k % 3) * 12); g.lineTo(k * 64 + 32, 96 + (k % 3) * 12); g.lineTo(k * 64 + 68, 122 + (k % 3) * 12); g.fill();
    g.fillStyle = evening ? '#ffd27a' : '#4a6a8a'; for (const y of [150, 190]) g.fillRect(k * 64 + 16, y + (k % 3) * 12, 14, 18); }
  g.fillStyle = evening ? '#8a7a8a' : '#c9bfae'; g.fillRect(226, 30, 60, 200); g.beginPath(); g.arc(256, 70, 22, 0, 7); g.fillStyle = '#fbf3dc'; g.fill(); g.strokeStyle = '#2b2920'; g.lineWidth = 4; g.stroke();
  g.beginPath(); g.moveTo(256, 70); g.lineTo(256, evening ? 88 : 52); g.moveTo(256, 70); g.lineTo(256, 54); g.lineWidth = 3; g.stroke();
  return tx(c);
}

// =====================================================================================================================
// the square
// =====================================================================================================================
const HOUSE_COLS: [string, string][] = [['#e9b0a0', '#2f6f73'], ['#efe0c0', '#b2391f'], ['#a8d0b8', '#7a3b22'], ['#f2d27a', '#2a5f9a'], ['#d8a6c8', '#3f6a4a'], ['#9fc2d8', '#c8432a'], ['#f4c890', '#5a3a5a']];
type House = {x: number; z: number; w: number; d: number; h: number; face: 'n' | 's' | 'e' | 'w'; col: number; shop?: {bg: string; awn: [string, string]; bakery?: boolean}};
export const HOUSES: House[] = (() => { const o: House[] = [], r = R(17);
  for (let x = -22 + 3.3; x < 22; x += 6.6) { if (Math.abs(x) < 4.5) continue; o.push({x: SX + x, z: -21.5, w: 6.5, d: 7, h: 9.2 + 2.6 * r(), face: 's', col: o.length}); }
  for (let z = -15; z < 18; z += 6.6) { if (z > 5 && z < 13) continue; o.push({x: SX - 25.5, z, w: 6.5, d: 7, h: 8.8 + 3 * r(), face: 'e', col: o.length}); }
  for (let z = -15; z < 18; z += 6.6) o.push({x: SX + 26.1, z, w: 6.5, d: 7, h: 8.8 + 3 * r(), face: 'w', col: o.length + 1, shop: Math.abs(z - (-1.8)) < 2 ? {bg: '#7a3b22', awn: ['#e8584a', '#fbf3e0'], bakery: true} : undefined});
  return o; })();
export type SquareRefs = {hour: THREE.Mesh; min: THREE.Mesh; bell: THREE.Group; floaters: THREE.Object3D[]; flags: THREE.Group; glints: THREE.Mesh[]; clouds: THREE.Group};
export const Square: React.FC<{t: number; clock: number; off: boolean; storm: number}> = ({t, clock, off, storm}) => {
  const o = useMemo(() => {
    const b = new Bk(), out: THREE.Object3D[] = [];
    b.box('cobble', '#ffffff', [SX, -0.05, 1], [90, 0.1, 80], undefined, [2, 2]);
    b.box('curb', '#9a948a', [SX, 0.04, -17.6], [44, 0.08, 0.6]);
    // houses: body + pitched tiled roof + chimney; facades painted per house
    const facM: THREE.Material[] = [];
    HOUSES.forEach((hs, i) => { const along = hs.face === 'n' || hs.face === 's', W = along ? hs.w : hs.d, D = along ? hs.d : hs.w;
      b.box('house', '#ffffff', [hs.x, hs.h / 2, hs.z], [W, hs.h, D]);
      const roofH = 2.6, rg = new THREE.CylinderGeometry(1, 1, 1, 3, 1); rg.rotateZ(Math.PI / 2); rg.rotateX(-Math.PI / 2);
      b.add('roof', rg, '#ffffff', [hs.x, hs.h + roofH * 0.5 - 0.2, hs.z], [(along ? W : D) + 0.4, roofH * 0.8, (along ? D : W) * 0.62], along ? [0, 0, 0] : [0, Math.PI / 2, 0], [2, 2]);
      b.box('stone', '#8a7a6a', [hs.x + (along ? hs.w * 0.28 : 0), hs.h + 2.2, hs.z + (along ? 0 : hs.w * 0.28)], [0.6, 1.4, 0.6]);
      // facade quad (slightly proud of the wall)
      const H2 = HOUSE_COLS[hs.col % HOUSE_COLS.length], m = lookToon({map: facadeTex(H2[0], H2[1], Math.max(3, Math.round(hs.h / 3.1)), 11 + i, hs.shop)}); facM.push(m);
      const f = new THREE.Mesh(G.plane, m); f.scale.set(along ? hs.w : hs.w, hs.h, 1); f.receiveShadow = true;
      const n = {n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0]}[hs.face] as [number, number];
      const off = (along ? D : W) / 2 + 0.03; f.position.set(hs.x + n[0] * off, hs.h / 2, hs.z + n[1] * off); f.rotation.y = Math.atan2(n[0], n[1]); out.push(f);
      if (hs.shop) { const aw = new THREE.Mesh(G.box, lookToon({map: patternTex(2)})); aw.scale.set(0.9, 0.12, hs.w * 0.9); aw.position.set(hs.x + n[0] * ((along ? D : W) / 2 + 0.5), 3.1, hs.z); aw.rotation.z = -n[0] * 0.35; aw.castShadow = true; out.push(aw); } });
    // the town hall + clock tower
    const T = TOWER; b.box('tower', '#ffffff', [T.x, T.h / 2, T.z], [T.w, T.h, T.w], undefined, [2, 2]);
    b.box('hall', '#ffffff', [T.x, 6, T.z - 1], [9.5, 12, 6], undefined, [2, 2]);
    b.box('trim', '#e8dcc0', [T.x, 12.1, T.z + 2], [10, 0.4, 0.6]); b.box('trim', '#e8dcc0', [T.x, T.h, T.z], [T.w + 0.6, 0.6, T.w + 0.6]);
    b.add('roofT', G.cone, '#3f6a6a', [T.x, T.h + 3.5, T.z], [T.w * 0.78, 7, T.w * 0.78], [0, Math.PI / 4, 0]);
    for (const sx of [-1, 1]) b.box('dark', '#2a2430', [T.x + sx * 1.4, 21.4, T.z + T.w / 2 + 0.02], [1.6, 3.2, 0.05]);
    b.box('dark', '#2a2430', [T.x, 4.0, T.z + 2.02], [2.4, 4.0, 0.05]); for (const sx of [-1, 1]) b.box('trim', '#e8dcc0', [T.x + sx * 1.35, 2.2, T.z + 2.1], [0.35, 4.4, 0.35]);
    for (const sx of [-1, 1]) for (const y of [6.5, 9.5]) b.box('dark', '#3a5a7a', [T.x + sx * 3.2, y, T.z + 2.02], [1.3, 2.0, 0.05]);
    // lamp posts (cast iron, lantern heads)
    const lampAt: V3[] = [];
    for (const [x, z] of [[-20, -12], [20, -12], [-20, 14], [20, 14], [-9, 16.5], [9, 16.5]] as [number, number][]) { b.add('iron', G.cyl10, '#2e3440', [SX + x, 1.75, z], [0.09, 3.5, 0.09]); b.add('iron', G.cyl, '#2e3440', [SX + x, 0.12, z], [0.22, 0.24, 0.22]);
      b.add('iron', G.cone, '#2e3440', [SX + x, 3.95, z], [0.32, 0.3, 0.32]); lampAt.push([SX + x, 3.65, z]); }
    // corners: trees, barrels, flower pots, a bench, cafe tables (chained), a sofa tied down
    const r = R(23);
    for (const [x, z] of [[-19, -13], [19, -13], [-19, 15], [19, 15], [-14, -14.5], [14, 15.5]]) { b.add('trunk', G.cyl10, '#6a4a2a', [SX + x, 1.1, z], [0.22, 2.2, 0.22]); b.add('leaf', G.sph, r() > 0.5 ? '#5a9a3a' : '#6aaa4a', [SX + x, 3.1, z], [1.5, 1.7, 1.5]); b.add('leaf', G.sph, '#4f8f3a', [SX + x + 0.6, 2.6, z + 0.3], [0.9, 0.9, 0.9]); }
    for (const [x, z, col] of [[-12, -15.6, '#d06a9a'], [12, -15.6, '#f2b234'], [-20.5, 4, '#e8483a'], [20, -4, '#7a5ac8']] as [number, number, string][]) { b.add('pot', G.cyl, '#b8683a', [SX + x, 0.35, z], [0.45, 0.7, 0.45]); b.add('leaf', G.sph, '#4f8f3a', [SX + x, 0.95, z], [0.6, 0.45, 0.6]); for (let k = 0; k < 5; k++) b.add('leaf', G.sph, col, [SX + x + Math.cos(k * 1.3) * 0.35, 1.15, z + Math.sin(k * 1.3) * 0.35], [0.14, 0.14, 0.14]); }
    for (const [x, z] of [[17.5, -9], [15.2, -11]]) { b.add('wood', G.cyl, '#5a3a2a', [SX + x, 0.38, z], [0.06, 0.76, 0.06]); b.add('wood', G.cyl, '#f2f0e8', [SX + x, 0.78, z], [0.55, 0.05, 0.55]);
      for (const a of [0, 2.1, 4.2]) { const cx = SX + x + Math.cos(a) * 0.85, cz = z + Math.sin(a) * 0.85; b.box('wood', '#2a5f9a', [cx, 0.45, cz], [0.42, 0.05, 0.42]); b.box('wood', '#2a5f9a', [cx + Math.cos(a) * 0.2, 0.75, cz + Math.sin(a) * 0.2], [0.05, 0.6, 0.42], [0, -a, 0]); }
      b.tube('iron', '#8a8e98', [SX + x, 0.1, z], [SX + x + 0.9, 0.02, z + 0.6], 0.025); b.add('iron', G.cyl10, '#5a5e68', [SX + x + 0.9, 0.04, z + 0.6], [0.08, 0.08, 0.08]); }
    b.box('wood', '#6a4a2a', [SX - 15.8, 0.45, -8.6], [2.0, 0.08, 0.5]); b.box('wood', '#6a4a2a', [SX - 15.8, 0.75, -8.85], [2.0, 0.5, 0.06]); for (const sx of [-1, 1]) b.box('iron', '#2e3440', [SX - 15.8 + sx * 0.9, 0.22, -8.6], [0.06, 0.44, 0.5]);
    // ---- 06_chalk: the bandstand in the middle, the river with its stone embankment, the far bank
    { const C = CORETO; b.add('stone', G.cyl, '#d8cdb8', [C.x, C.h / 2, C.z], [C.r, C.h, C.r]); b.add('trim', G.cyl, '#f2ead8', [C.x, C.h + 0.04, C.z], [C.r + 0.1, 0.08, C.r + 0.1]);
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8; b.add('iron', G.cyl10, '#f6f1e4', [C.x + Math.cos(a) * (C.r - 0.25), C.h + C.colH / 2, C.z + Math.sin(a) * (C.r - 0.25)], [0.09, C.colH, 0.09]);
        if (k !== 1) b.box('wood', '#f6f1e4', [C.x + Math.cos(a + Math.PI / 8) * (C.r - 0.3), C.h + 0.5, C.z + Math.sin(a + Math.PI / 8) * (C.r - 0.3)], [0.06, 1.0, 2.2 * Math.sin(Math.PI / 8) * (C.r - 0.3)], [0, -(a + Math.PI / 8), 0]); }
      b.add('roofT', G.cone, '#c8432a', [C.x, C.h + C.colH + 0.9, C.z], [C.r + 0.5, 1.8, C.r + 0.5]); b.add('trim', G.cyl, '#f6f1e4', [C.x, C.h + C.colH + 0.05, C.z], [C.r + 0.5, 0.18, C.r + 0.5]);
      b.add('trim', G.sph, '#f2b234', [C.x, C.h + C.colH + 1.9, C.z], [0.18, 0.18, 0.18]);
      for (let k = 0; k < 3; k++) b.box('stone', '#c9bfae', [C.x, 0.12 + k * 0.2, C.z + C.r + 0.2 + (2 - k) * 0.3], [1.4, 0.24, 0.3]); }
    b.box('stone', '#b8ae9c', [SX, -0.05, 20], [90, 0.1, 4]); b.box('stone', '#9a9080', [SX, -0.3, RIVER.z0 + 0.15], [90, 0.7, 0.3]);
    for (let x = -40; x <= 40; x += 2.2) b.add('iron', G.cyl10, '#2e3440', [SX + x, 0.5, RIVER.z0 - 0.15], [0.04, 1.0, 0.04]);
    b.box('iron', '#2e3440', [SX, 1.0, RIVER.z0 - 0.15], [90, 0.06, 0.06]);
    b.box('stone', '#9a9080', [SX, -0.3, RIVER.z1], [90, 0.7, 0.4]); b.box('grass', '#7fae54', [SX, -0.05, RIVER.z1 + 12], [140, 0.1, 24]);
    { const rg2 = new THREE.CylinderGeometry(1, 1, 1, 3, 1); rg2.rotateZ(Math.PI / 2); rg2.rotateX(-Math.PI / 2);
      for (let k = 0; k < 9; k++) { const x = -32 + k * 8, hh = 6 + (k % 3) * 1.6; b.box('house', HOUSE_COLS[k % HOUSE_COLS.length][0], [SX + x, hh / 2, RIVER.z1 + 6], [6.4, hh, 5]);
        b.add('roof', rg2, '#ffffff', [SX + x, hh + 1.0, RIVER.z1 + 6], [7.0, 1.9, 3.4], [0, 0, 0], [2, 2]);
        for (const sx of [-1.6, 1.6]) b.box('dark', '#3a5a7a', [SX + x + sx, hh * 0.6, RIVER.z1 + 3.48], [1.0, 1.1, 0.04]); } }
    for (let k = 0; k < 14; k++) { const x = -44 + k * 6.5 + 2; b.add('trunk', G.cyl10, '#6a4a2a', [SX + x, 1.0, RIVER.z1 + 1.8], [0.2, 2.0, 0.2]); b.add('leaf', G.sph, k % 2 ? '#5a9a3a' : '#6aaa4a', [SX + x, 2.7, RIVER.z1 + 1.8], [1.3, 1.4, 1.3]); }
    const M: Record<string, THREE.Material> = {col: lookToon({vertexColors: true}), grass: lookToon({vertexColors: true}), cobble: lookToon({map: cobbleTex(), vertexColors: true}, 0.3), curb: lookToon({vertexColors: true}),
      house: lookToon({vertexColors: true, color: '#e8dccc'}), roof: lookToon({map: roofTex(), vertexColors: true}, 0.3), stone: lookToon({vertexColors: true}),
      tower: lookToon({map: stoneTexC('#c9bfae'), vertexColors: true}), hall: lookToon({map: stoneTexC('#d8cdb8'), vertexColors: true}), trim: lookToon({vertexColors: true}), roofT: lookToon({vertexColors: true}, 0.6),
      dark: lookToon({vertexColors: true}), iron: lookToon({vertexColors: true}, 0.8), trunk: lookToon({vertexColors: true}), leaf: lookToon({vertexColors: true}), pot: lookToon({vertexColors: true}),
      wood: lookToon({vertexColors: true}, 0.4), rope: lookToon({vertexColors: true})};
    out.push(...b.meshes(M, ['cobble', 'curb'], []));
    // clock face + hands, bell
    const face = new THREE.Mesh(G.plane, lookToon({map: clockTex(), transparent: true, alphaTest: 0.5})); face.scale.set(4.4, 4.4, 1); face.position.set(T.x, T.clockY, T.z + T.w / 2 + 0.04); out.push(face);
    const handM = lookToon({color: '#2b2920'}, 0.6), mkHand = (len: number, w: number) => { const g = new THREE.BoxGeometry(w, len, 0.06); g.translate(0, len / 2 - 0.15, 0); const m = new THREE.Mesh(g, handM); m.position.set(T.x, T.clockY, T.z + T.w / 2 + 0.1); out.push(m); return m; };
    const hour = mkHand(1.2, 0.18), min = mkHand(1.75, 0.11);
    const bell = new THREE.Group(), bm = lookToon({color: '#c99a3a'}, 1.2), bg = new THREE.LatheGeometry([0, 0.15, 0.55, 0.7, 0.75, 0.62, 0.3, 0].map((r2, k) => new THREE.Vector2(r2, -k * 0.2 + 0.0)).reverse(), 24);
    const bmesh = new THREE.Mesh(bg, bm); bmesh.position.y = -0.2; bell.add(bmesh); bell.position.set(T.x, 22.9, T.z + 1.2); out.push(bell);
    // lantern glows + bunting across the square
    const glow = glowMat(2.4, 2.0, 1.3); for (const p of lampAt) { const s = new THREE.Mesh(G.sph, glow); s.scale.set(0.16, 0.2, 0.16); s.position.set(...p); out.push(s); }
    const flags = new THREE.Group(), fc = ['#e8483a', '#f2b234', '#3f8ad8', '#5ab06a', '#d06a9a', '#ffffff'];
    for (const [a, c2] of [[[-21, 7, -16], [21, 7, 16]], [[-21, 7, 16], [21, 7, -16]]] as [V3, V3][]) { for (let k = 0; k <= 34; k++) { const u = k / 34, x = SX + a[0] + (c2[0] - a[0]) * u, z = a[2] + (c2[2] - a[2]) * u, y = a[1] - 1.6 * Math.sin(Math.PI * u);
        if (k < 34) { const fl = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 3), lookToon({color: fc[k % fc.length], side: THREE.DoubleSide})); fl.position.set(x, y - 0.24, z); fl.rotation.set(Math.PI, Math.atan2(c2[0] - a[0], c2[2] - a[2]), 0); flags.add(fl); } } }
    out.push(flags);
    // things that float when gravity is off: leaves, papers, apples, a bucket, hats
    const floaters: THREE.Object3D[] = [], fm = [lookToon({color: '#e8483a'}), lookToon({color: '#5ab06a'}), lookToon({color: '#f6f1e4', side: THREE.DoubleSide}), lookToon({color: '#f2b234'}), lookToon({color: '#3f8ad8'})];
    for (let k = 0; k < 70; k++) { const kind = k % 5, m = new THREE.Mesh(kind === 2 ? G.plane : kind === 4 ? G.cyl : G.sph, fm[kind]); m.scale.setScalar(kind === 2 ? 0.3 : kind === 4 ? 0.14 : 0.09 + 0.04 * (k % 3));
      (m as any).home = [SX - 20 + 40 * r(), 0.4 + 5 * r(), -14 + 30 * r()]; m.castShadow = true; floaters.push(m); out.push(m); }
    const wm = lookToon({color: '#3f7ab0', transparent: true, opacity: 0.92}, 1.2), water = new THREE.Mesh(new THREE.PlaneGeometry(200, RIVER.z1 - RIVER.z0 + 1), wm);
    water.rotation.x = -Math.PI / 2; water.position.set(SX, RIVER.y, (RIVER.z0 + RIVER.z1) / 2); water.receiveShadow = true; out.push(water);
    const glints: THREE.Mesh[] = []; for (let k = 0; k < 40; k++) { const g = new THREE.Mesh(G.plane, addMat('#ffffff', 0.5)); g.rotation.x = -Math.PI / 2; g.scale.set(1.2, 0.12, 1); g.position.set(SX - 40 + r() * 80, RIVER.y + 0.02, RIVER.z0 + 1 + r() * 10); glints.push(g); out.push(g); }
    const clouds = new THREE.Group(), cmat = lookToon({color: '#4a4a5a'}); for (let k = 0; k < 60; k++) { const c = new THREE.Mesh(G.sph, cmat); c.scale.set(5 + r() * 5, 2 + r() * 1.5, 5 + r() * 5); c.position.set(SX - 60 + r() * 120, 34 + r() * 6, -40 + r() * 80); clouds.add(c); } out.push(clouds);
    const sky = new THREE.Mesh(new THREE.CylinderGeometry(300, 300, 240, 48, 1, true), new THREE.MeshBasicMaterial({map: skyTex(), side: THREE.BackSide, fog: false})); sky.position.set(SX, 90, 0); sky.frustumCulled = false; out.push(sky);
    const cap = new THREE.Mesh(new THREE.CircleGeometry(300, 48), new THREE.MeshBasicMaterial({color: LOOK_SKY.day.cap, side: THREE.DoubleSide, fog: false})); cap.rotation.x = Math.PI / 2; cap.position.set(SX, 210, 0); out.push(cap);
    return {out, refs: {hour, min, bell, floaters, flags, glints, clouds} as SquareRefs};
  }, []);
  const R_ = o.refs, h = clock % 12, mn = (clock % 1) * 60;
  R_.hour.rotation.z = -h / 12 * Math.PI * 2; R_.min.rotation.z = -mn / 60 * Math.PI * 2;
  const ring = t >= WT.ponto - 0.05 && t < WT.ponto + 1.4 ? Math.sin((t - WT.ponto) * 9) * Math.exp(-(t - WT.ponto) * 1.2) : 0; R_.bell.rotation.x = 0.5 * ring;
  R_.glints.forEach((g, k) => { (g.material as THREE.MeshBasicMaterial).opacity = 0.25 + 0.25 * Math.sin(t * 3 + k * 1.7); });
  R_.clouds.visible = storm > 0.02; R_.clouds.position.y = 20 * (1 - storm);
  R_.flags.children.forEach((f, k) => { f.rotation.z = (off ? 0.5 : 0.08) * Math.sin(t * 3 + k); });
  R_.floaters.forEach((m, k) => { m.visible = off; if (!off) return; const hm = (m as any).home as V3, a = t * (0.3 + 0.1 * (k % 4)) + k;
    m.position.set(hm[0] + 0.5 * Math.sin(a), hm[1] + 0.3 * Math.sin(a * 1.3) + 0.25 * ((t * 0.4 + k * 0.13) % 2), hm[2] + 0.5 * Math.cos(a * 0.8)); m.rotation.set(a, a * 0.7, a * 0.3); });
  return <Prims o={o.out} />;
};

import {MAYOR_T, type V3 as PV3} from './places';
import {DRAWINGS, drawingState, N_HAIL, HAIL_R, iceAt, splashes} from './motion';
import {charPts} from '../../engine/camera/camera';
import type {PersonP} from '../../engine/chars/rig';

// =====================================================================================================================
// chalk drawings: glowing chalk lines that draw themselves on, a faint fill, then a puff of smoke
// =====================================================================================================================
const chalkLine = new THREE.MeshBasicMaterial({color: new THREE.Color(2.3, 2.3, 2.5), toneMapped: true});
const chalkFill = new THREE.MeshBasicMaterial({color: '#e8f4ff', transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false});
function tubeFor(pts: PV3[], r: number) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.05);
  return new THREE.TubeGeometry(curve, Math.max(4, pts.length * 6), r, 6, false);
}
export const Chalk: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => {
  const o = useMemo(() => DRAWINGS.map((d) => {
    const big = d.id === 'slide', r = big ? 0.06 : 0.025;
    const lines = d.lines.map((l) => { const m = new THREE.Mesh(tubeFor(l, r), chalkLine); m.frustumCulled = false; return m; });
    let fill: THREE.Mesh | null = null;
    if (d.fill) { const s = new THREE.Shape(), g = new THREE.BufferGeometry(); const P = d.fill; const pos: number[] = [];
      for (let k = 1; k + 1 < P.length; k++) pos.push(...P[0], ...P[k], ...P[k + 1]); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); void s;
      fill = new THREE.Mesh(g, big ? new THREE.MeshBasicMaterial({color: '#dff2ff', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false}) : chalkFill); }
    const pts: PV3[] = []; d.lines.forEach((l) => l.forEach((p, k) => { if (k % (big ? 1 : 2) === 0) pts.push(p); }));
    const puffs = pts.slice(0, big ? 90 : 26).map(() => { const m = new THREE.Mesh(G.sph, new THREE.MeshBasicMaterial({color: '#f2f2f6', transparent: true, opacity: 0.6, depthWrite: false})); m.visible = false; return m; });
    const grp = new THREE.Group(); lines.forEach((m) => grp.add(m)); if (fill) grp.add(fill); puffs.forEach((m) => grp.add(m));
    return {d, grp, lines, fill, pts, puffs};
  }), []);
  void cam;
  o.forEach((x) => { const s = drawingState(x.d, t), n = x.lines.length, k = Math.ceil(s.u * n);
    x.lines.forEach((m, i) => (m.visible = s.visible && i < k)); if (x.fill) x.fill.visible = s.visible && s.u > 0.95;
    x.puffs.forEach((m, i) => { m.visible = s.smoke >= 0; if (!m.visible) return; const p = x.pts[Math.floor(i * x.pts.length / x.puffs.length)], u = s.smoke;
      m.position.set(p[0] + (rnd(i, 3) - 0.5) * u, p[1] + 0.8 * u, p[2] + (rnd(i, 4) - 0.5) * u); m.scale.setScalar((x.d.id === 'slide' ? 0.9 : 0.25) * (0.4 + 1.4 * u));
      (m.material as THREE.MeshBasicMaterial).opacity = 0.65 * (1 - u); }); });
  return <>{o.map((x, i) => <primitive key={i} object={x.grp} />)}</>;
};

// =====================================================================================================================
// the hail: watermelon-sized ice balls (instanced), splashes in the river
// =====================================================================================================================
export const Hail: React.FC<{t: number; on: boolean}> = ({t, on}) => {
  const o = useMemo(() => { const g = new THREE.IcosahedronGeometry(HAIL_R, 1); const m = new THREE.InstancedMesh(g, lookToon({color: '#dff2ff', emissive: new THREE.Color('#203850'), emissiveIntensity: 0.3}, 1.4), N_HAIL);
    m.castShadow = true; m.frustumCulled = false; const sp = Array.from({length: 40}, () => { const s = new THREE.Mesh(G.sph, new THREE.MeshBasicMaterial({color: '#e8f6ff', transparent: true, opacity: 0.8, depthWrite: false})); s.visible = false; return s; });
    const grp = new THREE.Group(); grp.add(m); sp.forEach((s) => grp.add(s)); return {grp, m, sp}; }, []);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3();
  for (let i = 0; i < N_HAIL; i++) { const a = on ? iceAt(i, t) : {x: 0, y: -50, z: 0, s: 0, r: 0}; e.set(a.r, a.r * 0.6, 0); q.setFromEuler(e); s.setScalar(a.s); p.set(a.x, a.y, a.z); M.compose(p, q, s); o.m.setMatrixAt(i, M); }
  o.m.instanceMatrix.needsUpdate = true;
  const sp = on ? splashes(t) : []; o.sp.forEach((m, i) => { const q2 = sp[i]; m.visible = !!q2; if (!q2) return; m.position.set(q2[0], q2[1] + 0.25, q2[2]); m.scale.set(0.5, 0.35 + 0.3 * rnd(i, 9), 0.5); });
  return <primitive object={o.grp} />;
};

// =====================================================================================================================
// props: the chalk in the boy's hand, the baker's bread tray (bread flies on the bump), the postman's bicycle and letters,
// the guard's bump ("galo"), the toilet over the mayor's head
// =====================================================================================================================
export const Props: React.FC<{f: number; people: PersonP[]; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; props: string[]}> = ({f, people, cam, vel, props}) => {
  const o = useMemo(() => {
    const chalk = new THREE.Mesh(G.cyl10, new THREE.MeshBasicMaterial({color: new THREE.Color(1.8, 1.8, 1.9)})); chalk.scale.set(0.022, 0.12, 0.022);
    const tray = new THREE.Mesh(G.box, lookToon({color: '#8a5a32'}, 0.4)); tray.scale.set(0.6, 0.04, 0.35);
    const loafM = lookToon({color: '#d8963a'}, 0.4), loaves = Array.from({length: 5}, () => { const l = new THREE.Mesh(G.sph, loafM); l.scale.set(0.16, 0.08, 0.08); return l; });
    const bike = new THREE.Group(), bm = lookToon({color: '#c8432a'}, 0.8), tm = lookToon({color: '#1c1a24'}, 0.4);
    for (const x of [-0.55, 0.55]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.04, 8, 24), tm); w.position.set(x, 0.34, 0); bike.add(w); }
    const tube = (a: PV3, b: PV3) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), m = new THREE.Mesh(G.cyl10, bm); m.scale.set(0.03, d.length(), 0.03); m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); bike.add(m); };
    tube([-0.55, 0.34, 0], [0, 0.4, 0]); tube([0, 0.4, 0], [0.45, 0.75, 0]); tube([-0.1, 0.7, 0], [0.45, 0.75, 0]); tube([0.55, 0.34, 0], [0.45, 0.85, 0]); tube([-0.55, 0.34, 0], [-0.1, 0.7, 0]); tube([0, 0.4, 0], [-0.1, 0.7, 0]);
    const bag = new THREE.Mesh(G.box, lookToon({color: '#a8743a'})); bag.scale.set(0.3, 0.25, 0.16); bag.position.set(-0.55, 0.75, 0); bike.add(bag);
    const letters = Array.from({length: 8}, () => new THREE.Mesh(G.plane, lookToon({color: '#f6f1e4', side: THREE.DoubleSide}))); letters.forEach((l) => l.scale.set(0.2, 0.13, 1));
    const galo = new THREE.Mesh(G.sph, lookToon({color: '#e8584a'}, 0.6)); galo.scale.setScalar(0.07);
    const toilet = new THREE.Group(), wm = lookToon({color: '#f6f6fa'}, 1.0);
    { const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.15, 0.32, 16), wm); bowl.position.y = 0.16; const seat = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.04, 8, 20), wm); seat.rotation.x = Math.PI / 2; seat.position.y = 0.33;
      const tank = new THREE.Mesh(G.box, wm); tank.scale.set(0.36, 0.34, 0.14); tank.position.set(0, 0.5, -0.2); const lid = new THREE.Mesh(G.box, wm); lid.scale.set(0.36, 0.42, 0.04); lid.position.set(0, 0.55, -0.12); lid.rotation.x = -0.25;
      toilet.add(bowl, seat, tank, lid); }
    return {chalk, tray, loaves, bike, letters, galo, toilet};
  }, []);
  const out: THREE.Object3D[] = [], t = f / 30, pts = (who: string) => { const i = people.findIndex((p) => p.who === who); return i < 0 ? null : {q: charPts(people[i], f, cam, vel[i]), p: people[i]}; };
  if (props.includes('chalkcop')) { const r = pts('cop'); if (r) { o.chalk.position.copy(r.q.handR); out.push(o.chalk); } }
  if (props.includes('chalk')) { const r = pts('chalkboy') ?? pts('mayor'); if (r) { o.chalk.position.copy(r.q.handR); o.chalk.rotation.z = 0.6; out.push(o.chalk); } }
  if (props.includes('tray')) { const r = pts('baker'); if (r) { const c = r.q.handL.clone().lerp(r.q.handR, 0.5).add(new THREE.Vector3(0, 0.06, 0.05)); o.tray.position.copy(c); out.push(o.tray);
    const fly = Math.max(0, t - WT.bateu); o.loaves.forEach((l, k) => { l.position.set(c.x + (k - 2) * 0.1 + fly * (k - 2) * 0.6, c.y + 0.06 + Math.max(-c.y + 0.05, fly * (2.2 + k * 0.3) - 4.9 * fly * fly), c.z + fly * 0.4); l.rotation.z = fly * 6 + k; out.push(l); }); } }
  if (props.includes('bike')) { const r = pts('postman'); if (r) { const fall = Math.min(1, Math.max(0, (t - WT.caiu) / 0.35)); o.bike.position.set(r.p.p[0] - 0.1, 0, r.p.p[2] + 0.05); o.bike.rotation.set(-1.4 * fall, 0, 0); out.push(o.bike);
    o.letters.forEach((l, k) => { if (t < WT.caiu) return; const u = t - WT.caiu; l.position.set(r.p.p[0] + (k - 4) * 0.25 * u, 0.9 + u * (1.6 + (k % 3) * 0.5) - 1.6 * u * u + 0.02, r.p.p[2] + (k % 2 ? 0.4 : -0.3) * u); l.position.y = Math.max(0.02, l.position.y); l.rotation.set(u * 5 + k, u * 3, k); out.push(l); }); } }
  if (props.includes('galo')) { const r = pts('cop'); if (r) { o.galo.position.copy(r.q.top).add(new THREE.Vector3(0.05, 0.03, 0.05)); o.galo.scale.setScalar(0.08 * Math.min(1, (t - WT.galo + 0.3) * 4)); if (t > WT.paf) out.push(o.galo); } }
  if (props.includes('toilet')) { const r = pts('mayor'); if (r) { o.toilet.position.copy(r.q.top).add(new THREE.Vector3(0, 0.18 + 0.06 * Math.sin(t * 2.4), 0)); o.toilet.rotation.y = 0.6 + 0.2 * Math.sin(t); o.toilet.rotation.z = 0.08 * Math.sin(t * 1.7); out.push(o.toilet); } }
  void MAYOR_T;
  return <Prims o={out} />;
};
