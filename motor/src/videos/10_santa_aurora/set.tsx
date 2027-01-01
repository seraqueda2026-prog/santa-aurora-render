// All sets of the story, built in the kit style (toon boxes + painted canvas cards). Only the set of the current shot is drawn.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {lookToon} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import type {Stage} from './stage';
import {OX, type SetId} from './layout';
import {INSERTS} from './props';
import {SHOTS} from './shots';
import * as A from './art';

// voice is not played here: the render workflow joins audio/narration.mp3 onto the silent picture
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const useSetData = () => useMats();
type Pr = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

// ---------- primitives ----------
type V = [number, number, number];
const mats = new Map<string, THREE.Material>();
const mat = (c: string) => { let m = mats.get(c); if (!m) { m = lookToon({color: c}); mats.set(c, m); } return m; };
const tmat = (t: THREE.Texture, rx = 1, ry = 1) => { const k = t.uuid + rx + ',' + ry; let m = mats.get(k); if (!m) { const u = t.clone(); u.wrapS = u.wrapT = THREE.RepeatWrapping; u.repeat.set(rx, ry); u.needsUpdate = true; m = lookToon({map: u}); mats.set(k, m); } return m; };
const flat = (t: THREE.Texture, cut = false, fog = true) => { const k = 'flat' + t.uuid; let m = mats.get(k); if (!m) { m = new THREE.MeshBasicMaterial({map: t, alphaTest: cut ? 0.5 : 0, transparent: false, side: THREE.DoubleSide, fog, color: '#f4f2ee'}); mats.set(k, m); } return m; };
const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 24), SPH = new THREE.SphereGeometry(0.5, 18, 14), PL = new THREE.PlaneGeometry(1, 1), CONE = new THREE.ConeGeometry(0.5, 1, 8), TORUS = new THREE.TorusGeometry(0.5, 0.05, 8, 32);
const TRI = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0.5, 0, 0, -0.5, 0, 0.5, 0.5, 0], 3)); g.computeVertexNormals(); return g; })();
const ROOF = (() => { const s = new THREE.Shape(); s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0, 1); s.closePath(); const g = new THREE.ExtrudeGeometry(s, {depth: 1, bevelEnabled: false}); g.translate(0, 0, -0.5); return g; })();
type M = {p: V; s: V; c?: string; m?: THREE.Material; r?: V; g?: THREE.BufferGeometry; sh?: boolean};
const B: React.FC<M> = ({p, s, c = '#ffffff', m, r, g = BOX, sh = true}) => <mesh geometry={g} material={m ?? mat(c)} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow />;
const Cy: React.FC<M> = (q) => <B {...q} g={CYL} />;
const Sp: React.FC<M> = (q) => <B {...q} g={SPH} />;
const Card: React.FC<{p: V; w: number; h: number; t: THREE.Texture; r?: V; cut?: boolean; fog?: boolean}> = ({p, w, h, t, r, cut, fog = true}) => <mesh geometry={PL} material={flat(t, cut, fog)} position={p} scale={[w, h, 1]} rotation={r} />;
const Floor: React.FC<{z0: number; z1: number; m: THREE.Material; y?: number; w?: number}> = ({z0, z1, m, y = 0, w = 50}) => <mesh geometry={PL} material={m} position={[0, y, (z0 + z1) / 2]} scale={[w, z1 - z0, 1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />;

// ---------- outdoor pieces ----------
const Sky: React.FC<{gold: boolean}> = ({gold}) => (<>
  <mesh position={[0, 6, -4]} material={flat(A.sky(gold), false, false)}><cylinderGeometry args={[34, 34, 24, 48, 1, true]} /></mesh>
  {[-26, -15, -5, 6, 17, 27].map((x, i) => <Sp key={x} p={[x, -1.2, -15 - (i % 2) * 3]} s={[15, 8 + (i % 3) * 2, 6]} c={['#6fa860', '#5a9a6a', '#7ab050'][i % 3]} sh={false} />)}
</>);
const Window: React.FC<{p: V; w?: number; h?: number; shutter: string}> = ({p, w = 0.62, h = 0.72, shutter}) => (<group position={p}>
  <B p={[0, 0, 0]} s={[w + 0.12, h + 0.12, 0.06]} c="#fbf3e0" /><B p={[0, 0, 0.035]} s={[w, h, 0.02]} c="#5f8fc0" /><B p={[0, 0, 0.05]} s={[0.035, h, 0.02]} c="#fbf3e0" /><B p={[0, 0, 0.05]} s={[w, 0.035, 0.02]} c="#fbf3e0" />
  {[-1, 1].map((k) => <B key={k} p={[k * (w / 2 + 0.17), 0, 0.02]} s={[0.22, h + 0.04, 0.05]} c={shutter} />)}
  <B p={[0, -h / 2 - 0.09, 0.07]} s={[w + 0.25, 0.07, 0.14]} c="#fbf3e0" />
</group>);
const House: React.FC<{x: number; z?: number; w: number; h: number; col: string; trim: string; label?: string; num?: string; shop?: boolean; door?: string}> = ({x, z = -3, w, h, col, trim, label, num, shop, door = '#7a4a2a'}) => (<group position={[x, 0, z]}>
  <B p={[0, h / 2, -0.4]} s={[w - 0.06, h, 0.8]} c={col} />
  <B p={[0, h + 0.07, -0.38]} s={[w, 0.16, 0.92]} c="#fbf3e0" />
  <B g={ROOF} p={[0, h + 0.14, -0.4]} s={[w * 0.98, 0.75, 0.7]} c="#c0603a" />
  <B p={[0, 0.16, 0.02]} s={[w - 0.04, 0.32, 0.05]} c={trim} />
  <B p={[-w * 0.24, 0.93, 0.02]} s={[0.86, 1.86, 0.05]} c="#fbf3e0" /><B p={[-w * 0.24, 0.89, 0.05]} s={[0.7, 1.7, 0.04]} c={door} /><Sp p={[-w * 0.24 + 0.22, 0.85, 0.09]} s={[0.07, 0.07, 0.05]} c="#e8c060" />
  <Window p={[w * 0.22, 1.18, 0.04]} shutter={trim} w={shop ? 0.95 : 0.6} />
  {label && <Card p={[0, h - 0.36, 0.05]} w={Math.min(w - 0.3, 2.6)} h={0.42} t={A.sign([label], '#fbf3e0', '#7a2a1c', 640, 104)} />}
  {num && <Card p={[-w * 0.24 + 0.68, 1.55, 0.06]} w={0.42} h={0.3} t={A.sign([num], '#2a5f9a', '#ffffff', 180, 128)} />}
</group>);
const COLS: [string, string][] = [['#e8603a', '#7a2f1c'], ['#f2c14a', '#2a6f6a'], ['#3f9ac0', '#1f4a70'], ['#e07a9a', '#8a3a5a'], ['#7cb860', '#3a6a30'], ['#f09a4a', '#2a5f9a'], ['#9a7ac8', '#4a3a80'], ['#48b0a0', '#a8443a']];
const Row: React.FC<{labels?: (string | undefined)[]; nums?: (string | undefined)[]; seed?: number; z?: number; skip?: number}> = ({labels = [], nums = [], seed = 0, z, skip = 0}) => (<>
  {Array.from({length: 11}, (_, i) => { const x = (i - 5) * 3.4, [c, t] = COLS[(i * 3 + seed) % COLS.length]; if (Math.abs(x) < skip) return null;
    return <House key={i} x={x} z={z} w={3.4} h={2.55 + ((i * 7 + seed) % 3) * 0.28} col={c} trim={t} label={labels[i - 5 + 5]} num={nums[i]} door={i % 2 ? '#7a4a2a' : '#2f5a4a'} />; })}
</>);
const Tree: React.FC<{p: V; k?: number}> = ({p, k = 1}) => (<group position={p} scale={k}>
  <Cy p={[0, 0.55, 0]} s={[0.18, 1.1, 0.18]} c="#7a4a2a" /><Sp p={[0, 1.45, 0]} s={[1.05, 0.95, 0.9]} c="#4f9a4a" /><Sp p={[-0.38, 1.2, 0.1]} s={[0.65, 0.6, 0.6]} c="#62ad52" /><Sp p={[0.4, 1.25, 0.05]} s={[0.7, 0.62, 0.6]} c="#3f8a48" />
  {[[-0.2, 1.65, 0.42], [0.25, 1.4, 0.44], [0.05, 1.1, 0.4]].map((q, i) => <Sp key={i} p={q as V} s={[0.09, 0.09, 0.09]} c="#f2b234" />)}
</group>);
const Lamp: React.FC<{p: V}> = ({p}) => (<group position={p}><Cy p={[0, 1.15, 0]} s={[0.07, 2.3, 0.07]} c="#2e2a33" /><Sp p={[0, 2.38, 0]} s={[0.24, 0.26, 0.24]} c="#ffe8a0" /><Cy p={[0, 2.54, 0]} s={[0.3, 0.07, 0.3]} c="#2e2a33" /></group>);
const Bunting: React.FC<{x0: number; x1: number; y: number; z: number; n?: number}> = ({x0, x1, y, z, n = 26}) => (<>
  {Array.from({length: n}, (_, i) => { const u = (i + 0.5) / n, sag = 0.28 * Math.sin(Math.PI * ((u * 3) % 1)); return <B key={i} g={TRI} p={[x0 + (x1 - x0) * u, y - sag, z]} s={[0.2, 0.24, 1]} c={['#e8483a', '#f2b234', '#3f9ac0', '#7cb860', '#e07a9a'][i % 5]} sh={false} />; })}
</>);
const Cake: React.FC<{p: V; c: string; top: string; k?: number}> = ({p, c, top, k = 1}) => (<group position={p} scale={k}>
  <Cy p={[0, 0.012, 0]} s={[0.36, 0.024, 0.36]} c="#fbf7ee" /><Cy p={[0, 0.09, 0]} s={[0.28, 0.14, 0.28]} c={c} /><Cy p={[0, 0.17, 0]} s={[0.3, 0.035, 0.3]} c={top} /><Sp p={[0, 0.21, 0]} s={[0.06, 0.06, 0.06]} c="#d8342a" />
</group>);
const Stall: React.FC<{p: V; label: string; a: string; kind: 'cake' | 'fruit' | 'veg' | 'pastel'; w?: number}> = ({p, label, a, kind, w = 1.9}) => (<group position={p}>
  {[-1, 1].map((k) => <Cy key={k} p={[k * w / 2, 0.95, -0.15]} s={[0.06, 1.9, 0.06]} c="#8a5a32" />)}
  <B p={[0, 2.0, -0.05]} s={[w + 0.3, 0.06, 0.8]} m={tmat(A.stripes(a, '#fbf3e0'))} r={[0.22, 0, 0]} />
  <Card p={[0, 1.75, 0.34]} w={w * 0.86} h={0.28} t={A.sign([label], '#fbf3e0', a, 640, 112)} />
  <B p={[0, 0.34, 0]} s={[w, 0.6, 0.5]} c={a} /><B p={[0, 0.67, 0]} s={[w + 0.12, 0.06, 0.6]} c="#fbf3e0" />
  {kind === 'cake' && [['#e9b64a', '#fbf3e0'], ['#7a3b22', '#e07a9a'], ['#f2d27a', '#c8432a'], ['#f4e6c0', '#7cb860']].map(([c, t], i) => <Cake key={i} p={[(i - 1.5) * w * 0.23, 0.7, 0.04]} c={c} top={t} />)}
  {kind !== 'cake' && Array.from({length: 27}, (_, i) => { const col = kind === 'fruit' ? ['#e8483a', '#f2992a', '#e6d23a'][Math.floor(i / 9)] : kind === 'veg' ? ['#3f9a4a', '#d8342a', '#8a4a9a'][Math.floor(i / 9)] : '#e8b050', cx = (Math.floor(i / 9) - 1) * w * 0.3 + ((i % 3) - 1) * 0.13, cz = (Math.floor(i / 3) % 3 - 1) * 0.12;
    return <Sp key={i} p={[cx, 0.76 + (i % 2) * 0.03, cz]} s={kind === 'pastel' ? [0.14, 0.05, 0.1] : [0.13, 0.12, 0.13]} c={col} />; })}
</group>);
const Bench: React.FC<{p: V; r?: number}> = ({p, r = 0}) => (<group position={p} rotation={[0, r, 0]}><B p={[0, 0.34, 0]} s={[1.2, 0.07, 0.36]} c="#a86f3e" /><B p={[0, 0.62, -0.17]} s={[1.2, 0.3, 0.05]} c="#a86f3e" />{[-0.5, 0.5].map((x) => <B key={x} p={[x, 0.16, 0]} s={[0.07, 0.32, 0.3]} c="#2e2a33" />)}</group>);

const Ground: React.FC<{walk: string[]}> = ({walk}) => (<><Floor z0={-9} z1={2.6} m={tmat(A.tiles(walk[0], walk[1]), 40, 10)} /><Floor z0={2.6} z1={30} m={tmat(A.cobble(), 20, 11)} /><B p={[0, 0.02, 2.62]} s={[50, 0.04, 0.12]} c="#d8cdb4" sh={false} /></>);

// ---------- the exteriors ----------
const Feira: React.FC = () => (<>
  <Ground walk={['#d8c8a8', '#c9b698']} />
  <Row labels={[undefined, 'AÇOUGUE', 'PADARIA', 'SAPATARIA', undefined, undefined, 'ARMARINHO', 'SORVETERIA', 'BARBEARIA', 'LIVRARIA']} />
  <Stall p={[0, 0, -1.25]} label="BOLOS DA ZULEIDE" a="#c8432a" kind="cake" w={2.1} />
  <Stall p={[-3.1, 0, -1.35]} label="FRUTAS" a="#2f7f46" kind="fruit" />
  <Stall p={[3.2, 0, -1.35]} label="PASTEL E CALDO" a="#2a5f9a" kind="pastel" />
  <Stall p={[-6.1, 0, -1.2]} label="VERDURAS" a="#a8446a" kind="veg" />
  <Stall p={[6.3, 0, -1.2]} label="DOCES CASEIROS" a="#c87a1a" kind="cake" />
  <Stall p={[-9.4, 0, -1.2]} label="QUEIJOS" a="#2f7f86" kind="pastel" /><Stall p={[9.6, 0, -1.2]} label="FLORES" a="#8a3a8a" kind="veg" />
  <Card p={[-1.9, 2.72, -2.2]} w={2.8} h={0.5} t={A.sign(['FEIRA LIVRE DE SEGUNDA'], '#f2b234', '#7a2a1c', 900, 160)} />
  <Bunting x0={-10} x1={10} y={3.45} z={-1.9} n={60} />
  <Tree p={[-11.6, 0, -0.8]} /><Tree p={[11.8, 0, -0.8]} /><Lamp p={[-4.6, 0, -2.2]} /><Lamp p={[4.7, 0, -2.2]} />
  {[-2, -1.65, 1.9].map((x, i) => <group key={i}><B p={[x, 0.14, -1.75]} s={[0.34, 0.28, 0.3]} c="#c79a5c" />{[-0.08, 0.08].map((dx) => <Sp key={dx} p={[x + dx, 0.32, -1.75]} s={[0.14, 0.12, 0.14]} c={i % 2 ? '#f2992a' : '#e8483a'} />)}</group>)}
</>);
const Rua: React.FC<{shot: string}> = ({shot}) => (<>
  <Ground walk={['#c9c0b0', '#bab0a0']} />
  {[[-15.5, '7'], [-12.1, '9'], [-8.7, '11'], [-5.3, '13']].map(([x, n], i) => <House key={n} x={x as number} w={3.4} h={2.5 + (i % 3) * 0.26} col={COLS[(i * 3) % 8][0]} trim={COLS[(i * 3) % 8][1]} num={n as string} />)}
  <House x={-1.9} w={3.4} h={2.7} col="#f2d27a" trim="#2a6f6a" num="14" door="#2f5a4a" />
  <House x={1.9} w={4.2} h={2.95} col="#9ac8e0" trim="#2a5f9a" num="17" />
  {[[5.75, '19'], [9.15, '21'], [12.55, '23'], [15.95, '25']].map(([x, n], i) => <House key={n} x={x as number} w={3.4} h={2.5 + ((i + 1) % 3) * 0.26} col={COLS[(i * 3 + 1) % 8][0]} trim={COLS[(i * 3 + 1) % 8][1]} num={n as string} />)}
  {/* low wall and iron gate */}
  <B p={[-0.15, 0.26, -1.35]} s={[1.5, 0.52, 0.2]} c="#e8d8c0" /><B p={[-0.15, 0.55, -1.35]} s={[1.6, 0.07, 0.28]} c="#c0603a" />
  {Array.from({length: 9}, (_, i) => <Cy key={i} p={[1.05 + i * 0.13, 0.42, -1.4]} s={[0.035, 0.84, 0.035]} c="#2e2a33" />)}
  <B p={[1.57, 0.72, -1.4]} s={[1.15, 0.05, 0.05]} c="#2e2a33" /><B p={[1.57, 0.18, -1.4]} s={[1.15, 0.05, 0.05]} c="#2e2a33" />
  {[0.9, 2.26].map((x) => <B key={x} p={[x, 0.5, -1.4]} s={[0.17, 1.0, 0.2]} c="#e8d8c0" />)}
  <Tree p={[-3.9, 0, -1.5]} k={0.9} /><Tree p={[4.3, 0, -1.5]} k={0.9} /><Tree p={[-10.5, 0, -1.4]} /><Lamp p={[-6.6, 0, -1.6]} /><Lamp p={[6.9, 0, -1.6]} />
  {[-2.9, 3.0].map((x) => <group key={x}><B p={[x, 0.13, -1.9]} s={[0.5, 0.26, 0.26]} c="#a8533a" />{[-0.14, 0, 0.14].map((dx, i) => <Sp key={dx} p={[x + dx, 0.34, -1.9]} s={[0.17, 0.17, 0.17]} c={['#e8483a', '#f2b234', '#e07a9a'][i]} />)}</group>)}
  {(shot === 's031' || shot === 's032') && [-15.5, -12.1, -8.7, -5.3, 1.9, 5.75, 9.15, 12.55, 15.95].map((x) => <group key={x} position={[x + 0.5, 0, -2.75]}><Cy p={[0, 1.35, 0]} s={[0.05, 2.7, 0.05]} c="#5a3a24" /><B g={TRI} p={[0.3, 2.5, 0]} s={[0.55, 0.42, 1]} r={[0, 0, Math.PI / 2]} c="#e8342a" /></group>)}
</>);
const Pref: React.FC<{shot: string}> = ({shot}) => (<>
  <Ground walk={['#cfc6b4', '#bfb5a2']} />
  <Row seed={2} skip={4} />
  <group position={[0, 0, -3]}>
    <B p={[0, 1.75, -0.4]} s={[7.4, 3.5, 0.8]} c="#f0e2c0" /><B p={[0, 3.55, -0.34]} s={[7.7, 0.2, 0.96]} c="#fbf3e0" /><B g={ROOF} p={[0, 3.65, -0.35]} s={[5.2, 1.0, 0.7]} c="#f0e2c0" />
    <Card p={[0, 2.88, 0.14]} w={4.4} h={0.55} t={A.sign(['PREFEITURA MUNICIPAL'], '#2a4a70', '#ffffff', 1024, 128)} />
    {[-3.2, -2.15, -1.05, 1.05, 2.15, 3.2].map((x) => <group key={x}><Cy p={[x, 1.3, 0.16]} s={[0.26, 2.5, 0.26]} c="#fbf7ee" /><B p={[x, 2.56, 0.16]} s={[0.36, 0.1, 0.34]} c="#d8cdb4" /></group>)}
    <B p={[0, 1.05, 0.02]} s={[1.5, 2.1, 0.06]} c="#c8a878" /><B p={[0, 1.0, 0.05]} s={[1.24, 1.9, 0.05]} c="#5a3a2a" /><B p={[0, 1.0, 0.09]} s={[0.035, 1.9, 0.02]} c="#2e1e16" />
    {[-2.65, -1.6, 1.6, 2.65].map((x) => <Window key={x} p={[x, 1.5, 0.04]} shutter="#2f6f73" w={0.4} />)}
    <B p={[0, 0.05, 0.5]} s={[6.9, 0.1, 0.5]} c="#d8cdb4" />
  </group>
  {(shot < 's101' && shot > 's096' || shot === 's232') && <group><B p={[0.92, 0.29, 0.36]} s={[1.15, 0.58, 0.28]} c="#8a5a32" /><B p={[0.92, 0.6, 0.36]} s={[1.25, 0.05, 0.36]} c="#d8b078" /><Card p={[0.92, 0.33, 0.51]} w={0.9} h={0.2} t={A.sign(['ATENDIMENTO'], '#fbf3e0', '#2a4a70', 512, 112)} /><B p={[1.25, 0.65, 0.36]} s={[0.3, 0.05, 0.2]} c="#a8443a" /></group>}
  <Card p={[-2.6, 3.9, -2.6]} w={0.9} h={0.6} t={A.sign(['♦'], '#3f8a4a', '#ffe070', 192, 128)} />
  <B p={[2.25, 0.4, -1.4]} s={[0.07, 0.9, 0.07]} c="#5a3a24" />
  <Tree p={[-4.6, 0, -1.6]} /><Tree p={[4.8, 0, -1.6]} /><Lamp p={[-3.3, 0, -1.9]} /><Lamp p={[3.5, 0, -1.9]} /><Bench p={[-6.2, 0, -1.4]} />
</>);
const Escola: React.FC = () => (<>
  <Ground walk={['#d8b890', '#caa880']} />
  <Row seed={5} skip={5} />
  <group position={[0, 0, -3]}>
    <B p={[0, 1.5, -0.4]} s={[10, 3.0, 0.8]} c="#f09a4a" /><B p={[0, 3.06, -0.35]} s={[10.3, 0.18, 0.94]} c="#fbf3e0" /><B g={ROOF} p={[0, 3.14, -0.36]} s={[10, 1.0, 0.7]} c="#b0503a" />
    <Card p={[0, 2.6, 0.06]} w={3.6} h={0.5} t={A.sign(['ESCOLA MUNICIPAL'], '#fbf3e0', '#2a5f9a', 900, 128)} />
    <B p={[0, 0.95, 0.04]} s={[1.2, 1.9, 0.05]} c="#2a5f9a" />
    {[-3.9, -2.4, 2.4, 3.9].map((x) => <Window key={x} p={[x, 1.4, 0.04]} shutter="#2a6f6a" w={0.75} />)}
  </group>
  {/* easel with the drawing */}
  {[-2.75, -2.05].map((x) => <B key={x} p={[x, 0.75, -0.42]} s={[0.06, 1.5, 0.06]} c="#8a5a32" r={[0, 0, x < -2.4 ? -0.1 : 0.1]} />)}
  <B p={[-2.4, 0.72, -0.38]} s={[1.15, 0.06, 0.1]} c="#8a5a32" />
  {[0, 1, 2, 3, 4].map((i) => <B key={i} p={[0.2 + i * 0.36 - 1, 0.006, 1.25]} s={[0.32, 0.008, 0.32]} c={['#f2b234', '#3f9ac0', '#e8483a', '#7cb860', '#e07a9a'][i]} sh={false} />)}
  <Tree p={[4.6, 0, -1.4]} /><Tree p={[-4.8, 0, -1.3]} /><Bench p={[3.4, 0, -1.5]} /><Bunting x0={-5} x1={5} y={2.25} z={-2.4} n={28} />
</>);
const Clock: React.FC<{p: V; hours: number}> = ({p, hours}) => (<group position={p}>
  <Cy p={[0, -p[1] / 2, -0.06]} s={[0.12, p[1], 0.12]} c="#2e2a33" />
  <Cy p={[0, 0, -0.04]} s={[0.9, 0.1, 0.9]} c="#2a5f4a" r={[Math.PI / 2, 0, 0]} />
  <Card p={[0, 0, 0.02]} w={0.78} h={0.78} cut t={A.paint('clockface', 256, 256, (g) => { g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fillStyle = '#fbf3e0'; g.fill(); g.lineWidth = 8; g.strokeStyle = A.INK; g.stroke(); for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; A.text(g, String(i), 128 + Math.sin(a) * 95, 128 - Math.cos(a) * 95, 30, A.INK); } })} />
  <group position={[0, 0, 0.035]} rotation={[0, 0, -((hours % 12) / 12) * Math.PI * 2]}><B p={[0, 0.09, 0]} s={[0.05, 0.2, 0.01]} c="#241726" sh={false} /></group>
  <group position={[0, 0, 0.045]} rotation={[0, 0, -(hours % 1) * Math.PI * 2]}><B p={[0, 0.14, 0]} s={[0.032, 0.3, 0.01]} c="#b2391f" sh={false} /></group>
  <Sp p={[0, 0, 0.05]} s={[0.06, 0.06, 0.03]} c="#241726" />
</group>);
const Praca: React.FC<{st: Stage}> = ({st}) => (<>
  <Ground walk={['#d0b898', '#bfa486']} />
  <Row seed={1} skip={3} z={-4} labels={['PADARIA', undefined, 'CARTÓRIO', undefined, undefined, undefined, undefined, undefined, 'MERCADINHO', undefined, 'FARMÁCIA']} />
  {/* church */}
  <group position={[-1.0, 0, -5.4]}><B p={[0, 1.9, 0]} s={[3.4, 3.8, 0.8]} c="#fbf0d8" /><B g={ROOF} p={[0, 3.8, 0]} s={[3.6, 1.3, 0.8]} c="#c0603a" /><B p={[2.3, 2.6, 0]} s={[1.1, 5.2, 0.8]} c="#fbf0d8" /><B g={CONE} p={[2.3, 5.75, 0]} s={[1.3, 1.1, 0.9]} c="#2f6f73" /><Cy p={[0, 3.0, 0.42]} s={[0.8, 0.06, 0.8]} c="#3f8ad8" r={[Math.PI / 2, 0, 0]} /><B p={[0, 5.4, 0]} s={[0.07, 0.6, 0.07]} c="#5a3a24" /><B p={[0, 5.5, 0]} s={[0.35, 0.07, 0.07]} c="#5a3a24" /></group>
  {/* bandstand */}
  <Cy p={[0, 0.1, -0.35]} s={[1.8, 0.2, 1.8]} c="#e8d8c0" /><Cy p={[0, 0.205, -0.35]} s={[1.68, 0.02, 1.68]} c="#c0603a" />
  {[-1.38, -0.75, 0.75, 1.38].map((x) => <Cy key={x} p={[x, 1.45, -1.35]} s={[0.09, 2.9, 0.09]} c="#fbf7ee" />)}
  {[-1.06, 1.06].map((x) => <B key={x} p={[x, 0.62, -1.35]} s={[0.66, 0.05, 0.05]} c="#2f6f73" />)}
  <B g={CONE} p={[0, 3.3, -0.9]} s={[3.7, 0.9, 2.6]} c="#a8443a" /><Cy p={[0, 2.88, -0.9]} s={[3.35, 0.14, 2.3]} c="#fbf3e0" /><Sp p={[0, 3.82, -0.9]} s={[0.18, 0.22, 0.18]} c="#e8c060" />
  {/* microphone stand */}
  {st.shot < 's225' && <group position={[0.34, 0.22, 0.14]}><Cy p={[0, 0.012, 0]} s={[0.24, 0.024, 0.24]} c="#2e2a33" /><Cy p={[0, 0.36, 0]} s={[0.025, 0.72, 0.025]} c="#4a4650" />{!st.people.some((p) => p.prop === 'mic') && <Sp p={[-0.02, 0.75, 0]} s={[0.085, 0.1, 0.085]} c="#9a96a8" />}</group>}
  <Clock p={[1.9, 2.35, -1.5]} hours={st.clock} />
  <Card p={[-2.9, 2.55, -2.5]} w={2.5} h={0.44} t={A.sign(['PRAÇA SANTA AURORA'], '#2a6f5a', '#ffffff', 900, 160)} />
  <Bunting x0={-9} x1={9} y={3.25} z={-2.4} n={54} />
  <Tree p={[-8.4, 0, -1.6]} k={1.1} /><Tree p={[8.4, 0, -1.6]} k={1.1} /><Tree p={[-4.4, 0, -3.0]} /><Tree p={[4.6, 0, -3.0]} /><Bench p={[-7.4, 0, -2.4]} /><Bench p={[7.4, 0, -2.4]} /><Lamp p={[-4.55, 0, -2.4]} /><Lamp p={[3.6, 0, -2.4]} />
</>);

// ---------- interiors ----------
const Room: React.FC<{wall: THREE.Material; floor: THREE.Material; low: string; trim?: string}> = ({wall, floor, low, trim = '#fbf3e0'}) => (<>
  <Floor z0={-1.7} z1={14} m={floor} w={22} />
  <B p={[0, 1.7, -1.6]} s={[10.8, 3.4, 0.2]} m={wall} />
  <B p={[0, 0.3, -1.49]} s={[10.4, 0.6, 0.04]} c={low} /><B p={[0, 0.62, -1.48]} s={[10.4, 0.06, 0.07]} c={trim} />
  {[-1, 1].map((k) => <group key={k}><B p={[k * 5.2, 1.7, 0.2]} s={[0.3, 3.4, 3.6]} m={wall} /><B p={[k * 5.03, 0.3, 0.25]} s={[0.05, 0.6, 3.5]} c={low} /></group>)}
  <B p={[0, 3.42, -1.5]} s={[10.8, 0.14, 0.3]} c={trim} />
</>);
const Pane: React.FC<{p: V; w: number; h: number; night: boolean; curtain?: string}> = ({p, w, h, night, curtain = '#c8432a'}) => (<group position={p}>
  <B p={[0, 0, 0]} s={[w + 0.14, h + 0.14, 0.06]} c="#fbf3e0" /><Card p={[0, 0, 0.035]} w={w} h={h} t={A.view(night)} /><B p={[0, 0, 0.045]} s={[0.035, h, 0.02]} c="#fbf3e0" /><B p={[0, 0, 0.045]} s={[w, 0.035, 0.02]} c="#fbf3e0" />
  {[-1, 1].map((k) => <B key={k} p={[k * (w / 2 + 0.06), -0.02, 0.09]} s={[0.22, h + 0.2, 0.06]} c={curtain} />)}<B p={[0, h / 2 + 0.16, 0.1]} s={[w + 0.55, 0.07, 0.07]} c="#7a4a2a" />
</group>);
const Table: React.FC<{p: V; w: number; d: number; h: number; top?: string; leg?: string}> = ({p, w, d, h, top = '#c98a4a', leg = '#8a5a32'}) => (<group position={p}>
  <B p={[0, h - 0.03, 0]} s={[w, 0.06, d]} c={top} />{[-1, 1].map((i) => [-1, 1].map((j) => <B key={i + ',' + j} p={[i * (w / 2 - 0.06), (h - 0.06) / 2, j * (d / 2 - 0.06)]} s={[0.07, h - 0.06, 0.07]} c={leg} />))}
</group>);
const Pendant: React.FC<{x: number}> = ({x}) => (<group position={[x, 2.55, -0.7]}><Cy p={[0, 0.5, 0]} s={[0.02, 1, 0.02]} c="#2e2a33" /><B g={CONE} p={[0, 0, 0]} s={[0.5, 0.24, 0.5]} c="#2f6f73" /><Sp p={[0, -0.12, 0]} s={[0.14, 0.12, 0.14]} c="#ffe8a0" /></group>);
const Bed: React.FC<{p: V; c: string}> = ({p, c}) => (<group position={p}><B p={[0, 0.22, 0]} s={[1.7, 0.24, 0.8]} c="#8a5a32" /><B p={[0, 0.4, 0]} s={[1.62, 0.14, 0.76]} c="#fbf7ee" /><B p={[0.18, 0.47, 0.01]} s={[1.28, 0.08, 0.8]} c={c} /><Sp p={[-0.6, 0.53, 0]} s={[0.4, 0.16, 0.55]} c="#dfe8f6" /><B p={[-0.88, 0.45, 0]} s={[0.1, 0.9, 0.82]} c="#6e3b22" /></group>);
const Books: React.FC<{p: V; w: number}> = ({p, w}) => (<group position={p}><B p={[0, -0.02, 0]} s={[w, 0.05, 0.24]} c="#8a5a32" />{Array.from({length: Math.floor(w / 0.1)}, (_, i) => <B key={i} p={[-w / 2 + 0.07 + i * 0.1, 0.13 + (i % 3) * 0.015, 0]} s={[0.075, 0.24 + (i % 3) * 0.03, 0.16]} c={['#c8432a', '#2f6f73', '#f2b234', '#3f6fb0', '#7a4fa8'][i % 5]} />)}</group>);
const Plant: React.FC<{p: V}> = ({p}) => (<group position={p}><Cy p={[0, 0.17, 0]} s={[0.3, 0.34, 0.3]} c="#c0603a" />{[[0, 0.55, 0], [-0.13, 0.45, 0.05], [0.13, 0.47, -0.02]].map((q, i) => <Sp key={i} p={q as V} s={[0.24, 0.36, 0.2]} c={['#3f8a48', '#56a04a', '#2f7040'][i]} />)}</group>);

const Casa: React.FC<{night: boolean; shot: string}> = ({night, shot}) => (<>
  <Room wall={tmat(A.wallpaper('#e8c49a', '#ddb488'), 5, 1.6)} floor={tmat(A.planks('#b88450'), 8, 5)} low="#a8683a" />
  <Pane p={[3.6, 1.7, -1.46]} w={1.0} h={0.95} night={night} />
  {/* kitchen corner */}
  <B p={[-4.1, 0.38, -1.2]} s={[1.3, 0.76, 0.55]} c="#fbf3e0" /><B p={[-4.1, 0.79, -1.2]} s={[1.38, 0.06, 0.6]} c="#8a5a32" />{[-4.4, -3.95].map((x) => <Cy key={x} p={[x, 0.88, -1.2]} s={[0.26, 0.12, 0.26]} c="#3f8ad8" />)}
  <Books p={[-3.9, 1.75, -1.38]} w={1.1} />
  <B p={[1.55, 0.36, -1.25]} s={[0.8, 0.72, 0.45]} c="#a86f3e" />{[0.52, 0.27].map((y) => <group key={y}><B p={[1.55, y, -1.02]} s={[0.68, 0.2, 0.03]} c="#c98a4a" /><Sp p={[1.55, y, -0.99]} s={[0.07, 0.07, 0.05]} c="#e8c060" /></group>)}
  {shot === 's028' && <group position={[-0.6, 0, 0.45]}><B p={[0, 0.25, 0]} s={[0.7, 0.5, 0.35]} c="#a86f3e" /><B p={[0, 0.48, 0.24]} s={[0.56, 0.14, 0.26]} c="#c98a4a" /><B p={[0, 0.54, 0.24]} s={[0.48, 0.03, 0.2]} c="#5a3a24" /></group>}
  <Plant p={[2.25, 0, -1.2]} /><Pendant x={-1.3} /><Pendant x={2.2} />
  <Cy p={[0, 0.006, 0.4]} s={[3.2, 0.01, 1.5]} c="#c8543a" sh={false} /><Cy p={[0, 0.012, 0.4]} s={[2.4, 0.01, 1.1]} c="#e8b87a" sh={false} />
  {night && shot >= 's169' && shot < 's172' && <group position={[-0.6, 0, 0.44]}><Table p={[0, 0, 0]} w={0.9} d={0.36} h={0.42} /><B p={[0.18, 0.47, 0]} s={[0.34, 0.08, 0.16]} c="#2e2a33" /><B p={[0.31, 0.57, 0]} s={[0.08, 0.18, 0.14]} c="#2e2a33" /><B p={[0.16, 0.65, 0]} s={[0.36, 0.08, 0.13]} c="#2e2a33" /><Cy p={[0.37, 0.65, 0]} s={[0.12, 0.05, 0.12]} c="#e8c060" r={[0, 0, Math.PI / 2]} /><B p={[-0.2, 0.44, 0.02]} s={[0.34, 0.03, 0.28]} c="#e07a9a" /></group>}
</>);
const Jantar: React.FC = () => (<>
  <Room wall={tmat(A.wallpaper('#c8784a', '#bd6c40'), 5, 1.6)} floor={tmat(A.planks('#a87444'), 8, 5)} low="#7a4a2a" />
  <Pane p={[-2.7, 1.7, -1.46]} w={1.0} h={0.9} night curtain="#f2b234" /><Books p={[2.7, 1.6, -1.38]} w={1.2} /><Plant p={[3.8, 0, -1.1]} /><Pendant x={0} />
  {[-1.05, 0, 1.05].map((x) => <group key={x}><B p={[x, 0.68, -0.44]} s={[0.46, 0.52, 0.06]} c="#8a5a32" /><B p={[x, 0.41, -0.26]} s={[0.46, 0.06, 0.34]} c="#a86f3e" /></group>)}
  <Table p={[0, 0, 0.28]} w={3.2} d={0.56} h={0.46} top="#fbf3e0" />
  {[-1.05, 0, 1.05].map((x) => <group key={x}><Cy p={[x, 0.47, 0.3]} s={[0.34, 0.02, 0.34]} c="#ffffff" /><Sp p={[x, 0.5, 0.3]} s={[0.16, 0.07, 0.14]} c="#d89a4a" /><Cy p={[x + 0.27, 0.53, 0.24]} s={[0.09, 0.13, 0.09]} c="#3f8ad8" /></group>)}
  <Cy p={[-0.52, 0.52, 0.28]} s={[0.3, 0.12, 0.3]} c="#c8432a" /><Cy p={[0.52, 0.49, 0.28]} s={[0.34, 0.07, 0.34]} c="#e8c060" />
</>);
const Quarto: React.FC = () => (<>
  <Room wall={tmat(A.wallpaper('#6fa8b8', '#64a0b0'), 5, 1.6)} floor={tmat(A.planks('#a87444'), 8, 5)} low="#2f6f73" />
  <Pane p={[0.4, 1.9, -1.46]} w={0.8} h={0.75} night curtain="#f2b234" />
  {/* mirror */}
  <B p={[-1.47, 0.86, -1.44]} s={[1.02, 1.74, 0.08]} c="#b8862a" /><B p={[-1.47, 0.86, -1.39]} s={[0.86, 1.58, 0.02]} c="#cfe8f4" /><B p={[-1.68, 1.15, -1.375]} s={[0.07, 0.7, 0.01]} r={[0, 0, -0.5]} c="#ffffff" />
  <Bed p={[3.6, 0, -0.95]} c="#1f9e6a" /><Books p={[1.9, 1.65, -1.38]} w={1.0} /><B p={[-3.6, 0.35, -1.2]} s={[1.0, 0.7, 0.5]} c="#a86f3e" /><Sp p={[-3.7, 0.88, -1.2]} s={[0.36, 0.36, 0.36]} c="#3f8ad8" /><Card p={[-3.1, 1.9, -1.48]} w={0.9} h={0.65} t={A.sign(['MAPA DO', 'BRASIL'], '#f2d27a', '#2a5f4a', 384, 272)} />
</>);
const QuartoNina: React.FC = () => (<>
  <Room wall={tmat(A.wallpaper('#b89ad0', '#ac8cc6'), 5, 1.6)} floor={tmat(A.planks('#b88450'), 8, 5)} low="#7a4fa8" />
  <Pane p={[-1.6, 1.7, -1.46]} w={0.95} h={0.95} night curtain="#e07a9a" /><Bed p={[2.1, 0, -0.95]} c="#7a4fa8" />
  {[[0.35, 1.85, '#d0532f'], [0.95, 2.1, '#2f7f46'], [1.55, 1.8, '#2a5f9a'], [2.2, 2.05, '#c87a1a']].map(([x, y, c], i) => <group key={i} position={[x as number, y as number, -1.47]} rotation={[0, 0, (i % 2 ? 0.07 : -0.06)]}><B p={[0, 0, 0]} s={[0.46, 0.38, 0.02]} c="#fbf7ee" /><B p={[0, -0.07, 0.015]} s={[0.24, 0.16, 0.01]} c={c as string} /><B g={ROOF} p={[0, 0.01, 0.015]} s={[0.3, 0.12, 0.01]} c="#a8443a" /></group>)}
  <Table p={[-3.4, 0, -1.1]} w={1.1} d={0.5} h={0.55} /><Cy p={[-3.5, 0.65, -1.1]} s={[0.12, 0.2, 0.12]} c="#f2b234" />
</>);
const SalaCeleste: React.FC<{dark: boolean}> = ({dark}) => (<>
  <Room wall={tmat(A.wallpaper(dark ? '#7a6a80' : '#d89aa0', dark ? '#6e6074' : '#cc8c94'), 5, 1.6)} floor={tmat(A.planks('#9a6a3c'), 8, 5)} low="#7b3f6a" />
  <Pane p={[-0.45, 1.55, -1.46]} w={1.3} h={1.2} night={dark} curtain="#7b3f6a" />
  <group position={[-2.6, 0, -0.95]}><B p={[0, 0.3, 0]} s={[1.0, 0.36, 0.6]} c="#3f7a6a" /><B p={[0, 0.72, -0.24]} s={[1.0, 0.6, 0.18]} c="#3f7a6a" />{[-0.52, 0.52].map((x) => <B key={x} p={[x, 0.46, 0]} s={[0.16, 0.44, 0.62]} c="#356a5c" />)}</group>
  <Table p={[3.3, 0, -1.1]} w={0.8} d={0.45} h={0.55} /><Cy p={[3.3, 0.68, -1.1]} s={[0.14, 0.24, 0.14]} c="#3f8ad8" />{[-0.1, 0, 0.1].map((x, i) => <Sp key={i} p={[3.3 + x, 0.9 + (i % 2) * 0.06, -1.1]} s={[0.13, 0.13, 0.13]} c={['#e8483a', '#f2b234', '#e07a9a'][i]} />)}
  <Plant p={[-4.2, 0, -1.1]} /><Books p={[-3.1, 1.75, -1.38]} w={0.9} /><Cy p={[0, 0.008, 0.4]} s={[3.0, 0.012, 1.4]} c="#7b3f6a" sh={false} /><Cy p={[0, 0.016, 0.4]} s={[2.3, 0.012, 1.05]} c="#d8a878" sh={false} />
</>);
const Gabinete: React.FC<{shot: string}> = ({shot}) => (<>
  <Room wall={tmat(A.planks('#7a4e30'), 3, 1)} floor={tmat(A.tiles('#c8b090', '#8a6a48'), 22, 16)} low="#4a2a1a" trim="#c89a4a" />
  <Card p={[0, 2.35, -1.47]} w={2.3} h={0.42} t={A.sign(['GABINETE DO PREFEITO'], '#c89a4a', '#2a1a10', 900, 160)} />
  <group position={[-3.4, 0, -1.25]}><B p={[0, 1.05, 0]} s={[1.5, 2.1, 0.35]} c="#5a3420" />{[0.45, 1.05, 1.65].map((y) => <Books key={y} p={[0, y, 0.14]} w={1.3} />)}</group>
  <Pane p={[3.5, 1.7, -1.46]} w={1.1} h={1.0} night={false} curtain="#8a2a2a" />
  <B p={[1.75, 1.2, -1.35]} s={[0.05, 2.4, 0.05]} c="#c89a4a" /><B p={[2.1, 2.1, -1.35]} s={[0.65, 0.45, 0.03]} c="#2f8a4a" /><B p={[2.1, 2.1, -1.33]} s={[0.3, 0.3, 0.01]} r={[0, 0, Math.PI / 4]} c="#f2c23a" /><Sp p={[2.1, 2.1, -1.31]} s={[0.17, 0.17, 0.02]} c="#2a4a90" />
  <B p={[0, 0.36, -1.05]} s={[1.9, 0.72, 0.5]} c="#6e3b22" /><B p={[0, 0.75, -1.05]} s={[2.05, 0.07, 0.6]} c="#8a5a32" /><Cy p={[-0.7, 0.86, -1.05]} s={[0.12, 0.16, 0.12]} c="#c89a4a" />
  {shot !== 's226' && <group><Table p={[0, 0, 0.56]} w={1.0} d={0.4} h={0.42} top="#8a5a32" leg="#5a3420" /><B p={[-0.22, 0.43, 0.56]} s={[0.26, 0.015, 0.22]} c="#fbf7ee" /><Cy p={[0.24, 0.47, 0.54]} s={[0.1, 0.09, 0.1]} c="#fbf7ee" /></group>}
  <Plant p={[-2.1, 0, -1.2]} /><Pendant x={-1.6} />
</>);
const Mercado: React.FC<{night: boolean; shot: string}> = ({night, shot}) => {
  const open = shot === 's123' || shot === 's124' || shot === 's125' || shot === 's229';
  return (<>
    <Room wall={tmat(A.wallpaper('#f2d89a', '#eace8a'), 5, 1.6)} floor={tmat(A.tiles('#f4ead6', '#3f8a86'), 22, 16)} low="#2f6f73" />
    <Card p={[0.2, 2.75, -1.47]} w={3.6} h={0.5} t={A.sign(['MERCADINHO DO OSVALDO'], '#c8432a', '#fff4d8', 1024, 144)} />
    {[0.85, 1.4, 1.95].map((y, j) => <group key={y}><B p={[0.2, y - 0.04, -1.34]} s={[4.9, 0.07, 0.34]} c="#c98a4a" />
      {Array.from({length: 27}, (_, i) => { const x = -2.15 + i * 0.18, c = ['#d0532f', '#f2b234', '#3f8a86', '#e9a090', '#b2391f', '#5b7fb5', '#7aa04a'][(i * 3 + j * 2) % 7], can = Math.floor(i / 4 + j) % 2;
        return <B key={i} g={can ? CYL : BOX} p={[x, y + 0.13 + (i % 3) * 0.008, -1.32]} s={[0.13, 0.24 + (i % 3) * 0.035, 0.13]} c={c} />; })}</group>)}
    {[-2.35, 2.75].map((x) => <B key={x} p={[x, 1.1, -1.35]} s={[0.1, 2.2, 0.36]} c="#8a5a32" />)}
    {/* freezer */}
    <group position={[-3.9, 0, -1.05]}>
      <B p={[0, 0.9, -0.12]} s={[1.35, 1.8, 0.45]} c="#e8f0f6" /><B p={[0, 1.92, -0.08]} s={[1.4, 0.24, 0.58]} c="#3f8ad8" /><Card p={[0, 1.92, 0.22]} w={1.25} h={0.2} t={A.sign(['CONGELADOS'], '#3f8ad8', '#ffffff', 640, 104)} />
      <B p={[0, 0.94, 0.11]} s={[1.18, 1.56, 0.02]} c={open ? '#8fc0d8' : '#bfe0f0'} />
      {[0.5, 0.98, 1.44].map((y) => <group key={y}><B p={[0, y - 0.1, 0.16]} s={[1.14, 0.03, 0.08]} c="#ffffff" />{[-0.4, -0.13, 0.14, 0.4].map((x, i) => <B key={x} p={[x, y, 0.15]} s={[0.2, 0.17, 0.06]} c={['#e8483a', '#f2d27a', '#7cb860', '#e07a9a'][(i + Math.round(y * 2)) % 4]} />)}</group>)}
      {open ? <group position={[-0.66, 0.94, 0.16]} rotation={[0, -1.9, 0]}><B p={[0.6, 0, 0]} s={[1.2, 1.6, 0.06]} c="#dfe8f0" /><B p={[1.1, 0, 0.05]} s={[0.05, 0.6, 0.05]} c="#4a4650" /></group>
        : <><B p={[0, 0.94, 0.2]} s={[0.06, 1.6, 0.04]} c="#ffffff" /><B p={[0.12, 0.94, 0.23]} s={[0.04, 0.5, 0.04]} c="#4a4650" /></>}
      {open && [[-0.3, 0.35, 0.4], [0.15, 0.22, 0.52], [0.4, 0.4, 0.36], [-0.05, 0.15, 0.66]].map((q, i) => <Sp key={i} p={q as V} s={[0.3, 0.14, 0.2]} c="#f4f8ff" sh={false} />)}
    </group>
    {/* counter with scale */}
    <B p={[3.65, 0.34, -0.95]} s={[1.5, 0.68, 0.5]} c="#a86f3e" /><B p={[3.65, 0.71, -0.95]} s={[1.6, 0.06, 0.58]} c="#fbf3e0" /><B p={[3.35, 0.83, -0.95]} s={[0.34, 0.18, 0.24]} c="#c8432a" /><Cy p={[3.35, 0.95, -0.95]} s={[0.3, 0.03, 0.3]} c="#c4ccd4" /><Cy p={[4.05, 0.84, -0.95]} s={[0.2, 0.2, 0.2]} c="#7aa04a" />
    {[[-2.75, '#c79a5c'], [2.2, '#c79a5c']].map(([x, c], i) => <group key={i}><B p={[x as number, 0.16, -1.1]} s={[0.46, 0.32, 0.4]} c={c as string} />{[-0.1, 0.1].map((dx) => <Sp key={dx} p={[(x as number) + dx, 0.36, -1.1]} s={[0.18, 0.15, 0.18]} c={i ? '#f2992a' : '#e8483a'} />)}</group>)}
    {night && <Pane p={[4.4, 1.9, -1.46]} w={0.6} h={0.7} night />}<Pendant x={-1.4} /><Pendant x={1.6} />
  </>);
};
const Onibus: React.FC<{f: number}> = ({f}) => (<>
  <Floor z0={-1.6} z1={14} m={tmat(A.planks('#7a7482'), 10, 6)} w={16} />
  <B p={[0, 0.5, -1.5]} s={[8.2, 1.0, 0.2]} c="#e8a02a" /><B p={[0, 2.35, -1.5]} s={[8.2, 0.55, 0.2]} c="#e8a02a" />
  {[-4, -2, 0, 2, 4].map((x) => <B key={x} p={[x, 1.55, -1.48]} s={[0.14, 1.15, 0.22]} c="#fbf3e0" />)}
  {Array.from({length: 13}, (_, i) => { const x = ((i * 1.5 - f * 0.05) % 19.5 + 19.5) % 19.5 - 9.75, h = 0.9 + ((i * 7) % 4) * 0.22; return <group key={i} position={[x, 0, -2.6]}><B p={[0, h, 0]} s={[1.2, 2 * h * 0.8, 0.2]} c={COLS[i % 8][0]} /><B p={[0, h * 1.3, 0.12]} s={[0.35, 0.4, 0.04]} c="#fbf3e0" /><Sp p={[0.75, 1.4, 0.2]} s={[0.5, 0.6, 0.3]} c="#4f9a4a" /></group>; })}
  {[-3.2, -1.9].map((x) => <group key={x}><B p={[x, 0.72, -1.05]} s={[0.7, 0.9, 0.16]} c="#3f6fb0" /><B p={[x, 0.36, -0.82]} s={[0.7, 0.14, 0.44]} c="#3f6fb0" /></group>)}
  <Cy p={[-0.05, 1.45, -0.6]} s={[0.05, 2.9, 0.05]} c="#f2c23a" /><B p={[0, 2.1, -1.32]} s={[7.8, 0.05, 0.05]} c="#f2c23a" />
  <B p={[0.75, 0.62, -0.3]} s={[0.55, 0.75, 0.12]} c="#4a4650" />
  <group position={[1.45, 0, 0.1]}><B p={[0.15, 0.32, 0]} s={[0.55, 0.64, 0.5]} c="#4a4650" /><B p={[0.15, 0.66, 0.06]} s={[0.4, 0.14, 0.2]} c="#2e2a33" /><Card p={[0.15, 0.66, 0.17]} w={0.34} h={0.1} t={A.sign(['♪ RÁDIO'], '#fbf3e0', '#2a1a10', 256, 80)} /><B g={TORUS} p={[-0.28, 0.68, 0.05]} s={[0.42, 0.42, 0.6]} r={[-0.5, 0.25, 0]} c="#241726" /></group>
  <Card p={[-1.0, 2.35, -1.38]} w={1.7} h={0.3} t={A.sign(['LINHA 14 · CENTRO'], '#2a2430', '#ffe070', 720, 128)} />
</>);

/** insert cards: the ones on a wall stay; table inserts appear (on a small stand) in the shots that frame them */
const WALL = ['riscos_CASA', 'frase_CASA', 'cartaz_PREF', 'retrato_SALA_CELESTE', 'desenho_ESCOLA'];
const Inserts: React.FC<{set: SetId; shot: string}> = ({set, shot}) => {
  const sh = SHOTS.find((s) => s.id === shot)!, base = set === 'CASA_N' ? 'CASA' : set === 'MERCADO_N' ? 'MERCADO' : set;
  const used = sh.subject.filter((s) => s.startsWith('prop:')).map((s) => s.slice(5));
  return (<>{Object.entries(INSERTS).map(([name, i]) => {
    if (name.startsWith('set_') || name.startsWith('relogio') || name.startsWith('freezer')) return null;
    if (i.set !== base && !(set === 'MERCADO_N' && name.endsWith('_MERCADO_N'))) return null;
    const on = WALL.includes(name) || used.some((u) => name === `${u}_${base}` || name === `${u}_${set}`);
    if (!on) return null;
    const [t, cut] = A.card(name), [x, y, z] = i.p, w = i.half[0] * 2, h = i.half[1] * 2, stand = !WALL.includes(name) && y < 1.5;
    return <group key={name}>
      <Card p={[x, y, z]} w={w} h={h} t={t} cut={cut} />
      {stand && <><B p={[x, (y - h / 2) / 2, z - 0.08]} s={[0.09, y - h / 2, 0.09]} c="#8a5a32" /><B p={[x, y - h / 2 - 0.02, z - 0.02]} s={[w * 0.7, 0.04, 0.16]} c="#a86f3e" /></>}
    </group>;
  })}{set === 'PRACA' && shot === 's223' && <Card p={[2.4, 2.15, -1.45]} w={0.36} h={0.46} t={A.card('lista')[0]} />}</>);
};

export const SetBefore: React.FC<Pr> = ({st, f, tod}) => {
  const set = st.set as SetId, shot = st.shot, outdoor = ['FEIRA', 'AEREA', 'RUA', 'PREF', 'ESCOLA', 'PRACA', 'PRACA_FIM'].includes(set);
  return (<group position={[OX(set), 0, 0]}>
    {outdoor && <Sky gold={tod === 'golden'} />}
    {(set === 'FEIRA' || set === 'AEREA') && <Feira />}
    {set === 'RUA' && <Rua shot={shot} />}
    {set === 'PREF' && <Pref shot={shot} />}
    {set === 'ESCOLA' && <Escola />}
    {(set === 'PRACA' || set === 'PRACA_FIM') && <Praca st={st} />}
    {(set === 'CASA' || set === 'CASA_N') && <Casa night={set === 'CASA_N'} shot={shot} />}
    {set === 'JANTAR' && <Jantar />}
    {set === 'QUARTO' && <Quarto />}
    {set === 'QUARTO_NINA' && <QuartoNina />}
    {set === 'SALA_CELESTE' && <SalaCeleste dark={shot === 's111' || shot >= 's173' && shot < 's175'} />}
    {set === 'GABINETE' && <Gabinete shot={shot} />}
    {(set === 'MERCADO' || set === 'MERCADO_N') && <Mercado night={set === 'MERCADO_N'} shot={shot} />}
    {set === 'ONIBUS' && <Onibus f={f} />}
    <Inserts set={set} shot={shot} />
  </group>);
};
export const SetAfter: React.FC<Pr> = () => null;
