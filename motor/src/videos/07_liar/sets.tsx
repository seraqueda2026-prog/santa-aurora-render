// 05_shadow story sets (kit style). House = Vicente's house + backyard; Bank = the bank interior with the 12-lamp chandelier;
// Shadows = every person's shadow one second ahead (planar, stencilled); Props = per-shot props.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookToon, lookColor, LOOK_SKY} from '../../engine/look/look';
import {charPts} from '../../engine/camera/camera';
import type {PersonP} from '../../engine/chars/rig';
import {BX, BZ0, BZ1, BH, CASE, CHAND, LAMPS, BCLOCK, HX, DOOR, YARD, WATCH, BANANA, OFX, HOX, PX, type V3 as PV3} from './places';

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

// ---------------- more painted textures ----------------
function marbleTex(a: string, b: string) {   // checker marble floor, 1 tile = 2 m (2x2 slabs), soft veins
  const [c, g] = cv(512, 512), r = R(51);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 256, j * 256, 256, 256); }
  g.strokeStyle = 'rgba(120,110,120,.25)'; g.lineWidth = 2; for (let k = 0; k < 22; k++) { g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y); for (let s = 0; s < 6; s++) { x += (r() - 0.5) * 120; y += (r() - 0.3) * 60; g.lineTo(x, y); } g.stroke(); }
  g.fillStyle = 'rgba(40,30,40,.55)'; g.fillRect(0, 254, 512, 4); g.fillRect(254, 0, 4, 512); g.fillRect(0, 0, 512, 2); g.fillRect(0, 0, 2, 512);
  return rep(tx(c));
}
function wallTex() {   // bank wall: green-grey panels with gold trim, 1 tile = 2 m
  const [c, g] = cv(512, 512); g.fillStyle = '#b8c4b0'; g.fillRect(0, 0, 512, 512);
  for (const [x, y, w, h] of [[30, 40, 452, 180], [30, 270, 452, 210]]) { g.fillStyle = '#a6b49e'; g.fillRect(x, y, w, h); g.strokeStyle = '#c9a24a'; g.lineWidth = 6; g.strokeRect(x, y, w, h); g.strokeStyle = 'rgba(40,50,40,.3)'; g.lineWidth = 3; g.strokeRect(x + 14, y + 14, w - 28, h - 28); }
  return rep(tx(c));
}
function plankTex(base: string) {   // fence / board planks, 1 tile = 2 m
  const [c, g] = cv(512, 512), r = R(9); g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 8; k++) { const x = k * 64; g.fillStyle = `rgba(${r() > 0.5 ? '255,230,200' : '40,20,10'},${0.06 + r() * 0.08})`; g.fillRect(x, 0, 64, 512); g.fillStyle = 'rgba(40,20,10,.5)'; g.fillRect(x, 0, 4, 512);
    for (let j = 0; j < 6; j++) { g.strokeStyle = `rgba(60,30,10,${0.1 + r() * 0.1})`; g.lineWidth = 1.5; g.beginPath(); const xx = x + 8 + r() * 48; g.moveTo(xx, 0); g.bezierCurveTo(xx + 6, 170, xx - 6, 340, xx + 3, 512); g.stroke(); } }
  return rep(tx(c));
}
function boardTex() {   // the board nailed on the door: wood with a big red X (no words)
  const [c, g] = cv(256, 128); g.fillStyle = '#c8a070'; g.fillRect(0, 0, 256, 128); g.strokeStyle = 'rgba(80,50,20,.4)'; g.lineWidth = 2; for (let y = 20; y < 128; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y + 4); g.stroke(); }
  g.strokeStyle = '#c8232a'; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.moveTo(70, 24); g.lineTo(186, 104); g.moveTo(186, 24); g.lineTo(70, 104); g.stroke();
  g.fillStyle = '#4a4a54'; for (const [x, y] of [[12, 12], [244, 12], [12, 116], [244, 116]]) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }
  g.strokeStyle = '#2b2920'; g.lineWidth = 8; g.strokeRect(4, 4, 248, 120); return tx(c);
}
function curtainTex() { const [c, g] = cv(128, 256); g.fillStyle = '#c8584a'; g.fillRect(0, 0, 128, 256); for (let x = 0; x < 128; x += 16) { const gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, 'rgba(0,0,0,.25)'); gr.addColorStop(0.5, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(0,0,0,.25)'); g.fillStyle = gr; g.fillRect(x, 0, 16, 256); } return tx(c); }
function newsTex() { const [c, g] = cv(256, 192); g.fillStyle = '#efe8d8'; g.fillRect(0, 0, 256, 192); g.fillStyle = '#2b2920'; g.fillRect(14, 12, 228, 26); g.fillStyle = 'rgba(40,40,50,.6)'; for (let y = 50; y < 180; y += 12) { g.fillRect(14, y, 100, 5); g.fillRect(132, y, 110, 5); } g.fillStyle = '#7a8aa0'; g.fillRect(132, 50, 110, 50); return tx(c); }

// =====================================================================================================================
// Vicente's house (front on a quiet street) + the backyard where he trains at noon
// =====================================================================================================================
export const House: React.FC<{t: number; tally: number}> = ({t, tally}) => {
  const o = useMemo(() => {
    const b = new Bk(); b.base = new THREE.Matrix4().makeTranslation(HX, 0, 0); const out: THREE.Object3D[] = [];
    b.box('grass', '#86b45a', [0, -0.06, 0], [140, 0.1, 80]);
    b.box('road', '#5d5862', [0, -0.02, 9.2], [140, 0.06, 4.6]); b.box('walk', '#b4ada0', [0, 0.02, 6.2], [140, 0.08, 1.6]); b.box('walk', '#b4ada0', [0, 0.02, 12.3], [140, 0.08, 1.6]);
    for (let x = -60; x < 60; x += 3) b.box('paint', '#f2e8c8', [x, 0.015, 9.2], [1.4, 0.02, 0.14]);
    // the house: walls, gable roof, porch, door, windows, chimney
    b.box('wall', '#e8c8a0', [0, 1.6, 0], [7.2, 3.2, 6.0]);
    const rg = new THREE.CylinderGeometry(1, 1, 1, 3, 1); rg.rotateZ(Math.PI / 2); rg.rotateX(-Math.PI / 2);
    b.add('roof', rg, '#ffffff', [0, 3.2 + 1.15, 0], [8.0, 2.1, 4.1], [0, 0, 0], [2, 2]);
    b.box('brick', '#9a5a4a', [2.2, 4.6, -1.0], [0.6, 1.8, 0.6]);
    b.box('wood', '#8a5a3a', [0, 0.12, 3.6], [3.4, 0.24, 1.2]); for (const sx of [-1.5, 1.5]) b.add('wood', G.cyl10, '#f2ead8', [sx, 1.35, 4.0], [0.08, 2.5, 0.08]); b.box('wood', '#8a5a3a', [0, 2.62, 3.75], [3.6, 0.12, 1.5]);
    b.box('door', '#5a7a5a', [DOOR[0] - HX, 1.05, 3.02], [1.0, 2.1, 0.08]); b.add('trim', G.sph, '#e2b13c', [DOOR[0] - HX + 0.35, 1.05, 3.08], [0.05, 0.05, 0.05]);
    for (const sx of [-2.4, 2.4]) { b.box('trim', '#f2ead8', [sx, 1.7, 3.02], [1.3, 1.3, 0.06]); b.box('glass', '#3a5a7a', [sx, 1.7, 3.04], [1.1, 1.1, 0.04]); }
    // picket fence front + garden, mailbox
    for (let x = -6; x <= 6; x += 0.32) { if (Math.abs(x) < 0.8) continue; b.box('fence', '#f6f1e4', [x, 0.45, 5.2], [0.1, 0.9, 0.05]); }
    b.box('fence', '#f6f1e4', [-3.4, 0.6, 5.2], [5.2, 0.08, 0.05]); b.box('fence', '#f6f1e4', [3.4, 0.6, 5.2], [5.2, 0.08, 0.05]);
    b.add('wood', G.cyl10, '#6a4a2a', [1.2, 0.55, 5.6], [0.05, 1.1, 0.05]); b.box('red', '#c8432a', [1.2, 1.15, 5.6], [0.25, 0.22, 0.4]);
    const r = R(33); for (let k = 0; k < 18; k++) { const x = -5.5 + r() * 11; if (Math.abs(x) < 1.6) continue; b.add('leaf', G.sph, '#4f8f3a', [x, 0.25, 4.4 + r() * 0.5], [0.35, 0.3, 0.35]); b.add('flower', G.sph, ['#e8483a', '#f2b234', '#d06a9a'][k % 3], [x, 0.5, 4.5 + r() * 0.3], [0.09, 0.09, 0.09]); }
    // backyard: wooden fence (with the tally wall), clothesline, the training table with a cardboard display case
    b.box('plank', '#ffffff', [0, 1.0, -9.5], [14, 2.0, 0.12], undefined, [2, 2]); for (const sx of [-7, 7]) b.box('plank', '#ffffff', [sx, 1.0, -6.3], [0.12, 2.0, 6.4], undefined, [2, 2]);
    b.tube('rope', '#f2ead8', [-5.5, 1.9, -8.0], [-1.5, 1.9, -8.6], 0.015); for (const x of [-5.5, -1.5]) b.add('wood', G.cyl10, '#6a4a2a', [x, 1.0, x < -3 ? -8.0 : -8.6], [0.05, 2.0, 0.05]);
    for (let k = 0; k < 4; k++) b.box('cloth', ['#3f8ad8', '#e8584a', '#f2b234', '#5ab06a'][k], [-5.0 + k * 0.95, 1.6, -8.1 - k * 0.15], [0.6, 0.6, 0.02]);
    const Y = [YARD[0] - HX, YARD[2]] as [number, number];
    b.box('wood', '#a87a4a', [Y[0], 0.4, Y[1]], [1.2, 0.8, 0.8]); b.box('card', '#c8a06a', [Y[0], 1.05, Y[1]], [0.6, 0.5, 0.45]); b.box('dark', '#2a2430', [Y[0], 1.05, Y[1] + 0.23], [0.42, 0.34, 0.02]);
    b.add('fake', G.sph, '#bfe8ff', [Y[0], 1.0, Y[1]], [0.07, 0.07, 0.07]);
    // across the street: a lamp post and a tree (where Celeste waits), neighbours
    const W2 = [WATCH[0] - HX - 1.2, WATCH[2] + 0.6]; b.add('iron', G.cyl10, '#2e3440', [W2[0], 1.8, W2[1]], [0.08, 3.6, 0.08]); b.add('iron', G.cone, '#2e3440', [W2[0], 3.75, W2[1]], [0.3, 0.3, 0.3]);
    b.add('trunk', G.cyl10, '#6a4a2a', [W2[0] + 3.2, 1.2, W2[1] + 0.8], [0.22, 2.4, 0.22]); b.add('leaf', G.sph, '#5a9a3a', [W2[0] + 3.2, 3.2, W2[1] + 0.8], [1.6, 1.6, 1.6]);
    for (const [x, col] of [[-11, '#a8d0b8'], [11, '#f2d27a'], [-22, '#d8a6c8'], [22, '#9fc2d8']] as [number, string][]) { b.box('wall', col, [x, 1.5, 0], [6.4, 3.0, 5.6]); b.add('roof', rg, '#ffffff', [x, 3.0 + 1.1, 0], [7.0, 2.0, 3.8], [0, 0, 0], [2, 2]);
      for (const sx of [-1.6, 1.6]) b.box('glass', '#3a5a7a', [x + sx, 1.7, 2.82], [1.0, 1.0, 0.04]); b.box('door', '#7a4a3a', [x, 1.0, 2.82], [0.9, 2.0, 0.06]); }
    for (const [x, col] of [[-6, '#e9b0a0'], [6, '#efe0c0'], [17, '#a8d0b8'], [-17, '#f4c890']] as [number, string][]) { b.box('wall', col, [x, 1.6, 18], [6.4, 3.2, 5.6]); b.add('roof', rg, '#ffffff', [x, 3.2 + 1.1, 18], [7.0, 2.0, 3.8], [0, 0, 0], [2, 2]); b.box('glass', '#3a5a7a', [x, 1.7, 15.18], [1.0, 1.0, 0.04]); }
    const M: Record<string, THREE.Material> = {col: lookToon({vertexColors: true}), grass: lookToon({vertexColors: true}), road: lookToon({vertexColors: true}), walk: lookToon({vertexColors: true}), paint: lookToon({vertexColors: true}),
      wall: lookToon({vertexColors: true}), roof: lookToon({map: roofTex(), vertexColors: true}, 0.3), brick: lookToon({vertexColors: true}), wood: lookToon({vertexColors: true}, 0.3), door: lookToon({vertexColors: true}, 0.4),
      trim: lookToon({vertexColors: true}, 0.8), glass: lookToon({vertexColors: true}, 1.0), fence: lookToon({vertexColors: true}), red: lookToon({vertexColors: true}, 0.6), leaf: lookToon({vertexColors: true}), flower: lookToon({vertexColors: true}),
      plank: lookToon({map: plankTex('#b8865a'), vertexColors: true}), rope: lookToon({vertexColors: true}), cloth: lookToon({vertexColors: true}), card: lookToon({vertexColors: true}), dark: lookToon({vertexColors: true}),
      fake: lookToon({vertexColors: true}, 1.4), iron: lookToon({vertexColors: true}, 0.8), trunk: lookToon({vertexColors: true})};
    out.push(...b.meshes(M, ['grass', 'road', 'walk', 'paint'], []));
    // curtains closed behind the front windows
    const cm = lookToon({map: curtainTex()}); for (const sx of [-2.4, 2.4]) { const m = new THREE.Mesh(G.plane, cm); m.scale.set(1.08, 1.08, 1); m.position.set(HX + sx, 1.7, 3.07); out.push(m); }
    // the tally marks on the backyard fence (40 marks, revealed over the training shot)
    const marks: THREE.Mesh[] = [], mm = lookToon({color: '#2b2920'});
    for (let k = 0; k < 60; k++) { const grp = Math.floor(k / 5), i = k % 5, m = new THREE.Mesh(G.box, mm); const x = HX - 5.5 + (grp % 12) * 0.9 + (i < 4 ? i * 0.13 : 0.2), y = 1.45 - Math.floor(grp / 12) * 0.45;
      m.scale.set(0.03, 0.34, 0.01); m.position.set(x, y, -9.43); if (i === 4) { m.rotation.z = 1.1; m.scale.set(0.03, 0.62, 0.01); } marks.push(m); out.push(m); }
    const sky = new THREE.Mesh(new THREE.CylinderGeometry(280, 280, 240, 48, 1, true), new THREE.MeshBasicMaterial({map: skyTex(), side: THREE.BackSide, fog: false})); sky.position.set(HX, 90, 0); sky.frustumCulled = false; out.push(sky);
    return {out, marks};
  }, []);
  o.marks.forEach((m, k) => (m.visible = k < Math.round(60 * tally))); void t;
  return <Prims o={o.out} />;
};

// =====================================================================================================================
// the bank interior: marble floor, panelled walls, columns, tellers behind bars, the vault door, benches,
// the display case with the diamond, the wall clock, and the CHANDELIER with twelve lamps
// =====================================================================================================================
export const Bank: React.FC<{t: number; clock: number}> = ({t, clock}) => {
  const o = useMemo(() => {
    const b = new Bk(); b.base = new THREE.Matrix4().makeTranslation(BX, 0, 0); const out: THREE.Object3D[] = [];
    const L = BZ0 - BZ1, ZM = (BZ0 + BZ1) / 2;
    b.box('floor', '#ffffff', [0, -0.05, ZM], [16.4, 0.1, L + 0.4], undefined, [2, 2]);
    for (const sx of [-1, 1]) b.box('wall', '#ffffff', [sx * 8.1, BH / 2, ZM], [0.2, BH, L], undefined, [2, 2]);
    b.box('wall', '#ffffff', [0, BH / 2, BZ1 - 0.1], [16.4, BH, 0.2], undefined, [2, 2]);
    for (const sx of [-1, 1]) b.box('wall', '#ffffff', [sx * 4.9, BH / 2, BZ0 + 0.1], [6.4, BH, 0.2], undefined, [2, 2]);
    b.box('wall', '#ffffff', [0, BH - 1.0, BZ0 + 0.1], [3.4, 2.0, 0.2], undefined, [2, 2]);
    b.box('ceil', '#e8e0cc', [0, BH + 0.1, ZM], [16.4, 0.2, L]); for (let x = -6; x <= 6; x += 3) b.box('trim', '#c9a24a', [x, BH - 0.1, ZM], [0.25, 0.2, L]);
    b.box('trim', '#c9a24a', [0, BH - 0.35, BZ1 + 0.05], [16, 0.3, 0.12]); for (const sx of [-1, 1]) b.box('trim', '#c9a24a', [sx * 7.95, BH - 0.35, ZM], [0.12, 0.3, L]);
    // columns
    for (const sx of [-1, 1]) for (const z of [-6, -1, 4]) { b.add('column', G.cyl, '#efe6d0', [sx * 5.6, BH / 2, z], [0.42, BH, 0.42]); b.box('trim', '#c9a24a', [sx * 5.6, BH - 0.3, z], [1.0, 0.25, 1.0]); b.box('column', '#e0d6c0', [sx * 5.6, 0.15, z], [1.0, 0.3, 1.0]); }
    // tellers: counter + brass bars + lamps
    b.box('wood', '#6a3a20', [0, 0.6, -7.8], [12, 1.2, 0.8]); b.box('marble', '#efe6d0', [0, 1.24, -7.8], [12.2, 0.08, 0.95]);
    for (let x = -5.8; x <= 5.8; x += 0.2) b.add('brass', G.cyl10, '#c9a24a', [x, 1.9, -7.55], [0.018, 1.25, 0.018]); b.box('brass', '#c9a24a', [0, 2.55, -7.55], [12, 0.08, 0.08]);
    for (const x of [-4, 0, 4]) { b.box('wood', '#4a2a16', [x, 1.32, -7.9], [0.6, 0.06, 0.3]); b.add('glass', G.cone, '#2f6f53', [x, 1.62, -7.9], [0.2, 0.18, 0.2]); }
    // the vault door (round, left wall)
    b.add('steel', G.cyl, '#b8c0cc', [-7.9, 2.0, -4.0], [1.55, 0.3, 1.55], [0, 0, Math.PI / 2]); b.add('brass', G.cyl, '#c9a24a', [-7.75, 2.0, -4.0], [0.5, 0.2, 0.5], [0, 0, Math.PI / 2]);
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; b.tube('brass', '#c9a24a', [-7.7, 2.0, -4.0], [-7.7, 2.0 + Math.sin(a) * 0.9, -4.0 + Math.cos(a) * 0.9], 0.04); }
    // benches + plants + rope stands
    for (const z of [0.9, 3.4]) for (const sx of [-1, 1]) { const x = sx * 2.6; b.box('wood', '#7a4a2a', [x, 0.44, z], [2.0, 0.08, 0.5]); b.box('wood', '#6a3a20', [x, 0.75, z - 0.24], [2.0, 0.55, 0.06]); for (const e of [-0.9, 0.9]) b.box('wood', '#4a2a16', [x + e, 0.22, z], [0.08, 0.44, 0.45]); }
    for (const [x, z] of [[-7.2, 6.8], [7.2, 6.8], [-7.2, -6.6], [7.2, -6.6]]) { b.add('pot', G.cyl, '#b8683a', [x, 0.35, z], [0.4, 0.7, 0.4]); b.add('leaf', G.sph, '#4f8f3a', [x, 1.2, z], [0.6, 0.9, 0.6]); }
    for (const [x, z] of [[-1.4, 5.2], [1.4, 5.2]]) { b.add('brass', G.cyl10, '#c9a24a', [x, 0.5, z], [0.04, 1.0, 0.04]); b.add('brass', G.sph, '#c9a24a', [x, 1.02, z], [0.06, 0.06, 0.06]); }
    b.tube('velvet', '#9a1e2a', [-1.4, 0.92, 5.2], [-0.8, 0.78, 5.2], 0.03); b.tube('velvet', '#9a1e2a', [1.4, 0.92, 5.2], [0.8, 0.78, 5.2], 0.03);
    // the display case: pedestal + glass box frame + velvet cushion
    const C0 = [CASE[0] - BX, CASE[2]] as [number, number];
    b.box('marble', '#efe6d0', [C0[0], 0.55, C0[1]], [0.75, 1.1, 0.75]); b.box('trim', '#c9a24a', [C0[0], 1.12, C0[1]], [0.82, 0.06, 0.82]); b.box('velvet', '#9a1e2a', [C0[0], 1.18, C0[1]], [0.4, 0.06, 0.4]);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box('brass', '#c9a24a', [C0[0] + sx * 0.37, 1.42, C0[1] + sz * 0.37], [0.03, 0.56, 0.03]);
    for (const y of [1.15, 1.7]) for (const [w, d, ox, oz] of [[0.77, 0.03, 0, 0.37], [0.77, 0.03, 0, -0.37], [0.03, 0.77, 0.37, 0], [0.03, 0.77, -0.37, 0]]) b.box('brass', '#c9a24a', [C0[0] + ox, y, C0[1] + oz], [w, 0.03, d]);
    // doors: daylight outside
    const M: Record<string, THREE.Material> = {col: lookToon({vertexColors: true}), floor: lookToon({map: marbleTex('#f0e8dc', '#2f5a4a'), vertexColors: true}, 1.0), wall: lookToon({map: wallTex(), vertexColors: true}),
      ceil: lookToon({vertexColors: true}), trim: lookToon({vertexColors: true}, 0.9), column: lookToon({vertexColors: true}, 0.4), wood: lookToon({vertexColors: true}, 0.5), marble: lookToon({vertexColors: true}, 0.8),
      brass: lookToon({vertexColors: true}, 1.2), glass: lookToon({vertexColors: true}, 0.8), steel: lookToon({vertexColors: true}, 1.2), pot: lookToon({vertexColors: true}), leaf: lookToon({vertexColors: true}), velvet: lookToon({vertexColors: true}, 0.2)};
    // the floor must receive the (fake) shadows nicely: no shadow casting from walls/ceiling onto it from the sun
    out.push(...b.meshes(M, ['floor', 'wall', 'ceil'], []));
    const glass = new THREE.Mesh(G.box, new THREE.MeshBasicMaterial({color: '#cfefff', transparent: true, opacity: 0.12, depthWrite: false})); glass.scale.set(0.74, 0.54, 0.74); glass.position.set(CASE[0], 1.43, CASE[2]); out.push(glass);
    const dia = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), lookToon({color: '#c8f0ff', emissive: new THREE.Color('#4aa8d8'), emissiveIntensity: 0.6}, 1.5)); dia.scale.set(1, 1.3, 1); dia.position.set(CASE[0], 1.4, CASE[2]); out.push(dia);
    const sparks = Array.from({length: 5}, () => { const s = new THREE.Mesh(new THREE.CircleGeometry(0.035, 4), new THREE.MeshBasicMaterial({color: new THREE.Color(3, 3, 3)})); out.push(s); return s; });
    const outside = new THREE.Mesh(G.plane, new THREE.MeshBasicMaterial({color: new THREE.Color(1.7, 1.65, 1.5), fog: false})); outside.scale.set(3.4, 4.6, 1); outside.rotation.y = Math.PI; outside.position.set(BX, 2.3, BZ0 + 0.9); out.push(outside);
    for (const sx of [-1, 1]) { const w = new THREE.Mesh(G.plane, new THREE.MeshBasicMaterial({color: new THREE.Color(1.4, 1.45, 1.5)})); w.scale.set(2.0, 3.6, 1); w.rotation.y = -sx * Math.PI / 2; w.position.set(BX + sx * 7.98, 4.6, -2); out.push(w);
      const w2 = w.clone(); w2.position.z = 3; out.push(w2); }
    // wall clock
    const face = new THREE.Mesh(G.plane, lookToon({map: clockTex(), transparent: true, alphaTest: 0.5})); face.scale.set(1.4, 1.4, 1); face.position.set(BCLOCK[0], BCLOCK[1], BCLOCK[2] + 0.02); out.push(face);
    const hm = lookToon({color: '#2b2920'}, 0.6), mkH = (len: number, w: number) => { const g = new THREE.BoxGeometry(w, len, 0.03); g.translate(0, len / 2 - 0.05, 0); const m = new THREE.Mesh(g, hm); m.position.set(BCLOCK[0], BCLOCK[1], BCLOCK[2] + 0.06); out.push(m); return m; };
    const hour = mkH(0.38, 0.06), min = mkH(0.56, 0.035), sec = mkH(0.58, 0.012); (sec.material as any) = lookToon({color: '#c8232a'});
    // the chandelier: brass rings, chains, 12 glowing bulbs with halos
    const ch = new THREE.Group(), brass = lookToon({color: '#c99a3a'}, 1.2), bulb = glowMat(3.2, 2.7, 1.7), halo = addMat('#ffd9a0', 0.5);
    const ring = new THREE.Mesh(G.tor, brass); ring.rotation.x = Math.PI / 2; ring.scale.setScalar(CHAND.r); ch.add(ring);
    const ring2 = new THREE.Mesh(G.tor, brass); ring2.rotation.x = Math.PI / 2; ring2.scale.setScalar(CHAND.r * 0.45); ring2.position.y = 0.5; ch.add(ring2);
    { const rod = new THREE.Mesh(G.cyl10, brass); rod.scale.set(0.035, BH - CHAND.y - 0.5, 0.035); rod.position.y = 0.5 + (BH - CHAND.y - 0.5) / 2; ch.add(rod);
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3, arm = new THREE.Mesh(G.cyl10, brass); arm.scale.set(0.02, CHAND.r * 1.05, 0.02); arm.position.set(Math.cos(a) * CHAND.r * 0.5, 0.25, Math.sin(a) * CHAND.r * 0.5); arm.rotation.set(0, -a, Math.PI / 2 - 0.2); ch.add(arm); } }
    LAMPS.forEach((p) => { const s = new THREE.Mesh(G.sph, bulb); s.scale.setScalar(0.09); s.position.set(p[0] - CHAND.x, p[1] - CHAND.y + 0.05, p[2] - CHAND.z); ch.add(s);
      const cup = new THREE.Mesh(G.cone, brass); cup.scale.set(0.1, 0.12, 0.1); cup.rotation.x = Math.PI; cup.position.set(s.position.x, s.position.y - 0.08, s.position.z); ch.add(cup);
      const h = new THREE.Mesh(G.plane, halo); h.scale.setScalar(0.7); h.position.copy(s.position); ch.add(h); (h as any).halo = true; });
    ch.position.set(CHAND.x, CHAND.y, CHAND.z); out.push(ch);
    const lights = [0, 4, 8].map((k) => { const l = new THREE.PointLight('#ffd49a', 9, 12, 1.5); l.position.set(...LAMPS[k]); out.push(l); return l; });
    return {out, hour, min, sec, sparks, ch, lights};
  }, []);
  const h = clock % 12, mn = (clock % 1) * 60, sc = (mn % 1) * 60;
  o.hour.rotation.z = -h / 12 * Math.PI * 2; o.min.rotation.z = -mn / 60 * Math.PI * 2; o.sec.rotation.z = -Math.floor(sc) / 60 * Math.PI * 2;
  o.sparks.forEach((s, k) => { const a = t * 2.2 + k * 1.26; s.position.set(CASE[0] + Math.cos(a) * 0.2, 1.42 + Math.sin(a * 1.4) * 0.14, CASE[2] + 0.4); s.scale.setScalar(0.6 + 0.6 * Math.abs(Math.sin(t * 6 + k))); });
  o.ch.children.forEach((c) => { if ((c as any).halo) c.lookAt(c.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0, 1))); });
  return <Prims o={o.out} />;
};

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

// =====================================================================================================================
// the office (fired), the hospital room (his mother), the engagement party lawn
// =====================================================================================================================
function screenTex() { const [c, g] = cv(256, 160); g.fillStyle = '#06140c'; g.fillRect(0, 0, 256, 160); g.strokeStyle = '#3cff8a'; g.lineWidth = 4; g.beginPath(); for (let x = 0; x < 256; x += 4) { const y = 80 - (x % 64 > 40 && x % 64 < 52 ? (x % 64 < 46 ? 50 : -30) : 0); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); return tx(c); }
function cityTex(night: boolean) { const [c, g] = cv(256, 256); const s = g.createLinearGradient(0, 0, 0, 256); if (night) { s.addColorStop(0, '#0e1638'); s.addColorStop(1, '#2a3a6a'); } else { s.addColorStop(0, '#7ab4e8'); s.addColorStop(1, '#d8ecf8'); }
  g.fillStyle = s; g.fillRect(0, 0, 256, 256); const r = R(3); for (let k = 0; k < 9; k++) { const x = k * 30 - 6, h = 80 + r() * 110; g.fillStyle = night ? '#1a2244' : '#9ab0c8'; g.fillRect(x, 256 - h, 26, h);
    g.fillStyle = night ? '#ffd27a' : '#e8f2ff'; for (let y = 256 - h + 8; y < 250; y += 16) for (let xx = x + 4; xx < x + 22; xx += 8) if (r() > (night ? 0.55 : 0.3)) g.fillRect(xx, y, 4, 6); }
  if (night) { g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(196, 52, 20, 0, 7); g.fill(); } return tx(c); }
export const Rooms: React.FC<{t: number; which: 'office' | 'hospital'}> = ({t, which}) => {
  const o = useMemo(() => {
    const room = (X: number, wall: string, floor: string) => { const b = new Bk(); b.base = new THREE.Matrix4().makeTranslation(X, 0, 0);
      b.box('floor', floor, [0, -0.05, 0], [8.4, 0.1, 8.4]); b.box('wall', wall, [0, 1.6, -4.1], [8.4, 3.2, 0.2]); for (const sx of [-1, 1]) b.box('wall', wall, [sx * 4.1, 1.6, 0], [0.2, 3.2, 8.4]); b.box('ceil', '#f2f0ea', [0, 3.25, 0], [8.4, 0.1, 8.4]);
      b.box('trim', '#6a4a2a', [0, 0.06, -3.98], [8.2, 0.12, 0.04]); return b; };
    // office: desk, chair, filing cabinets, a window on the city, a plant, the boss's diploma
    const ob = room(OFX, '#c8d8c0', '#8a6a4a');
    ob.box('wood', '#6a4a2a', [0, 0.72, -1.6], [2.2, 0.08, 1.0]); for (const sx of [-1, 1]) ob.box('wood', '#4a3020', [sx * 0.95, 0.36, -1.6], [0.2, 0.72, 0.9]);
    ob.box('dark', '#2a2832', [0.3, 0.95, -1.8], [0.6, 0.4, 0.05]); ob.box('paper', '#f6f1e4', [-0.4, 0.78, -1.5], [0.4, 0.02, 0.3], [0, 0.3, 0]);
    ob.box('steel', '#8a96a6', [-3.2, 0.7, -3.4], [0.8, 1.4, 0.6]); ob.box('steel', '#8a96a6', [-2.3, 0.7, -3.4], [0.8, 1.4, 0.6]); ob.add('pot', G.cyl, '#b8683a', [3.2, 0.3, -3.2], [0.3, 0.6, 0.3]); ob.add('leaf', G.sph, '#4f8f3a', [3.2, 1.0, -3.2], [0.5, 0.7, 0.5]);
    ob.box('wood', '#c9a24a', [1.6, 2.2, -3.98], [0.6, 0.45, 0.03]);
    // hospital: bed, IV stand, monitor, chair, flowers, window
    const hb = room(HOX, '#d8e4ea', '#b8c4c8');
    hb.box('steel', '#c8d0d8', [0, 0.45, -1.6], [2.1, 0.12, 1.1]); hb.box('sheet', '#f4f6f8', [0.05, 0.58, -1.6], [1.95, 0.14, 1.0]); hb.box('steel', '#c8d0d8', [-1.08, 0.8, -1.6], [0.06, 0.8, 1.1]);
    for (const sx of [-0.95, 0.95]) for (const sz of [-2.05, -1.15]) hb.add('steel', G.cyl10, '#8a96a6', [sx, 0.2, sz], [0.03, 0.4, 0.03]);
    hb.box('sheet', '#f4f6f8', [-0.8, 0.72, -1.6], [0.35, 0.16, 0.6]); hb.box('blanket', '#8ab0d8', [0.32, 0.7, -1.6], [1.3, 0.1, 1.05]);
    hb.add('steel', G.cyl10, '#c8d0d8', [-1.4, 1.0, -2.3], [0.02, 2.0, 0.02]); hb.box('glassB', '#d8f0ff', [-1.4, 1.85, -2.3], [0.14, 0.24, 0.06]);
    hb.box('dark', '#2a2832', [-1.1, 1.5, -2.6], [0.5, 0.36, 0.08]); hb.box('wood', '#a8865a', [1.3, 0.25, -0.8], [0.5, 0.5, 0.5]);
    hb.add('pot', G.cyl, '#e8e0f0', [-1.1, 0.95, -2.2], [0.08, 0.2, 0.08]); for (let k = 0; k < 5; k++) hb.add('flower', G.sph, ['#e8483a', '#f2b234', '#d06a9a'][k % 3], [-1.1 + Math.cos(k) * 0.08, 1.15, -2.2 + Math.sin(k) * 0.08], [0.06, 0.06, 0.06]);
    hb.box('wood', '#c8b8a0', [-1.1, 0.45, -2.2], [0.5, 0.9, 0.4]);
    const M: Record<string, THREE.Material> = {col: lookToon({vertexColors: true}), floor: lookToon({vertexColors: true}, 0.6), wall: lookToon({vertexColors: true}), ceil: lookToon({vertexColors: true}), trim: lookToon({vertexColors: true}),
      wood: lookToon({vertexColors: true}, 0.4), dark: lookToon({vertexColors: true}), paper: lookToon({vertexColors: true}), steel: lookToon({vertexColors: true}, 1.0), pot: lookToon({vertexColors: true}), leaf: lookToon({vertexColors: true}),
      sheet: lookToon({vertexColors: true}), blanket: lookToon({vertexColors: true}), glassB: lookToon({vertexColors: true}, 1.2), flower: lookToon({vertexColors: true})};
    const office = new THREE.Group(); ob.meshes(M, [], []).forEach((m) => office.add(m));
    const ow = new THREE.Mesh(G.plane, new THREE.MeshBasicMaterial({map: cityTex(false), color: new THREE.Color(1.3, 1.3, 1.3)})); ow.scale.set(2.4, 1.6, 1); ow.position.set(OFX + 1.6, 1.7, -3.98); office.add(ow);
    const ol = new THREE.PointLight('#fff4e0', 6, 9, 1.5); ol.position.set(OFX, 2.9, 0); office.add(ol);
    const hosp = new THREE.Group(); hb.meshes(M, [], []).forEach((m) => hosp.add(m));
    const hw = new THREE.Mesh(G.plane, new THREE.MeshBasicMaterial({map: cityTex(true)})); hw.scale.set(1.8, 1.5, 1); hw.position.set(HOX + 1.8, 1.75, -3.98); hosp.add(hw);
    const scr = new THREE.Mesh(G.plane, new THREE.MeshBasicMaterial({map: screenTex(), color: new THREE.Color(1.6, 1.6, 1.6)})); scr.scale.set(0.44, 0.3, 1); scr.position.set(HOX - 1.1, 1.5, -2.55); hosp.add(scr);
    const lamp = new THREE.PointLight('#ffcf8a', 5, 6, 1.6); lamp.position.set(HOX - 1.2, 1.9, -1.0); hosp.add(lamp); const moon = new THREE.PointLight('#7f9cff', 3, 7, 1.6); moon.position.set(HOX + 1.8, 2.0, -2.8); hosp.add(moon);
    return {office, hosp};
  }, []);
  o.office.visible = which === 'office'; o.hosp.visible = which === 'hospital'; void t;
  return <><primitive object={o.office} /><primitive object={o.hosp} /></>;
};
export const Party: React.FC<{t: number}> = ({t}) => {
  const o = useMemo(() => { const b = new Bk(); b.base = new THREE.Matrix4().makeTranslation(PX, 0, 0); const out: THREE.Object3D[] = [];
    b.box('grass', '#86b45a', [0, -0.06, 0], [80, 0.1, 60]);
    // flower arch
    for (let k = 0; k <= 16; k++) { const a = Math.PI * k / 16, x = Math.cos(a) * 1.8, y = Math.sin(a) * 2.6; b.add('leaf', G.sph, '#4f8f3a', [x, 0.2 + y, -4], [0.32, 0.32, 0.32]); b.add('flower', G.sph, ['#f2f2f6', '#f8c8d8', '#e8483a'][k % 3], [x + 0.1, 0.35 + y, -3.8], [0.16, 0.16, 0.16]); }
    for (const sx of [-1, 1]) b.add('leaf', G.cyl10, '#4f8f3a', [sx * 1.8, 0.1, -4], [0.12, 0.4, 0.12]);
    // tables with cloths, a cake, chairs; string-light poles
    for (const [x, z] of [[-4, 0.5], [4, 0.6], [-5.5, 3.8], [5.2, 4.2]]) { b.add('cloth', G.cyl, '#fbf6ee', [x, 0.38, z], [0.7, 0.76, 0.7]); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; b.box('chair', '#f2ead8', [x + Math.cos(a) * 1.0, 0.45, z + Math.sin(a) * 1.0], [0.4, 0.05, 0.4]); } }
    b.add('cake', G.cyl, '#fbf3e8', [-4, 0.95, 0.5], [0.25, 0.3, 0.25]); b.add('cake', G.cyl, '#f8c8d8', [-4, 1.2, 0.5], [0.17, 0.2, 0.17]);
    const poles: [number, number][] = [[-7, -5], [7, -5], [-7, 6], [7, 6]]; for (const [x, z] of poles) b.add('wood', G.cyl10, '#6a4a2a', [x, 1.6, z], [0.06, 3.2, 0.06]);
    for (let k = 0; k < 14; k++) { const x = -20 + k * 3, z = -14 - (k % 3) * 2; b.add('trunk', G.cyl10, '#6a4a2a', [x, 1.2, z], [0.2, 2.4, 0.2]); b.add('leaf', G.sph, k % 2 ? '#5a9a3a' : '#6aaa4a', [x, 3.0, z], [1.5, 1.6, 1.5]); }
    const M: Record<string, THREE.Material> = {col: lookToon({vertexColors: true}), grass: lookToon({vertexColors: true}), leaf: lookToon({vertexColors: true}), flower: lookToon({vertexColors: true}), cloth: lookToon({vertexColors: true}),
      chair: lookToon({vertexColors: true}), cake: lookToon({vertexColors: true}, 0.4), wood: lookToon({vertexColors: true}), trunk: lookToon({vertexColors: true})};
    out.push(...b.meshes(M, ['grass'], []));
    const bulbM = glowMat(2.8, 2.3, 1.3); for (const [a, c] of [[0, 1], [2, 3], [0, 2], [1, 3]] as [number, number][]) { const A = poles[a], C = poles[c]; for (let k = 1; k < 12; k++) { const u = k / 12, s = new THREE.Mesh(G.sph, bulbM); s.scale.setScalar(0.06); s.position.set(PX + A[0] + (C[0] - A[0]) * u, 3.1 - 0.6 * Math.sin(Math.PI * u), A[1] + (C[1] - A[1]) * u); out.push(s); } }
    const sky = new THREE.Mesh(new THREE.CylinderGeometry(260, 260, 240, 48, 1, true), new THREE.MeshBasicMaterial({map: skyTex(), side: THREE.BackSide, fog: false})); sky.position.set(PX, 90, 0); sky.frustumCulled = false; out.push(sky);
    return out; }, []);
  void t; return <Prims o={o} />;
};
// the neighbour's dog (sleeping card, from 04_gravity) on the lawn
export const Dog: React.FC<{p: PV3; cam: THREE.Vector3; t: number}> = ({p, cam, t}) => {
  const o = useMemo(() => new THREE.Mesh(G.plane, new THREE.MeshBasicMaterial({map: dogTex(), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide})), []);
  o.position.set(p[0], 0.36 + 0.01 * Math.sin(t * 2), p[2]); o.scale.set(0.95, 0.72, 1); o.lookAt(cam.x, o.position.y, cam.z); return <primitive object={o} />;
};

// =====================================================================================================================
// props: coffee cup, the green thing on his tooth, the box when fired, banknotes fanned in his hand, a podium
// =====================================================================================================================
function billTex() { const [c, g] = cv(128, 64); g.fillStyle = '#cfe8b8'; g.fillRect(0, 0, 128, 64); g.strokeStyle = '#2f6a2a'; g.lineWidth = 6; g.strokeRect(4, 4, 120, 56); g.fillStyle = '#2f6a2a'; g.beginPath(); g.arc(64, 32, 15, 0, Math.PI * 2); g.fill(); g.fillStyle = '#cfe8b8'; g.font = 'bold 20px sans-serif'; g.textAlign = 'center'; g.fillText('R$', 64, 39); return tx(c); }
export const Props: React.FC<{f: number; people: PersonP[]; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; props: string[]}> = ({f, people, cam, vel, props}) => {
  const o = useMemo(() => {
    const table = new THREE.Group(), tm = lookToon({color: '#f6f1e4'}, 0.4); { const top = new THREE.Mesh(G.cyl, tm); top.scale.set(0.55, 0.04, 0.55); top.position.y = 0.74; const leg = new THREE.Mesh(G.cyl10, lookToon({color: '#2e3440'})); leg.scale.set(0.04, 0.74, 0.04); leg.position.y = 0.37;
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.09, 12), lookToon({color: '#ffffff'}, 0.8)); cup.position.set(0.12, 0.81, 0.1); const cof = new THREE.Mesh(new THREE.CircleGeometry(0.055, 12), lookToon({color: '#5a3a20'})); cof.rotation.x = -Math.PI / 2; cof.position.set(0.12, 0.855, 0.1);
      const cloth = new THREE.Mesh(G.cyl, lookToon({color: '#c8432a'})); cloth.scale.set(0.57, 0.02, 0.57); cloth.position.y = 0.765; table.add(top, leg, cup, cof, cloth); }
    const tooth = new THREE.Mesh(G.sph, lookToon({color: '#5ab03a'})); tooth.scale.set(0.028, 0.02, 0.01);
    const box = new THREE.Mesh(G.box, lookToon({color: '#c8a06a'})); box.scale.set(0.5, 0.34, 0.34);
    const cash = new THREE.Group(); for (let k = 0; k < 5; k++) { const b = new THREE.Mesh(G.plane, new THREE.MeshBasicMaterial({map: billTex(), side: THREE.DoubleSide})); b.scale.set(0.16, 0.08, 1); b.rotation.z = -0.5 + k * 0.25; b.position.set(k * 0.02, 0.04 * k, 0); cash.add(b); }
    const podium = new THREE.Group(); { const p = new THREE.Mesh(G.box, lookToon({color: '#6a3a20'}, 0.4)); p.scale.set(0.9, 1.1, 0.5); p.position.y = 0.55; const s = new THREE.Mesh(G.box, lookToon({color: '#c9a24a'}, 1.0)); s.scale.set(0.5, 0.3, 0.02); s.position.set(0, 0.7, 0.26); podium.add(p, s); }
    const chair = new THREE.Group(); { const wm = lookToon({color: '#2a5f9a'}, 0.5); const seat = new THREE.Mesh(G.box, wm); seat.scale.set(0.46, 0.05, 0.42); seat.position.y = 0.44; const back = new THREE.Mesh(G.box, wm); back.scale.set(0.46, 0.5, 0.05); back.position.set(0, 0.72, -0.2);
      chair.add(seat, back); for (const sx of [-0.2, 0.2]) for (const sz of [-0.18, 0.18]) { const l = new THREE.Mesh(G.cyl10, lookToon({color: '#2e3440'})); l.scale.set(0.02, 0.44, 0.02); l.position.set(sx, 0.22, sz); chair.add(l); } }
    const monitor = new THREE.Group(); { const m = new THREE.Mesh(G.box, lookToon({color: '#3a3a44'})); m.scale.set(0.42, 0.3, 0.05); m.position.y = 1.5; const st = new THREE.Mesh(G.box, lookToon({color: '#3a3a44'})); st.scale.set(0.06, 0.2, 0.06); st.position.y = 1.32;
      const scr = new THREE.Mesh(G.plane, new THREE.MeshBasicMaterial({map: screenTex(), color: new THREE.Color(1.4, 1.4, 1.4)})); scr.scale.set(0.36, 0.24, 1); scr.position.set(0, 1.5, -0.03); scr.rotation.y = Math.PI; monitor.add(m, st, scr); monitor.rotation.y = 0.5; }
    const blanket = new THREE.Group(); { const bl = new THREE.Mesh(G.sph, lookToon({color: '#5f8fd6'}, 0.4)); bl.scale.set(0.95, 0.3, 0.56); bl.position.set(HOX + 0.1, 0.82, -1.58);
      const pil = new THREE.Mesh(G.sph, lookToon({color: '#f6f6fa'}, 0.4)); pil.scale.set(0.42, 0.3, 0.12); pil.position.set(HOX - 0.25, 1.12, -2.0); blanket.add(bl, pil); }
    const plat = new THREE.Mesh(G.box, lookToon({color: '#9a2a2a'}, 0.3)); plat.scale.set(2.6, 0.45, 1.4); plat.position.y = 0.225;
    return {table, tooth, box, cash, podium, chair, monitor, blanket, plat};
  }, []);
  const out: THREE.Object3D[] = [], q = (who: string) => { const i = people.findIndex((p) => p.who === who); return i < 0 ? null : charPts(people[i], f, cam, vel[i]); };
  for (const pr of props) {
    if (pr.startsWith('table:')) { const [x, z] = pr.slice(6).split(',').map(Number); const tb = o.table.clone(); tb.position.set(x, 0, z); out.push(tb); }
    if (pr === 'tooth') { const c = q('liar'); if (c) { o.tooth.position.copy(c.mouth).add(new THREE.Vector3(0.01, 0.0, 0.0)).addScaledVector(new THREE.Vector3().subVectors(cam, c.mouth).normalize(), 0.05); out.push(o.tooth); } }
    if (pr === 'box') { const c = q('liar'); if (c) { o.box.position.copy(c.handL).lerp(c.handR, 0.5).add(new THREE.Vector3(0, 0.06, 0.1)); out.push(o.box); } }
    if (pr === 'cash') { const c = q('liar'); if (c) { o.cash.position.copy(c.handR).add(new THREE.Vector3(0, 0.05, 0.05)); o.cash.lookAt(cam); out.push(o.cash); } }
    if (pr.startsWith('chair:')) { const [x, z] = pr.slice(6).split(',').map(Number); const c = o.chair.clone(); c.position.set(x, 0, z); out.push(c); }
    if (pr.startsWith('monitor:')) { const [x, z] = pr.slice(8).split(',').map(Number); o.monitor.position.set(x, 0, z); out.push(o.monitor); }
    if (pr === 'blanket') out.push(o.blanket);
    if (pr.startsWith('stage:')) { const [x, z] = pr.slice(6).split(',').map(Number); o.plat.position.set(x, 0.225, z); out.push(o.plat); }
    if (pr.startsWith('podium:')) { const [x, z] = pr.slice(7).split(',').map(Number); o.podium.position.set(x, 0.45, z); out.push(o.podium); }
  }
  return <Prims o={out} />;
};
