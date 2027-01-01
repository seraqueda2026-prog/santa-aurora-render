// 3D building kit of the underwater sets: toon materials, procedural geometry (seabed, rocks, coral, weed, tubes, lathes)
// and the small mesh components used by scenery.tsx and creatures.tsx. Everything is deterministic and cached.
import React from 'react';
import * as THREE from 'three';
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
export const B: React.FC<M> = ({p = [0, 0, 0], s = 1, r, c = '#ffffff', m, g = BOX, sh = true, children}) => <mesh geometry={g} material={m ?? mat(c)} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow={sh}>{children}</mesh>;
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

/** boulder: noisy icosphere with a lighter, mossy top (unit size, sits on y = 0) */
export const rockGeo = (seed: number, base: string, top: string) => cached(`rock${seed}${base}${top}`, () => {
  const g0 = new THREE.IcosahedronGeometry(0.5, 12); g0.deleteAttribute('uv');
  const p = g0.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const d = v.clone().normalize();
    const n = noise(d.x * 2.1 + seed, d.y * 2.1, d.z * 2.1) * 0.55 + noise(d.x * 5 + seed, d.y * 5, d.z * 5) * 0.2, ledge = Math.abs(noise(d.x * 3, d.y * 9 + seed, d.z * 3) - 0.5) * 0.18;
    v.multiplyScalar(0.62 + n * 0.85 + ledge); v.y = Math.max(v.y, -0.18) + 0.18; p.setXYZ(i, v.x, v.y, v.z); }
  g0.computeVertexNormals();
  return paintGeo(g0, (x, y, z, ny) => { const moss = sm((ny - 0.45) * 3) * sm((noise(x * 6 + seed, y * 6, z * 6) - 0.35) * 4); const strata = (noise(y * 14, seed, 0) - 0.5) * 0.5;
    return mix(mix(base, '#000000', 0.18 - y * 0.25 - strata * 0.35), top, moss); });
});
export const Rock: React.FC<{seed: number; p: V; s: V | number; c: string; top: string; r?: number}> = ({seed, p, s, c, top, r = 0}) => <mesh geometry={rockGeo(seed % 7, c, top)} material={vmat()} position={p} scale={s} rotation={[0, r + seed, 0]} castShadow receiveShadow />;

export type Bed = {key: string; low: string; high: string; dark: string; relief?: number; drop?: number; flat?: number};
/** the seabed: sand ripples where the cast is, dunes and rocky relief towards the back and sides. drop = cliff for x > drop */
export const bedGeo = (b: Bed) => cached('bed' + b.key, () => {
  const g = new THREE.PlaneGeometry(44, 30, 300, 200); g.rotateX(-Math.PI / 2); g.translate(0, 0, -8);
  const p = g.attributes.position as THREE.BufferAttribute, rel = b.relief ?? 1;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i);
    const out = Math.max(sm((Math.abs(x) - 3.4) / 4), sm((-z - 3.2) / 4));
    let y = Math.sin((x + noise(x * 0.5, z * 0.5) * 1.6) * 9 + z * 2.2) * 0.012 * (b.flat ?? 1) + (noise(x * 1.7, z * 1.7) - 0.5) * 0.035 * (b.flat ?? 1) - 0.012;
    y += out * rel * (noise(x * 0.33 + 3, z * 0.33) * 1.7 + noise(x * 0.9, z * 0.9) * 0.55 - 0.45);
    if (b.drop !== undefined) { const d = sm((x - b.drop - (noise(z * 1.3, 2) - 0.5) * 0.5) / 0.35); y = y * (1 - d) - d * 5; }
    p.setY(i, y); }
  g.computeVertexNormals();
  return paintGeo(g, (x, y, z, ny) => { const n = noise(x * 0.8, z * 0.8), m = noise(x * 3.1, z * 3.1);
    let c = mix(b.low, b.high, sm(n * 1.6 - 0.3) + y * 0.4); c = mix(c, b.dark, sm((m - 0.62) * 5) * 0.55 + sm((0.85 - ny) * 3) * 0.8); if (y < -1) c = mix(c, '#000008', sm((-y - 1) / 2)); return c; });
});
export const Seabed: React.FC<{b: Bed}> = ({b}) => <mesh geometry={bedGeo(b)} material={vmat()} receiveShadow />;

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

const CORAL = ['#ff5f86', '#ff9433', '#a862e8', '#ffcc2a', '#25c4a8', '#f4524a'];
/** five coral families, unit height ~1, sitting on y = 0 */
export const coralGeo = (v: number) => cached('coral' + v, () => {
  const c = CORAL[v % 6], kind = v % 5, parts: THREE.BufferGeometry[] = []; let seed = v * 7 + 1; const r = () => h(seed++);
  if (kind === 0) { // branching staghorn
    const br = (q: V, dx: number, dz: number, len: number, rad: number, depth: number) => { const e: V = [q[0] + dx * len, q[1] + len * (0.85 + r() * 0.2), q[2] + dz * len];
      parts.push(tubeGeo([q, [(q[0] + e[0]) / 2 + dx * 0.04, (q[1] + e[1]) / 2, (q[2] + e[2]) / 2], e], rad, rad * 0.7, 6, 8));
      if (depth > 0) for (const s of [-1, 1]) br(e, dx + s * (0.4 + r() * 0.3), dz + (r() - 0.5) * 0.8, len * 0.72, rad * 0.68, depth - 1); };
    br([0, 0, 0], 0, 0, 0.34, 0.085, 3);
  } else if (kind === 1) { // brain coral
    for (const [x, z, s] of [[0, 0, 0.72], [-0.34, 0.12, 0.4], [0.36, 0.08, 0.46]]) { const g = new THREE.SphereGeometry(0.5, 64, 40); const p = g.attributes.position as THREE.BufferAttribute, q = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) { q.fromBufferAttribute(p, i); const w = Math.abs(Math.sin(noise(q.x * 5 + v, q.y * 5, q.z * 5) * 26)); q.multiplyScalar(0.93 + w * 0.09); p.setXYZ(i, q.x, q.y, q.z); }
      g.computeVertexNormals(); parts.push(at(g, x, s * 0.22, z, s, s * 0.78, s)); }
  } else if (kind === 2) { // tube sponges
    for (let i = 0; i < 7; i++) { const a = i * 2.4, d = i ? 0.1 + r() * 0.22 : 0, hh = 0.35 + r() * 0.62, x = Math.cos(a) * d, z = Math.sin(a) * d, rr = 0.055 + r() * 0.045;
      const g = new THREE.LatheGeometry([new THREE.Vector2(rr * 0.8, 0), new THREE.Vector2(rr, hh * 0.5), new THREE.Vector2(rr * 1.05, hh), new THREE.Vector2(rr * 1.35, hh + 0.03), new THREE.Vector2(rr * 0.95, hh + 0.045), new THREE.Vector2(rr * 0.6, hh - 0.04), new THREE.Vector2(rr * 0.45, hh * 0.6)], 16);
      g.computeVertexNormals(); parts.push(at(g, x, 0, z)); }
  } else if (kind === 3) { // sea fan
    parts.push(at(new THREE.CylinderGeometry(0.035, 0.07, 0.2, 10), 0, 0.1, 0));
    for (let i = -6; i <= 6; i++) { const a = i * 0.17, len = 0.62 + r() * 0.22, mid: V = [Math.sin(a) * len * 0.55 + (r() - 0.5) * 0.06, 0.15 + Math.cos(a) * len * 0.55, 0], e: V = [Math.sin(a) * len, 0.15 + Math.cos(a) * len, 0];
      parts.push(tubeGeo([[0, 0.15, 0], mid, e], 0.03, 0.016, 8, 6));
      for (let k = 2; k < 5; k++) { const t = k / 5, x = Math.sin(a) * len * t, y = 0.15 + Math.cos(a) * len * t; parts.push(tubeGeo([[x, y, 0], [x + 0.09 * Math.cos(a + 0.9), y + 0.09, 0]], 0.014, 0.01, 2, 5)); } }
  } else { // plate coral
    for (let i = 0; i < 4; i++) { const y = 0.08 + i * 0.16, rr = 0.46 - i * 0.07, x = (r() - 0.5) * 0.24;
      parts.push(at(new THREE.CylinderGeometry(0.05, 0.07, 0.17, 10), x * 0.5, y - 0.05, 0));
      const g = new THREE.CylinderGeometry(rr, rr * 0.55, 0.06, 28, 1); const p = g.attributes.position as THREE.BufferAttribute;
      for (let k = 0; k < p.count; k++) { const a = Math.atan2(p.getZ(k), p.getX(k)), w = 1 + Math.sin(a * 7 + i) * 0.08; p.setX(k, p.getX(k) * w); p.setZ(k, p.getZ(k) * w); p.setY(k, p.getY(k) + Math.sin(a * 5) * 0.018 * (Math.hypot(p.getX(k), p.getZ(k)) / rr)); }
      g.computeVertexNormals(); parts.push(at(g, x, y + 0.04, (r() - 0.5) * 0.1)); }
  }
  const g = merge(parts); return paintGeo(g, (x, y, z) => mix(mix(c, '#3a1048', 0.35 - y * 0.6), '#fff2d8', sm((y - 0.5) * 1.6) * 0.5 + sm((noise(x * 22, y * 22, z * 22) - 0.72) * 6) * 0.5));
});
export const Coral: React.FC<{v: number; p: V; s?: number; r?: number}> = ({v, p, s = 1, r = 0}) => <mesh geometry={coralGeo(v % 30)} material={vmat('coral', THREE.DoubleSide)} position={p} scale={s} rotation={[0, r + v * 1.7, 0]} castShadow receiveShadow />;

/** sea weed: 3 leafy ribbons; 12 cached sway phases */
export const weedGeo = (ph: number, c: string) => cached(`weed${ph}${c}`, () => {
  const t = ph / 12 * Math.PI * 2, parts: THREE.BufferGeometry[] = [];
  for (const [x0, z0, top, off] of [[-0.12, 0, 1.4, 0], [0.1, 0.06, 1.1, 2.1], [0.02, -0.08, 0.8, 4.2]]) {
    const pts: V[] = []; for (let i = 0; i <= 6; i++) { const u = i / 6; pts.push([x0 + Math.sin(u * 5 + off + t) * 0.11 * u, u * top, z0 + Math.cos(u * 4 + off + t) * 0.05 * u]); }
    parts.push(tubeGeo(pts, 0.03, 0.012, 18, 6));
    for (let i = 1; i < 6; i++) { const q = pts[i], s = i % 2 ? 1 : -1, leaf = new THREE.SphereGeometry(0.5, 10, 8); leaf.scale(0.2, 0.065, 0.025); leaf.rotateZ(s * 0.65); leaf.translate(q[0] + s * 0.085, q[1] + 0.03, q[2]); leaf.deleteAttribute('uv'); parts.push(leaf); }
  }
  const g = merge(parts); return paintGeo(g, (x, y) => mix(mix(c, '#06281c', 0.5 - y * 0.6), '#c8f080', sm(y - 0.7) * 0.5));
});
export const Weed: React.FC<{f: number; p: V; s?: number; c?: string; ph?: number}> = ({f, p, s = 1, c = '#36a862', ph = 0}) => <mesh geometry={weedGeo((Math.floor(f / 5 + ph * 2) % 12 + 12) % 12, c)} material={vmat('weed', THREE.DoubleSide)} position={p} scale={s} castShadow />;

const anemGeo = (ph: number, c: string) => cached(`anem${ph}${c}`, () => {
  const t = ph / 10 * Math.PI * 2, parts: THREE.BufferGeometry[] = [at(new THREE.CylinderGeometry(0.16, 0.2, 0.2, 18), 0, 0.1, 0)];
  for (let i = 0; i < 34; i++) { const a = i * 2.399, d = 0.03 + 0.12 * Math.sqrt(i / 34), x = Math.cos(a) * d, z = Math.sin(a) * d, sw = Math.sin(t + i * 0.7) * 0.06;
    parts.push(tubeGeo([[x, 0.18, z], [x * 2 + sw * 0.4, 0.34, z * 2], [x * 2.6 + sw, 0.45 - d * 0.6, z * 2.6]], 0.024, 0.017, 8, 6)); }
  const g = merge(parts); return paintGeo(g, (x, y) => (y < 0.2 ? '#8a3a78' : mix(c, '#fff6e8', (y - 0.28) * 3.4)));
});
export const Anem: React.FC<{f: number; p: V; s?: number; c?: string}> = ({f, p, s = 1, c = '#ff6aa8'}) => <mesh geometry={anemGeo((Math.floor(f / 5) % 10 + 10) % 10, c)} material={vmat()} position={p} scale={s} castShadow receiveShadow />;

/** pebbles, shells and starfish scattered on the bed */
const litterGeo = (seed: number, tone: string) => cached(`litter${seed}${tone}`, () => {
  let n = seed * 13; const r = () => h(n++); const parts: THREE.BufferGeometry[] = [], cols: string[] = [];
  const add = (g: THREE.BufferGeometry, c: string) => { g.deleteAttribute('uv'); const q = g.index ? g.toNonIndexed() : g; q.computeVertexNormals(); parts.push(paintGeo(q, () => c)); };
  for (let i = 0; i < 130; i++) { const s = 0.015 + r() * r() * 0.08, g = new THREE.IcosahedronGeometry(s, 1); g.scale(1, 0.55, 0.9); g.rotateY(r() * 6); g.translate((r() - 0.5) * 12, s * 0.15, 1.6 - r() * 6.5); add(g, mix(tone, i % 3 ? '#000000' : '#ffffff', r() * 0.3)); }
  for (let i = 0; i < 8; i++) { const x = (r() - 0.5) * 9, z = 1.4 - r() * 4.5, rot = r() * 6; if (i % 2) { const g = new THREE.SphereGeometry(0.085, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2); const p = g.attributes.position as THREE.BufferAttribute; for (let k = 0; k < p.count; k++) { const a = Math.atan2(p.getZ(k), p.getX(k)), w = 1 + Math.abs(Math.sin(a * 7)) * 0.14; p.setX(k, p.getX(k) * w); p.setZ(k, p.getZ(k) * w); } g.scale(1, 0.5, 1); g.translate(x, 0.005, z); add(g, i % 4 === 1 ? '#f4b8a0' : '#f0e0c8'); }
    else for (let k = 0; k < 5; k++) { const a = rot + k * 1.2566, g = new THREE.ConeGeometry(0.04, 0.15, 8); g.rotateZ(-Math.PI / 2); g.translate(0.075, 0, 0); g.rotateY(a); g.scale(1, 0.6, 1); g.translate(x, 0.02, z); add(g, i % 4 ? '#ff7a3a' : '#ff5a70'); } }
  return merge(parts);
});
export const Litter: React.FC<{seed: number; tone: string}> = ({seed, tone}) => <mesh geometry={litterGeo(seed, tone)} material={vmat()} receiveShadow />;
