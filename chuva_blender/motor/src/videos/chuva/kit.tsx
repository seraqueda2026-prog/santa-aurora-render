// Furniture and scenery pieces shared by the sets (all toon-lit 3D geometry, original designs).
import React from 'react';
import * as THREE from 'three';
import {B, Cy, Sp, Co, Flat, HEMI, TORUS, CYL, BOX, SPH, mat, tmat, lit, soft, cached, tubeGeo, h, type V} from './geo';
import {NOINK} from '../../engine/look/ink';
import {Model} from '../../engine/models/models';
import * as A from './art';

const plane = new THREE.PlaneGeometry(1, 1);
const n2 = (x: number) => x.toFixed(2);
/** a piece modelled in Blender (../../../../blender/props.py) */
export const M3: React.FC<{model: string; p?: V; r?: V; s?: number; c?: Record<string, string>; gloss?: number; clean?: boolean}> = ({model, ...q}) => <Model model={`prop_${model}`} receive {...q} />;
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
export const Table: React.FC<{p: V; w?: number; d?: number; hh?: number; c?: string; cloth?: string}> = ({p, w = 1.2, d = 0.7, hh = 0.62, c = '#a8703a', cloth}) =>
  <M3 model={`table_${n2(w)}x${n2(d)}x${n2(hh)}${cloth ? '_cloth' : ''}`} p={p} c={{main: c, ...(cloth ? {cloth} : {})}} />;
export const Chair: React.FC<{p: V; r?: number; c?: string}> = ({p, r = 0, c = '#c8603a'}) => <M3 model="chair" p={p} r={[0, r, 0]} c={{main: c}} />;
export const Plant: React.FC<{p: V; s?: number; pot?: string}> = ({p, s = 1, pot = '#c86a3a'}) => <M3 model="plant" p={p} s={s} c={{main: pot}} />;
export const FloorLamp: React.FC<{p: V; shade?: string}> = ({p, shade = '#f2d27a'}) => <group position={p}><M3 model="floorlamp" c={{lit: shade}} /><Glow p={[0, 1.55, 0.05]} w={1.5} c="#ffd890" o={0.3} /></group>;
export const Shelf: React.FC<{p: V; w?: number; n?: number; seed?: number; c?: string}> = ({p, w = 1.2, n = 3, seed = 1, c = '#8a5a32'}) => <M3 model={`shelf_${n2(w)}_${n}_${seed}`} p={p} c={{main: c}} />;
export const Sofa: React.FC<{p: V; w?: number; c?: string; r?: number}> = ({p, w = 1.9, c = '#3f7a8a', r = 0}) => <M3 model={`sofa_${n2(w)}`} p={p} r={[0, r, 0]} c={{main: c}} />;
export const Fridge: React.FC<{p: V; photo: THREE.Texture}> = ({p, photo}) => <group position={p}><M3 model="fridge" /><Card p={[0.07, 0.98, 0.342]} w={0.42} hh={0.46} t={photo} /></group>;
export const Counter: React.FC<{p: V; w: number; c?: string; top?: string}> = ({p, w, c = '#5a8ab0', top = '#e8dcc8'}) => <M3 model={`counter_${n2(w)}`} p={p} c={{main: c, top}} />;
export const Balloon: React.FC<{p: V; c: string; f: number; i: number}> = ({p, c, f, i}) => { const y = Math.sin(f / 23 + i * 1.7) * 0.06, x = Math.sin(f / 37 + i) * 0.04; return (<group position={[p[0] + x, p[1] + y, p[2]]}>
  <M3 model="balloon" c={{main: c}} gloss={1} /><B p={[0, -0.6, 0]} s={[0.007, 0.7, 0.007]} c="#e8e0d0" sh={false} /></group>); };
export const Bunting: React.FC<{y: number; z: number; x0?: number; x1?: number; f: number}> = ({y, z, x0 = -4, x1 = 4, f}) => <>{Array.from({length: 26}, (_, i) => { const u = i / 25, x = x0 + (x1 - x0) * u, yy = y - Math.sin(u * Math.PI * 2) ** 2 * 0.22;
  return <B key={i} p={[x, yy, z]} s={[0.16, 0.2, 0.01]} r={[0, 0, Math.PI + Math.sin(f / 15 + i) * 0.12]} g={new THREE.ConeGeometry(0.7, 1, 3)} c={['#d8503a', '#f2b234', '#3f9a8a', '#5a6ad0', '#e07a9a'][i % 5]} />; })}</>;
export const Bulbs: React.FC<{y: number; z: number; x0?: number; x1?: number; f: number}> = ({y, z, x0 = -4, x1 = 4, f}) => <>{Array.from({length: 17}, (_, i) => { const u = i / 16, x = x0 + (x1 - x0) * u, yy = y - Math.sin(u * Math.PI * 3) ** 2 * 0.2, c = ['#ffe090', '#ff9ac0', '#9ae0ff'][i % 3];
  return <group key={i} position={[x, yy, z]}><Sp p={[0, 0, 0]} s={0.09} m={lit(c)} sh={false} /><Glow p={[0, 0, 0.05]} w={0.5} c={c} o={0.28 + 0.06 * Math.sin(f / 9 + i)} /></group>; })}</>;
export const Chandelier: React.FC<{p: V}> = ({p}) => (<group position={p}>
  <Cy p={[0, 0.4, 0]} s={[0.03, 0.8, 0.03]} c="#c8a24a" /><B p={[0, 0, 0]} g={TORUS} s={[0.9, 0.9, 0.9]} r={[Math.PI / 2, 0, 0]} c="#e8c060" />
  {Array.from({length: 8}, (_, i) => { const a = i / 8 * 6.283, x = Math.cos(a) * 0.45, z = Math.sin(a) * 0.45; return <group key={i} position={[x, 0.08, z]}><Cy p={[0, 0, 0]} s={[0.035, 0.15, 0.035]} c="#fbf6ea" /><Sp p={[0, 0.11, 0]} s={[0.05, 0.09, 0.05]} m={lit('#ffd870')} sh={false} /><Sp p={[0, -0.16, 0]} s={[0.04, 0.09, 0.04]} m={lit('#dff4ff')} sh={false} /></group>; })}
  <Glow p={[0, 0.05, 0.4]} w={2.2} c="#ffd890" o={0.22} />
</group>);
export const Stool: React.FC<{p: V; c?: string}> = ({p, c = '#a8703a'}) => <M3 model="stool" p={p} c={{main: c}} />;
export const Cake: React.FC<{p: V; s?: number}> = ({p, s = 1}) => <M3 model="cake" p={p} s={s} />;
export const Crate: React.FC<{p: V; s?: V; c?: string; label?: string; r?: number}> = ({p, s = [0.6, 0.5, 0.5], c = '#c79a5c', label, r = 0}) => (<group position={p} rotation={[0, r, 0]}>
  <M3 model={`crate_${n2(s[0])}x${n2(s[1])}x${n2(s[2])}`} c={{main: c}} />
  {label && <Card p={[0, s[1] * 0.5, s[2] / 2 + 0.016]} w={s[0] * 0.86} hh={s[0] * 0.215} t={A.sign(label, '#fbf6ea', '#2a4a8a', 512, 128)} />}
</group>);
export const Wheel: React.FC<{p: V; r?: number}> = ({p, r = 0.16}) => <M3 model="wheel_0.16" p={p} s={r / 0.16} />;
/** a car, side on (nose to +x). kind: sport (low, wedge, spoiler) or classic (round, tall) */
export const Car: React.FC<{p: V; c: string; kind?: 'sport' | 'classic'; r?: V; s?: number}> = ({p, c, kind = 'sport', r, s = 1}) => <M3 model={`car_${kind}`} p={p} r={r} s={s} c={{main: c}} gloss={0.9} />;
/** simple exterior building with lit windows */
export const Block: React.FC<{p: V; w: number; hh: number; c: string; d?: number; lights?: boolean; trim?: string}> = ({p, w, hh, c, d = 1, lights, trim = '#f4ead6'}) =>
  <M3 model={`block_${n2(w)}x${n2(hh)}x${n2(d)}${lights ? '_lit' : ''}`} p={p} c={{main: c, trim}} />;
export const Tree: React.FC<{p: V; s?: number; c?: string}> = ({p, s = 1, c = '#4f9a4a'}) => <M3 model="tree" p={p} s={s} c={{main: c}} />;
export const StreetLamp: React.FC<{p: V; on?: boolean}> = ({p, on}) => (<group position={p}>
  <M3 model="streetlamp" c={{lit: on ? '#ffe8a0' : '#f4f0e0'}} />{on && <Glow p={[0, 2.68, 0.16]} w={1.7} c="#ffd880" o={0.4} />}
</group>);
export const Bench: React.FC<{p: V}> = ({p}) => <M3 model="bench" p={p} />;
export const Bicycle: React.FC<{p: V; c?: string; s?: number}> = ({p, c = '#2a62c8', s = 1}) => <M3 model="bicycle" p={p} s={s} c={{main: c}} />;
export const NOINK_L = NOINK;
export {tubeGeo, cached, BOX, CYL, SPH, HEMI, TORUS};
