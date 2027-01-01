// 03_backpack story sets (kit style: toon ramp, palette-harmonised vertex colours, painted canvas textures, merged meshes).
//   Court   - the courtroom: polished plank floor + red runner, panelled walls, tall windows with light shafts, coffered ceiling,
//             chandeliers, the raised bench with the gold seal and flags, lawyer tables, the bar rail, public benches, double doors
//   Cell    - stone cell: barred window + shaft, bench, bucket, straw, tally marks, lantern, a barred door that slams
//   Gate    - the city wall with towers, banners, torches and the wooden gate that shuts behind the banished man
//   Fx      - glowing stones that drop into packs, a feather, dust puffs, a ground crack, the explosion, LED sparks, gold dust
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookToon, lookColor, LOOK_SKY, type Tod} from '../../engine/look/look';
import {drawWood, drawBrick} from '../../engine/look/draw';
import {charPts} from '../../engine/camera/camera';
import {LOOKS} from '../../engine/chars/charparts';
import type {PersonP} from '../../engine/chars/rig';
import {CX, HW, Z0, Z1, CH, BENCH, RAIL_Z, DOOR_W, CELL, GX, GZ, GATE_W, GATE_H} from './places';
import type {Fx} from './stage';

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

// ---------------- painted textures ----------------
function panelTex() {   // wainscot: raised wood panels with mouldings, 1 tile = 1.6 m wide x 1.6 m
  const [c, g] = cv(512, 512), r = R(3); g.fillStyle = '#7a4a2c'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(40,18,6,${0.08 + r() * 0.12})`; g.lineWidth = 2; const x = r() * 512; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 10, 170, x - 10, 340, x + 4, 512); g.stroke(); }
  for (const [x, y, w, h] of [[36, 60, 180, 390], [296, 60, 180, 390]]) {
    g.fillStyle = 'rgba(30,12,4,.5)'; g.fillRect(x - 10, y - 10, w + 20, h + 20); g.fillStyle = '#8a5634'; g.fillRect(x, y, w, h);
    g.fillStyle = 'rgba(255,220,170,.18)'; g.fillRect(x, y, w, 8); g.fillRect(x, y, 8, h); g.fillStyle = 'rgba(20,8,2,.35)'; g.fillRect(x, y + h - 8, w, 8); g.fillRect(x + w - 8, y, 8, h);
    g.strokeStyle = 'rgba(30,12,4,.5)'; g.lineWidth = 3; g.strokeRect(x + 26, y + 26, w - 52, h - 52); }
  g.fillStyle = 'rgba(255,220,170,.2)'; g.fillRect(0, 0, 512, 10); g.fillStyle = 'rgba(20,8,2,.5)'; g.fillRect(0, 500, 512, 12);
  return rep(tx(c));
}
function plasterTex() {   // warm plaster with damask pattern + soft stains, 1 tile = 2 m
  const [c, g] = cv(512, 512), r = R(8); g.fillStyle = '#e9d6b0'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) { const x = r() * 512, y = r() * 512, rr = 20 + r() * 60; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(${r() > 0.5 ? '160,120,70' : '255,250,235'},${0.04 + r() * 0.05})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  g.fillStyle = 'rgba(176,136,80,.22)';
  for (let y = 32; y < 512; y += 128) for (let x = (y / 128) % 2 ? 64 : 0; x < 560; x += 128) { g.save(); g.translate(x, y); for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.ellipse(0, 16, 7, 16, 0, 0, 7); g.fill(); } g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill(); g.restore(); }
  return rep(tx(c));
}
function planksTex() {   // polished floor: long honey planks, staggered joints, 1 tile = 2 m
  const [c, g] = cv(512, 512), r = R(17), n = 8, ph = 512 / n;
  for (let p = 0; p < n; p++) { const col = new THREE.Color('#b06a34').offsetHSL((r() - 0.5) * 0.02, (r() - 0.5) * 0.08, (r() - 0.5) * 0.08); g.fillStyle = '#' + col.getHexString(); g.fillRect(0, p * ph, 512, ph);
    for (let k = 0; k < 7; k++) { const y = p * ph + 3 + r() * (ph - 6); g.strokeStyle = `rgba(60,24,6,${0.1 + r() * 0.14})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + (r() - 0.5) * 5, 340, y + (r() - 0.5) * 5, 512, y); g.stroke(); }
    g.fillStyle = 'rgba(30,10,2,.6)'; g.fillRect(0, p * ph, 512, 3); const jx = (p * 197) % 512; g.fillRect(jx, p * ph, 3, ph); g.fillRect((jx + 256) % 512, p * ph, 3, ph);
    g.fillStyle = 'rgba(255,225,180,.12)'; g.fillRect(0, p * ph + 3, 512, 3); }
  return rep(tx(c));
}
function runnerTex() {   // red carpet runner with gold border, 1 tile = 1.6 m x 1.6 m
  const [c, g] = cv(256, 256); g.fillStyle = '#9a1e2a'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#d8a63a'; g.fillRect(0, 0, 22, 256); g.fillRect(234, 0, 22, 256); g.fillStyle = '#6a1018'; g.fillRect(26, 0, 6, 256); g.fillRect(224, 0, 6, 256);
  g.fillStyle = 'rgba(216,166,58,.35)'; for (let y = 32; y < 256; y += 64) { g.save(); g.translate(128, y); g.rotate(Math.PI / 4); g.fillRect(-16, -16, 32, 32); g.restore(); }
  return rep(tx(c));
}
function sealTex() {   // the court's gold seal: scales of justice
  const [c, g] = cv(512, 512); g.translate(256, 256);
  g.beginPath(); g.arc(0, 0, 246, 0, 7); g.fillStyle = '#e2b13c'; g.fill(); g.lineWidth = 14; g.strokeStyle = '#2b2920'; g.stroke();
  g.beginPath(); g.arc(0, 0, 200, 0, 7); g.lineWidth = 8; g.strokeStyle = '#a47a1e'; g.stroke();
  for (let k = 0; k < 36; k++) { g.save(); g.rotate(k * Math.PI / 18); g.beginPath(); g.arc(0, -224, 7, 0, 7); g.fillStyle = '#a47a1e'; g.fill(); g.restore(); }
  g.strokeStyle = '#3a2a10'; g.lineWidth = 14; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, -130); g.lineTo(0, 120); g.moveTo(-70, 120); g.lineTo(70, 120); g.moveTo(-120, -80); g.lineTo(120, -80); g.stroke();
  for (const s of [-1, 1]) { g.lineWidth = 5; g.beginPath(); g.moveTo(s * 120, -80); g.lineTo(s * 150, 10); g.moveTo(s * 120, -80); g.lineTo(s * 90, 10); g.stroke();
    g.beginPath(); g.arc(s * 120, 10, 34, 0, Math.PI); g.fillStyle = '#c9922a'; g.fill(); g.lineWidth = 8; g.stroke(); }
  g.beginPath(); g.arc(0, -140, 16, 0, 7); g.fillStyle = '#3a2a10'; g.fill();
  return tx(c);
}
function windowTex() {   // tall arched window: daylight sky + trees through the mullions (alpha-free; framed by geometry)
  const [c, g] = cv(256, 512); const s = g.createLinearGradient(0, 0, 0, 512); s.addColorStop(0, '#9fd0ff'); s.addColorStop(0.6, '#e8f4ff'); s.addColorStop(1, '#fff6df'); g.fillStyle = s; g.fillRect(0, 0, 256, 512);
  g.fillStyle = 'rgba(120,170,110,.55)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(i * 32, 430 + (i % 3) * 14, 46, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(40, 0); g.lineTo(120, 0); g.lineTo(20, 512); g.lineTo(-60, 512); g.fill();
  g.strokeStyle = '#3a2a1e'; g.lineWidth = 12; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 512); for (let y = 128; y < 512; y += 128) { g.moveTo(0, y); g.lineTo(256, y); } g.stroke();
  return tx(c);
}
function stoneTexC(base = '#8f8a86') {   // cell / wall stones: irregular blocks with dark mortar, 1 tile = 2 m
  const [c, g] = cv(512, 512), r = R(23); g.fillStyle = '#4a4440'; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 8; row++) { let x = -r() * 60; const h = 64; while (x < 512) { const w = 70 + r() * 70, col = new THREE.Color(base).offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.06, (r() - 0.5) * 0.12);
    g.fillStyle = '#' + col.getHexString(); g.beginPath(); g.roundRect(x + 4, row * h + 4, w - 8, h - 8, 9); g.fill();
    g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 8, row * h + 6, w - 16, 5); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + 8, row * h + h - 12, w - 16, 6); x += w; } }
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.15})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 4); }
  return rep(tx(c));
}
function tallyTex() {   // scratched tally marks (alpha)
  const [c, g] = cv(512, 256), r = R(5); g.strokeStyle = 'rgba(30,24,20,.85)'; g.lineWidth = 5; g.lineCap = 'round';
  for (let k = 0; k < 14; k++) { const x0 = 20 + (k % 7) * 70, y0 = 30 + Math.floor(k / 7) * 110; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x0 + i * 11, y0); g.lineTo(x0 + i * 11 + (r() - 0.5) * 4, y0 + 70); g.stroke(); } g.beginPath(); g.moveTo(x0 - 6, y0 + 52); g.lineTo(x0 + 44, y0 + 16); g.stroke(); }
  const t = tx(c); return t;
}
function bannerTex() {   // city banner: red + gold crown (no national flag look)
  const [c, g] = cv(256, 512); g.fillStyle = '#b8283a'; g.fillRect(0, 0, 256, 512); g.fillStyle = '#e2b13c'; g.fillRect(0, 0, 256, 34); g.fillRect(0, 0, 24, 512); g.fillRect(232, 0, 24, 512);
  g.beginPath(); g.moveTo(0, 512); g.lineTo(128, 440); g.lineTo(256, 512); g.fillStyle = '#000'; g.globalCompositeOperation = 'destination-out'; g.fill(); g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#e2b13c'; g.beginPath(); g.moveTo(68, 250); g.lineTo(68, 170); g.lineTo(98, 205); g.lineTo(128, 150); g.lineTo(158, 205); g.lineTo(188, 170); g.lineTo(188, 250); g.closePath(); g.fill();
  g.fillRect(64, 255, 128, 22); return tx(c);
}
function crackTex() {   // radial crack in the pavement (alpha)
  const [c, g] = cv(512, 512), r = R(31); g.translate(256, 256); g.strokeStyle = 'rgba(30,24,22,.92)'; g.lineCap = 'round';
  for (let k = 0; k < 9; k++) { let a = k * 0.7 + r() * 0.4, x = 0, y = 0; g.lineWidth = 9; g.beginPath(); g.moveTo(0, 0);
    for (let s = 0; s < 6; s++) { a += (r() - 0.5) * 0.7; x += Math.cos(a) * (28 + r() * 18); y += Math.sin(a) * (28 + r() * 18); g.lineTo(x, y); g.lineWidth = 9 - s; } g.stroke(); }
  g.beginPath(); g.arc(0, 0, 40, 0, 7); g.fillStyle = 'rgba(40,30,26,.5)'; g.fill(); return tx(c);
}
function featherTex() {
  const [c, g] = cv(128, 384); g.translate(64, 192);
  g.beginPath(); g.moveTo(0, -180); g.bezierCurveTo(60, -120, 56, 80, 4, 170); g.bezierCurveTo(-50, 80, -60, -120, 0, -180); g.fillStyle = '#fbf7ef'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#2b2920'; g.stroke();
  g.strokeStyle = 'rgba(160,150,170,.7)'; g.lineWidth = 3; for (let y = -150; y < 150; y += 18) { g.beginPath(); g.moveTo(0, y); g.lineTo(40, y - 22); g.moveTo(0, y); g.lineTo(-40, y - 22); g.stroke(); }
  g.strokeStyle = '#2b2920'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -170); g.lineTo(2, 185); g.stroke(); return tx(c);
}
function boltTex() {   // electric spark (additive)
  const [c, g] = cv(256, 64), r = R(13); g.lineCap = 'round';
  for (const [w, a] of [[14, 0.25], [6, 0.7], [2.5, 1]] as [number, number][]) { g.strokeStyle = `rgba(190,230,255,${a})`; g.lineWidth = w; g.beginPath(); g.moveTo(4, 32); let y = 32; for (let x = 20; x < 256; x += 20) { y = 32 + (r() - 0.5) * 40; g.lineTo(x, y); } g.stroke(); }
  return tx(c);
}
function paperTex() { const [c, g] = cv(128, 160); g.fillStyle = '#f6f1e4'; g.fillRect(0, 0, 128, 160); g.fillStyle = 'rgba(60,50,60,.55)'; for (let y = 22; y < 150; y += 14) g.fillRect(14, y, 70 + (y * 7) % 30, 4); g.strokeStyle = '#2b2920'; g.lineWidth = 5; g.strokeRect(2, 2, 124, 156); return tx(c); }
function outsideTex() {   // daylight seen through the open courthouse doors
  const [c, g] = cv(256, 512); const s = g.createLinearGradient(0, 0, 0, 512); s.addColorStop(0, '#bfe2ff'); s.addColorStop(0.55, '#fff7e4'); s.addColorStop(1, '#ffe8b8'); g.fillStyle = s; g.fillRect(0, 0, 256, 512);
  g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(128, 300, 160, 0, 7); g.fill(); return tx(c);
}
function skyTex() {   // sky cylinder for the gate (top -> bottom; horizon at ~0.86) + soft cartoon clouds
  const S = LOOK_SKY.day, [c, g] = cv(1024, 512), r = R(29);
  const gr = g.createLinearGradient(0, 0, 0, 512); for (const [a, col] of S.stops) gr.addColorStop(a, col); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 16; i++) { const x = r() * 1024, y = 70 + r() * 230, w = 50 + r() * 100;
    for (let k = 0; k < 6; k++) { const cx = x + (k - 2.5) * w * 0.28, cy = y - Math.sin((k / 5) * Math.PI) * w * 0.16, rr = w * (0.18 + r() * 0.12);
      g.fillStyle = S.cloudShade; g.beginPath(); g.arc(cx, cy + rr * 0.25, rr, 0, 7); g.fill(); g.fillStyle = S.cloud; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill(); } }
  return tx(c, 2, 1);
}

// =====================================================================================================================
// the courtroom (x CX-HW..CX+HW, z Z1..Z0)
// =====================================================================================================================
export type CourtRefs = {doorL: THREE.Group; doorR: THREE.Group; chand: THREE.Group[]; papers: THREE.Mesh[]; lights: THREE.PointLight[]; outside: THREE.Mesh; shafts: THREE.Mesh[]; motes: THREE.Points};
export const Court: React.FC<{t: number; fx: Fx}> = ({t, fx}) => {
  const o = useMemo(() => {
    const b = new Bk(); b.base = new THREE.Matrix4().makeTranslation(CX, 0, 0);
    const L = Z0 - Z1, ZM = (Z0 + Z1) / 2, W = HW * 2;
    // floor + runner + well
    b.box('floor', '#ffffff', [0, -0.05, ZM], [W, 0.1, L], undefined, [2, 2]);
    b.box('runner', '#ffffff', [0, 0.006, (Z0 + RAIL_Z) / 2], [1.7, 0.012, Z0 - RAIL_Z], undefined, [1.6, 1.6]);
    b.box('runner', '#ffffff', [0, 0.006, (RAIL_Z + BENCH.z) / 2 + 0.6], [1.7, 0.012, RAIL_Z - BENCH.z - 1.2], undefined, [1.6, 1.6]);
    // walls: wainscot (0..1.6) + plaster above, pilasters, cornice
    for (const sx of [-1, 1]) { b.box('panel', '#ffffff', [sx * (HW + 0.1), 0.8, ZM], [0.2, 1.6, L], undefined, [1.6, 1.6]); b.box('plaster', '#ffffff', [sx * (HW + 0.15), 1.6 + (CH - 1.6) / 2, ZM], [0.2, CH - 1.6, L], undefined, [2, 2]); }
    b.box('panel', '#ffffff', [0, 0.8, Z1 - 0.1], [W, 1.6, 0.2], undefined, [1.6, 1.6]); b.box('plaster', '#ffffff', [0, 1.6 + (CH - 1.6) / 2, Z1 - 0.15], [W, CH - 1.6, 0.2], undefined, [2, 2]);
    { const dw = DOOR_W / 2 + 0.3, sw = HW - dw, DH = 4.3;   // front wall with the door opening
      for (const sx of [-1, 1]) { b.box('panel', '#ffffff', [sx * (dw + sw / 2), 0.8, Z0 + 0.1], [sw, 1.6, 0.2], undefined, [1.6, 1.6]); b.box('plaster', '#ffffff', [sx * (dw + sw / 2), 1.6 + (CH - 1.6) / 2, Z0 + 0.15], [sw, CH - 1.6, 0.2], undefined, [2, 2]); }
      b.box('plaster', '#ffffff', [0, DH + (CH - DH) / 2, Z0 + 0.15], [dw * 2, CH - DH, 0.2], undefined, [2, 2]); }
    b.box('wood', '#5a321c', [0, CH - 0.25, Z1 + 0.05], [W, 0.5, 0.3]); b.box('wood', '#5a321c', [0, CH - 0.25, Z0 - 0.05], [W, 0.5, 0.3]);
    for (const sx of [-1, 1]) { b.box('wood', '#5a321c', [sx * (HW - 0.05), CH - 0.25, ZM], [0.3, 0.5, L]); b.box('wood', '#4a2a16', [sx * (HW - 0.02), 1.62, ZM], [0.12, 0.1, L]); }
    b.box('wood', '#4a2a16', [0, 1.62, Z1 + 0.02], [W, 0.1, 0.12]); b.box('wood', '#4a2a16', [0, 1.62, Z0 - 0.02], [W, 0.1, 0.12]);
    // side windows (tall, arched heads) + pilasters between them
    const winZ = [-7.5, -2.5, 2.5, 7.5];
    for (const sx of [-1, 1]) {
      for (const z of winZ) { b.box('trim', '#e8d8b0', [sx * (HW - 0.02), 3.75, z], [0.12, 3.9, 2.0]); b.add('trim', G.cyl, '#e8d8b0', [sx * (HW - 0.02), 5.7, z], [1.0, 0.12, 1.0], [0, 0, Math.PI / 2]);
        b.box('sill', '#d6c4a0', [sx * (HW - 0.15), 1.75, z], [0.3, 0.12, 2.2]); }
      for (const z of [-10, -5, 0, 5, 10]) { b.box('pil', '#d8c49a', [sx * (HW - 0.12), 3.8, z], [0.24, 4.4, 0.6]); b.box('wood', '#6a3a20', [sx * (HW - 0.14), 6.1, z], [0.3, 0.3, 0.8]); }
    }
    // coffered ceiling + beams
    b.box('ceil', '#d6c3a0', [0, CH + 0.1, ZM], [W, 0.2, L]);
    for (let x = -HW + 2.5; x < HW; x += 2.5) b.box('wood', '#5a321c', [x, CH - 0.15, ZM], [0.3, 0.3, L]);
    for (let z = Z1 + 3; z < Z0; z += 3) b.box('wood', '#5a321c', [0, CH - 0.15, z], [W, 0.3, 0.3]);
    // ---- the bench end (z Z1..BENCH.z): dais, bench, seal, drape, flags, witness box, clerk desk
    b.box('wood', '#6a3a20', [0, BENCH.y / 2, (Z1 + BENCH.z) / 2], [9.5, BENCH.y, BENCH.z - Z1 + 0.6]);
    b.box('wood', '#6a3a20', [0, 0.85, BENCH.z + 0.2], [5.4, 1.7, 0.5]);                   // bench front
    b.box('panelD', '#ffffff', [0, 0.83, BENCH.z + 0.46], [5.0, 1.42, 0.04], undefined, [1.6, 1.6]);
    b.box('wood', '#4a2a16', [0, 1.74, BENCH.z + 0.1], [5.8, 0.12, 0.9]);                  // bench top
    b.box('trim', '#e2b13c', [0, 1.3, BENCH.z + 0.49], [1.3, 0.3, 0.03]);                   // gold plaque
    b.box('drape', '#8a1c28', [0, 3.6, Z1 + 0.2], [5.8, 5.2, 0.12]);
    for (const sx of [-1, 1]) { b.box('drape', '#6e1420', [sx * 2.75, 3.6, Z1 + 0.28], [0.5, 5.2, 0.14]); b.tube('trim', '#e2b13c', [sx * 3.0, 6.25, Z1 + 0.35], [-sx * 3.0, 6.25, Z1 + 0.35], 0.05); }
    for (const sx of [-1, 1]) { b.tube('trim', '#e2b13c', [sx * 3.6, 0.8, Z1 + 0.9], [sx * 3.6, 4.9, Z1 + 0.9], 0.04); b.add('trim', G.sph, '#e2b13c', [sx * 3.6, 5.0, Z1 + 0.9], [0.1, 0.1, 0.1]); }
    b.box('wood', '#6a3a20', [-4.0, 1.0, -7.6], [1.6, 1.2, 1.2]); b.box('wood', '#4a2a16', [-4.0, 1.66, -7.6], [1.8, 0.1, 1.4]);   // witness box
    b.box('wood', '#6a3a20', [3.6, 0.55, -6.9], [2.2, 1.1, 0.9]); b.box('wood', '#4a2a16', [3.6, 1.13, -6.9], [2.4, 0.08, 1.1]);  // clerk desk
    // ---- the well: two lawyer tables with chairs, books, papers
    for (const sx of [-1, 1]) { const x = sx * 3.1, z = -2.4;
      b.box('wood', '#7a4a2a', [x, 0.76, z], [2.6, 0.08, 1.1]); for (const dx of [-1.15, 1.15]) for (const dz of [-0.45, 0.45]) b.box('wood', '#5a321c', [x + dx, 0.37, z + dz], [0.08, 0.74, 0.08]);
      for (const dx of [-0.6, 0.6]) { b.box('wood', '#5a321c', [x + dx, 0.45, z + 0.85], [0.5, 0.06, 0.5]); b.box('wood', '#5a321c', [x + dx, 0.72, z + 1.08], [0.5, 0.6, 0.06]); for (const ex of [-0.2, 0.2]) b.box('wood', '#4a2a16', [x + dx + ex, 0.22, z + 0.85], [0.05, 0.44, 0.4]); }
      b.box('book', '#2a5f9a', [x - 0.7, 0.86, z - 0.1], [0.5, 0.12, 0.36], [0, 0.2, 0]); b.box('book', '#b8283a', [x - 0.68, 0.98, z - 0.12], [0.46, 0.1, 0.34], [0, -0.1, 0]);
      b.box('paper', '#f6f1e4', [x + 0.4, 0.805, z], [0.4, 0.01, 0.5], [0, 0.3, 0]); b.box('paper', '#f6f1e4', [x + 0.7, 0.805, z + 0.1], [0.4, 0.01, 0.5], [0, -0.2, 0]); }
    // evidence stand with the gold bar under a glass dome (the "ouro do cofre")
    b.box('wood', '#4a2a16', [1.4, 0.5, -5.8], [0.5, 1.0, 0.5]); b.box('gold', '#f2b234', [1.4, 1.07, -5.8], [0.36, 0.12, 0.18]);
    // ---- the bar rail (gap at the aisle) + public benches
    for (const sx of [-1, 1]) { b.box('wood', '#5a321c', [sx * 4.25, 0.95, RAIL_Z], [6.5, 0.1, 0.14]); b.box('wood', '#5a321c', [sx * 4.25, 0.12, RAIL_Z], [6.5, 0.24, 0.16]);
      for (let x = 1.1; x < HW; x += 0.38) b.box('wood', '#6a3a20', [sx * x, 0.55, RAIL_Z], [0.06, 0.8, 0.06]); b.box('wood', '#4a2a16', [sx * 1.0, 0.6, RAIL_Z], [0.14, 1.2, 0.14]); b.add('trim', G.sph, '#e2b13c', [sx * 1.0, 1.24, RAIL_Z], [0.09, 0.09, 0.09]); }
    for (const z of [2.55, 4.35, 6.15, 7.95]) for (const sx of [-1, 1]) { const x = sx * 3.85, w = 5.5;
      b.box('wood', '#7a4a2a', [x, 0.42, z + 0.05], [w, 0.07, 0.5]); b.box('wood', '#6a3a20', [x, 0.2, z + 0.05], [w, 0.4, 0.08]);
      b.box('wood', '#6a3a20', [x, 0.66, z + 0.33], [w, 0.5, 0.07]); b.box('wood', '#4a2a16', [x, 0.93, z + 0.33], [w + 0.05, 0.06, 0.1]);
      for (const e of [-1, 1]) b.box('wood', '#4a2a16', [x + e * w / 2, 0.47, z + 0.15], [0.08, 0.94, 0.62]); }
    // ---- front wall: the double door frame + clock + sconces
    for (const sx of [-1, 1]) b.box('wood', '#4a2a16', [sx * (DOOR_W / 2 + 0.15), 2.15, Z0 - 0.05], [0.3, 4.3, 0.4]);
    b.box('wood', '#4a2a16', [0, 4.45, Z0 - 0.05], [DOOR_W + 0.6, 0.3, 0.4]); b.box('trim', '#e2b13c', [0, 4.75, Z0 - 0.1], [1.3, 0.25, 0.1]);
    b.add('wood', G.cyl, '#4a2a16', [0, 5.6, Z0 - 0.15], [0.55, 0.1, 0.55], [Math.PI / 2, 0, 0]); b.add('clock', G.cyl, '#f6f1e4', [0, 5.6, Z0 - 0.21], [0.47, 0.03, 0.47], [Math.PI / 2, 0, 0]);
    b.box('wood', '#2b2920', [0.12, 5.67, Z0 - 0.24], [0.26, 0.04, 0.02], [0, 0, 0.5]); b.box('wood', '#2b2920', [0, 5.48, Z0 - 0.24], [0.03, 0.26, 0.02]);
    const lampsAt: V3[] = [];
    for (const sx of [-1, 1]) for (const z of [-5, 0, 5]) { b.box('trim', '#e2b13c', [sx * (HW - 0.12), 3.05, z], [0.1, 0.4, 0.12]); lampsAt.push([CX + sx * (HW - 0.35), 3.35, z]); }
    const M: Record<string, THREE.Material> = {
      col: lookToon({vertexColors: true}), floor: lookToon({map: planksTex(), vertexColors: true}, 0.9), runner: lookToon({map: runnerTex(), vertexColors: true}),
      panel: lookToon({map: panelTex(), vertexColors: true}, 0.4), panelD: lookToon({map: panelTex(), vertexColors: true, color: '#c8a88a'}, 0.4), plaster: lookToon({map: plasterTex(), vertexColors: true}),
      wood: lookToon({vertexColors: true}, 0.5), trim: lookToon({vertexColors: true}, 0.8), sill: lookToon({vertexColors: true}), pil: lookToon({vertexColors: true}), ceil: lookToon({vertexColors: true}),
      drape: lookToon({vertexColors: true}, 0.2), book: lookToon({vertexColors: true}), paper: lookToon({vertexColors: true}), gold: lookToon({vertexColors: true}, 1.2), clock: lookToon({vertexColors: true}),
    };
    const out: THREE.Object3D[] = b.meshes(M, ['floor', 'runner', 'ceil', 'plaster'], []);
    // seal + windows (painted) + glass glow
    const seal = new THREE.Mesh(G.plane, lookToon({map: sealTex(), transparent: true, alphaTest: 0.5})); seal.scale.set(2.6, 2.6, 1); seal.position.set(CX, 4.3, Z1 + 0.32); out.push(seal);
    const winM = new THREE.MeshBasicMaterial({map: windowTex(), color: new THREE.Color(1.25, 1.22, 1.15)});
    for (const sx of [-1, 1]) for (const z of [-7.5, -2.5, 2.5, 7.5]) { const w = new THREE.Mesh(G.plane, winM); w.scale.set(1.8, 4.6, 1); w.rotation.y = -sx * Math.PI / 2; w.position.set(CX + sx * (HW - 0.09), 3.85, z); out.push(w); }
    // light shafts from the windows (additive) + dust motes
    const shafts: THREE.Mesh[] = [], shM = addMat('#ffe6b8', 0.12, shaftTex);
    for (const z of [-7.5, -2.5, 2.5]) { const s = new THREE.Mesh(G.plane, shM); s.scale.set(2.0, 7.5, 1); s.position.set(CX - HW + 2.6, 3.0, z + 0.9); s.rotation.set(0, Math.PI / 2 - 0.25, 0.62); shafts.push(s); out.push(s); }
    const n = 420, pos = new Float32Array(n * 3), r = R(77); for (let i = 0; i < n; i++) pos.set([CX - HW + 0.5 + r() * (W - 1), 0.4 + r() * 5.5, Z1 + 1 + r() * (L - 2)], i * 3);
    const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const motes = new THREE.Points(mg, new THREE.PointsMaterial({size: 0.035, map: softTex, color: '#ffe8c0', transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true})); out.push(motes);
    // sconce glows + desk lamp
    const glow = glowMat(2.4, 1.9, 1.2), sh = addMat('#ffd9a0', 0.5);
    for (const p of lampsAt) { const s = new THREE.Mesh(G.sph, glow); s.position.set(...p); s.scale.setScalar(0.13); out.push(s); const h = new THREE.Mesh(G.plane, sh); h.position.set(p[0], p[1], p[2]); h.scale.setScalar(1.1); h.rotation.y = p[0] > CX ? -Math.PI / 2 : Math.PI / 2; out.push(h); }
    const lampG = new THREE.Group(); { const sh2 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 0.16, 16, 1, true), lookToon({color: '#2f6f53', side: THREE.DoubleSide}, 0.8)); sh2.position.set(1.7, 2.1, BENCH.z - 0.1); sh2.rotation.z = 0.3;
      const st = new THREE.Mesh(G.cyl10, lookToon({color: '#e2b13c'}, 1)); st.scale.set(0.02, 0.3, 0.02); st.position.set(1.65, 1.93, BENCH.z - 0.1); const bl = new THREE.Mesh(G.sph, glowMat(3, 2.6, 1.6)); bl.scale.setScalar(0.06); bl.position.set(1.69, 2.05, BENCH.z - 0.1);
      lampG.add(sh2, st, bl); lampG.position.x = CX; out.push(lampG); }
    // gavel on the bench
    const gav = new THREE.Group(); { const hd = new THREE.Mesh(G.cyl, lookToon({color: '#6a3a20'}, 0.6)); hd.scale.set(0.07, 0.24, 0.07); hd.rotation.z = Math.PI / 2; const hn = new THREE.Mesh(G.cyl10, lookToon({color: '#7a4a2a'}, 0.6)); hn.scale.set(0.025, 0.36, 0.025); hn.position.set(0.05, 0, 0.16); hn.rotation.x = Math.PI / 2;
      gav.add(hd, hn); gav.position.set(CX - 1.2, 1.87, BENCH.z + 0.05); out.push(gav); }
    // chandeliers (3 along the aisle)
    const chand: THREE.Group[] = [], brass = lookToon({color: '#c99a3a'}, 1.1), bulb = glowMat(3.2, 2.6, 1.6), halo = addMat('#ffd49a', 0.4);
    for (const z of [-6.5, -0.5, 5.5]) { const g = new THREE.Group(); const ch = new THREE.Mesh(G.cyl10, brass); ch.scale.set(0.025, 1.6, 0.025); ch.position.y = 0.8; g.add(ch);
      const ring = new THREE.Mesh(G.tor, brass); ring.rotation.x = Math.PI / 2; ring.scale.setScalar(0.85); g.add(ring); const ring2 = new THREE.Mesh(G.tor, brass); ring2.rotation.x = Math.PI / 2; ring2.scale.setScalar(0.45); ring2.position.y = 0.35; g.add(ring2);
      const hub = new THREE.Mesh(G.sph, brass); hub.scale.set(0.14, 0.22, 0.14); hub.position.y = 0.1; g.add(hub);
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, s = new THREE.Mesh(G.sph, bulb); s.position.set(Math.cos(a) * 0.85, 0.14, Math.sin(a) * 0.85); s.scale.setScalar(0.075); g.add(s);
        const cup = new THREE.Mesh(G.cone, brass); cup.position.set(Math.cos(a) * 0.85, 0.04, Math.sin(a) * 0.85); cup.scale.set(0.07, 0.1, 0.07); cup.rotation.x = Math.PI; g.add(cup); }
      const hl = new THREE.Mesh(G.plane, halo); hl.scale.setScalar(2.6); hl.position.y = 0.1; g.add(hl); (g as any).halo = hl;
      g.position.set(CX, CH - 1.75, z); chand.push(g); out.push(g); }
    // doors (hinged at the opening sides, open outward = +z) + the daylight outside
    const doorM = lookToon({map: panelTex(), color: '#b07a52'}, 0.5), knob = lookToon({color: '#e2b13c'}, 1.2);
    const leaf = (s: number) => { const g = new THREE.Group(), d = new THREE.Mesh(G.box, doorM); d.scale.set(DOOR_W / 2, 4.1, 0.1); d.position.set(-s * DOOR_W / 4, 2.05, 0); d.castShadow = true; g.add(d);
      const k = new THREE.Mesh(G.sph, knob); k.scale.setScalar(0.06); k.position.set(-s * (DOOR_W / 2 - 0.15), 1.9, -0.08); g.add(k); g.position.set(CX + s * DOOR_W / 2, 0, Z0 + 0.12); out.push(g); return g; };
    const doorL = leaf(-1), doorR = leaf(1);
    const outside = new THREE.Mesh(G.plane, new THREE.MeshBasicMaterial({map: outsideTex(), color: new THREE.Color(1.7, 1.65, 1.5), fog: false})); outside.scale.set(DOOR_W + 2, 6, 1); outside.rotation.y = Math.PI; outside.position.set(CX, 2.6, Z0 + 1.4); out.push(outside);
    // floating papers (the short circuit)
    const pm = lookToon({map: paperTex(), side: THREE.DoubleSide}), papers: THREE.Mesh[] = [];
    for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(G.plane, pm); m.scale.set(0.24, 0.3, 1); m.visible = false; papers.push(m); out.push(m); }
    // chandelier lights
    const lights = [-6.5, -0.5, 5.5].map((z) => { const l = new THREE.PointLight('#ffcf8a', 18, 16, 1.5); l.position.set(CX, CH - 2.1, z); out.push(l); return l; });
    return {out, refs: {doorL, doorR, chand, papers, lights, outside, shafts, motes} as CourtRefs};
  }, []);
  // ---- per frame: doors, chandeliers swing + lights flicker in the short circuit, papers float, motes drift
  const R_ = o.refs, gl = fx.glitch, fl = gl > 0 ? (hz(Math.floor(t * 24)) < 0.35 * gl ? 0.25 : 1) : 1;
  R_.doorL.rotation.y = -1.45 * fx.doors; R_.doorR.rotation.y = 1.45 * fx.doors; R_.outside.visible = fx.doors > 0.01;
  R_.chand.forEach((g, i) => { g.rotation.z = gl * 0.3 * Math.sin(t * 3.1 + i * 2); g.rotation.x = gl * 0.18 * Math.sin(t * 2.7 + i); g.position.y = CH - 1.75 - gl * 0.25 * (0.5 + 0.5 * Math.sin(t * 2.3 + i));
    (g as any).halo.material.opacity = 0.4 * fl; });
  R_.lights.forEach((l, i) => { l.intensity = 18 * fl * (gl > 0 ? 0.7 + 0.6 * hz(Math.floor(t * 30) + i) : 1); });
  R_.papers.forEach((m, i) => { const on = gl > 0.05; m.visible = on; if (!on) return; const a = t * (0.6 + 0.2 * (i % 4)) + i * 1.7, rr = 1.5 + (i % 5) * 1.1;
    m.position.set(CX + Math.cos(a) * rr, 1.2 + (i % 7) * 0.55 + 0.4 * Math.sin(t * 2 + i) + gl * 0.6, -3.5 + Math.sin(a) * rr * 0.9); m.rotation.set(t * 1.3 + i, t * 0.9 + i * 2, t * 0.7); });
  const mp = (R_.motes.geometry.attributes.position as THREE.BufferAttribute); void mp; R_.motes.position.set(0.12 * Math.sin(t * 0.3), 0.05 * t % 0.5, 0.1 * Math.cos(t * 0.23));
  return <Prims o={o.out} />;
};

// =====================================================================================================================
// the cell
// =====================================================================================================================
export const Cell: React.FC<{t: number; fx: Fx}> = ({t, fx}) => {
  const o = useMemo(() => {
    const b = new Bk(); b.base = new THREE.Matrix4().makeTranslation(CELL.x, 0, CELL.z);
    const w = CELL.w, d = CELL.d, h = CELL.h;
    b.box('stoneF', '#ffffff', [0, -0.05, 0], [w + 6, 0.1, d + 6], undefined, [2, 2]);
    b.box('stone', '#ffffff', [0, h / 2, -d / 2 - 0.2], [w + 0.4, h, 0.4], undefined, [2, 2]);
    for (const sx of [-1, 1]) b.box('stone', '#ffffff', [sx * (w / 2 + 0.2), h / 2, 0], [0.4, h, d + 0.4], undefined, [2, 2]);
    b.box('stone', '#ffffff', [0, h + 0.2, 0], [w + 0.8, 0.4, d + 0.8], undefined, [2, 2]);
    // front: stone posts + the bar frame
    for (const sx of [-1, 1]) b.box('stone', '#ffffff', [sx * (w / 2 - 0.25), h / 2, d / 2 + 0.05], [0.5, h, 0.4], undefined, [2, 2]);
    b.box('iron', '#3a3a44', [0, h - 0.12, d / 2 + 0.05], [w, 0.2, 0.18]);
    // bench (stone slab), bucket, straw, a bowl
    b.box('stoneB', '#8a837c', [0, 0.42, -d / 2 + 0.38], [2.6, 0.12, 0.7]); for (const sx of [-1, 1]) b.box('stoneB', '#7a736c', [sx * 1.1, 0.2, -d / 2 + 0.38], [0.25, 0.4, 0.6]);
    b.add('wood', G.cyl, '#7a5a3a', [1.5, 0.22, 0.6], [0.22, 0.44, 0.22]); b.add('iron', G.tor, '#3a3a44', [1.5, 0.36, 0.6], [0.23, 0.23, 0.23], [Math.PI / 2, 0, 0]);
    b.add('wood', G.cyl, '#9a8a6a', [-1.2, 0.04, 0.9], [0.18, 0.06, 0.18]);
    const r = R(9); for (let i = 0; i < 60; i++) b.box('straw', '#d8b45a', [-1.2 + r() * 1.6, 0.02, -1.2 + r() * 1.2], [0.5, 0.015, 0.03], [0, r() * 3, 0]);
    // the high barred window
    b.box('iron', '#3a3a44', [0.4, 2.85, -d / 2 + 0.01], [0.9, 0.06, 0.06]); for (let k = 0; k < 5; k++) b.box('iron', '#3a3a44', [0.4 - 0.36 + k * 0.18, 2.85, -d / 2 + 0.01], [0.04, 0.6, 0.04]);
    b.box('iron', '#3a3a44', [0.4, 2.55, -d / 2 + 0.01], [0.9, 0.05, 0.06]); b.box('iron', '#3a3a44', [0.4, 3.15, -d / 2 + 0.01], [0.9, 0.05, 0.06]);
    // lantern on the side wall
    b.box('iron', '#3a3a44', [-w / 2 + 0.08, 2.2, 0.6], [0.06, 0.06, 0.3]); b.box('iron', '#3a3a44', [-w / 2 + 0.22, 2.05, 0.6], [0.2, 0.28, 0.2]);
    const M: Record<string, THREE.Material> = {col: lookToon({vertexColors: true}), stone: lookToon({map: stoneTexC(), vertexColors: true}), stoneF: lookToon({map: stoneTexC('#7f7872'), vertexColors: true}, 0.25),
      stoneB: lookToon({vertexColors: true}), iron: lookToon({vertexColors: true}, 0.9), wood: lookToon({vertexColors: true}), straw: lookToon({vertexColors: true})};
    const out: THREE.Object3D[] = b.meshes(M, ['stoneF'], []);
    const sky = new THREE.Mesh(G.plane, glowMat(1.9, 2.0, 2.2)); sky.scale.set(0.86, 0.6, 1); sky.position.set(CELL.x + 0.4, 2.85, CELL.z - d / 2 - 0.0); out.push(sky);
    const sh = new THREE.Mesh(G.plane, addMat('#dfe8ff', 0.16, shaftTex)); sh.scale.set(0.9, 3.4, 1); sh.position.set(CELL.x + 0.25, 1.6, CELL.z - d / 2 + 0.9); sh.rotation.set(-0.6, 0, 0); out.push(sh);
    const tal = new THREE.Mesh(G.plane, new THREE.MeshBasicMaterial({map: tallyTex(), transparent: true, opacity: 0.85, depthWrite: false})); tal.scale.set(1.6, 0.8, 1); tal.rotation.y = -Math.PI / 2; tal.position.set(CELL.x + w / 2 - 0.01, 1.6, CELL.z - 0.4); out.push(tal);
    const lan = new THREE.Mesh(G.sph, glowMat(3, 2.2, 1.2)); lan.scale.setScalar(0.09); lan.position.set(CELL.x - w / 2 + 0.22, 2.05, CELL.z + 0.6); out.push(lan);
    const ll = new THREE.PointLight('#ffb86a', 7, 7, 1.6); ll.position.set(CELL.x - w / 2 + 0.5, 2.0, CELL.z + 0.6); out.push(ll);
    const cool = new THREE.PointLight('#a8c0ff', 4, 6, 1.6); cool.position.set(CELL.x + 0.4, 2.6, CELL.z - d / 2 + 0.5); out.push(cool);
    // the barred door: hinged at the left post, swings out (+z)
    const door = new THREE.Group(), im = lookToon({color: '#3a3a44'}, 0.9), dw = w - 1.0;
    for (let k = 0; k < 9; k++) { const bar = new THREE.Mesh(G.cyl10, im); bar.scale.set(0.035, h - 0.35, 0.035); bar.position.set(0.12 + k * (dw - 0.2) / 8, (h - 0.35) / 2 + 0.05, 0); bar.castShadow = true; door.add(bar); }
    for (const y of [0.25, 1.6, h - 0.45]) { const rr = new THREE.Mesh(G.box, im); rr.scale.set(dw, 0.08, 0.07); rr.position.set(dw / 2, y, 0); door.add(rr); }
    const lock = new THREE.Mesh(G.box, lookToon({color: '#7a7064'}, 0.9)); lock.scale.set(0.16, 0.22, 0.1); lock.position.set(dw - 0.15, 1.5, 0.05); door.add(lock);
    door.position.set(CELL.x - dw / 2, 0, CELL.z + d / 2 + 0.05); out.push(door);
    return {out, door};
  }, []);
  o.door.rotation.y = 1.35 * (1 - fx.cellDoor); void t;
  return <Prims o={o.out} />;
};

// =====================================================================================================================
// the city wall + gate
// =====================================================================================================================
export const Gate: React.FC<{t: number; fx: Fx}> = ({t, fx}) => {
  const o = useMemo(() => {
    const b = new Bk(); b.base = new THREE.Matrix4().makeTranslation(GX, 0, GZ);
    const WH = 7.5, half = GATE_W / 2;
    // ground: cobbled plaza inside (z > 0), dirt road + grass outside (z < 0)
    b.box('cobble', '#ffffff', [0, -0.05, 14], [70, 0.1, 28], undefined, [2, 2]);
    b.box('grass', '#7fae54', [0, -0.06, -60], [400, 0.1, 120]);
    b.box('road', '#c9a06a', [0, -0.03, -40], [4.2, 0.06, 80]);
    // wall left/right of the opening + crenellations
    for (const sx of [-1, 1]) { const x0 = half, x1 = 60, cx = sx * (x0 + x1) / 2; b.box('wall', '#ffffff', [cx, WH / 2, 0], [x1 - x0, WH, 2.2], undefined, [2, 2]);
      for (let x = x0 + 0.6; x < x1; x += 1.4) b.box('wall', '#ffffff', [sx * x, WH + 0.45, -0.75], [0.8, 0.9, 0.7], undefined, [2, 2]); }
    b.box('wall', '#ffffff', [0, WH - (WH - GATE_H) / 2, 0], [GATE_W + 0.4, WH - GATE_H, 2.2], undefined, [2, 2]);
    b.add('wall', G.cyl, '#ffffff', [0, GATE_H, 0], [half, 2.2, half * 0.55], [Math.PI / 2, 0, 0], [2, 2]);
    // towers either side of the gate
    for (const sx of [-1, 1]) { const x = sx * (half + 3.0); b.add('wall', G.cyl, '#ffffff', [x, 6, 0.4], [2.6, 12, 2.6], undefined, [2, 2]);
      b.add('roof', G.cone, '#b8283a', [x, 13.9, 0.4], [3.1, 3.8, 3.1]); b.add('trim', G.cyl, '#6a5a4a', [x, 12.1, 0.4], [2.85, 0.4, 2.85]);
      for (const y of [4, 8]) b.box('dark', '#2a2430', [x, y, 0.4 + 2.62], [0.45, 0.9, 0.06]);
      b.tube('iron', '#3a3a44', [x, 15.6, 0.4], [x, 17.4, 0.4], 0.04); }
    // gate arch trim + torches
    b.box('trim', '#6a5a4a', [0, GATE_H + 0.15, 1.12], [GATE_W + 0.6, 0.3, 0.1]);
    for (const sx of [-1, 1]) { b.box('trim', '#6a5a4a', [sx * (half + 0.15), GATE_H / 2, 1.12], [0.3, GATE_H, 0.1]); b.box('iron', '#3a3a44', [sx * (half + 0.8), 2.6, 1.25], [0.1, 0.5, 0.2]); }
    // houses inside (plaza edges) for depth
    const r = R(5), HC = ['#e9b0a0', '#efe0c0', '#a8d0b8', '#f2d27a', '#c99a5a', '#9fc2d8'];
    for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) { const x = sx * (9 + i * 6), hh = 5 + r() * 4, col = HC[(i + (sx > 0 ? 2 : 0)) % HC.length];
      b.box('house', col, [x, hh / 2, 10 + r() * 2], [5.4, hh, 5]); b.add('roof', G.cone, '#a8443a', [x, hh + 1.2, 10.5], [4.2, 2.4, 4.2], [0, Math.PI / 4, 0]);
      for (let k = 0; k < 2; k++) b.box('dark', '#3a4a6a', [x - 1.2 + k * 2.4, hh * 0.62, 7.45 + 0.02], [0.9, 1.1, 0.05]); b.box('dark', '#5a3a2a', [x, 1.0, 7.47], [1.0, 2.0, 0.05]); }
    // outside: trees + far hills
    for (let i = 0; i < 70; i++) { const x = (r() - 0.5) * 120, z = -8 - r() * 70; if (Math.abs(x) < 4) continue; const s = 0.8 + r() * 1.4;
      b.add('trunk', G.cyl10, '#6a4a2a', [x, 0.9 * s, z], [0.18 * s, 1.8 * s, 0.18 * s]); b.add('leaf', G.sph, ['#4f8f3a', '#6aa84a', '#3f7a3a'][i % 3], [x, 2.6 * s, z], [1.3 * s, 1.5 * s, 1.3 * s]); }
    for (let i = 0; i < 9; i++) b.add('hill', G.sph, i % 2 ? '#8ab866' : '#7aa85a', [-140 + i * 36, -14, -110 - (i % 3) * 20], [34, 30, 20]);
    const M: Record<string, THREE.Material> = {col: lookToon({vertexColors: true}), cobble: lookToon({map: stoneTexC('#a09888'), vertexColors: true}), wall: lookToon({map: drawBrick('#b8a888', '#8a8070'), vertexColors: true}),
      grass: lookToon({vertexColors: true}), road: lookToon({vertexColors: true}), roof: lookToon({vertexColors: true}, 0.3), trim: lookToon({vertexColors: true}), iron: lookToon({vertexColors: true}, 0.9),
      dark: lookToon({vertexColors: true}), house: lookToon({vertexColors: true}), trunk: lookToon({vertexColors: true}), leaf: lookToon({vertexColors: true}), hill: lookToon({vertexColors: true})};
    const out: THREE.Object3D[] = b.meshes(M, ['grass', 'cobble', 'road', 'hill'], []);
    // banners
    const bm = lookToon({map: bannerTex(), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide});
    for (const sx of [-1, 1]) { const m = new THREE.Mesh(G.plane, bm); m.scale.set(1.5, 3.2, 1); m.position.set(GX + sx * (half + 3.0), 8.6, GZ + 0.4 + 2.66); out.push(m); }
    // torch flames
    const fm = glowMat(3.2, 1.8, 0.6), flames: THREE.Mesh[] = [];
    for (const sx of [-1, 1]) { const f = new THREE.Mesh(G.sph, fm); f.scale.set(0.13, 0.22, 0.13); f.position.set(GX + sx * (half + 0.8), 3.0, GZ + 1.3); flames.push(f); out.push(f);
      const l = new THREE.PointLight('#ffa850', 6, 8, 1.6); l.position.set(GX + sx * (half + 0.8), 3.1, GZ + 1.8); out.push(l); }
    // sky
    const sky = new THREE.Mesh(new THREE.CylinderGeometry(300, 300, 240, 48, 1, true), new THREE.MeshBasicMaterial({map: skyTex(), side: THREE.BackSide, fog: false})); sky.position.set(GX, 90, GZ); sky.frustumCulled = false; out.push(sky);
    // gate leaves (hinged at the opening sides; open = swung inward toward the town, +z)
    const lm = lookToon({map: drawWood('#6a4028', {planks: 5, vertical: true, seed: 4}), color: '#b8a898'}, 0.3), iron = lookToon({color: '#3a3a44'}, 0.9);
    const leaf = (s: number) => { const g = new THREE.Group(), d = new THREE.Mesh(G.box, lm); d.scale.set(half, GATE_H, 0.22); d.position.set(-s * half / 2, GATE_H / 2, 0); d.castShadow = true; g.add(d);
      for (const y of [1.0, 2.6, 4.2]) { const st = new THREE.Mesh(G.box, iron); st.scale.set(half, 0.16, 0.26); st.position.set(-s * half / 2, y, 0); g.add(st); }
      g.position.set(GX + s * half, 0, GZ + 0.2); out.push(g); return g; };
    return {out, L: leaf(-1), Rr: leaf(1), flames};
  }, []);
  const open = 1 - fx.gate; o.L.rotation.y = -1.3 * open; o.Rr.rotation.y = 1.3 * open;
  o.flames.forEach((f, i) => f.scale.set(0.13, 0.22 + 0.05 * Math.sin(t * 17 + i * 3), 0.13));
  return <Prims o={o.out} />;
};

// =====================================================================================================================
// effects
// =====================================================================================================================
const stoneGeo = (() => { const g = new THREE.DodecahedronGeometry(1, 0); const p = g.attributes.position as THREE.BufferAttribute, r = R(3);
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * (0.85 + r() * 0.25), p.getY(i) * (0.75 + r() * 0.2), p.getZ(i) * (0.85 + r() * 0.25)); g.computeVertexNormals(); return g; })();
/** where the LED display sits on a person (world) */
export function dispPos(c: PersonP, f: number, cam: THREE.Vector3, vel?: THREE.Vector3 | null) {
  const q = charPts(c, f, cam, vel), S = LOOKS[c.who].scale ?? 1, r = q.cheekR.clone().sub(q.cheekL).setY(0).normalize();
  void S; void r; return q.hips.clone().lerp(q.shoulders, 0.72);
}
export const Effects: React.FC<{f: number; fx: Fx; people: PersonP[]; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]}> = ({f, fx, people, cam, vel}) => {
  const o = useMemo(() => {
    const grp = new THREE.Group(), stoneM = lookToon({color: '#6f6a78'}, 0.2), featherM = new THREE.MeshBasicMaterial({map: featherTex(), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide});
    const stones = Array.from({length: 10}, () => { const m = new THREE.Mesh(stoneGeo, stoneM); m.castShadow = true; m.visible = false; grp.add(m); return m; });
    const glows = Array.from({length: 10}, () => { const m = new THREE.Mesh(G.plane, addMat('#9fd8ff', 0.8)); (m.material as THREE.MeshBasicMaterial).color.setRGB(1.2, 1.7, 2.4); m.visible = false; grp.add(m); return m; });
    const stars = Array.from({length: 40}, () => { const m = new THREE.Mesh(G.plane, addMat('#ffffff', 0.9)); m.visible = false; grp.add(m); return m; });
    const feather = new THREE.Mesh(G.plane, featherM); feather.visible = false; grp.add(feather);
    const dustM = lookToon({color: '#e8dcc4', transparent: true, opacity: 0.9}), dust = Array.from({length: 16}, () => { const m = new THREE.Mesh(G.sph, dustM.clone()); m.visible = false; grp.add(m); return m; });
    const crack = new THREE.Mesh(G.plane, new THREE.MeshBasicMaterial({map: crackTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4})); crack.rotation.x = -Math.PI / 2; crack.visible = false; grp.add(crack);
    const fire = new THREE.MeshBasicMaterial({color: new THREE.Color(2.6, 1.5, 0.5), transparent: true}), smoke = lookToon({color: '#5a5460', transparent: true});
    const blast = Array.from({length: 18}, (_, i) => { const m = new THREE.Mesh(G.sph, (i < 12 ? fire : smoke).clone()); m.visible = false; grp.add(m); return m; });
    const bolts = Array.from({length: 6}, () => { const m = new THREE.Mesh(G.plane, addMat('#cfe8ff', 1.0, boltTex())); m.visible = false; grp.add(m); return m; });
    const zap = new THREE.PointLight('#8ac8ff', 0, 3, 1.5); grp.add(zap);
    const gn = 260, gp = new Float32Array(gn * 3), gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(gp, 3));
    const gold = new THREE.Points(gg, new THREE.PointsMaterial({size: 0.07, map: softTex, color: '#ffd46a', transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending})); gold.frustumCulled = false; grp.add(gold);
    return {grp, stones, glows, stars, feather, dust, crack, blast, bolts, zap, gold, gp};
  }, []);
  const t = f / 30, face = (m: THREE.Object3D) => m.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(cam, m.position, new THREE.Vector3(0, 1, 0)));
  // stones + glow + sparkles
  let si = 0, gi = 0, ki = 0; o.feather.visible = false;
  o.stones.forEach((m) => (m.visible = false)); o.glows.forEach((m) => (m.visible = false)); o.stars.forEach((m) => (m.visible = false));
  for (const s of fx.stones) {
    if (s.kind === 'feather') { const m = o.feather; m.visible = true; m.position.set(...s.p); m.scale.set(0.12, 0.36, 1); face(m); m.rotateZ(s.spin); continue; }
    const m = o.stones[si++]; if (!m) continue; m.visible = true; m.position.set(...s.p); m.scale.setScalar(s.s); m.rotation.set(s.spin * 0.7, s.spin, s.spin * 0.4);
    if (s.glow > 0.02) { const g = o.glows[gi++]; g.visible = true; g.position.set(s.p[0], s.p[1], s.p[2]); g.scale.setScalar(s.s * 7); face(g); g.translateZ(-s.s * 1.2); (g.material as THREE.MeshBasicMaterial).opacity = 1.0 * s.glow;
      for (let k = 0; k < 4; k++) { const st = o.stars[ki++]; if (!st) break; const a = t * 1.7 + k * 1.57, rr = s.s * (1.6 + 0.4 * Math.sin(t * 5 + k)); st.visible = true;
        st.position.set(s.p[0] + Math.cos(a) * rr, s.p[1] + Math.sin(a * 1.3) * rr * 0.8, s.p[2]); st.scale.setScalar(s.s * (0.5 + 0.4 * Math.sin(t * 9 + k * 2)) * s.glow); face(st); (st.material as THREE.MeshBasicMaterial).opacity = 0.9 * s.glow; } }
  }
  // dust puffs
  o.dust.forEach((m) => (m.visible = false)); let di = 0;
  for (const d of fx.dust) for (let k = 0; k < 8; k++) { const m = o.dust[di++]; if (!m) break; const a = k * 0.785 + 0.3, u = d.k, rr = d.s * (0.25 + 0.9 * Math.sqrt(u));
    m.visible = true; m.position.set(d.p[0] + Math.cos(a) * rr, d.p[1] + 0.06 * d.s + 0.2 * u * d.s * (k % 2), d.p[2] + Math.sin(a) * rr * 0.6); m.scale.setScalar(d.s * (0.08 + 0.12 * u) * (0.8 + 0.4 * (k % 3) / 2));
    (m.material as THREE.MeshToonMaterial).opacity = 0.55 * (1 - u * u); }
  // crack
  o.crack.visible = !!fx.crack; if (fx.crack) { o.crack.position.set(...fx.crack.p); o.crack.scale.setScalar(0.4 + 2.4 * sm(fx.crack.k)); }
  // explosion
  o.blast.forEach((m, i) => { const b = fx.blast; m.visible = !!b && b.k < 1; if (!b) return; const a = i * 2.39, el = (i % 5) * 0.35 - 0.3, u = b.k, rr = (0.3 + 1.4 * Math.sqrt(u)) * (i < 12 ? 0.55 : 1.1);
    m.position.set(b.p[0] + Math.cos(a) * Math.cos(el) * rr, b.p[1] + Math.sin(el) * rr + 0.5 * u, b.p[2] + Math.sin(a) * Math.cos(el) * rr * 0.6);
    m.scale.setScalar((i < 12 ? 0.3 : 0.26) * (0.4 + 1.1 * Math.sqrt(u)) * (1 - 0.4 * u)); (m.material as THREE.Material & {opacity: number}).opacity = i < 12 ? cl(1.5 - 1.8 * u) : cl(0.9 - u); });
  // sparks around the LED display
  o.bolts.forEach((m) => (m.visible = false)); o.zap.intensity = 0;
  if (fx.sparks) { const i = people.findIndex((p) => p.who === fx.sparks!.who);
    if (i >= 0) { const c = dispPos(people[i], f, cam, vel[i]), k = fx.sparks.k, n = Math.round(2 + 4 * k);
      for (let j = 0; j < n; j++) { if (hz(f * 7 + j) > 0.75) continue; const m = o.bolts[j]; m.visible = true; m.position.copy(c).add(new THREE.Vector3((hz(f + j) - 0.5) * 0.12, (hz(f * 3 + j) - 0.5) * 0.08, 0.03));
        face(m); m.rotateZ(hz(f * 5 + j) * 6.28); m.scale.set(0.1 + 0.08 * hz(f + j * 9), 0.03, 1); m.translateZ(0.06); }
      o.zap.position.copy(c).add(new THREE.Vector3(0, 0, 0.3)); o.zap.intensity = 3 * k * (hz(f) > 0.4 ? 1 : 0.3); } }
  // gold dust swirling round Léo (the paradox frees him)
  o.gold.visible = fx.gold > 0.01; if (o.gold.visible) { const i = people.findIndex((p) => p.who === 'leo'), c = i >= 0 ? people[i].p : [CX, 0, 0];
    for (let k = 0; k < o.gp.length / 3; k++) { const a = k * 2.399 + t * (0.6 + (k % 5) * 0.15), rr = 0.5 + (k % 13) * 0.18 + 0.4 * Math.sin(t + k), y = ((k * 0.137 + t * (0.25 + (k % 3) * 0.1)) % 3.2);
      o.gp.set([c[0] + Math.cos(a) * rr, y, c[2] + Math.sin(a) * rr * 0.8], k * 3); }
    (o.gold.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true; (o.gold.material as THREE.PointsMaterial).opacity = fx.gold; }
  return <primitive object={o.grp} />;
};
export type {Tod};
