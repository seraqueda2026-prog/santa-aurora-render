// All sets of the story, built in the kit style (toon boxes + painted canvas cards). Only the set of the current shot is drawn.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {lookToon} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import type {Stage} from './stage';
import {SHOT_OF} from './stage';
import {OX, type SetId} from './layout';
import {SHOTS, type Shot} from './shots';
import {SHOT_START} from './timeline';
import * as A from './art';
import {insertTex} from './inserts';

// voice is not played here: the render workflow joins audio/narration.mp3 onto the silent picture
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const useSetData = () => useMats();
type Pr = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

// ---------- primitives ----------
type V = [number, number, number];
const mats = new Map<string, THREE.Material>();
const mat = (c: string) => { let m = mats.get(c); if (!m) { m = lookToon({color: c}); mats.set(c, m); } return m; };
const tmat = (t: THREE.Texture, rx = 1, ry = 1) => { const k = t.uuid + rx + ',' + ry; let m = mats.get(k); if (!m) { const u = t.clone(); u.wrapS = u.wrapT = THREE.RepeatWrapping; u.repeat.set(rx, ry); u.needsUpdate = true; m = lookToon({map: u}); mats.set(k, m); } return m; };
const flat = (t: THREE.Texture, cut = false, fog = true) => { const k = 'flat' + t.uuid + cut; let m = mats.get(k); if (!m) { m = new THREE.MeshBasicMaterial({map: t, alphaTest: cut ? 0.5 : 0, side: THREE.DoubleSide, fog, color: '#f4f2ee'}); mats.set(k, m); } return m; };
const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 24), SPH = new THREE.SphereGeometry(0.5, 18, 14), PL = new THREE.PlaneGeometry(1, 1), CONE = new THREE.ConeGeometry(0.5, 1, 24), TORUS = new THREE.TorusGeometry(0.5, 0.05, 8, 32);
const ROOF = (() => { const s = new THREE.Shape(); s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0, 1); s.closePath(); const g = new THREE.ExtrudeGeometry(s, {depth: 1, bevelEnabled: false}); g.translate(0, 0, -0.5); return g; })();
type M = {p: V; s: V; c?: string; m?: THREE.Material; r?: V; g?: THREE.BufferGeometry; sh?: boolean};
const B: React.FC<M> = ({p, s, c = '#ffffff', m, r, g = BOX, sh = true}) => <mesh geometry={g} material={m ?? mat(c)} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow />;
const Cy: React.FC<M> = (q) => <B {...q} g={CYL} />;
const Sp: React.FC<M> = (q) => <B {...q} g={SPH} />;
const Card: React.FC<{p: V; w: number; h: number; t: THREE.Texture; r?: V; cut?: boolean; fog?: boolean}> = ({p, w, h, t, r, cut, fog = true}) => <mesh geometry={PL} material={flat(t, cut, fog)} position={p} scale={[w, h, 1]} rotation={r} />;
const Floor: React.FC<{z0: number; z1: number; m: THREE.Material; y?: number; w?: number}> = ({z0, z1, m, y = 0, w = 40}) => <mesh geometry={PL} material={m} position={[0, y, (z0 + z1) / 2]} scale={[w, z1 - z0, 1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />;

// ---------- shared props ----------
const Plant: React.FC<{p: V; s?: number}> = ({p, s = 1}) => (<group position={p} scale={s}>
  <Cy p={[0, 0.14, 0]} s={[0.3, 0.28, 0.3]} c="#c4603a" /><Cy p={[0, 0.29, 0]} s={[0.34, 0.05, 0.34]} c="#d87a4a" />
  {[[0, 0.55, 0, 0.34], [-0.13, 0.45, 0.04, 0.24], [0.14, 0.47, -0.02, 0.26], [0.02, 0.73, 0, 0.22]].map(([x, y, z, r], i) => <Sp key={i} p={[x, y, z]} s={[r, r * 1.15, r]} c={i % 2 ? '#5f9a4a' : '#4a8440'} />)}
</group>);
const Chair: React.FC<{p: V; c?: string; back?: number}> = ({p, c = '#a86f3e', back = -1}) => (<group position={p}>
  <B p={[0, 0.44, 0]} s={[0.4, 0.06, 0.36]} c={c} />{[-0.16, 0.16].flatMap((x) => [-0.14, 0.14].map((z) => <B key={x + ',' + z} p={[x, 0.21, z]} s={[0.045, 0.42, 0.045]} c="#5a3a24" />))}
  {[-0.16, 0.16].map((x) => <B key={x} p={[x, 0.7, back * 0.16]} s={[0.045, 0.5, 0.045]} c="#5a3a24" />)}<B p={[0, 0.84, back * 0.16]} s={[0.4, 0.16, 0.035]} c={c} />
</group>);
const Table: React.FC<{p: V; w?: number; d?: number; h?: number; top?: string}> = ({p, w = 0.9, d = 0.5, h = 0.56, top = '#c8945a'}) => (<group position={p}>
  <B p={[0, h, 0]} s={[w, 0.05, d]} c={top} />{[-1, 1].flatMap((x) => [-1, 1].map((z) => <B key={x + ',' + z} p={[x * (w / 2 - 0.06), h / 2, z * (d / 2 - 0.06)]} s={[0.05, h, 0.05]} c="#6a4228" />))}
</group>);
const Cup: React.FC<{p: V; c?: string}> = ({p, c = '#fbf7ee'}) => (<group position={p}><Cy p={[0, 0.045, 0]} s={[0.075, 0.09, 0.075]} c={c} /><Cy p={[0, 0.091, 0]} s={[0.06, 0.004, 0.06]} c="#5a3018" /></group>);
const Glass: React.FC<{p: V}> = ({p}) => (<group position={p}><Cy p={[0, 0.06, 0]} s={[0.07, 0.12, 0.07]} c="#d8f0f8" /><Cy p={[0, 0.05, 0]} s={[0.072, 0.08, 0.072]} c="#f2a83a" /></group>);
const Lamp: React.FC<{p: V}> = ({p}) => (<group position={p}><B p={[0, 0.4, 0]} s={[0.015, 0.8, 0.015]} c="#3a2a30" /><B g={CONE} p={[0, -0.02, 0]} s={[0.42, 0.22, 0.42]} c="#2f6f73" /><mesh geometry={SPH} material={mat('#fff0c0')} position={[0, -0.13, 0]} scale={0.1} /></group>);
const Tree: React.FC<{p: V; s?: number}> = ({p, s = 1}) => (<group position={p} scale={s}>
  <Cy p={[0, 0.65, 0]} s={[0.22, 1.3, 0.22]} c="#7a4a2a" />
  {[[0, 1.75, 0, 1.15], [-0.45, 1.5, 0.15, 0.75], [0.48, 1.52, 0.1, 0.8], [0.05, 2.25, -0.05, 0.75]].map(([x, y, z, r], i) => <Sp key={i} p={[x, y, z]} s={[r, r * 0.9, r * 0.8]} c={['#5a9a4a', '#6fb050', '#4a8a44', '#7ab858'][i]} />)}
</group>);
const Bush: React.FC<{p: V; s?: number}> = ({p, s = 1}) => (<group position={p} scale={s}>{[-0.22, 0.05, 0.3].map((x, i) => <Sp key={i} p={[x, 0.14 + (i % 2) * 0.05, 0]} s={[0.42, 0.34, 0.36]} c={i % 2 ? '#6fa850' : '#578f44'} />)}
  {[[-0.25, 0.3], [0.04, 0.37], [0.3, 0.26]].map(([x, y], i) => <Sp key={'f' + i} p={[x, y, 0.17]} s={[0.07, 0.07, 0.05]} c={['#ff7aa0', '#ffd23a', '#fbf7ee'][i]} />)}</group>);
const LampPost: React.FC<{p: V}> = ({p}) => (<group position={p}><Cy p={[0, 1.05, 0]} s={[0.07, 2.1, 0.07]} c="#33414a" /><Cy p={[0, 0.07, 0]} s={[0.2, 0.14, 0.2]} c="#33414a" /><Sp p={[0, 2.2, 0]} s={[0.24, 0.26, 0.24]} c="#ffe9a8" /><B g={CONE} p={[0, 2.38, 0]} s={[0.3, 0.14, 0.3]} c="#33414a" /></group>);
const Bench: React.FC<{p: V; w?: number}> = ({p, w = 2}) => (<group position={p}>
  {[-0.1, 0.06].map((z) => <B key={z} p={[0, 0.44, z]} s={[w, 0.05, 0.14]} c="#a8703a" />)}{[0.66, 0.84].map((y) => <B key={y} p={[0, y, -0.2]} s={[w, 0.12, 0.05]} c="#b87a42" />)}
  {[-w / 2 + 0.1, 0, w / 2 - 0.1].map((x) => <group key={x}><B p={[x, 0.21, 0]} s={[0.07, 0.42, 0.3]} c="#33414a" /><B p={[x, 0.65, -0.23]} s={[0.07, 0.5, 0.05]} c="#33414a" /></group>)}
</group>);
const Win: React.FC<{p: V; w?: number; h?: number; shutter: string; night?: boolean}> = ({p, w = 0.62, h = 0.72, shutter, night}) => (<group position={p}>
  <B p={[0, 0, 0]} s={[w + 0.1, h + 0.1, 0.05]} c="#fbf3e0" /><Card p={[0, 0, 0.03]} w={w} h={h} t={A.view(!!night)} /><B p={[0, 0, 0.035]} s={[0.03, h, 0.015]} c="#fbf3e0" /><B p={[0, 0, 0.035]} s={[w, 0.03, 0.015]} c="#fbf3e0" />
  <B p={[-w / 2 - 0.14, 0, 0.02]} s={[0.17, h + 0.06, 0.04]} c={shutter} /><B p={[w / 2 + 0.14, 0, 0.02]} s={[0.17, h + 0.06, 0.04]} c={shutter} /><B p={[0, -h / 2 - 0.08, 0.06]} s={[w + 0.24, 0.06, 0.12]} c="#a8703a" />
</group>);
const DoorW: React.FC<{p: V; c: string; n?: string; open?: number}> = ({p, c, n, open = 0}) => (<group position={p}>
  <B p={[0, 0.98, -0.02]} s={[0.94, 1.96, 0.05]} c="#5a3a24" /><B p={[0, 0.94, 0]} s={[0.8, 1.86, 0.02]} c="#2a1c28" />
  <group position={[-0.4, 0, 0.03]} rotation={[0, -open * 1.7, 0]}><B p={[0.4, 0.94, 0]} s={[0.8, 1.86, 0.05]} c={c} /><B p={[0.4, 1.4, 0.03]} s={[0.56, 0.5, 0.015]} c="#fbf3e0" /><B p={[0.4, 0.55, 0.03]} s={[0.56, 0.7, 0.015]} c={c} /><Sp p={[0.68, 0.95, 0.06]} s={[0.075, 0.075, 0.06]} c="#f2c23a" />
    {n && <Card p={[0.4, 1.4, 0.05]} w={0.36} h={0.4} t={A.sign([n], '#fbf3e0', '#241726', 220, 240)} />}</group>
</group>);
/** interior shell: back + side walls, wainscot, floor, skirting */
const Room: React.FC<{wall: THREE.Texture; floor: THREE.Texture; dado?: string; rep?: number}> = ({wall, floor, dado = '#8a5a3a', rep = 5}) => (<>
  <Floor z0={-1.55} z1={16} m={tmat(floor, 24, 11)} w={14} />
  <B p={[0, 1.7, -1.62]} s={[12, 3.4, 0.14]} m={tmat(wall, rep, 1.6)} /><B p={[-5.2, 1.7, 1]} s={[0.14, 3.4, 5.4]} m={tmat(wall, 2, 1.6)} /><B p={[5.2, 1.7, 1]} s={[0.14, 3.4, 5.4]} m={tmat(wall, 2, 1.6)} />
  <B p={[0, 0.42, -1.54]} s={[10.4, 0.84, 0.06]} c={dado} /><B p={[0, 0.86, -1.52]} s={[10.4, 0.06, 0.09]} c="#f2e3c0" /><B p={[0, 0.07, -1.5]} s={[10.4, 0.14, 0.05]} c="#5a3a2a" />
  {[-4.4, -3.3, -2.2, -1.1, 0, 1.1, 2.2, 3.3, 4.4].map((x) => <B key={x} p={[x, 0.46, -1.5]} s={[0.8, 0.54, 0.025]} c={dado} />)}
  <B p={[0, 2.9, -1.52]} s={[10.4, 0.12, 0.08]} c="#f2e3c0" />
</>);
const Books: React.FC<{p: V; w: number; seed?: number}> = ({p, w, seed = 0}) => (<group position={p}>
  {Array.from({length: Math.floor(w / 0.09)}, (_, i) => <B key={i} p={[-w / 2 + 0.05 + i * 0.09, 0.13 + ((i + seed) % 3) * 0.012, 0]} s={[0.075, 0.26 + ((i + seed) % 3) * 0.024, 0.18]} c={['#b2391f', '#2f6f73', '#e8b040', '#34466b', '#7a4a8a', '#5c7060'][(i * 5 + seed) % 6]} />)}</group>);
const Shelf: React.FC<{p: V; w?: number; rows?: number}> = ({p, w = 1.1, rows = 3}) => (<group position={p}>
  <B p={[0, rows * 0.22, -0.11]} s={[w + 0.08, rows * 0.44 + 0.1, 0.04]} c="#6a4228" />{[-1, 1].map((s) => <B key={s} p={[s * (w / 2 + 0.02), rows * 0.22, 0]} s={[0.05, rows * 0.44 + 0.1, 0.24]} c="#8a5a32" />)}
  {Array.from({length: rows + 1}, (_, r) => <B key={r} p={[0, r * 0.44, 0]} s={[w, 0.045, 0.24]} c="#a8703a" />)}{Array.from({length: rows}, (_, r) => <Books key={'k' + r} p={[0, r * 0.44 + 0.02, 0]} w={w - 0.08} seed={r * 2 + Math.round(p[0] * 3)} />)}
</group>);

// ---------- floating fx ----------
const Hearts: React.FC<{st: Stage; f: number}> = ({st, f}) => { const q = st.people.find((p) => !p.bg); if (!q) return null; const x = q.p[0] - OX(st.set);
  return <>{[0, 1, 2, 3].map((i) => { const u = ((f / 40) + i / 4) % 1; return <Card key={i} cut p={[x + (i % 2 ? 0.34 : -0.34) + Math.sin(u * 5 + i) * 0.05, q.p[1] + 1.0 + u * 0.55, q.p[2] + 0.05]} w={0.11 * (1 - u * 0.4)} h={0.11 * (1 - u * 0.4)} t={A.heart()} />; })}</>; };
const Scent: React.FC<{st: Stage; f: number}> = ({st, f}) => { const q = st.people.find((p) => p.who === 'davip'); if (!q) return null; const x = q.p[0] - OX(st.set);
  return <>{[0, 1, 2].map((i) => { const u = ((f / 50) + i / 3) % 1; return <Card key={i} cut p={[x + 0.34 + u * 0.22, 0.85 + u * 0.35 + i * 0.07, q.p[2] + 0.1]} w={0.12} h={0.3} t={A.wisp()} />; })}</>; };

// ---------- sets ----------
const Cartorio: React.FC<{f: number; people: number}> = ({f}) => (<>
  <Room wall={A.wallpaper('#d8e4d8', '#c6d8c8')} floor={A.tiles('#e8dcc4', '#9ab0a0')} dado="#7a5236" />
  {/* entrance door with glass, left */}
  <group position={[-2.65, 0, -1.52]}><B p={[0, 1.02, 0]} s={[1.14, 2.04, 0.05]} c="#5a3a24" /><Card p={[0, 1.02, 0.03]} w={0.98} h={1.9} t={A.view(false)} />{[-0.5, 0, 0.5].map((x) => <B key={x} p={[x, 1.02, 0.045]} s={[0.05, 1.92, 0.02]} c="#8a5a32" />)}<B p={[0, 1.2, 0.05]} s={[1.0, 0.05, 0.02]} c="#8a5a32" /><B p={[0.1, 0.95, 0.07]} s={[0.04, 0.3, 0.04]} c="#f2c23a" />
    <Card p={[0, 2.22, 0.02]} w={1.0} h={0.24} t={A.sign(['ENTRADA'], '#34466b', '#fbf3e0', 512, 124)} /></group>
  <Card p={[0.45, 2.18, -1.5]} w={1.9} h={0.46} t={A.sign(['CARTÓRIO', '1º OFÍCIO DE NOTAS'], '#3a2a22', '#f2d27a', 640, 160)} />
  <Card p={[-1.4, 1.65, -1.52]} w={0.46} h={0.38} t={A.frame('diploma')} /><Card p={[-1.4, 1.16, -1.52]} w={0.5} h={0.26} t={A.sign(['FIRMAS', 'AUTENTICAÇÃO'], '#fbf3e0', '#34466b', 384, 200)} />
  <Card p={[1.85, 2.2, -1.51]} w={0.4} h={0.4} cut t={A.clockFace(3, 31)} />
  <Shelf p={[0.3, 0.55, -1.38]} w={0.9} rows={2} /><Shelf p={[1.5, 0.55, -1.38]} w={0.9} rows={2} /><Card p={[2.35, 1.5, -1.52]} w={0.4} h={0.33} t={A.frame('paisagem')} />
  {/* counter */}
  <B p={[0.65, 0.29, -0.375]} s={[2.4, 0.58, 0.32]} c="#8a5a32" /><B p={[0.65, 0.605, -0.375]} s={[2.52, 0.05, 0.4]} c="#d8b080" />{[-0.15, 0.65, 1.45].map((x) => <B key={x} p={[x, 0.29, -0.2]} s={[0.66, 0.42, 0.025]} c="#a86f3e" />)}<Card p={[0.65, 0.3, -0.18]} w={0.5} h={0.13} t={A.sign(['ATENDIMENTO'], '#fbf3e0', '#b2391f', 512, 130)} />
  {/* things on the counter */}
  <B p={[1.55, 0.8, -0.45]} s={[0.42, 0.3, 0.04]} c="#33323c" /><B p={[1.55, 0.66, -0.45]} s={[0.06, 0.07, 0.05]} c="#33323c" /><B p={[1.35, 0.65, -0.28]} s={[0.26, 0.025, 0.11]} c="#4a4652" />
  <B p={[-0.3, 0.66, -0.35]} s={[0.24, 0.06, 0.18]} c="#b2391f" /><Cy p={[-0.3, 0.73, -0.35]} s={[0.05, 0.1, 0.05]} c="#8a5a32" /><Sp p={[-0.3, 0.8, -0.35]} s={[0.08, 0.07, 0.08]} c="#8a5a32" />
  {[0, 1, 2, 3].map((i) => <B key={i} p={[0.45, 0.645 + i * 0.016, -0.34]} s={[0.22, 0.012, 0.17]} c={i % 2 ? '#fbf7ee' : '#f2d27a'} r={[0, i * 0.08, 0]} />)}<Cy p={[0.85, 0.68, -0.35]} s={[0.08, 0.1, 0.08]} c="#2f6f73" />{[-0.015, 0.015].map((x) => <B key={x} p={[0.85 + x, 0.76, -0.35]} s={[0.012, 0.1, 0.012]} c="#34466b" r={[0, 0, x * 8]} />)}
  {/* queue posts + rope, ticket machine, water */}
  {[-1.75, -0.85].map((x) => <group key={x}><Cy p={[x, 0.24, -0.75]} s={[0.05, 0.48, 0.05]} c="#d8b040" /><Cy p={[x, 0.02, -0.75]} s={[0.18, 0.04, 0.18]} c="#8a6a20" /><Sp p={[x, 0.5, -0.75]} s={[0.09, 0.09, 0.09]} c="#f2c23a" /></group>)}<B p={[-1.3, 0.44, -0.75]} s={[0.86, 0.03, 0.03]} c="#b2391f" />
  <group position={[-1.88, 0, -1.35]}><Cy p={[0, 0.3, 0]} s={[0.3, 0.6, 0.3]} c="#d8d8e0" /><Cy p={[0, 0.79, 0]} s={[0.24, 0.38, 0.24]} c="#8fd0f0" /></group>
  <Plant p={[-3.5, 0, -1.25]} s={1.3} /><Plant p={[2.25, 0, -1.3]} />
  {/* security camera, blinking */}
  <group position={[-0.75, 2.45, -1.4]}><B p={[0, 0.08, -0.08]} s={[0.05, 0.16, 0.05]} c="#4a4652" /><B p={[0.03, 0, 0.02]} s={[0.26, 0.12, 0.13]} c="#eef0f4" r={[0.25, -0.4, 0]} /><Sp p={[0.13, -0.04, 0.09]} s={[0.08, 0.08, 0.05]} c="#241726" /><Sp p={[-0.05, 0.03, 0.09]} s={[0.035, 0.035, 0.03]} m={mat(f % 30 < 15 ? '#ff3a2a' : '#5a2420')} /></group>
  {/* stairs going up on the right */}
  {[0, 1, 2, 3, 4, 5, 6].map((i) => <B key={i} p={[2.75 + i * 0.28, 0.09 + i * 0.09, -0.95]} s={[0.3, 0.18 + i * 0.18, 1.0]} c={i % 2 ? '#a8703a' : '#b87e46'} />)}
  {[0, 2, 4, 6].map((i) => <B key={'r' + i} p={[2.75 + i * 0.28, 0.55 + i * 0.18, -0.48]} s={[0.04, 0.74, 0.04]} c="#5a3a24" />)}<B p={[3.6, 1.42, -0.48]} s={[2.05, 0.06, 0.06]} c="#5a3a24" r={[0, 0, 0.575]} />
  <Card p={[3.0, 1.75, -1.51]} w={0.62} h={0.24} t={A.sign(['SALAS 1 e 2  ↗'], '#fbf3e0', '#34466b', 512, 190)} />
  <Lamp p={[-1.1, 2.5, -0.6]} /><Lamp p={[1.3, 2.5, -0.6]} />
</>);

const Escada: React.FC = () => (<>
  <Floor z0={-1.55} z1={16} m={tmat(A.planks('#b98a5a'), 12, 8)} w={14} />
  <B p={[0, 1.9, -0.75]} s={[12, 3.8, 0.14]} m={tmat(A.wallpaper('#e8d8b8', '#dcc8a0'), 6, 1.8)} />
  {Array.from({length: 16}, (_, i) => { const x = -1.35 + i * 0.22, h = Math.max(0.01, (x + 1.5) * (1.23 / 2.7)); return <group key={i}><B p={[x, h / 2 - 0.02, -0.15]} s={[0.23, h, 0.9]} c={i % 2 ? '#a8703a' : '#b87e46'} /><B p={[x, h - 0.01, -0.15]} s={[0.25, 0.03, 0.92]} c="#d8a868" /></group>; })}
  <B p={[2.9, 0.6, -0.15]} s={[1.7, 1.22, 0.9]} c="#a8703a" /><B p={[2.9, 1.215, -0.15]} s={[1.72, 0.03, 0.92]} c="#d8a868" />
  <B p={[0.15, 1.52, -0.62]} s={[3.5, 0.07, 0.07]} c="#5a3a24" r={[0, 0, 0.427]} />
  {[-1.2, -0.4, 0.4, 1.2].map((x) => <B key={x} p={[x, (x + 1.5) * 0.456 + 0.38, -0.64]} s={[0.04, 0.76, 0.04]} c="#5a3a24" />)}
  <Card p={[-1.3, 1.9, -0.66]} w={0.5} h={0.42} t={A.frame('paisagem')} /><Card p={[0.0, 2.35, -0.66]} w={0.42} h={0.35} t={A.frame('mapa')} /><Card p={[1.5, 2.65, -0.66]} w={0.5} h={0.42} t={A.frame('diploma')} />
  <Card p={[-2.5, 1.3, -0.66]} w={0.7} h={0.3} t={A.sign(['1º ANDAR  ↗'], '#34466b', '#fbf3e0', 512, 210)} /><Plant p={[-2.5, 0, -0.35]} />
</>);

const Corredor: React.FC<{open: number}> = ({open}) => (<>
  <Room wall={A.wallpaper('#e8d8b8', '#dcc8a0')} floor={A.planks('#b98a5a')} />
  <DoorW p={[-0.55, 0, -1.5]} c="#7a5236" n="1" /><DoorW p={[1.05, 0, -1.5]} c="#b2502f" n="2" open={open} />
  <Card p={[0.25, 1.45, -1.5]} w={0.36} h={0.3} t={A.frame('diploma')} /><Card p={[2.15, 1.35, -1.5]} w={0.5} h={0.42} t={A.frame('paisagem')} /><Plant p={[2.25, 0, -1.25]} />
  <B p={[-1.75, 0.3, -1.25]} s={[0.8, 0.07, 0.32]} c="#8a5a32" />{[-2.05, -1.45].map((x) => <B key={x} p={[x, 0.14, -1.25]} s={[0.07, 0.28, 0.28]} c="#5a3a24" />)}<Card p={[-1.75, 1.35, -1.5]} w={0.65} h={0.3} t={A.sign(['SILÊNCIO'], '#fbf3e0', '#241726', 512, 220)} />
  <Lamp p={[0.25, 2.5, -0.8]} />
</>);

const Sala: React.FC = () => (<>
  <Room wall={A.wallpaper('#c8b8d0', '#b8a4c4')} floor={A.planks('#a8794c')} dado="#5a3f52" />
  <DoorW p={[-2.5, 0, -1.5]} c="#b2502f" n="2" open={0.7} />
  <Table p={[-0.1, 0, -0.62]} w={1.55} d={0.44} h={0.5} top="#7a4a2a" />
  <B p={[-0.25, 0.535, -0.55]} s={[0.3, 0.012, 0.22]} c="#fbf7ee" /><B p={[0.28, 0.535, -0.65]} s={[0.24, 0.012, 0.18]} c="#f2d27a" r={[0, 0.3, 0]} /><B p={[-0.02, 0.55, -0.48]} s={[0.15, 0.018, 0.018]} c="#3f6fd0" r={[0, 0.6, 0]} /><Glass p={[0.55, 0.52, -0.62]} />
  <Chair p={[-0.6, 0, -1.05]} c="#6a4228" /><Win p={[-0.75, 1.55, -1.52]} shutter="#7a4a8a" /><Shelf p={[1.9, 0, -1.38]} w={0.85} rows={3} />
  <B p={[0.75, 0.4, -1.32]} s={[0.55, 0.8, 0.34]} c="#7a8a9a" />{[0.2, 0.45, 0.68].map((y) => <B key={y} p={[0.75, y, -1.14]} s={[0.36, 0.04, 0.02]} c="#d8d8e0" />)}<Card p={[0.5, 1.6, -1.51]} w={0.42} h={0.35} t={A.frame('diploma')} /><Card p={[0.75, 2.15, -1.51]} w={0.36} h={0.36} cut t={A.clockFace(3, 32)} />
  <Lamp p={[0, 2.35, -0.6]} />
</>);

/** street facades */
const House: React.FC<{x: number; w: number; h: number; wall: string; roof: string; shutter: string; door?: boolean; name?: string; z?: number}> = ({x, w, h, wall, roof, shutter, door = true, name, z = -2.6}) => (<group position={[x, 0, z]}>
  <B p={[0, h / 2, -0.3]} s={[w, h, 0.6]} c={wall} /><B g={ROOF} p={[0, h, -0.3]} s={[w + 0.2, 0.55, 0.75]} c={roof} /><B p={[0, h, 0.01]} s={[w + 0.14, 0.09, 0.08]} c="#fbf3e0" />
  {door && <DoorW p={[-w * 0.22, 0, 0.02]} c="#2f6f73" />}<Win p={[w * 0.22, 0.92, 0.04]} w={0.5} h={0.6} shutter={shutter} />
  {h > 2.3 && [-0.22, 0.22].map((k) => <Win key={k} p={[w * k, 2.05, 0.04]} w={0.42} h={0.46} shutter={shutter} />)}
  {name && <><B p={[0, 1.62, 0.2]} s={[w - 0.3, 0.06, 0.4]} m={tmat(A.stripes('#d0532f', '#fbf3e0'), 2, 1)} r={[0.25, 0, 0]} /><Card p={[0, 1.88, 0.07]} w={w - 0.5} h={0.34} t={A.sign([name], '#fbf3e0', '#b2391f', 768, 140)} /></>}
</group>);
const Street: React.FC<{gold: boolean; names?: boolean}> = ({gold, names = true}) => (<>
  <Sky gold={gold} />
  <Floor z0={-2.9} z1={1.4} m={tmat(A.cobble(), 20, 2.2)} /><Floor z0={1.4} z1={1.65} y={0.004} m={mat('#d8d0c0')} /><Floor z0={1.65} z1={20} y={0.002} m={mat('#6a6470')} />
  <House x={-6.4} w={2.5} h={2.1} wall="#e8b878" roof="#a8443a" shutter="#2f6f73" name={names ? 'MERCEARIA' : undefined} door={false} />
  <House x={-3.6} w={2.6} h={2.6} wall="#c4d8e8" roof="#5a6a9a" shutter="#b2391f" />
  <House x={-0.8} w={2.6} h={2.15} wall="#f2d27a" roof="#b2502f" shutter="#3f7a5a" name={names ? 'PASTELARIA DO ZÉ' : undefined} />
  <House x={2.0} w={2.7} h={2.7} wall="#e8a8a0" roof="#7a4a6a" shutter="#34466b" />
  <House x={4.9} w={2.7} h={2.2} wall="#b8d8b0" roof="#a8443a" shutter="#8a4a2a" name={names ? 'FARMÁCIA' : undefined} />
  <House x={7.8} w={2.6} h={2.5} wall="#d8c8e8" roof="#5a6a9a" shutter="#2f6f73" /><House x={-9.2} w={2.7} h={2.4} wall="#e8a8a0" roof="#5a6a9a" shutter="#34466b" />
</>);
const Sky: React.FC<{gold: boolean}> = ({gold}) => (<>
  <mesh position={[0, 6, -4]} material={flat(A.sky(gold), false, false)}><cylinderGeometry args={[30, 30, 24, 48, 1, true]} /></mesh>
  {[-24, -14, -5, 5, 15, 25].map((x, i) => <Sp key={x} p={[x, -1.2, -15 - (i % 2) * 3]} s={[15, 8 + (i % 3) * 2, 6]} c={['#6fa860', '#5a9a6a', '#7ab050'][i % 3]} sh={false} />)}
</>);

const Calcada: React.FC<{footup: boolean}> = ({footup}) => (<>
  <Street gold={false} />
  <LampPost p={[-2.35, 0, -1.9]} /><Plant p={[-1.9, 0, -2.0]} s={1.2} /><Plant p={[1.75, 0, -2.0]} />
  <Chair p={[-0.74, 0, -0.08]} /><Chair p={[0.74, 0, -0.08]} /><Chair p={[0, 0, -0.72]} c="#c8603a" />
  <Cy p={[0, 0.5, 0.02]} s={[0.86, 0.05, 0.86]} c="#d8452f" /><Cy p={[0, 0.527, 0.02]} s={[0.78, 0.008, 0.78]} c="#fbf3e0" /><Cy p={[0, 0.25, 0.02]} s={[0.07, 0.5, 0.07]} c="#33414a" /><Cy p={[0, 0.02, 0.02]} s={[0.42, 0.04, 0.42]} c="#33414a" />
  {[[-0.2, 0.15], [0.22, 0.12]].map(([x, z], i) => <group key={i}><Cy p={[x, 0.54, z]} s={[0.24, 0.012, 0.24]} c="#f8f4ea" /><B p={[x, 0.56, z]} s={[0.15, 0.035, 0.09]} c="#e8a83a" r={[0, i ? 0.4 : -0.3, 0]} /></group>)}
  <Glass p={[-0.28, 0.53, -0.1]} /><Glass p={[0.3, 0.53, -0.1]} /><Glass p={[0.04, 0.53, -0.25]} /><B p={[0, 0.57, -0.06]} s={[0.07, 0.08, 0.07]} c="#b2391f" />
  <Cy p={[-1.55, 1.2, -0.9]} s={[0.05, 2.4, 0.05]} c="#e8e0d0" /><B g={CONE} p={[-1.55, 2.45, -0.9]} s={[1.9, 0.45, 1.9]} c="#e8603a" /><Sp p={[-1.55, 2.7, -0.9]} s={[0.1, 0.1, 0.1]} c="#fbf3e0" />
  {footup && <Chair p={[1.3, 0, 0.12]} />}
  <Bush p={[2.6, 0, -1.9]} /><Bush p={[-3.1, 0, -1.9]} />
</>);

const Rua: React.FC<{gold: boolean}> = ({gold}) => (<>
  <Street gold={gold} />
  {[-5, -1.9, 1.5, 4.6].map((x) => <LampPost key={x} p={[x, 0, -1.9]} />)}{[-3.2, 0.2, 3.1].map((x, i) => <Bush key={x} p={[x, 0, -2.0]} s={0.9 + (i % 2) * 0.2} />)}<Tree p={[6.2, 0, -1.8]} s={0.85} />
  <Card p={[-1.9, 1.35, -1.84]} w={0.62} h={0.18} t={A.sign(['R. DAS FLORES'], '#34466b', '#fbf3e0', 640, 190)} />
</>);

const Praca: React.FC<{gold: boolean; f: number; bag: boolean; open: boolean; seat: boolean}> = ({gold, f, bag, open}) => (<>
  <Sky gold={gold} />
  <Floor z0={-3.2} z1={20} m={tmat(A.cobble('#c0ac90'), 20, 11)} /><Floor z0={-9} z1={-2.4} y={0.012} m={mat('#72a850')} />
  <House x={-6.2} w={2.8} h={2.4} wall="#e8b878" roof="#a8443a" shutter="#2f6f73" z={-4.6} /><House x={-3.0} w={2.8} h={2.0} wall="#d8c8e8" roof="#5a6a9a" shutter="#b2391f" z={-4.9} /><House x={4.2} w={2.8} h={2.5} wall="#c4d8e8" roof="#b2502f" shutter="#34466b" z={-4.8} /><House x={7.2} w={2.6} h={2.1} wall="#f2d27a" roof="#7a4a6a" shutter="#3f7a5a" z={-4.5} />
  <Tree p={[-2.9, 0, -2.6]} /><Tree p={[2.5, 0, -2.9]} s={1.15} /><Tree p={[5.4, 0, -2.4]} s={0.9} /><Tree p={[-5.6, 0, -2.3]} s={0.95} />
  <Bench p={[0, 0, -0.04]} w={2.1} /><LampPost p={[-1.75, 0, -1.1]} /><LampPost p={[3.3, 0, -1.3]} />
  {/* fountain */}
  <group position={[0.45, 0, -2.0]}><Cy p={[0, 0.16, 0]} s={[1.5, 0.32, 0.9]} c="#c8c0b4" /><Cy p={[0, 0.33, 0]} s={[1.3, 0.02, 0.76]} c="#6fc4e8" /><Cy p={[0, 0.6, 0]} s={[0.16, 0.56, 0.16]} c="#c8c0b4" /><Cy p={[0, 0.9, 0]} s={[0.62, 0.08, 0.4]} c="#d8d0c4" />
    {[0, 1, 2, 3, 4, 5].map((i) => { const u = ((f / 20) + i / 6) % 1; return <Sp key={i} p={[(i % 2 ? 1 : -1) * u * (0.2 + (i % 3) * 0.08), 0.98 + Math.sin(u * Math.PI) * 0.35 - u * 0.5, 0.05]} s={[0.06, 0.09, 0.06]} c="#bfeaff" sh={false} />; })}</group>
  {[-3.9, -2.2, 1.9, 3.9].map((x, i) => <Bush key={x} p={[x, 0, -1.6 - (i % 2) * 0.3]} />)}
  {[-1.4, 2.0].map((x) => <group key={x} position={[x, 0, 0.75]}>{[0, 1, 2].map((i) => <Sp key={i} p={[i * 0.09, 0.03, i % 2 * 0.1]} s={[0.09, 0.05, 0.07]} c={['#9a96a8', '#8a8698', '#aaa6b8'][i]} />)}</group>)}
  {bag && <group position={[0.05, 0.47, 0.06]}><B p={[0, 0.09, -0.06]} s={[0.26, 0.18, 0.1]} c="#a8562f" /><B p={[0, 0.16, -0.04]} s={[0.27, 0.06, 0.12]} c="#8a4020" /><mesh geometry={TORUS} material={mat('#5a2a18')} position={[0, 0.19, -0.06]} scale={[0.18, 0.18, 0.5]} />
    {open && <group position={[-0.02, 0.02, 0.1]} rotation={[-1.15, 0, 0.12]}><B p={[-0.07, 0, 0]} s={[0.13, 0.17, 0.012]} c="#fbf7ee" /><B p={[0.07, 0, 0]} s={[0.13, 0.17, 0.012]} c="#f4f0e6" />{[0.04, 0, -0.04].map((y) => <B key={y} p={[0, y, 0.01]} s={[0.22, 0.008, 0.004]} c="#34466b" />)}</group>}</group>}
</>);

const Casa: React.FC<{night: boolean; hook: boolean; f: number}> = ({night, hook}) => (<>
  <Room wall={A.wallpaper('#e8c8a0', '#dcb488')} floor={A.planks('#a87048')} dado="#7a4a3a" />
  <Win p={[-1.85, 1.55, -1.52]} shutter="#2f6f73" night={night} />
  {/* sofa */}
  <group position={[-0.25, 0, -1.08]}><B p={[0, 0.24, 0]} s={[1.5, 0.28, 0.52]} c="#3f7a8a" /><B p={[0, 0.55, -0.2]} s={[1.5, 0.42, 0.16]} c="#4a8a9a" />{[-0.78, 0.78].map((x) => <B key={x} p={[x, 0.38, 0]} s={[0.16, 0.44, 0.52]} c="#34697a" />)}<B p={[-0.4, 0.46, -0.06]} s={[0.32, 0.22, 0.1]} c="#e8b040" r={[0, 0, 0.25]} /></group>
  <Card p={[-0.35, 1.7, -1.52]} w={0.52} h={0.43} t={A.frame('pai')} /><Card p={[0.28, 1.62, -1.52]} w={0.4} h={0.33} t={A.frame('familia')} />
  {/* coat hook with the jacket (unless it is lent) */}
  <group position={[0.95, 0, -1.5]}><B p={[0, 1.45, 0]} s={[0.5, 0.07, 0.05]} c="#6a4228" />{[-0.17, 0.17].map((x) => <B key={x} p={[x, 1.4, 0.04]} s={[0.035, 0.035, 0.08]} c="#d8b040" />)}
    {hook && <group position={[-0.1, 1.1, 0.07]}><B p={[0, 0, 0]} s={[0.34, 0.5, 0.06]} c="#cc3b2e" /><B p={[0, 0.06, 0.035]} s={[0.09, 0.36, 0.01]} c="#fbf6ea" /><B p={[0, -0.25, 0.01]} s={[0.35, 0.07, 0.07]} c="#f2b234" /><B p={[-0.2, 0.01, 0]} s={[0.09, 0.4, 0.05]} c="#b83226" r={[0, 0, -0.12]} /><B p={[0.2, 0.01, 0]} s={[0.09, 0.4, 0.05]} c="#b83226" r={[0, 0, 0.12]} /></group>}</group>
  {/* drawer chest with documents */}
  <group position={[1.75, 0, -1.25]}><B p={[0, 0.33, 0]} s={[0.75, 0.66, 0.4]} c="#a8703a" />{[0.17, 0.37, 0.56].map((y) => <group key={y}><B p={[0, y, 0.21]} s={[0.62, 0.15, 0.02]} c="#b87e46" /><Sp p={[0, y, 0.23]} s={[0.05, 0.05, 0.04]} c="#f2c23a" /></group>)}<B p={[-0.15, 0.69, 0]} s={[0.3, 0.05, 0.24]} c="#f2e3c0" r={[0, 0.2, 0]} /><Plant p={[0.22, 0.66, 0]} s={0.42} /></group>
  <Shelf p={[-3.15, 0, -1.38]} w={0.9} rows={3} /><Plant p={[2.6, 0, -1.2]} s={1.25} />
  <Cy p={[0, 0.012, 0.35]} s={[2.5, 0.01, 1.3]} c="#c4603a" sh={false} /><Cy p={[0, 0.018, 0.35]} s={[1.8, 0.01, 0.9]} c="#e8b040" sh={false} />
  <Lamp p={[0.6, 2.4, -0.7]} />
</>);

const Padaria: React.FC = () => (<>
  <Room wall={A.tiles('#f4ead6', '#e8d4a8')} floor={A.tiles('#c8784a', '#e8c8a0')} dado="#b2502f" rep={9} />
  <Card p={[-0.4, 2.2, -1.5]} w={2.0} h={0.46} t={A.sign(['PADARIA PÃO QUENTE'], '#b2391f', '#fbf3e0', 768, 176)} />
  <Win p={[-2.45, 1.45, -1.52]} w={0.9} h={0.9} shutter="#b2391f" />
  {/* bread shelves behind the counter */}
  {[0.95, 1.33, 1.71].map((y, r) => <group key={y}><B p={[2.1, y, -1.4]} s={[1.9, 0.04, 0.24]} c="#8a5a32" />{Array.from({length: 8}, (_, i) => r === 1 ? <Cy key={i} p={[1.35 + i * 0.22, y + 0.11, -1.4]} s={[0.09, 0.18, 0.09]} c={i % 2 ? '#d89a4a' : '#c8863a'} r={[0, 0, 0.2]} /> : <Sp key={i} p={[1.35 + i * 0.22, y + 0.09, -1.4]} s={[0.18, 0.13, 0.15]} c={['#d89a4a', '#c8863a', '#e8b060'][(i + r) % 3]} />)}</group>)}
  <B p={[2.28, 0.31, -0.52]} s={[1.5, 0.62, 0.32]} c="#a86f3e" /><B p={[2.28, 0.64, -0.52]} s={[1.6, 0.05, 0.4]} c="#f2e3c0" />
  <B p={[1.95, 0.8, -0.52]} s={[0.7, 0.26, 0.26]} m={mat('#cfeaf4')} />{[1.72, 1.92, 2.12].map((x, i) => <Sp key={x} p={[x, 0.74, -0.37]} s={[0.16, 0.11, 0.08]} c={['#e8b060', '#d8485a', '#f2d27a'][i]} />)}
  <B p={[2.8, 0.82, -0.55]} s={[0.28, 0.32, 0.22]} c="#c8432a" /><Cup p={[2.62, 0.67, -0.4]} />
  <Card p={[0.55, 1.55, -1.51]} w={0.85} h={0.64} t={A.chalkboard('HOJE', ['Pão francês 0,80', 'Café 4,00', 'Sonho 6,00'])} />
  <Card p={[-1.25, 1.6, -1.51]} w={0.38} h={0.38} cut t={A.clockFace(7, 10)} />
  {/* tables */}
  {[-0.0].map((x) => <group key={x}><Table p={[x, 0, 0.12]} w={0.62} d={0.44} h={0.52} top="#e8d0a0" /><Cup p={[x - 0.15, 0.55, 0.16]} /><Cup p={[x + 0.16, 0.55, 0.14]} c="#8fd0e8" /><Cy p={[x, 0.555, 0.02]} s={[0.2, 0.012, 0.2]} c="#f8f4ea" /><Sp p={[x, 0.58, 0.02]} s={[0.12, 0.07, 0.09]} c="#d89a4a" /></group>)}
  <Chair p={[-0.82, 0, 0.02]} /><Chair p={[0.82, 0, 0.02]} />
  <Plant p={[-3.5, 0, -1.2]} /><Lamp p={[-0.8, 2.45, -0.5]} /><Lamp p={[1.6, 2.45, -0.5]} />
</>);

const CasaMae: React.FC = () => (<>
  <Sky gold />
  <Floor z0={-5} z1={20} m={mat('#72a850')} /><Floor z0={-1.4} z1={20} y={0.004} m={tmat(A.cobble(), 20, 12)} /><Floor z0={-1.6} z1={-1.4} y={0.008} m={mat('#d8d0c0')} />
  <House x={0} w={3.1} h={2.1} wall="#f2d27a" roof="#b2502f" shutter="#2f6f73" z={-1.9} door={false} />
  <DoorW p={[-0.7, 0, -1.86]} c="#b2391f" /><Card p={[0.05, 1.35, -1.86]} w={0.34} h={0.26} t={A.sign(['27'], '#34466b', '#fbf3e0', 200, 150)} />
  <House x={-3.9} w={2.5} h={1.9} wall="#c4d8e8" roof="#5a6a9a" shutter="#b2391f" z={-3} /><House x={3.9} w={2.5} h={2.2} wall="#e8a8a0" roof="#7a4a6a" shutter="#34466b" z={-3} />
  {[-2.6, -2.2, -1.8, 1.6, 2.0, 2.4, 2.8].map((x) => <group key={x}><B p={[x, 0.24, -0.55]} s={[0.09, 0.48, 0.05]} c="#fbf3e0" /><B p={[x + 0.2, 0.3, -0.56]} s={[0.42, 0.06, 0.03]} c="#fbf3e0" /></group>)}
  <Bush p={[1.4, 0, -1.4]} /><Bush p={[-1.65, 0, -1.4]} s={0.8} /><Tree p={[2.9, 0, -1.7]} /><Tree p={[-3.1, 0, -1.5]} s={0.8} />
</>);

const Fachada: React.FC = () => (<>
  <Sky gold />
  <Floor z0={-2.9} z1={1.4} m={tmat(A.cobble(), 20, 2.2)} /><Floor z0={1.4} z1={20} y={0.002} m={mat('#6a6470')} />
  <group position={[0, 0, -2.6]}><B p={[0, 1.6, -0.3]} s={[4.2, 3.2, 0.6]} c="#d8e4d8" /><B p={[0, 3.24, -0.1]} s={[4.5, 0.16, 0.9]} c="#7a5236" /><B g={ROOF} p={[0, 3.3, -0.3]} s={[3.2, 0.55, 0.7]} c="#b2502f" />
    <DoorW p={[-0.5, 0, 0.02]} c="#5a3a24" open={0.75} /><Win p={[1.0, 1.0, 0.04]} w={0.7} h={0.8} shutter="#7a5236" />{[-1.15, 0, 1.15].map((x) => <Win key={x} p={[x, 2.55, 0.04]} w={0.46} h={0.44} shutter="#7a5236" />)}
    <Card p={[0, 2.02, 0.06]} w={2.6} h={0.4} t={A.sign(['CARTÓRIO — 1º OFÍCIO'], '#3a2a22', '#f2d27a', 1024, 160)} />
    {[-1.75, 1.75].map((x) => <Cy key={x} p={[x, 0.9, 0.1]} s={[0.22, 1.8, 0.22]} c="#fbf3e0" />)}</group>
  <House x={-3.9} w={2.5} h={2.4} wall="#e8b878" roof="#a8443a" shutter="#2f6f73" /><House x={3.9} w={2.5} h={2.1} wall="#c4d8e8" roof="#5a6a9a" shutter="#b2391f" />
  {/* police car */}
  <group position={[2.45, 0, -0.95]}><B p={[0, 0.42, 0]} s={[1.7, 0.36, 0.62]} c="#2e3c62" /><B p={[0.1, 0.72, 0]} s={[0.95, 0.28, 0.56]} c="#e8eaf0" /><Card p={[-0.14, 0.73, 0.285]} w={0.36} h={0.2} t={A.view(false)} /><Card p={[0.34, 0.73, 0.285]} w={0.36} h={0.2} t={A.view(false)} />
    <Card p={[0, 0.43, 0.315]} w={0.8} h={0.2} t={A.sign(['POLÍCIA'], '#e8eaf0', '#2e3c62', 512, 130)} />{[-0.55, 0.55].map((x) => <group key={x}><Cy p={[x, 0.22, 0.32]} s={[0.38, 0.1, 0.38]} r={[Math.PI / 2, 0, 0]} c="#241726" /><Cy p={[x, 0.22, 0.38]} s={[0.16, 0.02, 0.16]} r={[Math.PI / 2, 0, 0]} c="#d8d8e0" /></group>)}<B p={[-0.08, 0.91, 0]} s={[0.22, 0.09, 0.2]} c="#e8342a" /><B p={[0.22, 0.91, 0]} s={[0.22, 0.09, 0.2]} c="#3f8ad8" /></group>
  <Plant p={[-1.75, 0, -2.1]} /><LampPost p={[-2.6, 0, -1.6]} />
</>);

const INS_MAT = new THREE.MeshBasicMaterial({toneMapped: false, fog: false});
const IDX: Record<string, number> = Object.fromEntries(SHOTS.map((s, i) => [s.id, i]));
const Insert: React.FC<{shot: Shot; f: number}> = ({shot, f}) => {
  const a = SHOT_START[shot.id], nx = SHOTS[IDX[shot.id] + 1], b = nx ? SHOT_START[nx.id] : a + 60;
  const end = shot.fx.upto ?? b, p = Math.max(0, Math.min(1, (f - a - 3) / Math.max(12, Math.min(end, b) - a - 8)));
  const t = insertTex(shot.fx.ins, {p, f, taps: shot.fx.taps ?? []});
  if (INS_MAT.map !== t) { INS_MAT.map = t; INS_MAT.needsUpdate = true; }
  return <mesh geometry={PL} material={INS_MAT} position={[0, 1.66, 0]} scale={[5.0, 2.82, 1]} />;
};

export const SetBefore: React.FC<Pr> = ({st, f}) => {
  const set = st.set as SetId, shot = SHOT_OF[st.shot], fx = shot.fx, gold = shot.tod === 'golden';
  const u = Math.max(0, Math.min(1, (f - SHOT_START[shot.id] - 6) / 16));
  return (<group position={[OX(set), 0, 0]}>
    {set === 'CARTORIO' && <Cartorio f={f} people={st.people.length} />}
    {set === 'ESCADA' && <Escada />}
    {set === 'CORREDOR' && <Corredor open={fx.door2 === 'open' ? u : 0} />}
    {set === 'SALA' && <Sala />}
    {set === 'CALCADA' && <Calcada footup={!!fx.footup} />}
    {set === 'RUA' && <Rua gold={gold} />}
    {set === 'PRACA' && <Praca gold={gold} f={f} bag={!!fx.bag} open={!!fx.open} seat />}
    {set === 'CASA' && <Casa night={!!fx.night} hook={!!fx.hook} f={f} />}
    {set === 'PADARIA' && <Padaria />}
    {set === 'CASAMAE' && <CasaMae />}
    {set === 'FACHADA' && <Fachada />}
    {set === 'INS' && <Insert shot={shot} f={f} />}
    {fx.hearts && <Hearts st={st} f={f} />}
    {fx.scent && <Scent st={st} f={f} />}
  </group>);
};
export const SetAfter: React.FC<Pr> = () => null;
