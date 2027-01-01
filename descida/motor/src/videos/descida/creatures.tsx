// The creatures, modelled in 3D (toon volumes + inked by the post chain). Each one fits the prop box of layout.ts.
import React from 'react';
import * as THREE from 'three';
import {B, Cy, Sp, Co, Flat, SPH, HEMI, TORUS, mat, lit, soft, vmat, cached, paintGeo, tubeGeo, noise, mix, h, type V} from './geo';
import * as A from './art';
import {NOINK} from '../../engine/look/ink';

const Eye: React.FC<{p: V; r: number; look?: [number, number]; iris?: string; angry?: number; brow?: string}> = ({p, r, look = [0, 0], iris = '#241726', angry = 0, brow}) => (<group position={p}>
  <Sp s={r * 2} m={lit('#f4f6f2')} sh={false} />
  <Sp p={[look[0] * r * 0.45, look[1] * r * 0.45, r * 0.78]} s={[r, r * 1.15, r * 0.5]} m={lit(iris)} sh={false} />
  <Sp p={[look[0] * r * 0.45 - r * 0.18, look[1] * r * 0.45 + r * 0.28, r * 1.04]} s={r * 0.32} m={lit('#ffffff')} sh={false} />
  {brow && <B p={[0, r * 1.08, r * 0.55]} s={[r * 2.1, r * 0.3, r * 0.3]} r={[0, 0, angry]} c={brow} />}
</group>);
const lathe = (key: string, prof: [number, number][], seg = 40) => cached(key, () => { const g = new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(x, y)), seg); g.computeVertexNormals(); return g; });
/** body of revolution lying along x (nose at -len/2), flattened in z */
const bodyGeo = (key: string, len: number, prof: [number, number][], zk: number, col: (x: number, y: number, z: number) => string) => cached(key, () => {
  const g = new THREE.LatheGeometry(prof.map(([u, r]) => new THREE.Vector2(r, u * len)), 48); g.rotateZ(-Math.PI / 2); g.translate(-len / 2, 0, 0); g.scale(1, 1, zk); g.deleteAttribute('uv'); g.computeVertexNormals(); return paintGeo(g, col);
});
const finGeo = (key: string, pts: [number, number][], depth: number) => cached(key, () => { const s = new THREE.Shape(); s.moveTo(...pts[0]); for (const p of pts.slice(1)) s.lineTo(...p); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {depth, bevelEnabled: true, bevelSize: depth * 0.8, bevelThickness: depth * 0.8, bevelSegments: 2}); g.translate(0, 0, -depth / 2); g.computeVertexNormals(); return g; });

// ---------------- turtle (faces -x, towards the divers) ----------------
export const Turtle: React.FC<{f: number; p: V; s?: number; rz?: number}> = ({f, p, s = 1, rz = 0}) => {
  const a = Math.sin(f / 13);
  const shell = cached('turtleshell', () => { const g = new THREE.SphereGeometry(0.5, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2); g.deleteAttribute('uv'); return paintGeo(g, (x, y, z) => { const cell = noise(x * 9, y * 9, z * 9); return mix('#b07a34', '#7a4a22', cell > 0.55 ? 0.7 : 0.1); }); });
  const flipper = (x: number, y: number, z: number, rot: number, yaw: number, len: number) => <group position={[x, y, z]} rotation={[0, yaw, rot]}><Sp p={[len / 2, 0, 0]} s={[len, len * 0.34, 0.07]} c="#72c47e" />{[0.35, 0.58, 0.8].map((u) => <Sp key={u} p={[len * u, 0, 0.03]} s={[0.09, 0.07, 0.03]} c="#3f8a58" />)}</group>;
  const D = cached('turtleD', () => tubeGeo([[-0.1, 0.17, 0], [-0.13, -0.12, 0.012]], 0.022, 0.022, 10, 8));
  const D2 = cached('turtleD2', () => tubeGeo([[-0.1, 0.17, 0], [0.08, 0.17, 0], [0.15, 0.03, 0.005], [0.07, -0.09, 0.008], [-0.13, -0.12, 0.012]], 0.022, 0.022, 30, 8));
  return (<group position={[p[0], p[1] + Math.sin(f / 30) * 0.04, p[2]]} rotation={[0, 0, rz]} scale={s}>
    {flipper(-0.28, -0.06, -0.24, 3.75 - a * 0.35, 0.3, 0.52)}{flipper(0.32, -0.08, -0.24, -0.7 + a * 0.35, 0.2, 0.46)}
    {/* shell: domed, tipped slightly to the viewer so the scutes and the D read */}
    <group position={[0.14, -0.07, -0.06]} rotation={[0.5, 0, 0]}>
      <mesh geometry={shell} material={vmat()} scale={[1.18, 0.86, 0.82]} castShadow receiveShadow />
      <B g={TORUS} p={[0, 0, 0]} r={[Math.PI / 2, 0, 0]} s={[1.17, 0.81, 1.5]} c="#e8c070" />
      <Sp p={[0, -0.01, 0]} s={[1.1, 0.2, 0.76]} c="#e8cc88" />
      {[[0, 0.43, 0], [-0.34, 0.31, 0.06], [0.34, 0.31, 0.06], [-0.18, 0.28, 0.29], [0.18, 0.28, 0.29], [-0.44, 0.15, 0.22], [0.44, 0.15, 0.22], [0, 0.16, 0.38]].map(([x, y, z], i) =>
        <Sp key={i} p={[x * 0.98, y * 0.98, z * 0.98]} r={[Math.atan2(z, y), 0, -Math.atan2(x, y)]} s={[0.25, 0.05, 0.23]} c={i % 2 ? '#cc964c' : '#c08840'} />)}
    </group>
    {/* the scratched D, same as the one Davi writes */}
    <group position={[0.16, 0.14, 0.38]} rotation={[0.04, 0, 0]}><mesh geometry={D} material={lit('#fff4d0')} /><mesh geometry={D2} material={lit('#fff4d0')} /><B p={[-0.02, 0.06, 0.01]} s={[0.05, 0.008, 0.008]} r={[0, 0, 0.7]} m={lit('#fff4d0')} /></group>
    {/* neck + head */}
    <Sp p={[-0.47, -0.02, 0.06]} s={[0.34, 0.2, 0.22]} c="#72c47e" />
    <Sp p={[-0.66, 0.05, 0.08]} s={[0.4, 0.33, 0.32]} c="#85d290" />
    {[[-0.62, 0.2, 0.14], [-0.5, 0.15, 0.17], [-0.75, 0.17, 0.15]].map(([x, y, z], i) => <Sp key={i} p={[x, y, z]} s={[0.08, 0.05, 0.06]} c="#4f9a64" />)}
    <Eye p={[-0.72, 0.09, 0.22]} r={0.062} look={[-0.4, 0]} brow="#3f7a50" angry={-0.1} />
    <B p={[-0.76, -0.05, 0.22]} s={[0.17, 0.014, 0.02]} r={[0, 0, -0.08]} m={lit('#1c3a28')} />
    <Sp p={[0.76, -0.12, 0]} s={[0.22, 0.09, 0.09]} r={[0, 0, -0.35]} c="#72c47e" />
    {flipper(-0.2, -0.13, 0.3, 4.15 + a * 0.5, -0.35, 0.66)}{flipper(0.4, -0.14, 0.28, -1.1 - a * 0.5, -0.25, 0.54)}
  </group>);
};

// ---------------- whale ----------------
export const Whale: React.FC<{f: number; p: V; s?: number}> = ({f, p, s = 1}) => {
  const a = Math.sin(f / 22);
  const g = bodyGeo('whale', 5, [[0, 0], [0.01, 0.28], [0.06, 0.58], [0.16, 0.82], [0.3, 0.92], [0.45, 0.86], [0.62, 0.62], [0.78, 0.36], [0.9, 0.18], [1, 0.1]], 0.8,
    (x, y, z) => (y < -0.18 - noise(x * 2, z * 2) * 0.08 ? (Math.sin(z * 30 + y * 8) > 0.6 ? '#6f9cb8' : '#b8d8e6') : mix('#4a86b4', '#2c5a86', y * 0.8 + (noise(x * 3, y * 3, z * 3) - 0.5))));
  const fluke = finGeo('fluke', [[0, 0], [0.55, 0.62], [0.72, 0.5], [0.46, 0.04], [0.74, -0.44], [0.56, -0.56], [0, -0.06]], 0.06);
  const fin = finGeo('whalefin', [[0, 0], [0.5, -0.1], [0.95, -0.78], [0.72, -0.82], [0.1, -0.34]], 0.08);
  return (<group position={p} scale={s}>
    <group position={[0, 0.1, 0]} scale={[1, 0.95, 1]}>
      <mesh geometry={g} material={vmat()} castShadow />
      <group position={[2.42, 0.02, 0]} rotation={[0, 0, a * 0.22]}><mesh geometry={fluke} material={mat('#3a6c98')} /></group>
      <group position={[-0.65, -0.5, 0.6]} rotation={[0.25, -0.15, a * 0.12]}><mesh geometry={fin} material={mat('#3a6c98')} /></group>
      <Eye p={[-1.72, 0.1, 0.58]} r={0.14} look={[-0.5, 0]} brow="#2c5a86" />
      <B p={[-1.85, -0.28, 0.6]} s={[1.0, 0.035, 0.06]} r={[0, -0.25, -0.06]} c="#16324e" />
      {[[-1.5, 0.74], [-1.1, 0.82], [-0.3, 0.86], [0.4, 0.66]].map(([x, y], i) => <Sp key={i} p={[x, y, 0.3]} s={[0.12, 0.07, 0.1]} c="#8ab8d8" />)}
    </group>
  </group>);
};

// ---------------- octopus ----------------
export const Octopus: React.FC<{f: number; p: V; s?: number}> = ({f, p, s = 1}) => {
  const ph = (Math.floor(f / 4) % 16 + 16) % 16, t = ph / 16 * Math.PI * 2;
  const arms = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => cached(`octoarm${i}_${ph}`, () => { const a = i / 8 * Math.PI * 2 + 0.4, cx = Math.cos(a), cz = Math.sin(a) * 0.65, w = Math.sin(t + i * 1.3) * 0.08;
    return tubeGeo([[cx * 0.18, -0.12, cz * 0.18], [cx * 0.4, -0.4, cz * 0.4], [cx * 0.62 - w * cz, -0.6 + w, cz * 0.62 + w * cx], [cx * 0.82, -0.56 - w, cz * 0.78], [cx * 0.86 + w, -0.4, cz * 0.8]], 0.095, 0.02, 30, 10); }));
  const head = cached('octohead', () => { const g = new THREE.SphereGeometry(0.4, 48, 32); const q = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3();
    for (let i = 0; i < q.count; i++) { v.fromBufferAttribute(q, i); if (v.y > 0) v.y *= 1.35; v.x *= 1 - Math.max(0, -v.y) * 0.5; q.setXYZ(i, v.x, v.y, v.z); } g.deleteAttribute('uv'); g.computeVertexNormals();
    return paintGeo(g, (x, y, z) => mix('#e0607e', '#ffa8b8', Math.max(0, noise(x * 9, y * 9, z * 9) - 0.6) * 3)); });
  return (<group position={p} scale={s}>
    <mesh geometry={head} material={vmat()} position={[0, 0.14, 0]} castShadow receiveShadow />
    {arms.map((g, i) => <mesh key={i} geometry={g} material={mat('#cf5276')} castShadow />)}
    <Eye p={[-0.15, 0.12, 0.34]} r={0.105} look={[-0.6, 0]} brow="#8a2a48" angry={-0.4} /><Eye p={[0.15, 0.12, 0.34]} r={0.105} look={[-0.6, 0]} brow="#8a2a48" angry={0.4} />
    <B g={TORUS} p={[0, -0.09, 0.37]} s={[0.1, 0.07, 0.4]} c="#7a1e3a" />
  </group>);
};
/** the arm that reaches Davi's head and pulls a memory out */
export const Grab: React.FC<{f: number; from: V; to: V}> = ({f, from, to}) => {
  const w = Math.sin(f / 5) * 0.03, q = (u: number, up: number): V => [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u + up, from[2] + (to[2] - from[2]) * u];
  const g = React.useMemo(() => tubeGeo([from, q(0.3, -0.12 + w), q(0.62, 0.1 - w), q(0.86, 0.06 + w), to], 0.085, 0.028, 44, 10), [from[0], from[1], to[0], to[1], w]);
  return <><mesh geometry={g} material={mat('#d8587c')} castShadow />{[0.2, 0.34, 0.48, 0.62, 0.76, 0.9].map((u, i) => <Sp key={u} p={q(u, [-0.14, -0.08, 0, 0.04, 0.03, -0.01][i])} s={0.05 - i * 0.004} c="#ffd0da" />)}</>;
};

// ---------------- dog Paçoca ----------------
export const Dog: React.FC<{f: number; p: V; s?: number; mode: 'swim' | 'point' | 'sit'; flip?: boolean}> = ({f, p, s = 1, mode, flip}) => {
  const t = f / 7, k = mode === 'sit' ? 0 : 1, fur = '#e89a42', cream = '#fff0d6', brown = '#a8601e';
  const leg = (x: number, z: number, rot: number) => <group position={[x, -0.08, z]} rotation={[0, 0, rot]}><Cy p={[0, -0.13, 0]} s={[0.1, 0.24, 0.1]} c={fur} /><Sp p={[0.025, -0.25, 0]} s={[0.15, 0.09, 0.13]} c={cream} /></group>;
  const tail = cached('dogtail', () => tubeGeo([[0, 0, 0], [-0.14, 0.08, 0], [-0.17, 0.25, 0]], 0.055, 0.035, 14, 10));
  return (<group position={p} scale={[s * (flip ? -1 : 1), s, s]} rotation={[0, mode === 'sit' ? -0.9 : -0.2, mode === 'point' ? -0.16 : 0]}>
    <Sp p={[0, 0, 0]} s={[0.56, 0.36, 0.34]} c={fur} /><Sp p={[0.08, -0.08, 0.05]} s={[0.36, 0.2, 0.28]} c={cream} />
    {leg(-0.17, -0.09, k * (0.3 + Math.sin(t) * 0.45))}{leg(0.16, -0.09, k * (-0.3 - Math.sin(t) * 0.45))}{leg(-0.17, 0.11, k * (0.3 - Math.sin(t) * 0.45))}
    {mode === 'point' ? <group position={[0.2, -0.04, 0.13]} rotation={[0, 0, 1.15]}><Cy p={[0, -0.16, 0]} s={[0.1, 0.3, 0.1]} c={fur} /><Sp p={[0, -0.31, 0]} s={[0.14, 0.11, 0.13]} c={cream} /></group> : leg(0.16, 0.11, k * (-0.3 + Math.sin(t) * 0.45))}
    <group position={[-0.25, 0.04, 0]} rotation={[0, 0, Math.sin(f / 3) * 0.3]}><mesh geometry={tail} material={mat(fur)} castShadow /></group>
    <group position={[0.31, 0.19, 0.02]} rotation={[0, 0, mode === 'point' ? -0.3 : 0.03]}>
      <Sp s={[0.36, 0.33, 0.32]} c={fur} /><Sp p={[0.14, -0.07, 0.05]} s={[0.24, 0.17, 0.21]} c={cream} />
      <Sp p={[0.265, -0.035, 0.07]} s={[0.085, 0.065, 0.07]} m={lit('#241726')} />
      <Eye p={[0.02, 0.05, 0.14]} r={0.043} look={[0.4, 0]} /><Eye p={[0.14, 0.05, 0.12]} r={0.04} look={[0.4, 0]} />
      <Sp p={[-0.14, -0.02, 0.13]} s={[0.13, 0.27, 0.08]} r={[0, 0, -0.35]} c={brown} /><Sp p={[0.03, 0.06, -0.17]} s={[0.13, 0.27, 0.08]} r={[0, 0, 0.35]} c={brown} />
      <Sp p={[0.17, -0.15, 0.08]} s={[0.07, 0.09, 0.04]} c="#ff7080" />
    </group>
    <B g={TORUS} p={[0.23, 0.08, 0.02]} r={[1.35, 0.55, 0]} s={[0.27, 0.27, 0.55]} c="#d8342a" />
    <Sp p={[0.29, -0.03, 0.15]} s={[0.085, 0.085, 0.03]} c="#ffd23a" />
  </group>);
};

// ---------------- jellyfish, fish ----------------
export const Jelly: React.FC<{f: number; p: V; s?: number; c?: string; i?: number}> = ({f, p, s = 1, c = '#8ff4ff', i = 0}) => {
  const t = f / 11 + i * 2, y = p[1] + Math.sin(f / 23 + i * 2) * 0.12, sq = 1 + Math.sin(t) * 0.1, ph = (Math.floor(f / 4 + i * 3) % 12 + 12) % 12;
  const arms = [0, 1, 2, 3, 4, 5].map((k) => cached(`jarm${k}_${ph}`, () => { const a = k / 6 * Math.PI * 2, w = Math.sin(ph / 12 * Math.PI * 2 + k) * 0.05, x = Math.cos(a) * 0.12, z = Math.sin(a) * 0.12;
    return tubeGeo([[x, 0, z], [x * 1.1 + w, -0.14, z], [x - w, -0.3, z], [x + w, -0.46 - (k % 2) * 0.08, z]], 0.013, 0.007, 16, 5); }));
  return (<group position={[p[0], y, p[2]]} scale={s}>
    <group scale={[sq, 2 - sq, sq]}>
      <mesh geometry={HEMI} material={soft(c, 0.6, false)} scale={[0.36, 0.42, 0.36]} layers={NOINK} />
      <mesh geometry={HEMI} material={soft(c, 0.5)} scale={[0.25, 0.3, 0.25]} layers={NOINK} />
      <mesh geometry={TORUS} material={lit(c)} rotation={[Math.PI / 2, 0, 0]} scale={[0.355, 0.355, 0.25]} layers={NOINK} />
    </group>
    {arms.map((g, k) => <mesh key={k} geometry={g} material={lit(c)} layers={NOINK} />)}
    <Sp p={[-0.05, 0.08, 0.17]} s={0.032} m={lit('#1a1a40')} sh={false} /><Sp p={[0.05, 0.08, 0.17]} s={0.032} m={lit('#1a1a40')} sh={false} />
    <Flat p={[0, 0.02, -0.05]} w={1.3} h={1.3} m={soft(c, 0.24, true, A.glowTex())} />
  </group>);
};
export const Fish: React.FC<{p: V; s?: number; c: string; stripe: string; flip?: boolean; wag?: number; glow?: boolean}> = ({p, s = 1, c, stripe, flip, wag = 0, glow}) => {
  const tail = finGeo('fishtail', [[0, 0], [0.5, 0.42], [0.36, 0], [0.5, -0.42]], 0.08);
  return (<group position={p} scale={[s * (flip ? -1 : 1), s, s]}>
    <Sp s={[1, 0.6, 0.34]} c={c} sh={false} /><Sp p={[0.02, 0, 0]} s={[0.2, 0.615, 0.355]} c={stripe} sh={false} />
    <group position={[-0.42, 0, 0]} rotation={[0, wag, 0]} scale={[-0.75, 0.75, 1]}><mesh geometry={tail} material={mat(c, 0, THREE.DoubleSide)} /></group>
    <Co p={[0, 0.3, 0]} s={[0.28, 0.22, 0.08]} r={[0, 0, -0.4]} c={stripe} />
    <Sp p={[0.3, 0.07, 0.15]} s={0.15} m={lit('#ffffff')} sh={false} /><Sp p={[0.32, 0.07, 0.215]} s={0.08} m={lit('#1a1020')} sh={false} />
    {glow && <><B p={[0.42, 0.34, 0]} s={[0.03, 0.34, 0.03]} r={[0, 0, -0.6]} c={c} /><Sp p={[0.56, 0.48, 0]} s={0.18} m={lit('#fff6a0')} /><Flat p={[0.56, 0.48, 0.05]} w={1.3} h={1.3} m={soft('#ffe870', 0.6, true, A.glowTex())} /></>}
  </group>);
};
export const School: React.FC<{f: number; p: V; n?: number; c: string; stripe: string; s?: number; dir?: 1 | -1; v?: number}> = ({f, p, n = 7, c, stripe, s = 0.2, dir = 1, v = 0.012}) => <>{Array.from({length: n}, (_, i) => {
  const x = p[0] + dir * (((f * v + h(i) * 2.4) % 14) - 7) * 0.9, y = p[1] + (h(i + 5) - 0.5) * 0.9 + Math.sin(f / 18 + i) * 0.05, z = p[2] + (h(i + 9) - 0.5);
  return <Fish key={i} p={[x, y, z]} s={s * (0.8 + h(i + 2) * 0.5)} c={c} stripe={stripe} flip={dir < 0} wag={Math.sin(f / 3 + i) * 0.5} />;
})}</>;

// ---------------- shark (faces -x) ----------------
export const Shark: React.FC<{f: number; p: V; s?: number; open?: number; flip?: boolean}> = ({f, p, s = 1, open = 0, flip}) => {
  const a = Math.sin(f / 9), g = bodyGeo('shark', 2.6, [[0, 0], [0.02, 0.1], [0.1, 0.24], [0.24, 0.38], [0.42, 0.4], [0.62, 0.3], [0.8, 0.16], [0.94, 0.07], [1, 0.05]], 0.72,
    (x, y, z) => (y < -0.07 - noise(x * 2, z * 3) * 0.05 ? '#d0dce8' : mix('#6a80a0', '#3c4c68', y * 1.6 + (noise(x * 5, y * 5, z * 5) - 0.5) * 0.6)));
  const tail = finGeo('sharktail', [[0, 0], [0.4, 0.62], [0.52, 0.6], [0.32, 0.02], [0.5, -0.34], [0.38, -0.38], [0, -0.06]], 0.035), dorsal = finGeo('sharkdorsal', [[-0.18, 0], [0.2, 0.52], [0.28, 0.5], [0.3, 0]], 0.04),
    pec = finGeo('sharkpec', [[-0.15, 0], [0.25, -0.5], [0.34, -0.48], [0.24, 0]], 0.035);
  const tooth = (x: number, y: number, z: number, down: boolean, k: number) => <Co key={`${down}${x}${z}`} p={[x, y, z]} s={[0.055 * k, 0.11 * k, 0.04 * k]} r={[0, 0, down ? Math.PI : 0]} m={lit('#f6f4ec')} />;
  const o = [0.04, 0.3, 0.52][open];
  return (<group position={p} scale={[s * (flip ? -1 : 1), s, s]}>
    <mesh geometry={g} material={vmat()} castShadow receiveShadow />
    <group position={[1.22, 0, 0]} rotation={[0, a * 0.35, 0]}><mesh geometry={tail} material={mat('#54688a')} castShadow /></group>
    <mesh geometry={dorsal} material={mat('#54688a')} position={[-0.08, 0.32, 0]} castShadow /><mesh geometry={pec} material={mat('#54688a')} position={[-0.45, -0.24, 0.26]} rotation={[0.5, 0, 0]} castShadow />
    {/* mouth: dark inside + hinged lower jaw */}
    <Sp p={[-0.88, -0.15, 0]} s={[0.5, 0.1 + o * 0.55, 0.36]} r={[0, 0, -o * 0.3]} c="#5a1026" />
    <group position={[-0.62, -0.14, 0]} rotation={[0, 0, o]}><Sp p={[-0.27, -0.06, 0]} s={[0.6, 0.15, 0.34]} r={[0, 0, 0.06]} c="#c4d0de" />
      {[0, 1, 2, 3, 4].map((i) => [-1, 1].map((z) => tooth(-0.52 + i * 0.09, 0.02, z * (0.07 + i * 0.022), false, 1 - i * 0.1)))}</group>
    {[0, 1, 2, 3, 4, 5].map((i) => [-1, 1].map((z) => tooth(-1.17 + i * 0.09, -0.115 - i * 0.012, z * (0.075 + i * 0.026), true, 1.1 - i * 0.08)))}
    <Eye p={[-0.9, 0.08, 0.2]} r={0.07} look={[-0.7, -0.2]} brow="#2a364c" angry={0.5} />
    {[0, 1, 2].map((i) => <B key={i} p={[-0.38 + i * 0.1, -0.02, 0.285]} s={[0.022, 0.2, 0.02]} r={[0, 0, -0.18]} c="#2a364c" />)}
  </group>);
};

// ---------------- anglerfish (the thing behind the false mother; faces -x) ----------------
export const Angler: React.FC<{f: number; p: V; mouth?: number}> = ({f, p, mouth = 1}) => {
  const body = cached('angler', () => { const g = new THREE.SphereGeometry(1, 64, 44); const q = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3();
    for (let i = 0; i < q.count; i++) { v.fromBufferAttribute(q, i); const n = noise(v.x * 4, v.y * 4, v.z * 4); v.multiplyScalar(1 + (n - 0.5) * 0.12); v.x *= 1.25; v.z *= 0.62;
      if (v.x < -0.5 && v.y < 0.25 && v.y > -0.65) v.x = -0.5 + (v.x + 0.5) * 0.15; q.setXYZ(i, v.x, v.y, v.z); }
    g.deleteAttribute('uv'); g.computeVertexNormals(); return paintGeo(g, (x, y, z) => (noise(x * 7, y * 7, z * 7) > 0.66 ? '#5a4478' : mix('#38284e', '#1a1028', -y))); });
  const lure = cached('anglerlure', () => tubeGeo([[-0.25, 0.85, 0], [-0.55, 1.45, 0.1], [-1.0, 1.5, 0.3], [-1.05, 1.25, 0.6]], 0.05, 0.022, 30, 8));
  const tail = finGeo('anglertail', [[0, 0], [0.55, 0.5], [0.45, 0], [0.6, -0.55]], 0.05);
  const o = mouth ? 0.28 + 0.06 * Math.sin(f / 5) : 0.05;
  return (<group position={p}>
    <mesh geometry={body} material={vmat()} castShadow />
    <group position={[1.15, 0, 0]} rotation={[0, Math.sin(f / 12) * 0.3, 0]}><mesh geometry={tail} material={mat('#42305c')} /></group>
    <Sp p={[-0.5, -0.2, 0.06]} s={[1.0, 0.65 + o, 0.9]} c="#4a0c24" />
    {Array.from({length: 9}, (_, i) => { const u = i / 8, x = -1.08 + u * 0.75; return <Co key={'t' + i} p={[x, 0.2 + Math.sin(u * 3) * 0.08, 0.3 + Math.sin(u * 2.6) * 0.3]} s={[0.11, 0.3 - (i % 2) * 0.1, 0.09]} r={[0, 0, Math.PI]} m={lit('#f0ecd8')} />; })}
    <group position={[-0.15, -0.35, 0]} rotation={[0, 0, o]}>
      <Sp p={[-0.5, -0.27, 0.03]} s={[1.35, 0.3, 0.92]} c="#2e2044" />
      {Array.from({length: 9}, (_, i) => { const u = i / 8, x = -1.07 + u * 0.8; return <Co key={'b' + i} p={[x, -0.1, 0.24 + Math.sin(u * 2.8) * 0.28]} s={[0.1, 0.28 - (i % 2) * 0.09, 0.08]} m={lit('#f0ecd8')} />; })}
    </group>
    <Sp p={[-0.28, 0.52, 0.52]} s={0.36} m={lit('#ffe070')} /><Sp p={[-0.33, 0.5, 0.69]} s={[0.07, 0.24, 0.05]} m={lit('#140820')} />
    <B p={[-0.28, 0.76, 0.6]} s={[0.46, 0.09, 0.14]} r={[0, 0, -0.35]} c="#42305c" />
    <mesh geometry={lure} material={mat('#6a4c90')} />
    <Sp p={[-1.05, 1.24, 0.6]} s={0.16} m={lit('#fff2b0')} /><Flat p={[-1.05, 1.24, 0.75]} w={0.9} h={0.9} m={soft('#ffd060', 0.7, true, A.glowTex())} />
  </group>);
};

// ---------------- the sea creature that charges the price ----------------
export const Leviathan: React.FC<{f: number; p: V; eye?: number; s?: number}> = ({f, p, eye = 1, s = 1}) => {
  const ph = (Math.floor(f / 6) % 16 + 16) % 16, t = ph / 16 * Math.PI * 2;
  const dome = cached('levidome', () => { const g = new THREE.SphereGeometry(1, 80, 48, 0, Math.PI * 2, 0, Math.PI * 0.62); const q = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3();
    for (let i = 0; i < q.count; i++) { v.fromBufferAttribute(q, i); v.multiplyScalar(1 + (noise(v.x * 5, v.y * 5, v.z * 5) - 0.5) * 0.11); q.setXYZ(i, v.x * 2.5, v.y * 1.75, v.z * 0.9); }
    g.deleteAttribute('uv'); g.computeVertexNormals(); return paintGeo(g, (x, y, z) => mix(mix('#2a2068', '#120c34', 0.6 - y * 0.5), '#5a48b0', Math.max(0, noise(x * 3.5, y * 3.5, z * 3.5) - 0.62) * 3)); });
  const arms = Array.from({length: 11}, (_, i) => cached(`leviarm${i}_${ph}`, () => { const x = -2.15 + i * 0.43, z = (i % 2 ? 0.35 : -0.3), w = Math.sin(t + i * 0.9) * 0.2;
    return tubeGeo([[x, -0.4, z], [x + w, -1.05, z], [x - w, -1.7, z + 0.1], [x + w * 1.4, -2.35, z], [x + w * 0.4, -2.75, z]], 0.2 - (i % 3) * 0.03, 0.03, 36, 10); }));
  const open = Math.max(0.08, eye);
  return (<group position={p} scale={s}>
    <mesh geometry={dome} material={vmat()} castShadow />
    {arms.map((g, i) => <mesh key={i} geometry={g} material={mat(i % 2 ? '#241a5c' : '#30246e')} />)}
    {arms.map((_, i) => [0, 1, 2].map((k) => <Sp key={i + '-' + k} p={[-2.15 + i * 0.43 + Math.sin(t + i * 0.9) * (k - 1) * 0.16, -1.1 - k * 0.55, (i % 2 ? 0.35 : -0.3) + 0.17]} s={0.07 - k * 0.012} m={lit(i % 2 ? '#8ff0ff' : '#d89aff')} />))}
    {Array.from({length: 9}, (_, i) => { const u = (i - 4) / 4.6; return <Co key={i} p={[u * 2.2, Math.sqrt(1 - u * u * 0.85) * 1.74, 0]} s={[0.24, 0.5 - (i % 2) * 0.16, 0.18]} r={[0, 0, -u * 0.9]} c="#3a2c88" />; })}
    {Array.from({length: 44}, (_, i) => { const x = (h(i + 3) - 0.5) * 4.2, y = h(i + 11) * 1.3 - 0.35, z = 0.9 * Math.sqrt(Math.max(0, 1 - (x / 2.5) ** 2 - (y / 1.75) ** 2)); return z > 0.1 && Math.hypot(x + 0.55, y - 0.15) > 0.7 ? <Sp key={'g' + i} p={[x, y, z + 0.02]} s={0.03 + h(i) * 0.05} m={lit(i % 2 ? '#9ae0ff' : '#d8a0ff')} /> : null; })}
    {/* one enormous eye */}
    <group position={[-0.55, 0.18, 0.74]}>
      <Sp s={[1.0, 0.76 * open, 0.42]} m={lit('#ffd45a')} /><Sp p={[-0.05, 0, 0.14]} s={[0.54, 0.66 * open, 0.24]} m={lit('#ff941f')} /><Sp p={[-0.08, 0, 0.25]} s={[0.17, 0.6 * open, 0.1]} m={lit('#14041e')} /><Sp p={[-0.23, 0.17 * open, 0.27]} s={[0.12, 0.09 * open, 0.05]} m={lit('#ffffff')} />
      <B g={TORUS} p={[0, 0, 0.06]} s={[1.06, 0.82 * open + 0.05, 1.5]} c="#5a48b0" />
      <B p={[0, 0.48, 0.18]} s={[1.25, 0.15, 0.22]} r={[0, 0, -0.14]} c="#4a3aa0" />
    </group>
    <B p={[-0.35, -0.5, 0.86]} s={[1.5, 0.05, 0.08]} r={[0, 0, 0.05]} c="#0c0824" />
    <Flat p={[-0.55, 0.18, 1.15]} w={2.4} h={2.0} m={soft('#ffb840', 0.22, true, A.glowTex())} />
  </group>);
};
