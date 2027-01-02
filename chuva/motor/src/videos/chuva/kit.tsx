// Furniture and scenery pieces shared by the sets (all toon-lit 3D geometry, original designs).
import React from 'react';
import * as THREE from 'three';
import {B, Cy, Sp, Co, Flat, HEMI, TORUS, CYL, BOX, SPH, mat, tmat, lit, soft, cached, tubeGeo, h, type V} from './geo';
import {NOINK} from '../../engine/look/ink';
import * as A from './art';

const plane = new THREE.PlaneGeometry(1, 1);
/** a painted surface that only receives shadows (walls, floors, rugs) */
export const Surf: React.FC<{p: V; w: number; hh: number; m: THREE.Material; r?: V}> = ({p, w, hh, m, r}) => <mesh geometry={plane} material={m} position={p} rotation={r} scale={[w, hh, 1]} receiveShadow />;
export const Floor: React.FC<{t: THREE.Texture; rep?: [number, number]; z?: number; w?: number; d?: number; y?: number}> = ({t, rep = [5, 4], z = 1, w = 14, d = 10, y = 0}) =>
  <Surf p={[0, y, z]} w={w} hh={d} r={[-Math.PI / 2, 0, 0]} m={tmat(t, rep[0], rep[1])} />;
export const Glow: React.FC<{p: V; w: number; hh?: number; c: string; o?: number}> = ({p, w, hh, c, o = 0.5}) => <Flat p={p} w={w} h={hh ?? w} m={soft(c, o, true, A.glowTex())} />;
export const Card: React.FC<{p: V; w: number; hh: number; t: THREE.Texture; r?: V; cut?: boolean}> = ({p, w, hh, t, r, cut = true}) =>
  <mesh geometry={plane} material={tmat(t, 1, 1, cut)} position={p} rotation={r} scale={[w, hh, 1]} receiveShadow />;

/** room shell: back wall, angled side walls, skirting and cornice */
export const Room: React.FC<{wall: THREE.Texture; floor: THREE.Texture; trim?: string; rep?: [number, number]; frep?: [number, number]; back?: number}> = ({wall, floor, trim = '#f4ead6', rep = [8, 3], frep = [6, 5], back = -2.5}) => (<>
  <Floor t={floor} rep={frep} />
  <Surf p={[0, 3.6, back]} w={11} hh={7.2} m={tmat(wall, rep[0], rep[1] * 1.5)} />
  <Surf p={[-5.0, 3.6, back + 2.6]} w={5.6} hh={7.2} r={[0, Math.PI / 2 - 0.25, 0]} m={tmat(wall, rep[0] / 2, rep[1] * 1.5)} />
  <Surf p={[5.0, 3.6, back + 2.6]} w={5.6} hh={7.2} r={[0, -Math.PI / 2 + 0.25, 0]} m={tmat(wall, rep[0] / 2, rep[1] * 1.5)} />
  <B p={[0, 0.08, back + 0.03]} s={[11, 0.16, 0.06]} c={trim} />
  <B p={[0, 3.35, back + 0.04]} s={[11, 0.1, 0.08]} c={trim} />
</>);
export const Window: React.FC<{p: V; w?: number; hh?: number; view?: THREE.Texture; frame?: string; curtain?: string}> = ({p, w = 1.5, hh = 1.2, view, frame = '#fbf6ea', curtain}) => (<group position={p}>
  <mesh geometry={plane} material={new THREE.MeshBasicMaterial({map: view ?? A.skyTex('win', '#6ab8f8', '#d8f0ff')})} scale={[w, hh, 1]} />
  {[[0, hh / 2, w + 0.12, 0.09], [0, -hh / 2, w + 0.22, 0.11], [-w / 2, 0, 0.09, hh], [w / 2, 0, 0.09, hh], [0, 0, 0.05, hh], [0, 0, w, 0.05]].map(([x, y, a, b], i) => <B key={i} p={[x, y, 0.04]} s={[a, b, 0.08]} c={frame} />)}
  {curtain && [-1, 1].map((k) => <group key={k} position={[k * (w / 2 + 0.16), 0, 0.14]}>
    {[-0.1, 0, 0.1].map((x, i) => <Cy key={i} p={[x, -0.03, i === 1 ? 0.03 : 0]} s={[0.14, hh + 0.28, 0.08]} c={curtain} />)}</group>)}
  {curtain && <B p={[0, hh / 2 + 0.14, 0.14]} s={[w + 0.75, 0.06, 0.06]} c="#8a5a32" />}
</group>);
export const Picture: React.FC<{p: V; w: number; hh: number; t: THREE.Texture; frame?: string; rz?: number}> = ({p, w, hh, t, frame = '#8a5a32', rz = 0}) => (<group position={p} rotation={[0, 0, rz]}>
  <B p={[0, 0, 0]} s={[w + 0.07, hh + 0.07, 0.04]} c={frame} /><Card p={[0, 0, 0.025]} w={w} hh={hh} t={t} /></group>);
export const Table: React.FC<{p: V; w?: number; d?: number; hh?: number; c?: string; cloth?: string}> = ({p, w = 1.2, d = 0.7, hh = 0.62, c = '#a8703a', cloth}) => (<group position={p}>
  <B p={[0, hh, 0]} s={[w, 0.07, d]} c={c} />
  {cloth && <><B p={[0, hh + 0.045, 0]} s={[w + 0.04, 0.025, d + 0.04]} c={cloth} /><B p={[0, hh - 0.08, d / 2 + 0.02]} s={[w + 0.04, 0.24, 0.015]} c={cloth} /></>}
  {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Cy key={i} p={[a * (w / 2 - 0.08), hh / 2, b * (d / 2 - 0.08)]} s={[0.07, hh, 0.07]} c="#6a4428" />)}
</group>);
export const Chair: React.FC<{p: V; r?: number; c?: string}> = ({p, r = 0, c = '#c8603a'}) => (<group position={p} rotation={[0, r, 0]}>
  <B p={[0, 0.4, 0]} s={[0.42, 0.07, 0.4]} c={c} /><B p={[0, 0.74, -0.18]} s={[0.42, 0.24, 0.05]} c={c} />
  {[-0.18, 0.18].map((x) => <B key={x} p={[x, 0.58, -0.18]} s={[0.05, 0.4, 0.05]} c="#6a4428" />)}
  {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <B key={i} p={[a * 0.17, 0.19, b * 0.16]} s={[0.05, 0.38, 0.05]} c="#6a4428" />)}
</group>);
export const Plant: React.FC<{p: V; s?: number; pot?: string}> = ({p, s = 1, pot = '#c86a3a'}) => (<group position={p} scale={s}>
  <Cy p={[0, 0.17, 0]} s={[0.3, 0.34, 0.3]} c={pot} /><Cy p={[0, 0.35, 0]} s={[0.35, 0.06, 0.35]} c={pot} />
  {Array.from({length: 11}, (_, i) => { const a = i * 2.4, r = 0.06 + h(i) * 0.14, y = 0.46 + h(i + 3) * 0.34; return <Sp key={i} p={[Math.cos(a) * r, y, Math.sin(a) * r]} s={[0.16, 0.25, 0.1]} r={[Math.sin(a) * 0.5, a, Math.cos(a) * 0.6]} c={i % 3 ? '#3f9a54' : '#6ab85a'} />; })}
</group>);
export const FloorLamp: React.FC<{p: V; shade?: string}> = ({p, shade = '#f2d27a'}) => (<group position={p}>
  <Cy p={[0, 0.02, 0]} s={[0.36, 0.04, 0.36]} c="#5a4a50" /><Cy p={[0, 0.75, 0]} s={[0.04, 1.5, 0.04]} c="#5a4a50" />
  <B p={[0, 1.56, 0]} s={[0.44, 0.32, 0.44]} g={new THREE.CylinderGeometry(0.3, 0.5, 1, 20)} m={lit(shade)} sh={false} /><Glow p={[0, 1.55, 0.05]} w={1.5} c="#ffd890" o={0.3} />
</group>);
export const Shelf: React.FC<{p: V; w?: number; n?: number; seed?: number; c?: string}> = ({p, w = 1.2, n = 3, seed = 1, c = '#8a5a32'}) => (<group position={p}>
  <B p={[0, n * 0.21, -0.13]} s={[w, n * 0.42 + 0.06, 0.03]} c="#5a3a24" />
  {[-1, 1].map((k) => <B key={k} p={[k * w / 2, n * 0.21, 0]} s={[0.05, n * 0.42 + 0.08, 0.3]} c={c} />)}
  {Array.from({length: n + 1}, (_, i) => <B key={i} p={[0, i * 0.42, 0]} s={[w, 0.045, 0.3]} c={c} />)}
  {Array.from({length: n}, (_, j) => { let x = -w / 2 + 0.1; const out: React.ReactNode[] = []; for (let i = 0; x < w / 2 - 0.14; i++) { const bw = 0.05 + h(seed + j * 17 + i) * 0.07, bh = 0.2 + h(seed + i + j) * 0.12;
    out.push(<B key={i} p={[x + bw / 2, j * 0.42 + bh / 2 + 0.025, 0]} s={[bw * 0.88, bh, 0.2]} c={['#d8503a', '#3f8ad8', '#f2b234', '#3f9a5a', '#a862c8', '#f4ead6'][(i + j * 2 + seed) % 6]} />); x += bw + 0.005; } return <React.Fragment key={j}>{out}</React.Fragment>; })}
</group>);
export const Sofa: React.FC<{p: V; w?: number; c?: string; r?: number}> = ({p, w = 1.9, c = '#3f7a8a', r = 0}) => (<group position={p} rotation={[0, r, 0]}>
  <B p={[0, 0.26, 0]} s={[w, 0.26, 0.75]} c={c} /><B p={[0, 0.66, -0.3]} s={[w, 0.6, 0.2]} c={c} />
  {[-1, 1].map((k) => <React.Fragment key={k}><B p={[k * (w / 2 + 0.06), 0.4, 0]} s={[0.18, 0.54, 0.8]} c={c} /><Cy p={[k * (w / 2 + 0.06), 0.67, 0]} r={[Math.PI / 2, 0, 0]} s={[0.2, 0.8, 0.2]} c={c} /></React.Fragment>)}
  {[-1, 0, 1].map((k) => <B key={k} p={[k * w / 3.2, 0.44, 0.06]} s={[w / 3.3, 0.14, 0.6]} c={c} />)}
  <B p={[-w * 0.3, 0.64, -0.13]} s={[0.36, 0.32, 0.12]} r={[0, 0, 0.25]} c="#f2b234" />
</group>);
export const Fridge: React.FC<{p: V; photo: THREE.Texture}> = ({p, photo}) => (<group position={p}>
  <B p={[0, 0.95, 0]} s={[0.92, 1.9, 0.66]} c="#e8f0f2" /><B p={[0, 1.33, 0.34]} s={[0.9, 0.02, 0.02]} c="#8a9aa4" />
  <B p={[-0.36, 1.58, 0.36]} s={[0.045, 0.34, 0.04]} c="#a8b4bc" /><B p={[-0.36, 0.95, 0.36]} s={[0.045, 0.5, 0.04]} c="#a8b4bc" />
  <Card p={[0.07, 0.98, 0.345]} w={0.42} hh={0.46} t={photo} />
  <Sp p={[0.07, 1.22, 0.36]} s={0.07} c="#d8342a" />
  {[[0.28, 1.66, '#f2b234'], [-0.1, 1.7, '#3f8ad8'], [0.3, 0.52, '#3f9a5a']].map(([x, y, c], i) => <B key={i} p={[x as number, y as number, 0.34]} s={[0.1, 0.1, 0.02]} c={c as string} />)}
</group>);
export const Counter: React.FC<{p: V; w: number; c?: string; top?: string}> = ({p, w, c = '#5a8ab0', top = '#e8dcc8'}) => (<group position={p}>
  <B p={[0, 0.34, 0]} s={[w, 0.68, 0.56]} c={c} /><B p={[0, 0.71, 0.02]} s={[w + 0.08, 0.07, 0.64]} c={top} />
  {Array.from({length: Math.max(1, Math.round(w / 0.55))}, (_, i, ) => { const n = Math.max(1, Math.round(w / 0.55)), x = -w / 2 + (i + 0.5) * w / n; return <React.Fragment key={i}><B p={[x, 0.33, 0.29]} s={[w / n - 0.06, 0.52, 0.02]} c={c} /><B p={[x, 0.53, 0.32]} s={[0.14, 0.03, 0.03]} c="#f4ead6" /></React.Fragment>; })}
</group>);
export const Balloon: React.FC<{p: V; c: string; f: number; i: number}> = ({p, c, f, i}) => { const y = Math.sin(f / 23 + i * 1.7) * 0.06, x = Math.sin(f / 37 + i) * 0.04; return (<group position={[p[0] + x, p[1] + y, p[2]]}>
  <Sp p={[0, 0, 0]} s={[0.34, 0.42, 0.34]} c={c} /><Co p={[0, -0.23, 0]} s={[0.07, 0.07, 0.07]} c={c} /><B p={[0, -0.6, 0]} s={[0.007, 0.7, 0.007]} c="#e8e0d0" sh={false} /></group>); };
export const Bunting: React.FC<{y: number; z: number; x0?: number; x1?: number; f: number}> = ({y, z, x0 = -4, x1 = 4, f}) => <>{Array.from({length: 26}, (_, i) => { const u = i / 25, x = x0 + (x1 - x0) * u, yy = y - Math.sin(u * Math.PI * 2) ** 2 * 0.22;
  return <B key={i} p={[x, yy, z]} s={[0.16, 0.2, 0.01]} r={[0, 0, Math.PI + Math.sin(f / 15 + i) * 0.12]} g={new THREE.ConeGeometry(0.7, 1, 3)} c={['#d8503a', '#f2b234', '#3f9a8a', '#5a6ad0', '#e07a9a'][i % 5]} />; })}</>;
export const Bulbs: React.FC<{y: number; z: number; x0?: number; x1?: number; f: number}> = ({y, z, x0 = -4, x1 = 4, f}) => <>{Array.from({length: 17}, (_, i) => { const u = i / 16, x = x0 + (x1 - x0) * u, yy = y - Math.sin(u * Math.PI * 3) ** 2 * 0.2, c = ['#ffe090', '#ff9ac0', '#9ae0ff'][i % 3];
  return <group key={i} position={[x, yy, z]}><Sp p={[0, 0, 0]} s={0.09} m={lit(c)} sh={false} /><Glow p={[0, 0, 0.05]} w={0.5} c={c} o={0.28 + 0.06 * Math.sin(f / 9 + i)} /></group>; })}</>;
export const Chandelier: React.FC<{p: V}> = ({p}) => (<group position={p}>
  <Cy p={[0, 0.4, 0]} s={[0.03, 0.8, 0.03]} c="#c8a24a" /><B p={[0, 0, 0]} g={TORUS} s={[0.9, 0.9, 0.9]} r={[Math.PI / 2, 0, 0]} c="#e8c060" />
  {Array.from({length: 8}, (_, i) => { const a = i / 8 * 6.283, x = Math.cos(a) * 0.45, z = Math.sin(a) * 0.45; return <group key={i} position={[x, 0.08, z]}><Cy p={[0, 0, 0]} s={[0.035, 0.15, 0.035]} c="#fbf6ea" /><Sp p={[0, 0.11, 0]} s={[0.05, 0.09, 0.05]} m={lit('#ffd870')} sh={false} /><Sp p={[0, -0.16, 0]} s={[0.04, 0.09, 0.04]} m={lit('#dff4ff')} sh={false} /></group>; })}
  <Glow p={[0, 0.05, 0.4]} w={2.2} c="#ffd890" o={0.22} />
</group>);
export const Stool: React.FC<{p: V; c?: string}> = ({p, c = '#a8703a'}) => <group position={p}><Cy p={[0, 0.42, 0]} s={[0.36, 0.07, 0.36]} c={c} />{[-1, 1].map((k) => <B key={k} p={[k * 0.1, 0.2, 0]} s={[0.05, 0.42, 0.05]} c="#5a3a24" />)}</group>;
export const Cake: React.FC<{p: V; s?: number}> = ({p, s = 1}) => (<group position={p} scale={s}>
  <Cy p={[0, 0.015, 0]} s={[0.44, 0.03, 0.44]} c="#dfe4f0" /><Cy p={[0, 0.09, 0]} s={[0.34, 0.13, 0.34]} c="#f4d890" /><Cy p={[0, 0.16, 0]} s={[0.36, 0.035, 0.36]} c="#e07a9a" />
  {Array.from({length: 7}, (_, i) => <Sp key={i} p={[Math.cos(i * 0.9) * 0.13, 0.19, Math.sin(i * 0.9) * 0.13]} s={0.045} c="#d8342a" />)}
</group>);
export const Crate: React.FC<{p: V; s?: V; c?: string; label?: string; r?: number}> = ({p, s = [0.6, 0.5, 0.5], c = '#c79a5c', label, r = 0}) => (<group position={p} rotation={[0, r, 0]}>
  <B p={[0, s[1] / 2, 0]} s={s} c={c} /><B p={[0, s[1] + 0.005, 0]} s={[0.1, 0.015, s[2]]} c="#e8d0a0" /><B p={[0, s[1] / 2, s[2] / 2 + 0.005]} s={[0.1, s[1], 0.01]} c="#e8d0a0" />
  {label && <Card p={[0, s[1] * 0.5, s[2] / 2 + 0.016]} w={s[0] * 0.86} hh={s[0] * 0.215} t={A.sign(label, '#fbf6ea', '#2a4a8a', 512, 128)} />}
</group>);
export const Wheel: React.FC<{p: V; r?: number; hub?: string}> = ({p, r = 0.25, hub = '#dfe4ea'}) => <group position={p}><Cy p={[0, 0, 0]} r={[Math.PI / 2, 0, 0]} s={[r * 2, 0.17, r * 2]} c="#24222c" /><Cy p={[0, 0, 0.095]} r={[Math.PI / 2, 0, 0]} s={[r * 1.1, 0.03, r * 1.1]} c={hub} /><Cy p={[0, 0, 0.115]} r={[Math.PI / 2, 0, 0]} s={[r * 0.35, 0.03, r * 0.35]} c="#8a94a0" /></group>;
/** a car, side on (nose to +x). kind: sport (low, wedge, spoiler) or classic (round, tall) */
export const Car: React.FC<{p: V; c: string; kind?: 'sport' | 'classic'; r?: V; s?: number}> = ({p, c, kind = 'sport', r, s = 1}) => (<group position={p} rotation={r} scale={s}>
  {kind === 'sport' ? <>
    <B p={[0, 0.4, 0]} s={[2.3, 0.3, 1.0]} c={c} /><B p={[1.28, 0.34, 0]} s={[0.42, 0.18, 0.96]} r={[0, 0, -0.16]} c={c} />
    <B p={[-0.2, 0.68, 0]} s={[0.95, 0.28, 0.84]} c={c} /><B p={[0.38, 0.65, 0]} s={[0.46, 0.06, 0.82]} r={[0, 0, -0.62]} c="#9ad8f8" /><B p={[-0.2, 0.7, 0.43]} s={[0.72, 0.18, 0.02]} c="#9ad8f8" />
    <B p={[-1.13, 0.74, 0]} s={[0.22, 0.05, 1.06]} c="#24222c" />{[-0.4, 0.4].map((z) => <B key={z} p={[-1.1, 0.62, z]} s={[0.08, 0.2, 0.06]} c="#24222c" />)}
    <B p={[0, 0.27, 0.51]} s={[2.2, 0.07, 0.02]} c="#24222c" /><B p={[0, 0.46, 0.51]} s={[1.5, 0.035, 0.02]} c="#fbf6ea" />
  </> : <>
    <B p={[0, 0.46, 0]} s={[1.9, 0.36, 0.95]} c={c} /><Cy p={[0.9, 0.46, 0]} r={[Math.PI / 2, 0, 0]} s={[0.5, 0.94, 0.5]} c={c} /><Cy p={[-0.9, 0.46, 0]} r={[Math.PI / 2, 0, 0]} s={[0.46, 0.94, 0.46]} c={c} />
    <B p={[-0.15, 0.8, 0]} s={[0.9, 0.34, 0.86]} c={c} /><Cy p={[-0.15, 0.97, 0]} r={[Math.PI / 2, 0, 0]} s={[0.84, 0.84, 0.34]} c={c} />
    {[-0.36, 0.08].map((x) => <B key={x} p={[x, 0.84, 0.44]} s={[0.36, 0.24, 0.02]} c="#bfe4f8" />)}
    <B p={[0, 0.3, 0]} s={[2.34, 0.08, 1.0]} c="#dfe4ea" />
  </>}
  <Sp p={[kind === 'sport' ? 1.38 : 1.14, 0.45, 0.36]} s={0.15} m={lit('#fff2b0')} sh={false} /><B p={[kind === 'sport' ? -1.16 : -1.12, 0.47, 0.36]} s={[0.05, 0.1, 0.18]} c="#d8342a" />
  {[-0.74, 0.8].map((x) => <React.Fragment key={x}><Wheel p={[x, 0.26, 0.48]} r={0.26} /><Wheel p={[x, 0.26, -0.48]} r={0.26} /></React.Fragment>)}
</group>);
/** simple exterior building with lit windows */
export const Block: React.FC<{p: V; w: number; hh: number; c: string; d?: number; lights?: boolean; trim?: string}> = ({p, w, hh, c, d = 1, lights, trim = '#f4ead6'}) => (<group position={p}>
  <B p={[0, hh / 2, 0]} s={[w, hh, d]} c={c} /><B p={[0, hh + 0.06, 0]} s={[w + 0.14, 0.12, d + 0.14]} c={trim} />
  {Array.from({length: Math.floor((hh - 0.7) / 0.62)}, (_, j) => Array.from({length: Math.floor(w / 0.55)}, (_, i) => { const n = Math.floor(w / 0.55), x = -w / 2 + (i + 0.5) * w / n, y = 1.05 + j * 0.62, on = lights && h(i * 7 + j * 13 + w) > 0.55;
    return <React.Fragment key={j + '.' + i}><B p={[x, y, d / 2]} s={[0.32, 0.36, 0.04]} m={on ? lit('#ffd880') : mat('#3a5a80', 0.8)} sh={false} /><B p={[x, y - 0.21, d / 2 + 0.03]} s={[0.4, 0.05, 0.1]} c={trim} sh={false} /></React.Fragment>; }))}
</group>);
export const Tree: React.FC<{p: V; s?: number; c?: string}> = ({p, s = 1, c = '#4f9a4a'}) => (<group position={p} scale={s}>
  <Cy p={[0, 0.5, 0]} s={[0.16, 1.0, 0.16]} c="#7a5234" />
  {[[0, 1.35, 0, 0.9], [-0.35, 1.12, 0.1, 0.62], [0.36, 1.15, -0.05, 0.66], [0.05, 1.75, 0, 0.6]].map(([x, y, z, k], i) => <Sp key={i} p={[x, y, z]} s={[k, k * 0.85, k]} c={i % 2 ? '#6ab04a' : c} />)}
</group>);
export const StreetLamp: React.FC<{p: V; on?: boolean}> = ({p, on}) => (<group position={p}>
  <Cy p={[0, 1.3, 0]} s={[0.08, 2.6, 0.08]} c="#3a3a4a" /><Cy p={[0, 0.06, 0]} s={[0.24, 0.12, 0.24]} c="#3a3a4a" />
  <Sp p={[0, 2.68, 0]} s={0.24} m={lit(on ? '#ffe8a0' : '#f4f0e0')} sh={false} /><Co p={[0, 2.86, 0]} s={[0.34, 0.16, 0.34]} c="#3a3a4a" />
  {on && <Glow p={[0, 2.68, 0.1]} w={1.7} c="#ffd880" o={0.4} />}
</group>);
export const Bench: React.FC<{p: V}> = ({p}) => (<group position={p}>
  {[0, 1, 2].map((i) => <B key={i} p={[0, 0.4, -0.13 + i * 0.14]} s={[1.5, 0.05, 0.12]} c="#b8743a" />)}
  {[0, 1].map((i) => <B key={i} p={[0, 0.62 + i * 0.17, -0.24]} s={[1.5, 0.13, 0.04]} c="#b8743a" />)}
  {[-0.66, 0.66].map((x) => <React.Fragment key={x}><B p={[x, 0.2, 0]} s={[0.07, 0.4, 0.42]} c="#3a3a4a" /><B p={[x, 0.62, -0.26]} s={[0.07, 0.5, 0.05]} c="#3a3a4a" /></React.Fragment>)}
</group>);
export const Bicycle: React.FC<{p: V; c?: string; s?: number}> = ({p, c = '#2a62c8', s = 1}) => { const bar = (a: [number, number], b: [number, number], k: string, col = c, t = 0.04) => { const dx = b[0] - a[0], dy = b[1] - a[1];
    return <B key={k} p={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0]} s={[Math.hypot(dx, dy), t, t]} r={[0, 0, Math.atan2(dy, dx)]} c={col} />; };
  return (<group position={p} scale={s}>
    {[-0.52, 0.52].map((x) => <group key={x} position={[x, 0.32, 0]}><B p={[0, 0, 0]} g={TORUS} s={[0.6, 0.6, 0.9]} c="#2a2830" />
      {[0, 1, 2, 3].map((i) => <B key={i} p={[0, 0, 0]} s={[0.56, 0.008, 0.008]} r={[0, 0, i * Math.PI / 4]} c="#c8ccd4" />)}<Sp p={[0, 0, 0]} s={0.07} c="#c8ccd4" /></group>)}
    {bar([-0.52, 0.32], [-0.12, 0.34], 'a')}{bar([-0.12, 0.34], [-0.24, 0.72], 'b')}{bar([-0.52, 0.32], [-0.24, 0.68], 'c')}{bar([-0.12, 0.34], [0.36, 0.68], 'd')}{bar([-0.24, 0.7], [0.36, 0.7], 'e')}{bar([0.52, 0.32], [0.34, 0.82], 'f')}
    {bar([0.34, 0.82], [0.22, 0.88], 'g', '#c8ccd4')}
    <B p={[-0.25, 0.77, 0]} s={[0.22, 0.06, 0.1]} c="#5a3a24" />
    <B p={[0.54, 0.68, 0.02]} s={[0.22, 0.17, 0.22]} c="#a8703a" />
  </group>); };
export const NOINK_L = NOINK;
export {tubeGeo, cached, BOX, CYL, SPH, HEMI, TORUS};
