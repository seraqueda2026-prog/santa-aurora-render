// 3D building kit of the sets: toon materials, procedural geometry and the small mesh components used by kit.tsx and
// set.tsx. Everything is deterministic and cached.
import React from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookToon} from '../../engine/look/look';
import {NOINK} from '../../engine/look/ink';

export type V = [number, number, number];
export const h = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sm = (t: number) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
/** smooth 3D value noise 0..1 */
export function noise(x: number, y: number, z = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = sm(x - xi), yf = sm(y - yi), zf = sm(z - zi);
  const n = (a: number, b: number, c: number) => h(a * 15.7 + b * 57.3 + c * 113.9);
  return lerp(lerp(lerp(n(xi, yi, zi), n(xi + 1, yi, zi), xf), lerp(n(xi, yi + 1, zi), n(xi + 1, yi + 1, zi), xf), yf),
    lerp(lerp(n(xi, yi, zi + 1), n(xi + 1, yi, zi + 1), xf), lerp(n(xi, yi + 1, zi + 1), n(xi + 1, yi + 1, zi + 1), xf), yf), zf);
}

// ---------- materials ----------
const mats = new Map<string, THREE.Material>();
export const mat = (c: string, gloss = 0, side?: THREE.Side) => { const k = `t${c}|${gloss}|${side}`; let m = mats.get(k); if (!m) { m = lookToon({color: c, ...(side !== undefined ? {side} : {})}, gloss); mats.set(k, m); } return m; };
export const vmat = (key = 'v', side: THREE.Side = THREE.FrontSide) => { let m = mats.get(key + side); if (!m) { m = lookToon({vertexColors: true, color: '#ffffff', side}); mats.set(key + side, m); } return m; };
export const tmat = (t: THREE.Texture, rx = 1, ry = 1, cut = false) => { const k = `tex${t.uuid}|${rx}|${ry}|${cut}`; let m = mats.get(k); if (!m) { const u = t.clone(); u.wrapS = u.wrapT = THREE.RepeatWrapping; u.repeat.set(rx, ry); u.needsUpdate = true;
  m = lookToon({map: u, ...(cut ? {alphaTest: 0.5, side: THREE.DoubleSide} : {})}); mats.set(k, m); } return m; };
/** unlit: lights, eyes, signs that glow (bright colours bloom) */
export const lit = (c: string) => { const k = 'lit' + c; let m = mats.get(k); if (!m) { m = new THREE.MeshBasicMaterial({color: c}); mats.set(k, m); } return m; };
/** translucent / additive (glows, rays, jelly bells). Always on the NOINK layer. */
export const soft = (c: string, o: number, add = true, map?: THREE.Texture, side: THREE.Side = THREE.DoubleSide) => { const q = Math.round(o * 25) / 25, k = `s${c}|${q}|${add}|${map?.uuid}|${side}`; let m = mats.get(k);
  if (!m) { m = new THREE.MeshBasicMaterial({color: c, map: map ?? null, transparent: true, opacity: q, depthWrite: false, side, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending}); mats.set(k, m); } return m; };

// ---------- base geometry ----------
export const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 20), SPH = new THREE.SphereGeometry(0.5, 24, 18), PL = new THREE.PlaneGeometry(1, 1),
  CONE = new THREE.ConeGeometry(0.5, 1, 18), TORUS = new THREE.TorusGeometry(0.5, 0.06, 10, 40), HEMI = new THREE.SphereGeometry(0.5, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), TAPER = new THREE.CylinderGeometry(0.34, 0.5, 1, 16);
type M = {p?: V; s?: V | number; r?: V; c?: string; m?: THREE.Material; g?: THREE.BufferGeometry; sh?: boolean; children?: React.ReactNode};
// remaining plain boxes get softly rounded edges (cached per size), like the modelled pieces
const rounded = new Map<string, THREE.BufferGeometry>();
const softBox = (s: V) => { const k = s.join(); let g = rounded.get(k); if (!g) { g = new RoundedBoxGeometry(s[0], s[1], s[2], 3, Math.min(0.022, Math.min(...s) * 0.4)); rounded.set(k, g); } return g; };
export const B: React.FC<M> = ({p = [0, 0, 0], s = 1, r, c = '#ffffff', m, g, sh = true, children}) => {
  const round = !g && Array.isArray(s) && Math.min(...s) >= 0.03 && Math.max(...s) < 8;
  return <mesh geometry={round ? softBox(s as V) : g ?? BOX} material={m ?? mat(c)} position={p} scale={round ? 1 : s} rotation={r} castShadow={sh} receiveShadow={sh}>{children}</mesh>;
};
export const Cy: React.FC<M> = (q) => <B {...q} g={CYL} />;
export const Sp: React.FC<M> = (q) => <B {...q} g={SPH} />;
export const Co: React.FC<M> = (q) => <B {...q} g={CONE} />;
/** flat painted card / glow sprite: never outlined, never shadowed */
export const Flat: React.FC<{p: V; w: number; h: number; m: THREE.Material; rz?: number; ry?: number; rx?: number; order?: number}> = ({p, w, h: hh, m, rz = 0, ry = 0, rx = 0, order}) =>
  <mesh geometry={PL} material={m} position={p} scale={[w, hh, 1]} rotation={[rx, ry, rz]} layers={NOINK} renderOrder={order} />;

// ---------- procedural ----------
const cache = new Map<string, THREE.BufferGeometry>();
export const cached = (k: string, make: () => THREE.BufferGeometry) => { let g = cache.get(k); if (!g) { g = make(); cache.set(k, g); } return g; };
const col = new THREE.Color();
/** paint vertex colours from a function of the vertex position + normal */
export function paintGeo(g: THREE.BufferGeometry, f: (x: number, y: number, z: number, ny: number) => THREE.ColorRepresentation) {
  const p = g.attributes.position as THREE.BufferAttribute, n = g.attributes.normal as THREE.BufferAttribute, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { col.set(f(p.getX(i), p.getY(i), p.getZ(i), n ? n.getY(i) : 1)); c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}
const mix = (a: string, b: string, t: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, t))).getHexString();
export {mix};

/** tube along points with a taper (r0 at the start, r1 at the end), round tip */
export function tubeGeo(pts: V[], r0: number, r1: number, seg = 32, rad = 10) {
  const curve = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), g = new THREE.TubeGeometry(curve, seg, 1, rad, false);
  const p = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) { curve.getPointAt(i / seg, c); const r = r0 + (r1 - r0) * (i / seg);
    for (let j = 0; j <= rad; j++) { const k = i * (rad + 1) + j; v.fromBufferAttribute(p, k).sub(c).multiplyScalar(r).add(c); p.setXYZ(k, v.x, v.y, v.z); } }
  g.deleteAttribute('uv'); const tip = new THREE.SphereGeometry(r1, 10, 8); tip.deleteAttribute('uv'); const end = pts[pts.length - 1]; tip.translate(...end);
  const out = mergeGeometries([g, tip])!; g.dispose(); tip.dispose(); out.computeVertexNormals(); return out;
}
const at = (g: THREE.BufferGeometry, x: number, y: number, z: number, sx = 1, sy = sx, sz = sx) => { g.scale(sx, sy, sz); g.translate(x, y, z); g.deleteAttribute('uv'); return g; };
const merge = (l: THREE.BufferGeometry[]) => { const o = mergeGeometries(l.map((g) => { if (g.attributes.uv) g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; }))!; l.forEach((g) => g.dispose()); return o; };
export {merge};
