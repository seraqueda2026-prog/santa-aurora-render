// 3D scenery pieces: water dome, light rays, motes, distant reef, houses, clocks, ship, ship hold, chest, beach.
import React from 'react';
import * as THREE from 'three';
import {B, Cy, Sp, Co, Flat, Rock, Coral, Weed, HEMI, TORUS, CYL, BOX, mat, tmat, lit, soft, vmat, cached, merge, paintGeo, tubeGeo, mix, noise, h, type V} from './geo';
import {ZONES} from '../../engine/look/look';
import {NOINK} from '../../engine/look/ink';
import * as A from './art';

// ---------- water ----------
const domeMat = new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.BackSide, fog: false});
export const Dome: React.FC<{zone: string}> = ({zone}) => {
  const Z = ZONES[zone];
  const g = cached('dome' + zone, () => { const s = new THREE.SphereGeometry(60, 48, 96); return paintGeo(s, (x, y) => { const t = y / 60; if (t < -0.08) return mix(Z.fog, Z.bot, Math.min(1, (-t - 0.08) * 4)); if (t < 0.03) return Z.fog; if (t < 0.16) return mix(Z.fog, Z.mid, (t - 0.03) / 0.13); return mix(Z.mid, Z.top, (t - 0.16) / 0.25); }); });
  return <mesh geometry={g} material={domeMat} layers={NOINK} renderOrder={-10} />;
};
export const Rays: React.FC<{f: number; o?: number; c?: string}> = ({f, o = 0.16, c = '#dffcff'}) => <>{[-6.4, -3.9, -1.5, 0.9, 3.4, 6].map((x, i) =>
  <Flat key={i} p={[x + Math.sin(f / 70 + i) * 0.4, 3.0, -3.2 - (i % 3) * 2.2]} w={0.6 + (i % 2) * 0.9} h={10} rz={0.28} order={5}
    m={soft(c, o * (0.7 + 0.3 * Math.sin(f / 37 + i * 2)), true, A.rayTex())} />)}</>;
export const Motes: React.FC<{f: number; n?: number; c?: string; o?: number; rush?: number}> = ({f, n = 90, c = '#dff8ff', o = 0.5, rush = 0}) => <>{Array.from({length: n}, (_, i) => {
  const x = ((h(i) * 14 - 7 - rush * f * (0.05 + h(i + 7) * 0.08)) % 14 + 21) % 14 - 7, y = (h(i + 1) * 4.6 + f * 0.0012 * (h(i + 2) - 0.3) + 46) % 4.6, z = h(i + 3) * 7 - 5.5, s = 0.018 + h(i + 4) * 0.028;
  return <Flat key={i} p={[x, y, z]} w={s} h={s} m={soft(c, o, true, A.moteTex())} />;
})}</>;
export const Glow: React.FC<{p: V; w: number; hh?: number; c: string; o?: number}> = ({p, w, hh, c, o = 0.5}) => <Flat p={p} w={w} h={hh ?? w} m={soft(c, o, true, A.glowTex())} />;
/** far ring of rock silhouettes (and coral heads) that the water swallows */
export const Far: React.FC<{seed: number; c: string; top: string; y?: number; coral?: boolean; n?: number}> = ({seed, c, top, y = -0.3, coral, n = 16}) => <>{Array.from({length: n}, (_, i) => {
  const x = -16 + i * (32 / (n - 1)) + (h(seed + i) - 0.5) * 2, z = -9 - h(seed + i + 40) * 7 + (Math.abs(x) > 7 ? 4 : 0), w = 2 + h(seed + i + 3) * 3.4, hh = 1 + h(seed + i + 9) * 3.6;
  return <React.Fragment key={i}><Rock seed={seed + i} p={[x, y, z]} s={[w, hh, w * 0.7]} c={c} top={top} />
    {coral && i % 2 === 0 && <Coral v={i + seed} p={[x + 0.6, y + hh * 0.5, z + w * 0.35]} s={1.2 + h(i) * 0.8} />}</React.Fragment>;
})}</>;

// ---------- sunken city ----------
const prism = (key: string, w: number, hh: number, d: number) => cached(key, () => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(0, hh); s.lineTo(w / 2, 0); s.closePath(); const g = new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: false}); g.translate(0, 0, -d / 2); g.computeVertexNormals(); return g; });
const signTex = (s: string) => A.paint('sign' + s, 512, 128, (g) => { A.box(g, 6, 6, 500, 116, '#f2e0b8', 18, 9); A.text(g, s, 256, 68, 78, '#8a3a22'); });
export const House: React.FC<{v: number; p: V; w?: number}> = ({v, p, w = 2.15}) => {
  const wall = ['#6a9a92', '#8c8aa6', '#a88c7a', '#6f8aac'][v % 4], roof = ['#8a4a52', '#4a6070', '#6a4a72', '#8a6a3a'][v % 4], H = 2.25 + (v % 3) * 0.22, D = 0.9, fz = D / 2;
  const win = (x: number, y: number, on: boolean, k: string) => <group key={k} position={[x, y, fz]}>
    <B p={[0, 0, 0.0]} s={[0.56, 0.5, 0.05]} m={on ? lit('#ffe090') : mat('#12303a')} />
    {[[0, 0.27, 0.66, 0.07], [0, -0.28, 0.68, 0.09], [-0.31, 0, 0.07, 0.58], [0.31, 0, 0.07, 0.58], [0, 0, 0.035, 0.5], [0, 0, 0.56, 0.035]].map(([a, b, ww, hh], i) => <B key={i} p={[a, b, 0.05]} s={[ww, hh, 0.08]} c="#cfc6ac" />)}
    <B p={[0, -0.34, 0.08]} s={[0.72, 0.06, 0.18]} c="#b0a890" />
    {on && <Glow p={[0, 0, 0.14]} w={1.2} c="#ffd870" o={0.18} />}
  </group>;
  return (<group position={p}>
    <B p={[0, H / 2, 0]} s={[w, H, D]} c={wall} />
    {Array.from({length: 7}, (_, i) => <B key={i} p={[(i % 2 ? 1 : -1) * (w / 2 - 0.08), 0.15 + i * 0.32, fz]} s={[0.22 - (i % 2) * 0.05, 0.22, 0.08]} c="#b8ac98" />)}
    <B p={[0, H, 0]} s={[w + 0.18, 0.12, D + 0.18]} c="#c4bca4" />
    {v % 2 ? <mesh geometry={prism(`roof${w}`, w + 0.24, 0.8, D + 0.1)} material={mat(roof)} position={[0, H + 0.06, 0]} castShadow receiveShadow />
      : <><B p={[0, H + 0.22, 0]} s={[w, 0.36, D]} c={roof} /><B p={[w * 0.25, H + 0.6, 0]} s={[0.24, 0.55, 0.24]} c="#8a5a4a" /></>}
    {[0, 1].map((r) => [-1, 1].map((k) => win(k * w * 0.23, H - 0.48 - r * 0.72, (v + r + k) % 3 === 0, `${r}${k}`)))}
    {v === 0 ? <>
      <B p={[-w * 0.18, 0.5, fz]} s={[0.9, 0.6, 0.06]} m={lit('#1c3a40')} /><B p={[-w * 0.18, 0.18, fz + 0.1]} s={[1.0, 0.1, 0.24]} c="#c8b890" />
      {[-0.28, 0, 0.28].map((x) => <Sp key={x} p={[-w * 0.18 + x, 0.3, fz + 0.12]} s={[0.24, 0.14, 0.14]} c="#d89a4a" />)}
      <B p={[w * 0.28, 0.42, fz]} s={[0.46, 0.84, 0.08]} c="#7a4a32" />
      {Array.from({length: 8}, (_, i) => <B key={i} p={[-w / 2 + 0.16 + i * (w - 0.32) / 7, 0.93, fz + 0.18]} r={[0.6, 0, 0]} s={[(w - 0.32) / 7, 0.04, 0.42]} c={i % 2 ? '#fff4e0' : '#d0503a'} />)}
      <Flat p={[0, 1.24, fz + 0.14]} w={1.5} h={0.37} m={soft('#ffffff', 1, false, signTex('PADARIA'))} />
    </> : <><B p={[0, 0.45, fz]} s={[0.55, 0.9, 0.08]} c="#5a3a32" /><B p={[0, 0.94, fz]} s={[0.7, 0.1, 0.16]} c="#c4bca4" /><Sp p={[0.16, 0.45, fz + 0.06]} s={0.07} c="#e8c060" /></>}
    {[[-0.4, 0.1], [0.42, 0.07]].map(([x, s], i) => <Weed key={i} f={v * 11} p={[x * w, 0, fz + 0.18]} s={0.28 + s} c="#2f8a62" />)}
  </group>);
};
const faceMat = () => { const k = A.clockTex(false); return soft('#ffffff', 1, false, k); };
/** every clock stopped at 3:47 */
export const Clock: React.FC<{p: V; s?: number; post?: number}> = ({p, s = 1, post}) => (<group position={p}>
  {post !== undefined && <><Cy p={[0, -(post / 2) - s * 0.3, -0.04]} s={[0.1, post, 0.1]} c="#3a565e" /><Cy p={[0, -post - s * 0.3 + 0.05, -0.04]} s={[0.34, 0.1, 0.34]} c="#2a4248" /></>}
  <Cy r={[Math.PI / 2, 0, 0]} p={[0, 0, -0.06]} s={[s * 0.98, 0.14, s * 0.98]} c="#9a8048" />
  <B g={TORUS} p={[0, 0, 0.02]} s={[s * 0.93, s * 0.93, s * 1.1]} c="#d8b860" />
  <Flat p={[0, 0, 0.035]} w={s} h={s} m={faceMat()} />
</group>);
export const Lamp: React.FC<{p: V}> = ({p}) => (<group position={p}>
  <Cy p={[0, 0.95, 0]} s={[0.09, 1.9, 0.09]} c="#24404a" /><Cy p={[0, 0.06, 0]} s={[0.32, 0.12, 0.32]} c="#1a3038" />
  <Sp p={[0, 2.03, 0]} s={[0.24, 0.3, 0.24]} m={lit('#e0fff0')} /><Co p={[0, 2.27, 0]} s={[0.42, 0.22, 0.42]} c="#24404a" /><B g={TORUS} p={[0, 1.88, 0]} r={[Math.PI / 2, 0, 0]} s={[0.22, 0.22, 0.6]} c="#c8a85a" />
  <Glow p={[0, 2.03, 0.16]} w={1.5} c="#b8ffd8" o={0.3} />
</group>);
export const Bench: React.FC<{p: V}> = ({p}) => (<group position={p}>
  {[0, 1, 2].map((i) => <B key={i} p={[0, 0.34, -0.16 + i * 0.15]} s={[1.35, 0.06, 0.13]} c="#9a7450" />)}
  {[0, 1].map((i) => <B key={'b' + i} p={[0, 0.54 + i * 0.16, -0.26 - i * 0.02]} r={[-0.15, 0, 0]} s={[1.35, 0.12, 0.05]} c="#8a6444" />)}
  {[-0.55, 0.55].map((x) => <React.Fragment key={x}><B p={[x, 0.16, 0.12]} s={[0.07, 0.34, 0.07]} c="#33505a" /><B p={[x, 0.4, -0.27]} s={[0.07, 0.82, 0.07]} c="#33505a" /></React.Fragment>)}
</group>);
export const Fountain: React.FC<{p: V; f: number}> = ({p}) => {
  const basin = cached('basin', () => { const g = new THREE.LatheGeometry([[0.95, 0], [1.15, 0.05], [1.18, 0.34], [1.28, 0.42], [1.22, 0.46], [1.05, 0.44], [1.0, 0.18], [0.3, 0.14], [0.22, 0.9], [0.62, 1.0], [0.66, 1.1], [0.5, 1.08], [0.16, 1.02], [0.12, 1.5], [0.2, 1.55], [0.05, 1.72]].map(([x, y]) => new THREE.Vector2(x, y)), 48); g.computeVertexNormals(); return g; });
  return <group position={p}><mesh geometry={basin} material={mat('#8aa8a6', 0, THREE.DoubleSide)} castShadow receiveShadow /><Sp p={[0, 1.76, 0]} s={0.26} c="#a8c4c0" />
    {[[-1.1, 0.3, 0.5], [0.9, 0.38, 0.75], [0.5, 1.05, 0.4]].map(([x, y, z], i) => <Sp key={i} p={[x, y, z]} s={[0.4, 0.14, 0.3]} c="#4a8a5a" />)}</group>;
};
const cobbles = () => cached('cobbles', () => { const parts: THREE.BufferGeometry[] = []; let n = 0;
  for (let r = 0; r < 24; r++) for (let i = -17; i <= 17; i++) { n++; const g = new THREE.SphereGeometry(0.5, 10, 6); g.deleteAttribute('uv');
    g.scale(0.36 + h(n) * 0.06, 0.075, 0.26); g.translate(i * 0.41 + (r % 2) * 0.2, -0.018 + h(n + 1) * 0.008, 2.2 - r * 0.31);
    const q = g.toNonIndexed(); q.computeVertexNormals(); const c = ['#567a7a', '#628684', '#4a6c70', '#6a8a80', '#587062'][Math.floor(h(n + 2) * 5)]; parts.push(paintGeo(q, () => c)); g.dispose(); }
  return merge(parts); });
export const Street: React.FC = () => <><B p={[0, -0.09, -6]} s={[46, 0.1, 22]} c="#243e42" /><mesh geometry={cobbles()} material={vmat()} receiveShadow /></>;

// ---------- the sunken ship ----------
const hullGeo = () => cached('hull', () => {
  const N = 90, M = 40, pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= N; i++) { const u = i / N, x = -3.3 + u * 6.6;
    const beam = 1.02 * Math.pow(Math.max(0.001, Math.sin(Math.PI * (0.06 + u * 0.88))), 0.5), top = 2.05 + Math.pow(Math.abs(u - 0.48) * 1.9, 2.4) * 0.85, keel = 0.05 + Math.pow(Math.abs(u - 0.5) * 2, 4) * 0.9;
    for (let j = 0; j <= M; j++) { const a = j / M * Math.PI - Math.PI / 2; const s = Math.sin(a), c = Math.cos(a); // a: -90 (back rail) .. 0 (keel) .. +90 (front rail)
      const zz = Math.sign(s) * Math.pow(Math.abs(s), 0.4) * beam, yy = top - (top - keel) * Math.pow(c, 0.65); pos.push(x, yy, zz); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return paintGeo(g, (x, y, z) => { const plank = (y * 5.2 + Math.sin(x * 0.9) * 0.15) % 1, n = noise(x * 2, y * 2, z * 2); let c = mix('#7a5238', '#54341f', plank < 0.12 ? 1 : n * 0.6); if (y < 0.9) c = mix(c, '#3c7a58', Math.max(0, noise(x * 3.4, y * 3.4, z * 3.4) - 0.45) * 2.4); return c; });
});
const nameTex = () => A.paint('shipname', 1024, 384, (g) => { A.box(g, 12, 12, 1000, 360, '#33200f', 40, 16); A.box(g, 52, 52, 920, 280, '#46301c', 24, 8); g.save(); g.translate(512, 200); g.rotate(-0.025); A.text(g, 'LÍVIA', 0, 8, 240, '#fff2d0', 22); g.restore(); A.line(g, [[150, 300], [330, 282]], '#fff2d0', 12); A.line(g, [[720, 304], [850, 318]], '#fff2d0', 12); });
const sailGeo = (seed: number) => cached('sail' + seed, () => { const g = new THREE.PlaneGeometry(1, 1, 24, 20); const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), torn = y < -0.28 ? (noise(x * 14 + seed, seed, 0) - 0.5) * 0.75 : 0; p.setY(i, y + torn); p.setZ(i, Math.sin((x + 0.5) * Math.PI) * 0.22 * (0.6 - y) + noise(x * 5 + seed, y * 5, 0) * 0.06); }
  g.computeVertexNormals(); return g; });
export const Ship: React.FC<{f: number; p: V}> = ({f, p}) => (<group position={p}>
  <mesh geometry={hullGeo()} material={vmat('hull', THREE.DoubleSide)} castShadow receiveShadow />
  {/* deck + cabin */}
  <B p={[0, 1.78, 0]} s={[5.6, 0.1, 1.6]} c="#8a6444" />
  <B p={[2.2, 2.35, -0.15]} s={[1.3, 0.9, 1.1]} c="#6a4632" /><B p={[2.2, 2.86, -0.15]} s={[1.5, 0.12, 1.3]} c="#4a2e20" />
  {[1.85, 2.5].map((x) => <React.Fragment key={x}><B p={[x, 2.4, 0.41]} s={[0.34, 0.3, 0.04]} m={lit('#ffd890')} /><B p={[x, 2.4, 0.44]} s={[0.04, 0.3, 0.03]} c="#4a2e20" /></React.Fragment>)}
  {/* gold rail and portholes */}
  {Array.from({length: 26}, (_, i) => { const x = -2.75 + i * 0.22, u = (x + 3.3) / 6.6, top = 2.05 + Math.pow(Math.abs(u - 0.48) * 1.9, 2.4) * 0.85; return <React.Fragment key={i}><Cy p={[x, top + 0.14, 0.88]} s={[0.035, 0.28, 0.035]} c="#c8a060" /><B p={[x + 0.11, top + 0.28, 0.88]} s={[0.24, 0.05, 0.06]} c="#c8a060" /></React.Fragment>; })}
  {[-2.25, -1.55, 2.0, 2.55].map((x) => <group key={x} position={[x, 1.15, 1.0]}><B g={TORUS} s={[0.34, 0.34, 1.2]} c="#d8b060" /><Sp s={[0.28, 0.28, 0.08]} m={lit('#0c2430')} /></group>)}
  {[[-1.7, 4.7, 0], [0.4, 4.3, 1], [1.5, 3.6, 2]].map(([x, top, k]) => <group key={k} position={[x, 0, -0.3]} rotation={[0, 0, (k - 1) * -0.05]}>
    <Cy p={[0, top / 2 + 0.8, 0]} s={[0.14, top - 1.6, 0.14]} c="#5a3c2a" />
    <Cy p={[0, top - 0.25, 0.06]} r={[0, 0, Math.PI / 2]} s={[0.07, 1.6 - k * 0.2, 0.07]} c="#5a3c2a" />
    <mesh geometry={sailGeo(k)} material={mat('#b8c8c0', 0, THREE.DoubleSide)} position={[0, top - 0.95, 0.06]} scale={[1.4 - k * 0.18, 1.35, 1]} castShadow />
    <Sp p={[0, top + 0.02, 0]} s={0.2} c="#c8a060" />
  </group>)}
  {/* anchor, breach */}
  <group position={[-2.75, 0.7, 0.9]} rotation={[0, 0, 0.3]}><Cy s={[0.09, 0.9, 0.09]} c="#48525c" /><B g={TORUS} p={[0, 0.52, 0]} s={[0.24, 0.24, 2]} c="#48525c" /><B p={[0, 0.28, 0]} s={[0.46, 0.08, 0.08]} c="#48525c" /><mesh geometry={cached('anchorarc', () => tubeGeo([[-0.34, -0.2, 0], [-0.22, -0.46, 0], [0, -0.52, 0], [0.22, -0.46, 0], [0.34, -0.2, 0]], 0.055, 0.055, 24, 8))} material={mat('#48525c')} /></group>
  <Sp p={[1.5, 0.65, 0.93]} s={[0.6, 0.45, 0.12]} m={lit('#0a1420')} />
  {/* her name, painted by hand */}
  <Flat p={[0.1, 1.55, 1.09]} w={2.35} h={0.88} m={soft('#ffffff', 1, false, nameTex())} />
  {[[-2.9, 0.1, 1.1], [0.9, 0, 1.25], [2.7, 0.05, 1.1]].map(([x, y, z], i) => <Weed key={i} f={f} p={[x, y, z]} s={0.7} c="#2f8a62" ph={i * 2} />)}
</group>);

// ---------- inside the ship ----------
const barrel = () => cached('barrel', () => { const g = new THREE.LatheGeometry([[0, 0], [0.26, 0], [0.33, 0.18], [0.36, 0.4], [0.33, 0.62], [0.26, 0.8], [0, 0.8]].map(([x, y]) => new THREE.Vector2(x, y)), 28); g.computeVertexNormals(); return g; });
export const Barrel: React.FC<{p: V; s?: number; rz?: number}> = ({p, s = 1, rz = 0}) => (<group position={p} scale={s} rotation={[0, 0, rz]}>
  <mesh geometry={barrel()} material={mat('#8a5a36')} castShadow receiveShadow />
  {[0.12, 0.4, 0.68].map((y) => <B key={y} g={TORUS} p={[0, y, 0]} r={[Math.PI / 2, 0, 0]} s={[y === 0.4 ? 0.72 : 0.64, y === 0.4 ? 0.72 : 0.64, 0.5]} c="#b89858" />)}
</group>);
export const Crate: React.FC<{p: V; s: number; r?: number}> = ({p, s, r = 0}) => (<group position={p} rotation={[0, r, 0]}>
  <B p={[0, s / 2, 0]} s={[s, s, s]} c="#9a6c40" />
  {[0.06, 0.94].map((y) => <B key={y} p={[0, s * y, s / 2]} s={[s * 1.04, s * 0.12, 0.05]} c="#6a4428" />)}
  {[-0.44, 0.44].map((x) => <B key={x} p={[s * x, s / 2, s / 2]} s={[s * 0.12, s, 0.05]} c="#6a4428" />)}
  <B p={[0, s / 2, s / 2 + 0.01]} r={[0, 0, 0.78]} s={[s * 1.2, s * 0.09, 0.03]} c="#7a5030" />
</group>);
export const Hold: React.FC<{f: number; mast: boolean}> = ({f, mast}) => (<>
  {/* floor planks */}
  {Array.from({length: 26}, (_, i) => <B key={i} p={[0, -0.07, -1.95 + i * 0.2]} s={[10, 0.12, 0.185]} c={['#7a5238', '#6c462e', '#845a40'][i % 3]} />)}
  {/* back wall with the writing */}
  <mesh geometry={A.PLANE} material={tmat(A.wallTex())} position={[0, 2.0, -1.9]} scale={[8.2, 4.6, 1]} receiveShadow />
  {/* ribs, beams, side walls */}
  {[-1, 1].map((s) => <React.Fragment key={s}>
    <B p={[s * 4.55, 2, -0.9]} r={[0, s * -0.9, 0]} s={[2.4, 4.6, 0.2]} c="#4a3022" />
    <mesh geometry={cached('rib' + s, () => tubeGeo([[s * 3.25, -0.1, -1.7], [s * 3.75, 1.4, -1.72], [s * 3.6, 2.8, -1.72], [s * 3.0, 3.9, -1.7]], 0.17, 0.13, 30, 8))} material={mat('#5a3a26')} castShadow />
  </React.Fragment>)}
  <B p={[0, 3.55, -1.6]} s={[9, 0.26, 0.4]} c="#5a3a26" /><B p={[0, 3.7, -0.2]} s={[9, 0.2, 0.3]} c="#4a3022" />
  {mast && <group position={[-1.9, 0, -1.05]}><Cy p={[0, 2, 0]} s={[0.34, 4.2, 0.34]} c="#7a5634" />
    {[0.45, 1.5, 2.55].map((y) => <Cy key={y} p={[0, y, 0]} s={[0.39, 0.12, 0.39]} c="#4a4a54" />)}
    {[0.85, 0.93, 1.01, 1.09].map((y) => <B key={y} g={TORUS} p={[0, y, 0]} r={[Math.PI / 2 - 0.12, 0, 0]} s={[0.39, 0.39, 0.75]} c="#d8c090" />)}</group>}
  <Barrel p={[2.75, 0, -1.4]} /><Barrel p={[3.4, 0, -0.9]} s={0.85} /><Crate p={[1.9, 0, -1.5]} s={0.55} r={0.25} /><Crate p={[2.05, 0.55, -1.52]} s={0.34} r={-0.3} />
  <Crate p={[-3.0, 0, -1.25]} s={0.7} r={-0.2} /><Barrel p={[-2.6, 0.16, -0.5]} s={0.6} rz={1.57} />
  {/* swinging lantern */}
  <group position={[0.9, 3.5, -1.0]} rotation={[0, 0, Math.sin(f / 34) * 0.06]}>
    <Cy p={[0, -0.3, 0]} s={[0.025, 0.6, 0.025]} c="#2a2420" /><Co p={[0, -0.6, 0]} s={[0.36, 0.16, 0.36]} c="#6a5430" />
    <Cy p={[0, -0.79, 0]} s={[0.22, 0.24, 0.22]} m={lit('#ffe6a0')} />{[-0.11, 0.11].map((x) => <B key={x} p={[x, -0.79, 0.06]} s={[0.025, 0.28, 0.025]} c="#6a5430" />)}<Cy p={[0, -0.94, 0]} s={[0.3, 0.06, 0.3]} c="#6a5430" />
    <Glow p={[0, -0.79, 0.2]} w={1.9} c="#ffc870" o={0.4} />
  </group>
</>);

// ---------- chest ----------
const lidGeo = () => cached('lid', () => { const g = new THREE.CylinderGeometry(0.34, 0.34, 1.1, 32, 1, false, 0, Math.PI); g.rotateZ(Math.PI / 2); g.computeVertexNormals(); return g; });
export const Chest: React.FC<{p: V; s?: number; open?: boolean; f: number}> = ({p, s = 1, open, f}) => (<group position={p} scale={s}>
  <B p={[0, 0.25, 0]} s={[1.08, 0.5, 0.64]} c="#8a5630" />
  {[0.12, 0.28, 0.4].map((y) => <B key={y} p={[0, y, 0.325]} s={[1.08, 0.015, 0.01]} c="#4a2a1a" />)}
  {[-0.4, 0, 0.4].map((x) => <B key={x} p={[x, 0.25, 0.005]} s={[0.09, 0.53, 0.67]} c="#d0a848" />)}
  <B p={[0, 0.5, 0]} s={[1.13, 0.06, 0.69]} c="#d8b050" />
  <group position={[0, 0.52, -0.32]} rotation={[open ? -1.85 : 0, 0, 0]}><group position={[0, 0, 0.32]}>
    <mesh geometry={lidGeo()} material={mat('#8a5630', 0, THREE.DoubleSide)} castShadow />
    {[-0.4, 0, 0.4].map((x) => <mesh key={x} geometry={lidGeo()} material={mat('#d0a848', 0, THREE.DoubleSide)} position={[x, 0, 0]} scale={[0.085, 1.04, 1.04]} />)}
    <B p={[0, -0.005, 0]} s={[1.1, 0.01, 0.62]} c="#5a3420" />
    {[-0.4, 0, 0.4].map((x) => <B key={'i' + x} p={[x, -0.018, 0]} s={[0.07, 0.015, 0.64]} c="#a88838" />)}
    {[-0.29, 0.29].map((z) => <B key={'j' + z} p={[0, -0.018, z]} s={[1.1, 0.015, 0.05]} c="#a88838" />)}
  </group></group>
  <B p={[0, 0.38, 0.345]} s={[0.18, 0.2, 0.04]} c="#e8c060" /><Sp p={[0, 0.4, 0.375]} s={0.05} m={lit('#2a1a10')} />
  {open && <>
    <B p={[0, 0.5, 0]} s={[0.96, 0.08, 0.52]} m={lit('#ffe8a0')} />
    {Array.from({length: 40}, (_, i) => <Cy key={i} p={[(h(i) - 0.5) * 0.86, 0.54 + h(i + 1) * 0.07, (h(i + 2) - 0.5) * 0.44]} r={[h(i + 3) - 0.5, 0, h(i + 4) - 0.5]} s={[0.11, 0.025, 0.11]} c="#f0c850" />)}
    <Glow p={[0, 0.75, 0.05]} w={2.4} hh={1.9} c="#ffe8a0" o={0.34 + 0.08 * Math.sin(f / 12)} />
  </>}
  {Array.from({length: 11}, (_, i) => <Cy key={'c' + i} p={[(i % 2 ? 1 : -1) * (0.62 + h(i + 30) * 0.35), 0.02 + (i % 3) * 0.012, 0.05 + (h(i + 31) - 0.5) * 0.6]} s={[0.13, 0.028, 0.13]} c="#f0c850" />)}
</group>);

// ---------- beach ----------
const leafGeo = () => cached('palmleaf', () => { const g = new THREE.PlaneGeometry(1.5, 0.5, 24, 6); g.translate(0.75, 0, 0); const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), u = x / 1.5, w = Math.sin(Math.PI * Math.min(1, u * 0.92 + 0.04)) * (1 - 0.22 * Math.abs(Math.sin(u * 40))); p.setY(i, y * w); p.setZ(i, -Math.abs(y) * 0.5); p.setY(i, p.getY(i) - u * u * 0.55 + u * 0.25); }
  g.computeVertexNormals(); return g; });
export const Palm: React.FC<{f: number; p: V; s?: number; flip?: boolean}> = ({f, p, s = 1, flip}) => (<group position={p} scale={[flip ? -s : s, s, s]}>
  <mesh geometry={cached('palmtrunk', () => tubeGeo([[0, 0, 0], [0.04, 0.8, 0], [0.22, 1.7, 0], [0.5, 2.45, 0]], 0.16, 0.085, 40, 12))} material={mat('#9a6a3a')} castShadow />
  {Array.from({length: 11}, (_, i) => <B key={i} g={TORUS} p={[0.002 * i * i * 3, 0.16 + i * 0.21, 0]} r={[Math.PI / 2, -i * 0.025, 0]} s={[0.3 - i * 0.012, 0.3 - i * 0.012, 0.35]} c="#6a4626" />)}
  <group position={[0.5, 2.45, 0]} rotation={[0, 0, Math.sin(f / 40) * 0.04]}>
    {[0, 0.9, 1.8, 2.7, 3.6, 4.5, 5.4].map((a, i) => <mesh key={i} geometry={leafGeo()} material={mat(i % 2 ? '#3f9a52' : '#57b05a', 0, THREE.DoubleSide)} rotation={[0, a, 0.25 - (i % 3) * 0.2]} castShadow />)}
    {[[-0.1, -0.1], [0.12, -0.12], [0.02, -0.18]].map(([x, y], i) => <Sp key={i} p={[x, y, 0.08]} s={0.2} c="#7a4a22" />)}
  </group>
</group>);
const waveGeo = (ph: number) => cached('sea' + ph, () => { const g = new THREE.PlaneGeometry(60, 40, 150, 140); g.rotateX(-Math.PI / 2); const p = g.attributes.position as THREE.BufferAttribute, t = ph / 16 * Math.PI * 2;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, Math.sin(z * 2.4 + t + noise(x * 0.4, z * 0.4) * 5) * 0.06 + Math.sin(x * 0.9 + z * 1.3 - t) * 0.04); }
  g.computeVertexNormals(); return paintGeo(g, (x, y, z) => mix(mix('#3a8ac0', '#7fd0d8', (z - 10) / 10), '#f4b890', Math.max(0, y - 0.035) * 9 * (Math.abs(x - 2.5) < 2 + (-z + 20) * 0.04 ? 1 : 0.3))); });
export const Beach: React.FC<{f: number}> = ({f}) => (<>
  <mesh geometry={waveGeo((Math.floor(f / 3) % 16 + 16) % 16)} material={vmat('sea')} position={[0, -0.04, -23.6]} receiveShadow />
  {[0, 1].map((i) => { const u = Math.sin(f / 38 + i * 2.2); return <group key={i} position={[u * 0.3, 0.035 + i * 0.012, -3.55 - i * 0.7 + u * 0.28]}>
    {Array.from({length: 40}, (_, k) => <Sp key={k} p={[(k - 20) * 0.46, 0, Math.sin(k * 1.7 + i) * 0.09]} s={[0.62, 0.05, 0.14 + h(k + i * 50) * 0.12]} m={lit('#fff2ea')} sh={false} />)}</group>; })}
  {/* setting sun and evening clouds */}
  <Sp p={[5.5, 1.9, -42]} s={[5, 5, 0.4]} m={soft('#fff0a8', 1, false)} sh={false} /><Glow p={[5.5, 1.9, -41]} w={16} c="#ffc870" o={0.7} />
  {Array.from({length: 9}, (_, i) => <React.Fragment key={i}>{[0, 1, 2, 3].map((k) => <Flat key={k} p={[-24 + i * 6 + k * 1.1, 5 + h(i) * 5 + (k % 2) * 0.3, -40]} w={3} h={1.1} m={soft('#ffd8cc', 0.7, false, A.glowTex())} />)}</React.Fragment>)}
  {[[-13, -30, 9, 2.6], [15, -34, 11, 3.4], [-22, -36, 10, 4]].map(([x, z, w, hh], i) => <Rock key={i} seed={i + 3} p={[x, -0.3, z]} s={[w, hh, w * 0.5]} c="#7a5a78" top="#6a8a62" />)}
  <Palm f={f} p={[-3.9, 0, -2.6]} s={1.05} /><Palm f={f + 20} p={[4.4, 0, -3.1]} s={0.9} flip />
  <Rock seed={2} p={[-2.9, -0.05, -2.9]} s={[1.1, 0.6, 0.8]} c="#a87c6c" top="#c8a888" /><Rock seed={5} p={[3.3, -0.05, -2.4]} s={[0.8, 0.45, 0.7]} c="#a87c6c" top="#c8a888" />
  {Array.from({length: 22}, (_, i) => <Co key={i} p={[(i % 2 ? 1 : -1) * (2.6 + h(i) * 2.6), 0.1, -1.2 - h(i + 1) * 2]} r={[0, 0, (h(i + 2) - 0.5) * 0.9]} s={[0.05, 0.22 + h(i + 3) * 0.2, 0.05]} c="#7a9a4a" />)}
</>);
export {Rock, Coral, Weed};
