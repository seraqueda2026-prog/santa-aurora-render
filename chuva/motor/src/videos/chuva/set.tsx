// All sets of the story, built in 3D (toon-lit geometry with shadows). Only the set of the current shot is drawn.
// SetBefore = the world and its props; SetAfter = what passes in front of the cast (near money, sparkles).
import React from 'react';
import * as THREE from 'three';
import type {Stage} from './stage';
import {SHOT_OF} from './stage';
import {OX, type SetId} from './layout';
import * as A from './art';
import {insertTex, polaroidTex, counterTex} from './inserts';
import {B, Cy, Sp, Co, Flat, mat, tmat, lit, soft, h, type V} from './geo';
import * as K from './kit';
import {TORUS} from './kit';

type P = {f: number; st: Stage; fx: any; lf: number; u: number};
const plane = new THREE.PlaneGeometry(1, 1);
const cl = (x: number) => Math.max(0, Math.min(1, x));

// ---------- money ----------
const noteMats = [0, 1, 2];
const noteM = (k: number) => tmat(A.noteTex(k), 1, 1, true);
const Note: React.FC<{p: V; r: V; k: number; s?: number}> = ({p, r, k, s = 1}) => <mesh geometry={plane} material={noteM(k)} position={p} rotation={r} scale={[0.26 * s, 0.13 * s, 1]} />;
/** notes falling from the ceiling. Behind the cast they fall everywhere; in front only at the far sides (never over a face) */
const Rain: React.FC<{f: number; n?: number; seed?: number; top?: number; front?: boolean}> = ({f, n = 130, seed = 0, top = 3.4, front}) => <>{Array.from({length: n}, (_, i) => {
  const k = i + seed * 977, sp = 0.008 + h(k + 1) * 0.008, y = ((h(k + 2) * top - f * sp) % top + top) % top;
  let x = h(k + 3) * 6.4 - 3.2, z = -2.2 + h(k + 4) * 1.75;
  if (front) { x = (i % 2 ? 1 : -1) * (1.7 + h(k + 3) * 1.6); z = 0.1 + h(k + 4) * 0.6; }
  return <Note key={i} k={noteMats[i % 3]} p={[x + Math.sin(f / 19 + k) * 0.09, y, z]} r={[-0.5 + Math.sin(f / 13 + k) * 0.9, Math.sin(f / 31 + k * 2) * 0.8, f * 0.02 * (h(k + 5) - 0.5) * 2 + k]} />;
})}</>;
/** notes resting on the floor / furniture */
const Pile: React.FC<{n: number; c?: V; rx?: number; rz?: number; y?: number; seed?: number}> = ({n, c = [0, 0, -0.4], rx = 3, rz = 1.6, y = 0.012, seed = 0}) => <>{Array.from({length: n}, (_, i) => {
  const k = i + seed * 131, a = h(k) * 6.283, d = Math.sqrt(h(k + 7));
  return <Note key={i} k={i % 3} p={[c[0] + Math.cos(a) * d * rx, c[1] + y + h(k + 2) * 0.035, c[2] + Math.sin(a) * d * rz]} r={[-Math.PI / 2 + (h(k + 3) - 0.5) * 0.25, 0, h(k + 4) * 6]} />;
})}</>;
const Sparkles: React.FC<{f: number; c: V; n?: number; r?: number; col?: string}> = ({f, c, n = 14, r = 1, col = '#fff2a0'}) => <>{Array.from({length: n}, (_, i) => {
  const s = Math.max(0, Math.sin(f / 7 + i * 2.1)) * 0.14; return <K.Glow key={i} p={[c[0] + (h(i) - 0.5) * 2 * r, c[1] + (h(i + 9) - 0.5) * r, c[2] + (h(i + 4) - 0.5) * 0.3]} w={s + 0.001} c={col} o={0.9} />; })}</>;

// ---------- bedroom ----------
const Bed: React.FC<{p: V; c: string; wood?: string}> = ({p, c, wood = '#8a5a32'}) => (<group position={p}>
  <B p={[0, 0.22, 0]} s={[1.7, 0.24, 1.15]} c={wood} /><B p={[0, 0.42, 0]} s={[1.62, 0.18, 1.08]} c="#fbf6ea" />
  <B p={[0.28, 0.52, 0]} s={[1.08, 0.08, 1.14]} c={c} /><B p={[0.28, 0.4, 0.575]} s={[1.08, 0.22, 0.03]} c={c} />
  <B p={[-0.58, 0.57, -0.02]} s={[0.36, 0.14, 0.72]} r={[0, 0.1, 0.06]} c="#dfe8ff" />
  <B p={[-0.9, 0.62, 0]} s={[0.12, 1.02, 1.2]} c={wood} /><B p={[0.88, 0.4, 0]} s={[0.1, 0.58, 1.2]} c={wood} />
</group>);
const Bedroom: React.FC<P & {night?: boolean; old?: boolean}> = ({f, fx, night, old}) => (<>
  <K.Room wall={old ? A.wallpaper('old', '#b89a78', '#a27e60', 'dots') : A.wallpaper(night ? 'qn' : 'q', '#6f9ac8', '#83acd6')} floor={A.planks('q', '#b87c4a', '#c28a56')} />
  <Bed p={[-2.05, 0, -1.65]} c={old ? '#a85a6a' : '#d8503a'} wood={old ? '#6a4028' : '#8a5a32'} />
  <K.Window p={[1.15, 1.75, -2.45]} w={1.35} hh={1.15} curtain={old ? '#8a4a5a' : '#f2b234'} view={night ? A.skyTex('night', '#101848', '#4a5098', true) : A.skyTex('morning', '#78c0f8', '#fff0d0')} />
  <B p={[-0.85, 0.28, -2.1]} s={[0.5, 0.56, 0.45]} c="#a8703a" /><Cy p={[-0.85, 0.72, -2.1]} s={[0.05, 0.3, 0.05]} c="#5a4a50" />
  <B p={[-0.85, 0.94, -2.1]} s={[0.34, 0.24, 0.34]} g={new THREE.CylinderGeometry(0.3, 0.5, 1, 18)} m={lit(old || night ? '#ffd880' : '#f2e0b0')} sh={false} />
  {!old && <>
    <K.Picture p={[-2.4, 1.85, -2.45]} w={0.55} hh={0.75} t={A.poster(1)} /><K.Picture p={[-1.55, 1.95, -2.45]} w={0.5} hh={0.68} t={A.poster(3)} rz={0.04} />
    <K.Shelf p={[2.75, 0.06, -2.2]} w={1.0} n={4} seed={3} />
    <K.Table p={[1.4, 0, -1.9]} w={1.25} d={0.6} c="#c89058" />
    <B p={[1.15, 0.8, -1.98]} s={[0.42, 0.28, 0.03]} c="#2a2830" /><B p={[1.15, 0.8, -1.96]} s={[0.37, 0.23, 0.01]} m={lit('#8ad0ff')} sh={false} />
    <B p={[1.65, 0.68, -1.8]} s={[0.24, 0.05, 0.3]} r={[0, 0.2, 0]} c="#2a62c8" /><Cy p={[1.88, 0.73, -1.95]} s={[0.09, 0.13, 0.09]} c="#d8503a" />
    <K.Chair p={[1.5, 0, -1.35]} r={Math.PI} c="#3f7a8a" />
    {[0, 0.24].map((x, i) => <B key={i} p={[-0.9 + x, 0.03, -0.95]} s={[0.15, 0.04, 0.34]} r={[0, 0.2 - i * 0.5, 0]} c="#2a6fc8" />)}
    <K.Surf p={[0.1, 0.006, -0.35]} w={2.9} hh={1.7} r={[-Math.PI / 2, 0, 0]} m={tmat(A.tiles('rug', '#f2b234', '#d8603a', 6))} />
  </>}
  {old && <>
    {/* cradle, old dresser and oil lamp */}
    <group position={[1.75, 0, -1.4]}><B p={[0, 0.4, 0]} s={[0.8, 0.32, 0.48]} c="#8a5a32" /><B p={[0, 0.58, 0]} s={[0.72, 0.08, 0.42]} c="#f6e2b0" />
      {[-0.34, 0.34].map((x) => <B key={x} p={[x, 0.16, 0]} s={[0.07, 0.34, 0.07]} c="#6a4028" />)}<B p={[-0.38, 0.72, 0]} s={[0.07, 0.34, 0.5]} c="#6a4028" /></group>
    <B p={[-0.2, 0.42, -2.2]} s={[0.9, 0.84, 0.45]} c="#6a4028" />{[0.2, 0.45, 0.7].map((y) => <B key={y} p={[-0.2, y, -1.96]} s={[0.8, 0.18, 0.02]} c="#7a4c30" />)}
    <K.Glow p={[-0.2, 1.05, -2.0]} w={1.2} c="#ffb860" o={0.5} /><Sp p={[-0.2, 0.98, -2.1]} s={[0.1, 0.17, 0.1]} m={lit('#ffd880')} sh={false} />
    <K.Picture p={[-1.1, 1.9, -2.45]} w={0.55} hh={0.65} t={A.poster(0)} />
  </>}
  {night && <><Sp p={[1.9, 0.98, -1.85]} s={[0.18, 0.18, 0.18]} m={lit('#ffe090')} sh={false} /><Cy p={[1.9, 0.8, -1.85]} s={[0.04, 0.3, 0.04]} c="#3a3a4a" /><K.Glow p={[1.9, 0.98, -1.7]} w={1.4} c="#ffc060" o={0.35} /></>}
  {fx.pile && <><Pile n={Math.round(220 * fx.pile)} c={[0, 0, -0.7]} rx={3.2} rz={1.6} /><Pile n={Math.round(46 * fx.pile)} c={[-2.0, 0.56, -1.6]} rx={0.6} rz={0.45} seed={4} /><Pile n={Math.round(18 * fx.pile)} c={[1.4, 0.655, -1.9]} rx={0.5} rz={0.24} seed={8} /></>}
  {fx.rain && <Rain f={f} n={Math.round(150 * fx.rain)} />}
  {/* the counter that shines above his head */}
  {fx.counter && <group position={[-0.15, 2.22 + Math.sin(f / 14) * 0.03, -0.1]}>
    <K.Glow p={[0, 0, -0.06]} w={2.7} hh={1.3} c="#ffd860" o={0.4} />
    <mesh geometry={plane} layers={K.NOINK_L} material={insMat(counterTex(1000000000, 24))} scale={[1.55, 0.605, 1]} /></group>}
</>);

// ---------- living room ----------
const Living: React.FC<P> = ({f, fx, u}) => {
  const open = fx.door === 'open' ? 1 : fx.door === 'opening' ? cl(u * 3) : 0;
  return (<>
    <K.Room wall={A.wallpaper('sala', '#e8b888', '#f0c89a')} floor={A.planks('s', '#a86a40', '#b4764a')} trim="#fbf6ea" />
    <K.Sofa p={[0.15, 0, -1.9]} w={1.75} />
    <K.Picture p={[0.15, 1.85, -2.45]} w={0.9} hh={0.64} t={polaroidTex('formatura')} frame="#c8a24a" />
    <K.Picture p={[-0.85, 1.75, -2.45]} w={0.36} hh={0.44} t={A.poster(0)} /><K.Picture p={[1.15, 1.75, -2.45]} w={0.36} hh={0.44} t={A.poster(2)} />
    <K.Window p={[-2.15, 1.75, -2.45]} w={1.0} hh={1.05} curtain="#c8503a" view={A.skyTex('day', '#78c0f8', '#e8f4ff')} />
    <K.Bicycle p={[-1.95, 0, -1.2]} s={1.05} />
    {/* front door */}
    <group position={[2.35, 0, -2.44]}><B p={[0, 1.1, -0.01]} s={[1.12, 2.24, 0.04]} c="#fbf6ea" />
      <mesh geometry={plane} material={lit('#c8e4ff')} position={[0, 1.08, 0.02]} scale={[0.96, 2.14, 1]} />
      <group position={[0.48, 0, 0.05]} rotation={[0, open * 1.5, 0]}><B p={[-0.48, 1.08, 0]} s={[0.96, 2.14, 0.06]} c="#8a4a2a" />
        {[0.55, 1.55].map((y) => <B key={y} p={[-0.48, y, 0.04]} s={[0.66, 0.74, 0.02]} c="#a05a34" />)}<Sp p={[-0.84, 1.05, 0.07]} s={0.08} c="#e8c060" /></group></group>
    <K.FloorLamp p={[-2.95, 0, -1.9]} />
    <K.Plant p={[1.45, 0, -2.05]} s={1.1} /><K.Plant p={[3.15, 0, -1.2]} s={0.9} />
    <K.Surf p={[0, 0.006, -0.6]} w={3.0} hh={1.6} r={[-Math.PI / 2, 0, 0]} m={tmat(A.tiles('rugs', '#3f7a8a', '#e8dcc8', 8))} />
    <group position={[1.05, 0, -0.85]}><K.Table p={[0, 0, 0]} w={0.6} d={0.45} hh={0.52} />
      {fx.key && <group position={[0, 0.58, 0]}><B p={[-0.06, 0, 0]} g={TORUS} s={[0.12, 0.12, 0.3]} r={[Math.PI / 2, 0, 0]} c="#e8c060" /><B p={[0.07, 0, 0]} s={[0.16, 0.02, 0.035]} c="#e8c060" /><B p={[0.13, 0, 0.03]} s={[0.03, 0.02, 0.05]} c="#e8c060" /></group>}</group>
    {fx.pile && <Pile n={Math.round(90 * fx.pile)} />}
    {fx.rain && <Rain f={f} n={Math.round(100 * fx.rain)} />}
  </>);
};

// ---------- street pieces ----------
const Ground: React.FC<{road?: boolean; night?: boolean}> = ({road = true, night}) => (<>
  <K.Floor t={A.tiles('walk' + (night ? 'n' : ''), night ? '#8a86a0' : '#c8c0b4', night ? '#9490a8' : '#d4ccc0', 6)} rep={[12, 10]} w={40} d={30} z={-6} />
  {road && <><B p={[0, 0.005, 1.9]} s={[40, 0.012, 1.4]} c="#4a4a58" />{Array.from({length: 12}, (_, i) => <B key={i} p={[-11 + i * 2, 0.018, 1.9]} s={[0.8, 0.008, 0.08]} c="#f2d27a" sh={false} />)}<B p={[0, 0.03, 1.15]} s={[40, 0.06, 0.1]} c="#e8e0d4" /></>}
</>);
const Dome: React.FC<{top: string; mid: string; bot: string; stars?: boolean}> = ({top, bot, mid, stars}) => (<>
  <mesh geometry={plane} material={new THREE.MeshBasicMaterial({map: A.skyTex('dome' + top + stars, top, bot, stars), fog: false})} position={[0, 9, -24]} scale={[80, 34, 1]} />
</>);
const Skyline: React.FC<{c: string; z?: number; y?: number; lit?: boolean}> = ({c, z = -14, y = 2.2, lit: on}) => <Flat p={[0, y, z]} w={30} h={6.5} m={soft('#ffffff', 1, false, A.skyline('s' + c + on, c, on))} />;

// ---------- props of the purchases ----------
const Yacht: React.FC<{f: number; p: V}> = ({f, p}) => (<group position={[p[0], p[1] + Math.sin(f / 31) * 0.04, p[2]]}>
  {/* hull */}
  <B p={[0, 0.55, 0]} s={[5.6, 0.9, 1.7]} c="#fbfbff" /><B p={[2.95, 0.72, 0]} s={[1.3, 0.6, 1.4]} r={[0, 0, 0.32]} c="#fbfbff" /><B p={[0, 0.2, 0.02]} s={[5.7, 0.24, 1.74]} c="#1a3a6a" /><B p={[0, 0.86, 0.86]} s={[5.5, 0.07, 0.02]} c="#c8a24a" />
  {Array.from({length: 11}, (_, i) => <Cy key={i} p={[-2.4 + i * 0.47, 0.6, 0.86]} r={[Math.PI / 2, 0, 0]} s={[0.2, 0.03, 0.2]} m={lit('#9ad8ff')} />)}
  {/* decks */}
  <B p={[-0.4, 1.33, 0]} s={[3.7, 0.66, 1.4]} c="#f0f4fa" /><B p={[-0.4, 1.38, 0.71]} s={[3.4, 0.28, 0.02]} m={mat('#24447a', 0.9)} />
  <B p={[-0.7, 1.9, 0]} s={[2.4, 0.5, 1.15]} c="#fbfbff" /><B p={[-0.7, 1.93, 0.59]} s={[2.15, 0.24, 0.02]} m={mat('#24447a', 0.9)} />
  <B p={[-0.9, 2.28, 0]} s={[1.4, 0.24, 0.9]} c="#f0f4fa" /><Cy p={[-0.9, 2.9, 0]} s={[0.06, 1.1, 0.06]} c="#c8ccd8" /><B p={[-0.65, 3.24, 0]} s={[0.5, 0.3, 0.02]} c="#d8503a" />
  {[1.7, 2.1, 2.5].map((x) => <B key={x} p={[x, 1.18, 0.7]} s={[0.04, 0.32, 0.04]} c="#c8ccd8" />)}<B p={[2.1, 1.34, 0.7]} s={[1.2, 0.04, 0.04]} c="#c8ccd8" />
</group>);
const Jet: React.FC<{p: V}> = ({p}) => (<group position={p}>
  <Cy p={[0, 1.15, 0]} r={[0, 0, Math.PI / 2]} s={[1.05, 4.6, 1.05]} c="#fbfbff" /><Sp p={[2.3, 1.15, 0]} s={[1.5, 1.04, 1.04]} c="#fbfbff" /><Co p={[-2.85, 1.24, 0]} r={[0, 0, Math.PI / 2]} s={[0.9, 1.2, 0.9]} c="#fbfbff" />
  <B p={[0, 0.98, 0.52]} s={[4.7, 0.1, 0.02]} c="#c8503a" /><B p={[0, 0.87, 0.5]} s={[4.7, 0.05, 0.02]} c="#c8a24a" />
  {Array.from({length: 8}, (_, i) => <Cy key={i} p={[-1.5 + i * 0.4, 1.3, 0.52]} r={[Math.PI / 2, 0, 0]} s={[0.2, 0.03, 0.24]} m={lit('#9ad8ff')} />)}
  <B p={[2.62, 1.4, 0.36]} s={[0.42, 0.2, 0.22]} r={[0, 0.35, -0.3]} c="#24447a" />
  <B p={[1.62, 1.07, 0.535]} s={[0.4, 0.7, 0.02]} c="#3a4a6a" />
  {Array.from({length: 6}, (_, i) => <B key={i} p={[1.62, 0.12 + i * 0.105, 0.98 - i * 0.07]} s={[0.46, 0.05, 0.12]} c="#a8b0bc" />)}
  <B p={[-0.35, 0.82, 0.75]} s={[1.3, 0.09, 1.5]} r={[0, 0.45, 0]} c="#dfe4f0" /><B p={[-0.35, 0.9, -0.75]} s={[1.3, 0.09, 1.5]} r={[0, -0.45, 0]} c="#dfe4f0" />
  <B p={[-2.55, 2.05, 0]} s={[0.75, 1.35, 0.09]} r={[0, 0, 0.5]} c="#c8503a" /><B p={[-2.88, 2.65, 0]} s={[0.7, 0.08, 1.5]} c="#dfe4f0" />
  <Cy p={[-1.75, 1.35, 0.72]} r={[0, 0, Math.PI / 2]} s={[0.46, 0.95, 0.46]} c="#c8ccd8" /><Cy p={[-1.25, 1.35, 0.72]} r={[0, 0, Math.PI / 2]} s={[0.36, 0.05, 0.36]} c="#3a3a48" />
  {[[1.9, 0], [-0.4, 0.5], [-0.4, -0.5]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><B p={[0, 0.4, 0]} s={[0.07, 0.6, 0.07]} c="#8a94a0" /><K.Wheel p={[0, 0.16, 0]} r={0.16} /></group>)}
</group>);
const Piano: React.FC<{p: V; r?: number}> = ({p, r = 0}) => {
  const body = React.useMemo(() => { const s = new THREE.Shape(); s.moveTo(-0.75, 0); s.lineTo(0.75, 0); s.lineTo(0.75, -0.5); s.bezierCurveTo(0.75, -0.95, 0.2, -0.8, 0.05, -1.15); s.bezierCurveTo(-0.15, -1.6, -0.75, -1.55, -0.75, -1.1); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {depth: 0.24, bevelEnabled: false, curveSegments: 24}); g.rotateX(Math.PI / 2); return g; }, []);
  return (<group position={p} rotation={[0, r, 0]}>
    <mesh geometry={body} material={mat('#2c2430', 0.9)} position={[0, 0.9, 0]} castShadow receiveShadow />
    <group position={[-0.75, 0.93, 0]} rotation={[0, 0, 0.55]}><mesh geometry={body} material={mat('#3a2c36', 1)} position={[0.75, 0.02, 0]} scale={[1, 0.15, 1]} castShadow /></group>
    <B p={[0.5, 1.22, -0.35]} s={[0.03, 0.68, 0.03]} r={[0, 0, -0.2]} c="#c8a24a" />
    <B p={[0, 0.73, 0.09]} s={[1.52, 0.1, 0.22]} c="#2c2430" /><B p={[0, 0.79, 0.1]} s={[1.38, 0.025, 0.17]} c="#fbf6ea" />
    {Array.from({length: 20}, (_, i) => i % 7 === 2 || i % 7 === 6 ? null : <B key={i} p={[-0.65 + i * 0.068, 0.805, 0.065]} s={[0.032, 0.022, 0.1]} c="#1a1620" sh={false} />)}
    {[[-0.62, -0.1], [0.62, -0.1], [-0.45, -1.15]].map(([x, z], i) => <group key={i}><Cy p={[x, 0.33, z]} s={[0.11, 0.66, 0.11]} c="#2c2430" /><Sp p={[x, 0.04, z]} s={0.09} c="#c8a24a" /></group>)}
    <B p={[0, 0.98, -0.02]} s={[0.55, 0.34, 0.02]} r={[-0.2, 0, 0]} c="#fbf6ea" />
  </group>);
};
const Moto: React.FC<{p: V; c?: string}> = ({p, c = '#d8342a'}) => (<group position={p}>
  {[-0.55, 0.58].map((x) => <K.Wheel key={x} p={[x, 0.3, 0]} r={0.3} />)}
  <B p={[0, 0.52, 0]} s={[0.72, 0.22, 0.24]} c="#3a3a48" /><Sp p={[0.12, 0.76, 0]} s={[0.52, 0.3, 0.3]} c={c} /><B p={[-0.3, 0.74, 0]} s={[0.46, 0.1, 0.22]} c="#24222c" />
  <B p={[-0.6, 0.66, 0]} s={[0.34, 0.1, 0.26]} r={[0, 0, -0.2]} c={c} /><B p={[0.47, 0.66, 0]} s={[0.07, 0.72, 0.07]} r={[0, 0, 0.35]} c="#c8ccd8" />
  <B p={[0.34, 1.02, 0]} s={[0.07, 0.06, 0.56]} c="#24222c" /><Sp p={[0.48, 0.9, 0]} s={0.16} m={lit('#fff2b0')} sh={false} /><B p={[-0.2, 0.34, 0.16]} s={[0.9, 0.08, 0.08]} c="#c8ccd8" />
</group>);
const Sneaker: React.FC<{p: V; c: string}> = ({p, c}) => (<group position={p}><B p={[0, 0.025, 0]} s={[0.28, 0.05, 0.13]} c="#fbf6ea" /><B p={[-0.04, 0.085, 0]} s={[0.17, 0.08, 0.12]} c={c} /><Sp p={[0.07, 0.065, 0]} s={[0.14, 0.09, 0.12]} c={c} /><B p={[-0.06, 0.13, 0]} s={[0.1, 0.02, 0.1]} c="#fbf6ea" /></group>);
const Jewel: React.FC<{p: V; c: string; s?: number}> = ({p, c, s = 1}) => <mesh position={p} scale={[s, s * 1.2, s]} castShadow><octahedronGeometry args={[0.055, 0]} /><meshBasicMaterial color={c} /></mesh>;
const Crown: React.FC<{p: V}> = ({p}) => (<group position={p}>
  <Cy p={[0, 0.06, 0]} s={[0.36, 0.11, 0.36]} c="#e8c040" />
  {Array.from({length: 8}, (_, i) => { const a = i / 8 * 6.283; return <group key={i} position={[Math.cos(a) * 0.16, 0.11, Math.sin(a) * 0.16]}><Co p={[0, 0.07, 0]} s={[0.08, 0.16, 0.08]} c="#e8c040" /><Sp p={[0, 0.16, 0]} s={0.04} m={lit('#fff6c0')} sh={false} /></group>; })}
  {['#e8305a', '#30c878', '#3a8aff'].map((c, i) => <Jewel key={i} p={[(i - 1) * 0.11, 0.06, 0.19]} c={c} s={0.7} />)}
</group>);
const WatchOnStand: React.FC<{p: V}> = ({p}) => (<group position={p}>
  <B p={[0, 0.03, 0]} s={[0.17, 0.06, 0.14]} c="#3a1a3a" /><B p={[0, 0.16, 0]} s={[0.065, 0.24, 0.04]} c="#e8b830" /><Cy p={[0, 0.17, 0.035]} r={[Math.PI / 2, 0, 0]} s={[0.14, 0.04, 0.14]} c="#f2cc40" />
  <Card3 p={[0, 0.17, 0.058]} s={0.11} t={A.clockFace()} />
</group>);
const Card3: React.FC<{p: V; s: number; t: THREE.Texture}> = ({p, s, t}) => <mesh geometry={plane} material={tmat(t, 1, 1, true)} position={p} scale={[s, s, 1]} />;
const Register: React.FC<{p: V; press: number}> = ({p, press}) => (<group position={p}>
  <B p={[0, 0.09, 0]} s={[0.4, 0.18, 0.3]} c="#8a3a4a" /><B p={[0, 0.23, -0.07]} s={[0.34, 0.12, 0.1]} c="#a84a5a" /><B p={[0, 0.25, -0.015]} s={[0.24, 0.06, 0.01]} m={lit('#b8ffb0')} sh={false} />
  <Cy p={[0.09, 0.2 - press * 0.025, 0.07]} s={[0.12, 0.05, 0.12]} c="#f2b234" />
</group>);
const CandyJar: React.FC<{p: V}> = ({p}) => <mesh geometry={plane} layers={K.NOINK_L} material={insMat(A.jarTex())} position={[p[0], p[1] + 0.22, p[2]]} scale={[0.4, 0.46, 1]} />;

// ---------- the sets ----------
const SETS: Record<string, React.FC<P>> = {
  QUARTO: (p) => <Bedroom {...p} />,
  NOITE: (p) => <Bedroom {...p} night />,
  ANTIGO: (p) => <Bedroom {...p} old />,
  SALA: (p) => <Living {...p} />,
  COZINHA: ({f, fx}) => (<>
    <K.Room wall={A.tiles('kwall', '#f4ecd8', '#fbf6ea', 10)} rep={[6, 3]} floor={A.tiles('kfloor', '#c8603a', '#f2e0c0', 8)} frep={[5, 4]} trim="#5a8ab0" />
    <K.Counter p={[-1.1, 0, -2.15]} w={2.6} />
    <B p={[-1.7, 0.75, -2.15]} s={[0.6, 0.03, 0.4]} c="#a8b4c0" /><Cy p={[-1.7, 0.9, -2.34]} s={[0.04, 0.3, 0.04]} c="#c8ccd8" /><B p={[-1.7, 1.04, -2.24]} s={[0.04, 0.04, 0.2]} c="#c8ccd8" />
    {[[-0.55, -2.2], [-0.2, -2.05]].map(([x, z], i) => <group key={i}><Cy p={[x, 0.76, z]} s={[0.24, 0.02, 0.24]} c="#24222c" /></group>)}
    <Cy p={[-0.55, 0.88, -2.2]} s={[0.3, 0.22, 0.3]} c="#d8503a" /><Sp p={[-0.55, 1.02, -2.2]} s={0.06} c="#24222c" />
    <K.Window p={[-1.45, 1.75, -2.45]} w={1.25} hh={0.95} curtain="#d8503a" view={A.skyTex('yard', '#78c0f8', '#e8f8e0')} />
    <K.Shelf p={[0.15, 1.5, -2.33]} w={1.0} n={2} seed={7} />
    <K.Fridge p={[1.75, 0, -1.65]} photo={polaroidTex(fx.photo ?? 'ok')} />
    <K.Table p={[-2.35, 0, -0.9]} w={0.9} d={0.7} cloth="#f2b234" /><Cy p={[-2.35, 0.75, -0.9]} s={[0.3, 0.09, 0.3]} c="#fbf6ea" />
    {[-0.07, 0.07].map((x, i) => <Sp key={i} p={[-2.35 + x, 0.84, -0.9]} s={0.13} c={i ? '#f2992a' : '#d8342a'} />)}
    <K.Chair p={[-2.35, 0, -1.5]} />
    <K.Plant p={[2.95, 0, -1.5]} />
    {fx.pile && <Pile n={Math.round(60 * fx.pile)} />}
    {fx.rain && <Rain f={f} n={Math.round(60 * fx.rain)} />}
  </>),
  QUINTAL: ({f, fx, lf}) => {
    const t = fx.drop ? cl((lf - 14) / 12) : fx.car === false ? 0 : 1, car = fx.car !== false, hit = car && t >= 1, bounce = fx.drop && lf > 26 ? Math.max(0, 1 - (lf - 26) / 14) * Math.abs(Math.sin((lf - 26) * 0.7)) * 0.12 : 0;
    const clothes: [number, string, number][] = [[-1.0, '#5a8ad8', 0.5], [-0.35, '#fbf6ea', 0.62], [0.35, '#e07a9a', 0.46], [1.0, '#f2b234', 0.56]];
    return (<>
      <Dome top="#4aa0f0" mid="#90d0ff" bot="#eaf6ff" />
      <K.Floor t={A.tiles('grass', '#6ab04a', '#72ba50', 10)} rep={[6, 5]} w={30} d={22} z={-4} />
      <K.Surf p={[-0.4, 0.008, -0.2]} w={3.2} hh={2.2} r={[-Math.PI / 2, 0, 0]} m={tmat(A.tiles('patio', '#d8b890', '#e0c4a0', 5))} />
      <K.Surf p={[0, 0.9, -3.0]} w={14} hh={1.8} m={tmat(A.brick('muro', '#c86a4a', '#b85a3c'), 5, 1.4)} /><B p={[0, 1.83, -3.0]} s={[14, 0.1, 0.2]} c="#e8dcc8" />
      <group position={[-3.5, 0, -2.2]} rotation={[0, 0.35, 0]}><B p={[0, 1.2, 0]} s={[1.8, 2.4, 0.9]} c="#f2d27a" /><B p={[0.1, 0.75, 0.47]} s={[0.66, 1.5, 0.04]} c="#8a4a2a" /><B p={[0, 2.55, 0.05]} s={[2.1, 0.18, 1.2]} r={[0.12, 0, 0]} c="#c8503a" /></group>
      <K.Tree p={[3.6, 0, -2.4]} /><K.Tree p={[-1.6, 0, -4.4]} s={1.4} /><K.Tree p={[1.7, 0, -4.6]} s={1.2} />
      <K.Plant p={[-2.4, 0, -2.4]} s={1.2} /><K.Plant p={[2.75, 0, -2.5]} />
      {/* clothesline: upright, or flattened under the car */}
      {[-1.4, 1.75].map((x, i) => <group key={x} position={[x + (i ? 0.25 : -0.1), 0, -1.35]} rotation={[0, 0, hit ? (i ? -0.55 : 0.3) : 0]}><Cy p={[0, 0.85, 0]} s={[0.07, 1.7, 0.07]} c="#a8b0bc" /><B p={[0, 1.7, 0]} s={[0.07, 0.07, 0.4]} c="#a8b0bc" /></group>)}
      {!hit ? <><B p={[0.2, 1.62, -1.35]} s={[3.4, 0.014, 0.014]} c="#fbf6ea" sh={false} />
        {clothes.map(([x, c, hh], i) => <group key={i} position={[x + 0.2, 1.62, -1.35]} rotation={[0, 0, Math.sin(f / 17 + i) * 0.05]}><B p={[0, -hh / 2, 0]} s={[0.42, hh, 0.03]} c={c} /><B p={[0, 0, 0]} s={[0.05, 0.08, 0.05]} c="#c89058" /></group>)}</>
        : <>{[[-0.95, 0.03, -0.25, '#5a8ad8'], [-1.35, 0.03, -0.85, '#fbf6ea'], [2.4, 0.03, -0.35, '#e07a9a']].map(([x, y, z, c], i) => <B key={i} p={[x as number, y as number, z as number]} s={[0.46, 0.035, 0.34]} r={[0, i * 1.2 + 0.4, 0]} c={c as string} />)}
          <B p={[-0.75, 0.6, -1.15]} s={[1.3, 0.014, 0.014]} r={[0, 0, -0.55]} c="#fbf6ea" sh={false} /><B p={[0.55, 1.0, -0.72]} s={[0.4, 0.04, 0.5]} r={[0.2, 0.3, 0.1]} c="#f2b234" /></>}
      {car && <K.Car p={[0.75, (1 - t * t) * 3.4 + bounce, -1.05]} c="#e0302a" r={[0, -0.14, hit ? -0.045 : 0]} />}
      {hit && fx.drop && lf < 52 && Array.from({length: 10}, (_, i) => <Sp key={i} p={[-0.6 + i * 0.32, 0.12 + (lf - 26) * 0.006, -0.5 + h(i) * 0.4]} s={0.2 + (lf - 26) * 0.008} m={soft('#f4e8d8', Math.max(0, 0.8 - (lf - 26) / 30), false)} sh={false} />)}
      {hit && <Sparkles f={f} c={[0.75, 1.0, -0.4]} n={7} r={1.2} />}
    </>);
  },
  IMOB: ({f, fx}) => (<>
    <K.Room wall={A.wallpaper('imob', '#b8d0e8', '#c4daf0')} floor={A.tiles('ifl', '#d8d4e0', '#e8e4ee', 6)} trim="#3a4a7a" />
    <K.Window p={[-1.6, 1.65, -2.45]} w={1.7} hh={1.25} view={A.paint('imobview', 1024, 768, (g, w, hh) => { g.fillStyle = '#a8d8ff'; g.fillRect(0, 0, w, hh); g.drawImage(A.skyline('win', '#5a6a9a').image as HTMLCanvasElement, 0, hh - 420, w, 420); })} />
    {fx.signs && <K.Card p={[0.7, 2.22, -2.44]} w={1.5} hh={0.37} t={A.sign('IMOBILIÁRIA', '#3a4a7a', '#fbf6ea')} />}
    {[0, 1, 2].map((i) => <K.Picture key={i} p={[0.25 + i * 0.55, 1.6, -2.45]} w={0.42} hh={0.5} t={A.poster(i + 1)} />)}
    <K.Table p={[1.35, 0, -1.2]} w={1.4} d={0.7} c="#7a4a2a" />
    {/* scale model of the building */}
    <group position={[1.75, 0.66, -1.25]}><B p={[0, 0.25, 0]} s={[0.28, 0.5, 0.24]} c="#e8b040" />{[0.1, 0.2, 0.3, 0.4].map((y) => <B key={y} p={[0, y, 0.125]} s={[0.22, 0.04, 0.005]} c="#3a5a80" sh={false} />)}<B p={[0, 0.58, 0]} s={[0.012, 0.16, 0.012]} c="#c8ccd8" /></group>
    {fx.cake && <K.Cake p={[1.05, 0.66, -1.05]} s={0.85} />}
    <B p={[1.4, 0.69, -1.0]} s={[0.22, 0.02, 0.16]} c="#fbf6ea" />
    <K.Chair p={[2.35, 0, -1.6]} c="#3a4a7a" />
    <K.Plant p={[-2.9, 0, -1.9]} s={1.3} /><K.Plant p={[3.0, 0, -1.9]} />
    <K.Shelf p={[2.85, 0.06, -2.25]} w={0.8} n={3} seed={11} c="#5a6a8a" />
  </>),
  PREDIO: ({f}) => (<>
    <Dome top="#4aa0f0" mid="#90d0ff" bot="#eaf6ff" />
    <Skyline c="#8aa8d0" />
    <Ground />
    <K.Block p={[0, 0, -3.6]} w={3.4} hh={4.6} c="#e8a040" d={1.2} />
    <B p={[0, 0.55, -2.97]} s={[0.9, 1.1, 0.06]} c="#3a2a4a" /><B p={[0, 1.22, -2.75]} s={[1.5, 0.08, 0.5]} c="#c8503a" />
    <Cy p={[0, 5.15, -3.6]} s={[0.07, 1.0, 0.07]} c="#5a5a6a" />{[5.2, 5.45].map((y) => <B key={y} p={[0, y, -3.6]} s={[0.4, 0.04, 0.04]} c="#5a5a6a" />)}<Sp p={[0, 5.7, -3.6]} s={0.12} m={lit('#ff5a4a')} sh={false} />
    {/* glass lift on the side */}
    <B p={[2.0, 2.3, -3.2]} s={[0.5, 4.6, 0.4]} c="#a8c8e0" /><B p={[2.0, 0.5 + ((f / 150) % 1) * 3.6, -2.96]} s={[0.4, 0.55, 0.06]} m={lit('#fff0a0')} sh={false} />
    <K.Block p={[-3.6, 0, -4.2]} w={2.2} hh={2.8} c="#6a9ab0" /><K.Block p={[4.0, 0, -4.2]} w={2.4} hh={3.3} c="#b0708a" />
    <K.Tree p={[-2.4, 0, -2.2]} s={0.9} /><K.Tree p={[2.9, 0, -2.0]} s={0.8} /><K.StreetLamp p={[-3.3, 0, -0.9]} /><K.StreetLamp p={[3.4, 0, -0.9]} />
  </>),
  BANCO: ({f}) => (<>
    <Dome top="#e89878" mid="#f8c890" bot="#fff0c8" />
    <Skyline c="#a87890" y={1.8} />
    <K.Floor t={A.tiles('grass2', '#7aac4a', '#82b450', 10)} rep={[6, 5]} w={30} d={22} z={-4} />
    <K.Surf p={[0, 0.008, 0.1]} w={14} hh={1.9} r={[-Math.PI / 2, 0, 0]} m={tmat(A.tiles('path', '#e8c8a0', '#e0bc94', 4), 7, 1)} />
    <K.Bench p={[1.5, 0, -1.25]} /><K.StreetLamp p={[-2.6, 0, -1.4]} />
    <K.Tree p={[-1.5, 0, -2.6]} s={1.25} /><K.Tree p={[2.9, 0, -2.4]} s={1.1} c="#c88a3a" /><K.Tree p={[-3.9, 0, -2.0]} /><K.Tree p={[0.4, 0, -4.2]} s={1.3} c="#c87a4a" />
    {Array.from({length: 38}, (_, i) => <Sp key={i} p={[-4 + h(i) * 8, 0.07, -1.5 - h(i + 40) * 1.4]} s={0.11} c={['#ff7a9a', '#ffd23a', '#fbf6ea', '#c88aff'][i % 4]} />)}
    {Array.from({length: 16}, (_, i) => <B key={'l' + i} p={[-3 + h(i + 3) * 6, ((h(i) * 2.6 - f * 0.006) % 2.6 + 2.6) % 2.6, -1.4 - h(i + 5)]} s={[0.1, 0.006, 0.07]} r={[f / 20 + i, i, f / 30]} c="#e8a03a" sh={false} />)}
  </>),
  JOALHERIA: ({f, fx}) => {
    const gems = fx.jewel === 'joias';
    return (<>
      <K.Room wall={A.wallpaper('joa', '#4a2a5a', '#553266')} floor={A.tiles('jfl', '#3a2a40', '#e8dcc8', 8)} trim="#c8a24a" />
      {fx.signs && <K.Card p={[0, 2.18, -2.44]} w={1.7} hh={0.42} t={A.sign('JOALHERIA', '#2a1a34', '#f2cc60')} />}
      {[-2.1, 2.1].map((x) => <group key={x} position={[x, 0, -2.2]}><B p={[0, 1.0, 0]} s={[1.1, 2.0, 0.34]} c="#2a1a34" />{[0.55, 1.05, 1.55].map((y, j) => <React.Fragment key={y}><B p={[0, y - 0.03, 0.14]} s={[1.0, 0.04, 0.26]} c="#c8a24a" />
        {[-0.3, 0, 0.3].map((dx, i) => gems ? <Jewel key={i} p={[dx, y + 0.09, 0.22]} c={['#ff4a6a', '#3ad88a', '#6ac0ff'][(i + j) % 3]} s={1.4} /> : <WatchOnStand key={i} p={[dx, y - 0.01, 0.2]} />)}</React.Fragment>)}<K.Glow p={[0, 1.2, 0.35]} w={1.5} c="#fff0c0" o={0.16} /></group>)}
      {/* display counter */}
      <group position={[0, 0, -1.0]}><B p={[0, 0.3, 0]} s={[2.5, 0.6, 0.55]} c="#6a3a22" /><B p={[0, 0.64, 0]} s={[2.56, 0.08, 0.62]} c="#c8a24a" /><B p={[0, 0.69, 0]} s={[2.4, 0.03, 0.5]} c="#6a1a3a" />
        {gems ? <><Crown p={[0, 0.72, 0]} />{Array.from({length: 14}, (_, i) => <Jewel key={i} p={[(i < 7 ? -1.08 : 0.36) + (i % 7) * 0.12, 0.76, 0.08 - (i % 3) * 0.08]} c={['#ff3a5a', '#30d880', '#bfeaff', '#8a6aff'][i % 4]} />)}</>
          : [-0.95, -0.6, -0.25, 0.1, 0.45, 0.8, 1.1].map((x) => <WatchOnStand key={x} p={[x, 0.7, 0]} />)}</group>
      <Sparkles f={f} c={[0, 0.95, -0.8]} n={16} r={1.2} col="#fff8d0" /><Sparkles f={f + 11} c={[-2.1, 1.4, -1.9]} n={8} r={0.6} col="#ffffff" /><Sparkles f={f + 5} c={[2.1, 1.4, -1.9]} n={8} r={0.6} col="#ffffff" />
      <K.Plant p={[-3.2, 0, -1.4]} pot="#c8a24a" /><K.Plant p={[3.2, 0, -1.4]} pot="#c8a24a" />
    </>);
  },
  PORTO: ({f}) => (<>
    <Dome top="#2a80e0" mid="#80c8ff" bot="#eaf8ff" />
    <Skyline c="#7aa0c8" z={-18} y={1.6} />
    <K.Surf p={[0, -0.18, -12]} w={50} hh={22} r={[-Math.PI / 2, 0, 0]} m={tmat(A.seaTex(), 10, 5)} />
    <K.Floor t={A.planks('pier', '#b8845a', '#c49066')} rep={[6, 2]} w={16} d={4.4} z={0} />
    <B p={[0, -0.14, -2.25]} s={[16, 0.28, 0.14]} c="#7a5234" />
    {[-3.6, -1.8, 1.9, 3.7].map((x) => <group key={x} position={[x, 0, -1.95]}><Cy p={[0, 0.2, 0]} s={[0.2, 0.5, 0.2]} c="#6a4428" /><Cy p={[0, 0.47, 0]} s={[0.25, 0.07, 0.25]} c="#c8ccd8" /></group>)}
    <B p={[-2.7, 0.36, -1.95]} s={[1.8, 0.035, 0.035]} c="#e8dcc8" /><B p={[2.8, 0.36, -1.95]} s={[1.8, 0.035, 0.035]} c="#e8dcc8" />
    <Yacht f={f} p={[0.2, 0, -5.2]} />
    <group position={[-2.9, 0, -0.9]}><K.Crate p={[0, 0, 0]} /><K.Crate p={[0.12, 0.51, 0]} s={[0.4, 0.34, 0.4]} r={0.3} /></group>
    <group position={[3.0, 0, -1.0]}><B p={[0, 0.5, 0]} g={TORUS} s={[0.66, 0.66, 2.4]} c="#d8503a" /></group>
    {[0, 1, 2].map((i) => { const x = ((f * 0.006 + i * 2.4) % 9) - 4.5, y = 3.4 + Math.sin(f / 30 + i * 2) * 0.2 + i * 0.25, w = Math.sin(f / 6 + i) * 0.35; return <group key={i} position={[x, y, -6]}>{[-1, 1].map((k) => <B key={k} p={[k * 0.14, 0, 0]} s={[0.3, 0.03, 0.08]} r={[0, 0, k * (0.25 + w)]} c="#fbfbff" sh={false} />)}</group>; })}
  </>),
  REST: ({f, fx}) => (<>
    <K.Room wall={A.wallpaper('rest', '#8a2a3a', '#983446')} floor={A.planks('r', '#7a4a30', '#86543a')} trim="#c8a24a" />
    {fx.signs && <K.Card p={[0, 2.42, -2.44]} w={1.5} hh={0.37} t={A.sign('RESTAURANTE', '#2a1a24', '#f2cc60')} />}
    <K.Bunting y={2.85} z={-1.9} f={f} /><K.Bulbs y={3.05} z={-1.4} f={f} />
    {[-2.3, 2.3].map((x, i) => <group key={x} position={[x, 0, -1.25]}><K.Table p={[0, 0, 0]} w={1.0} d={0.7} cloth="#fbf6ea" />
      <Cy p={[-0.2, 0.69, 0]} s={[0.3, 0.02, 0.3]} c="#dfe8f0" /><Sp p={[-0.2, 0.73, 0]} s={[0.18, 0.1, 0.16]} c="#c8803a" /><Cy p={[0.24, 0.76, -0.05]} s={[0.08, 0.17, 0.08]} c="#3a8a5a" /><Cy p={[0.12, 0.72, 0.18]} s={[0.07, 0.09, 0.07]} c="#dff4ff" /><K.Chair p={[i ? 0.75 : -0.75, 0, 0]} r={i ? -Math.PI / 2 : Math.PI / 2} c="#8a3a2a" /></group>)}
    <group position={[0, 0, -1.9]}><K.Table p={[0, 0, 0]} w={1.5} d={0.55} cloth="#f2b234" /><K.Cake p={[0, 0.69, 0]} s={1.1} />{[-0.55, 0.55].map((x) => <Cy key={x} p={[x, 0.77, 0]} s={[0.09, 0.2, 0.09]} c="#3a8a5a" />)}</group>
    {Array.from({length: 16}, (_, i) => { const side = i % 2 ? 1 : -1, x = side * (1.25 + h(i) * 2.1), y0 = 1.75 + h(i + 3) * 0.95, rise = fx.rise ? ((f * 0.008 + h(i + 8)) % 1) * 0.9 - 0.4 : 0; return <K.Balloon key={i} f={f} i={i} p={[x, y0 + rise, -2.1 + h(i + 5) * 0.8]} c={['#e0302a', '#f2b234', '#3f9ad8', '#3fb87a', '#e07ab0', '#a862c8'][i % 6]} />; })}
    <K.Chandelier p={[0, 2.95, -1.0]} />
  </>),
  TEATRO: ({f}) => (<>
    <K.Surf p={[0, 2.6, -3.3]} w={14} hh={6} m={tmat(A.wallpaper('curt', '#7a1428', '#901a34'), 7, 1)} />
    <K.Floor t={A.planks('t', '#6a3c24', '#76462c')} rep={[6, 4]} w={14} d={9} z={0.8} />
    {Array.from({length: 22}, (_, i) => { const x = -4.6 + i * 0.44; return Math.abs(x) < 2.6 ? null : <Cy key={i} p={[x, 2.2, -2.75 + (i % 2) * 0.12]} s={[0.5, 4.4, 0.34]} c={i % 2 ? '#a81e38' : '#8a1830'} />; })}
    {Array.from({length: 13}, (_, i) => <Sp key={i} p={[-3 + i * 0.5, 3.45, -2.5]} s={[0.62, 0.55 + (i % 2) * 0.1, 0.3]} c="#a81e38" />)}
    <B p={[0, 3.72, -2.45]} s={[8, 0.16, 0.3]} c="#c8a24a" />
    {[-3.0, 3.0].map((x) => <group key={x} position={[x, 0, -2.2]}><Cy p={[0, 1.8, 0]} s={[0.34, 3.6, 0.34]} c="#e8dcc8" /><B p={[0, 3.62, 0]} s={[0.55, 0.16, 0.55]} c="#c8a24a" /><B p={[0, 0.1, 0]} s={[0.55, 0.2, 0.55]} c="#c8a24a" /></group>)}
    <Piano p={[0.95, 0, -0.75]} r={-0.18} />
    <B p={[0.95, 0.34, -0.15]} s={[0.55, 0.08, 0.24]} c="#6a1a3a" />{[-0.2, 0.2].map((x) => <B key={x} p={[0.95 + x, 0.15, -0.15]} s={[0.06, 0.32, 0.06]} c="#2c2430" />)}
    <K.Chandelier p={[-1.1, 2.95, -1.5]} />
    <mesh position={[0.9, 2.3, -1.1]}><coneGeometry args={[1.5, 4.4, 24, 1, true]} /><meshBasicMaterial color="#ffe8b0" transparent opacity={0.07} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} /></mesh>
    {Array.from({length: 11}, (_, i) => <group key={i} position={[-3 + i * 0.6, 0, 0.9]}><Sp p={[0, 0.03, 0]} s={0.1} m={lit('#ffe090')} sh={false} /><K.Glow p={[0, 0.06, 0.02]} w={0.45} c="#ffd870" o={0.3} /></group>)}
    <Sparkles f={f} c={[0.9, 1.8, -0.8]} n={10} r={1.1} col="#fff0d0" />
  </>),
  HANGAR: ({f}) => (<>
    <Dome top="#e87868" mid="#f8b890" bot="#fff0b8" />
    <Skyline c="#a87088" z={-19} y={1.4} />
    <K.Floor t={A.tiles('run', '#8a8694', '#928e9c', 4)} rep={[10, 8]} w={40} d={30} z={-6} />
    <B p={[0, 0.008, -1.2]} s={[30, 0.01, 0.12]} c="#f2d27a" />
    <group position={[-5.0, 0, -6]}><Cy p={[0, 0, 0]} r={[Math.PI / 2, 0, 0]} s={[5.6, 3, 5.6]} c="#8aa0b8" /><B p={[0, 1.0, 1.52]} s={[3.2, 2.0, 0.06]} c="#3a4a64" /></group>
    <Jet p={[0, 0, -2.9]} />
    <group position={[-2.75, 0, -0.9]}>{[['#3a6a9a', 0, 0.34], ['#c8503a', 0.36, 0.27], ['#e8b040', -0.3, 0.24]].map(([c, x, s], i) => <group key={i} position={[x as number, 0, i * 0.1]}><B p={[0, (s as number) * 0.8, 0]} s={[(s as number) * 1.1, (s as number) * 1.5, 0.2]} c={c as string} /><B p={[0, (s as number) * 1.65, 0]} s={[(s as number) * 0.5, 0.06, 0.05]} c="#24222c" /></group>)}</group>
    <K.StreetLamp p={[3.9, 0, -2.2]} />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <Sp key={i} p={[-4.5 + i * 1.5, 0.08, 0.95]} s={0.11} m={lit(f % 30 < 15 === (i % 2 === 0) ? '#8ad0ff' : '#3a6aa0')} sh={false} />)}
  </>),
  ESCOLA: ({f, fx}) => (<>
    <Dome top="#4aa0f0" mid="#90d0ff" bot="#eaf6ff" />
    <Skyline c="#8aa8d0" />
    <Ground />
    <K.Block p={[-2.5, 0, -3.8]} w={3.2} hh={2.9} c="#f2c25a" trim="#c8503a" />
    {fx.signs && <K.Card p={[-2.5, 2.55, -3.28]} w={1.6} hh={0.4} t={A.sign('ESCOLA', '#fbf6ea', '#2a5a9a')} />}
    <B p={[-2.5, 0.5, -3.28]} s={[0.8, 1.0, 0.05]} c="#3a6a9a" />
    <K.Block p={[2.5, 0, -3.8]} w={3.2} hh={3.1} c="#e8f0f8" trim="#3a9ad8" />
    {fx.signs && <K.Card p={[2.35, 2.75, -3.28]} w={1.6} hh={0.4} t={A.sign('HOSPITAL', '#fbf6ea', '#c8342a')} />}
    <B p={[3.65, 2.75, -3.26]} s={[0.12, 0.38, 0.05]} c="#d8342a" /><B p={[3.65, 2.75, -3.26]} s={[0.38, 0.12, 0.05]} c="#d8342a" /><B p={[2.5, 0.55, -3.28]} s={[1.0, 1.1, 0.05]} m={mat('#7ab8e0', 0.8)} />
    <K.Crate p={[-1.75, 0, -1.2]} label={fx.signs ? 'LIVROS' : undefined} /><K.Crate p={[-1.75, 0.51, -1.2]} s={[0.5, 0.36, 0.4]} r={0.2} />
    <K.Crate p={[-0.95, 0, -1.6]} s={[0.7, 0.62, 0.5]} label={fx.signs ? 'COMPUTADORES' : undefined} r={-0.15} />
    <K.Crate p={[1.65, 0, -1.4]} s={[0.66, 0.55, 0.5]} c="#e8eef4" label={fx.signs ? 'REMÉDIOS' : undefined} r={0.12} />
    {/* patient monitor on a cart */}
    <group position={[2.5, 0, -0.9]}><B p={[0, 0.5, 0]} s={[0.07, 0.9, 0.07]} c="#a8b0bc" /><B p={[0, 0.07, 0]} s={[0.5, 0.06, 0.4]} c="#a8b0bc" /><B p={[0, 1.1, 0]} s={[0.55, 0.42, 0.14]} c="#dfe8f0" /><B p={[0, 1.12, 0.075]} s={[0.45, 0.28, 0.01]} m={lit('#1a4a3a')} sh={false} />
      {[-0.16, -0.08, 0, 0.08, 0.16].map((x, i) => <B key={x} p={[x, 1.12 + (i === 2 ? 0.05 : i === 3 ? -0.04 : 0), 0.085]} s={[0.085, 0.016, 0.005]} r={[0, 0, i === 2 ? 1 : i === 3 ? -1 : 0]} m={lit('#6aff9a')} sh={false} />)}</group>
    <K.Tree p={[-4.4, 0, -2.2]} s={0.9} /><K.Tree p={[4.5, 0, -2.0]} s={0.9} /><K.Tree p={[0, 0, -4.4]} s={1.1} />
  </>),
  PADRUA: ({f, fx}) => (<>
    <Dome top="#080c30" mid="#202860" bot="#4a4a90" stars />
    <Sp p={[3.2, 4.4, -12]} s={0.9} m={lit('#fff6d8')} sh={false} /><K.Glow p={[3.2, 4.4, -11.5]} w={3.4} c="#b8c0ff" o={0.35} />
    <Skyline c="#1c2250" lit z={-15} />
    <Ground night />
    {/* the whole bakery block */}
    <K.Block p={[0, 0, -3.0]} w={3.0} hh={2.9} c="#d8785a" lights />
    {fx.signs && <K.Card p={[0, 2.38, -2.46]} w={2.1} hh={0.52} t={A.sign('PADARIA', '#fbf0d0', '#8a3a22', 768, 192)} />}
    {Array.from({length: 12}, (_, i) => <B key={i} p={[-1.38 + i * 0.25, 1.9, -2.3]} s={[0.25, 0.05, 0.52]} r={[0.5, 0, 0]} c={i % 2 ? '#fff4e0' : '#d0503a'} />)}
    <B p={[-0.75, 0.95, -2.47]} s={[1.05, 1.0, 0.06]} m={lit('#ffd880')} sh={false} />{[-0.75].map((x) => <React.Fragment key={x}><B p={[x, 0.95, -2.42]} s={[0.05, 1.0, 0.03]} c="#6a3a22" /><B p={[x, 0.65, -2.38]} s={[1.0, 0.05, 0.14]} c="#6a3a22" />{[-0.28, 0, 0.28].map((d) => <Sp key={d} p={[x + d, 0.74, -2.36]} s={[0.24, 0.13, 0.12]} c="#c8883a" />)}</React.Fragment>)}
    <B p={[0.75, 0.9, -2.47]} s={[0.86, 1.8, 0.05]} m={lit('#ffca70')} sh={false} /><B p={[1.28, 0.9, -2.25]} s={[0.07, 1.8, 0.5]} r={[0, 0.5, 0]} c="#6a3a22" />
    <K.Glow p={[0.2, 1.0, -2.1]} w={3.2} c="#ffb860" o={0.25} />
    <K.Block p={[-3.3, 0, -3.4]} w={2.4} hh={2.5} c="#5a6a9a" lights /><K.Block p={[3.4, 0, -3.4]} w={2.4} hh={3.2} c="#7a5a8a" lights />
    <K.StreetLamp p={[-2.0, 0, -1.6]} on /><K.StreetLamp p={[2.4, 0, -1.4]} on />
  </>),
  GARAGEM: ({f}) => (<>
    <K.Room wall={A.brick('gar', '#8a94b0', '#7c86a4')} rep={[4, 3]} floor={A.tiles('gfl', '#6a6a78', '#727280', 4)} trim="#3a3a4a" back={-3.1} />
    <K.Car p={[-1.75, 0, -2.25]} c="#3ab8c8" kind="classic" r={[0, 0.16, 0]} /><K.Car p={[1.75, 0, -2.25]} c="#f2b234" kind="classic" r={[0, Math.PI - 0.16, 0]} />
    {/* sneaker wall */}
    {[1.45, 1.95, 2.45].map((y, j) => <React.Fragment key={y}><B p={[0, y, -2.98]} s={[1.9, 0.045, 0.24]} c="#f4ead6" />{[-0.68, -0.22, 0.24, 0.7].map((x, i) => <Sneaker key={i} p={[x, y + 0.02, -2.94]} c={['#e0302a', '#3f8ad8', '#3fb87a', '#f2b234', '#a862c8', '#24222c'][(i + j * 3) % 6]} />)}</React.Fragment>)}
    {[-3.4, 3.4].map((x, i) => <K.Picture key={x} p={[x, 2.15, -3.04]} w={0.65} hh={0.85} t={A.poster(i * 2 + 1)} />)}
    <K.Crate p={[-3.5, 0, -0.9]} c="#c8503a" /><Cy p={[3.45, 0.3, -1.0]} s={[0.55, 0.6, 0.55]} c="#3a6a9a" /><B p={[3.45, 0.72, -1.0]} g={TORUS} s={[0.5, 0.5, 2]} r={[Math.PI / 2, 0, 0]} c="#24222c" />
    {[-1.6, 1.6].map((x) => <group key={x} position={[x, 3.15, -1.2]}><B p={[0, 0, 0]} s={[1.1, 0.08, 0.2]} m={lit('#f4f8ff')} sh={false} /><K.Glow p={[0, -0.1, 0]} w={1.7} c="#e8f0ff" o={0.16} /></group>)}
  </>),
  LOJA: ({f, fx}) => (<>
    <K.Room wall={A.wallpaper('loja', '#f2e0b8', '#eed6a4')} floor={A.tiles('lfl', '#a8a4b0', '#dcd8e4', 6)} trim="#c8342a" />
    {fx.signs && <K.Card p={[0, 2.25, -2.44]} w={1.5} hh={0.37} t={A.sign('MOTOS', '#c8342a', '#fbf6ea')} />}
    <Moto p={[1.15, 0, -1.0]} /><Moto p={[-1.9, 0, -2.0]} c="#3f8ad8" />
    <Cy p={[1.15, 0.015, -1.0]} s={[1.9, 0.03, 0.9]} c="#f4ead6" />
    <K.Shelf p={[2.7, 0.06, -2.25]} w={1.1} n={4} seed={21} />
    {[-2.75, -0.5].map((x, i) => <K.Picture key={x} p={[x, 1.7, -2.45]} w={0.55} hh={0.75} t={A.poster(i + 1)} />)}
    <K.Plant p={[-2.9, 0, -1.2]} />
  </>),
  FESTA: ({f}) => (<>
    <Dome top="#100a34" mid="#30245c" bot="#6a4a80" stars />
    <Skyline c="#241a48" lit z={-15} />
    <Ground road={false} night />
    {[[-3.9, '#c8603a', 2.4], [-1.5, '#5a8ab0', 2.9], [1.0, '#d8a040', 2.5], [3.6, '#8a5a9a', 3.0]].map(([x, c, hh], i) => <K.Block key={i} p={[x as number, 0, -4.4]} w={2.3} hh={hh as number} c={c as string} lights />)}
    {/* stage with speakers and a singer's mic */}
    <B p={[0, 0.16, -2.8]} s={[2.6, 0.32, 1.1]} c="#6a3a8a" /><B p={[0, 0.34, -2.8]} s={[2.7, 0.04, 1.18]} c="#f2b234" />
    {[-1.05, 1.05].map((x) => <group key={x} position={[x, 0.34, -2.9]}><B p={[0, 0.5, 0]} s={[0.5, 1.0, 0.4]} c="#24222c" />{[0.28, 0.68].map((y) => <Cy key={y} p={[0, y, 0.21]} r={[Math.PI / 2, 0, 0]} s={[0.3, 0.04, 0.3]} c="#6a6a7a" />)}</group>)}
    <B p={[0, 0.85, -2.6]} s={[0.035, 1.0, 0.035]} c="#c8ccd8" /><Sp p={[0, 1.4, -2.6]} s={0.11} c="#8a94a0" />
    <K.Bulbs y={3.1} z={-1.9} f={f} x0={-4.5} x1={4.5} /><K.Bulbs y={2.75} z={-3.0} f={f + 20} x0={-4.5} x1={4.5} /><K.Bunting y={2.5} z={-2.5} f={f} x0={-4.5} x1={4.5} />
    {[-2.75, 2.75].map((x, i) => <group key={x} position={[x, 0, -1.15]}><K.Table p={[0, 0, 0]} w={1.1} d={0.6} cloth={i ? '#3f9a8a' : '#d8503a'} />
      {[-0.3, 0, 0.3].map((d, j) => <group key={j}><Cy p={[d, 0.69, 0]} s={[0.24, 0.02, 0.24]} c="#fbf6ea" /><Sp p={[d, 0.73, 0]} s={[0.15, 0.09, 0.14]} c={['#c8803a', '#f2d27a', '#d8603a'][j]} /></group>)}</group>)}
    {Array.from({length: 40}, (_, i) => <B key={i} p={[-3.6 + h(i) * 7.2, ((h(i + 1) * 3 - f * 0.008) % 3 + 3) % 3, -2.4 + h(i + 2) * 1.4]} s={[0.045, 0.004, 0.03]} r={[f / 9 + i, i, f / 13]} c={['#ff5a7a', '#ffd23a', '#5ad8ff', '#8aff9a'][i % 4]} sh={false} />)}
  </>),
  PADARIA: ({f, fx, lf}) => (<>
    <K.Room wall={A.wallpaper('pad', '#f2d8a8', '#eccb92')} floor={A.tiles('pfl', '#b86a3a', '#e8d4b0', 8)} trim="#8a3a22" />
    {fx.signs && <K.Card p={[-1.2, 2.3, -2.44]} w={1.6} hh={0.4} t={A.sign('PÃO QUENTINHO', '#fbf0d0', '#8a3a22')} />}
    {[0.85, 1.3, 1.75].map((y, j) => <React.Fragment key={y}><B p={[-1.2, y, -2.32]} s={[2.2, 0.05, 0.3]} c="#8a5a32" />{Array.from({length: 7}, (_, i) => <Sp key={i} p={[-2.1 + i * 0.3, y + 0.085, -2.3]} s={j === 1 ? [0.22, 0.14, 0.18] : [0.26, 0.12, 0.16]} c={(i + j) % 2 ? '#d89a4a' : '#c8803a'} />)}</React.Fragment>)}
    {/* the old brick oven */}
    <group position={[1.55, 0, -1.75]}><B p={[0, 0.4, 0]} s={[1.35, 0.8, 0.75]} m={tmat(A.brick('oven', '#b8543a', '#a8462e'), 1, 1)} /><Cy p={[0, 0.8, 0]} r={[Math.PI / 2, 0, 0]} s={[1.35, 0.75, 1.35]} m={tmat(A.brick('oven2', '#c8644a', '#b0503a'), 2, 1)} />
      <Cy p={[0, 0.88, 0.385]} r={[Math.PI / 2, 0, 0]} s={[0.68, 0.03, 0.68]} c="#5a4a48" /><B p={[0, 0.74, 0.385]} s={[0.68, 0.3, 0.03]} c="#5a4a48" />
      <Cy p={[0, 0.88, 0.405]} r={[Math.PI / 2, 0, 0]} s={[0.54, 0.02, 0.54]} m={lit('#3a1408')} /><B p={[0, 0.76, 0.41]} s={[0.54, 0.24, 0.015]} m={lit('#3a1408')} />
      {[-0.13, 0, 0.13].map((x, i) => <Co key={x} p={[x, 0.75 + Math.sin(f / 4 + i * 2) * 0.02, 0.43]} s={[0.13, 0.22 + Math.sin(f / 5 + i) * 0.05, 0.03]} m={lit(i === 1 ? '#ffd040' : '#ff7a20')} />)}
      <K.Glow p={[0, 0.85, 0.5]} w={1.4} c="#ff9040" o={0.35} /><B p={[0, 1.75, -0.1]} s={[0.34, 0.8, 0.3]} c="#8a3a28" /></group>
    {/* counter, register and candy jar */}
    <K.Counter p={[-0.35, 0, -0.55]} w={1.5} c="#a8603a" top="#f4e4c0" />
    <CandyJar p={[-0.32, 0.745, -0.45]} />
    <Register p={[-0.9, 0.745, -0.55]} press={fx.press ? cl((lf - 4) / 6) : 0} />
    <K.Plant p={[-3.0, 0, -1.6]} />
  </>),
};

const insMats = new Map<string, THREE.MeshBasicMaterial>();
const insMat = (t: THREE.Texture) => { let m = insMats.get(t.uuid); if (!m) { m = new THREE.MeshBasicMaterial({map: t, toneMapped: false, transparent: true}); insMats.set(t.uuid, m); } return m; };
const shotFx = (st: Stage, lf: number) => { const s = SHOT_OF[st.shot]; return {...s.fx, signs: ['WS', 'FS'].includes(s.cam.size) || s.subject.some((x) => x === 'prop:padaria' || x === 'prop:carga'), u: Math.min(1, lf / Math.max(1, st.len - 1))}; };
export const SetBefore: React.FC<{f: number; st: Stage; cam: THREE.Vector3}> = ({st, f}) => {
  const fx = shotFx(st, st.lf);
  if (st.set === 'INS') return <group position={[OX('INS'), 0, 0]}><mesh geometry={plane} material={insMat(insertTex(fx, f, st.lf))} position={[0, 1.62, 0]} scale={[3.78, 2.126, 1]} /></group>;
  const S = SETS[st.set];
  return <group position={[OX(st.set as SetId), 0, 0]}><S f={f} st={st} fx={fx} lf={st.lf} u={fx.u} /></group>;
};

export const SetAfter: React.FC<{f: number; st: Stage; cam: THREE.Vector3}> = ({f, st}) => {
  const fx = shotFx(st, st.lf), ox = OX(st.set as SetId);
  if (st.set === 'INS') return null;
  return (<group position={[ox, 0, 0]}>
    {fx.rain && fx.front !== false && ['QUARTO', 'ANTIGO', 'SALA'].includes(st.set) && <Rain f={f} n={Math.round(22 * fx.rain)} seed={5} front />}
    {/* the last note, drifting down beside the family */}
    {fx.lastnote && <Note k={0} s={1.25} p={[fx.lastnote[0] + Math.sin(f / 12) * 0.12, fx.lastnote[1] - fx.u * 0.7, fx.lastnote[2]]} r={[-0.3 + Math.sin(f / 9) * 0.5, Math.sin(f / 15) * 0.6, Math.sin(f / 12) * 0.5]} />}
  </group>);
};
