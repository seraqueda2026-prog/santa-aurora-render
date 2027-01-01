// All sets of the story, built in 3D (toon-lit geometry with shadows, water dome, light rays). Only the set of the current
// shot is drawn. SetBefore = the world, props and creatures; SetAfter = things in front of the cast (bubbles, clasped
// hands, memories flying, foreground plants).
import React from 'react';
import * as THREE from 'three';
import type {Stage} from './stage';
import {SHOT_OF} from './stage';
import {OX, type SetId} from './layout';
import * as A from './art';
import {insertTex} from './inserts';
import {B, Cy, Flat, Seabed, Anem, Litter, mat, soft, type V} from './geo';
import {Turtle, Whale, Octopus, Grab, Dog, Jelly, Fish, School, Shark, Angler, Leviathan} from './creatures';
import {Dome, Rays, Motes, Glow, Far, House, Clock, Lamp, Bench, Fountain, Street, Ship, Hold, Barrel, Crate, Chest, Beach, Rock, Coral, Weed} from './scenery';

const h = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const pearlM = (k: any, o = 1) => soft('#ffffff', o, false, A.pearlTex(k));

// ---------- per set ----------
type P = {f: number; st: Stage; fx: any; lf: number; u: number};
const City: React.FC<P> = ({f, st}) => (<>
  <Dome zone={st.set} />
  <Street />
  {st.set === 'CIDADE' ? <>
    {[[-6.1, 1], [-3.75, 2], [-1.35, 0], [1.15, 3], [3.6, 1], [6.0, 2]].map(([x, v], i) => <House key={i} v={v} p={[x, 0, -3.8 - (i % 2) * 0.25]} />)}
    {[-7.5, -5, -2.4, 0, 2.5, 5, 7.6].map((x, i) => <House key={'f' + i} v={(i % 3) + 1} p={[x, -0.2, -7.5 - (i % 2)]} w={2.3} />)}
    <Clock p={[-2.55, 1.9, -2.2]} s={0.8} post={1.5} /><Lamp p={[2.35, 0, -2.0]} /><Clock p={[0.2, 2.9, -3.2]} s={0.7} />
  </> : <>
    {[[-5.6, 2], [-3.4, 3], [3.4, 2], [5.6, 1]].map(([x, v], i) => <House key={i} v={v} p={[x, 0, -4.7]} />)}
    {[-4.6, -2.1, 0.3, 2.7, 5.1].map((x, i) => <House key={'f' + i} v={(i % 3) + 1} p={[x, -0.3, -8.2]} w={2.2} />)}
    <Fountain f={f} p={[0, 0, -3.5]} />
    {[[-1.35, 2.22, -2.0, 0.72], [-0.45, 2.48, -2.25, 0.62], [0.45, 2.15, -2.0, 0.8], [1.35, 2.45, -2.25, 0.62]].map(([x, y, z, s], i) =>
      <group key={i} position={[x, y + Math.sin(f / 40 + i * 2) * 0.04, z]} rotation={[0, 0, (i % 2 ? -1 : 1) * 0.12]}><Clock p={[0, 0, 0]} s={s} /></group>)}
    <Clock p={[-2.3, 1.95, -1.7]} s={0.8} post={1.55} /><Clock p={[2.3, 1.95, -1.7]} s={0.8} post={1.55} />
    <Bench p={[1.25, 0, -0.55]} />
  </>}
  <Lamp p={[-4.4, 0, -2.0]} />
  <Weed f={f} p={[-3.4, 0, -1.8]} s={0.9} c="#2f8a62" ph={1} /><Weed f={f} p={[3.5, 0, -1.6]} s={1.2} c="#2f8a62" ph={3} />
  <Rock seed={3} p={[-4.6, 0, -0.9]} s={[1.3, 0.7, 1]} c="#3a565c" top="#4a8a5a" /><Rock seed={6} p={[4.5, 0, -1]} s={[1.1, 0.6, 0.9]} c="#3a565c" top="#4a8a5a" />
  <Coral v={3} p={[-4.1, 0, -0.5]} s={0.5} /><Coral v={11} p={[4.0, 0, -0.6]} s={0.45} />
  <Rays f={f} o={0.06} c="#a8ffe8" />
  <Motes f={f} c="#aef0e0" o={0.35} />
</>);

const SETS: Record<string, React.FC<P>> = {
  RASO: ({f}) => (<>
    <Dome zone="RASO" />
    {/* the bright surface overhead */}
    <Flat p={[0, 5.2, -6]} w={40} h={16} rx={Math.PI / 2} m={soft('#ffffff', 0.9, false, A.surfaceTex(Math.floor(f / 6) % 4))} />
    <Flat p={[0, 4.6, -16]} w={44} h={3} m={soft('#ffffff', 0.7, false, A.surfaceTex((Math.floor(f / 6) + 2) % 4))} />
    <group position={[0, -2.1, 0]}>
      <Seabed b={{key: 'raso', low: '#c8b47c', high: '#e8d4a0', dark: '#7a8a70', relief: 0.8}} />
      <Rock seed={2} p={[-4.2, -0.1, -4]} s={[3, 2.2, 2.4]} c="#4a7888" top="#6aa870" /><Rock seed={5} p={[4.4, -0.1, -5]} s={[3.6, 2.6, 2.6]} c="#4a7888" top="#6aa870" />
      {Array.from({length: 22}, (_, i) => <Coral key={i} v={i} p={[-7 + i * 0.66 + (h(i) - 0.5), 0, -2.2 - h(i + 1) * 4]} s={0.6 + h(i + 2) * 1.0} />)}
      {[-5.5, -3.2, -1, 1.8, 3.4, 5.8].map((x, i) => <Weed key={i} f={f} p={[x, 0, -3 - (i % 3)]} s={1 + (i % 2) * 0.4} ph={i} />)}
      <Litter seed={1} tone="#b89a70" />
    </group>
    <Far seed={4} c="#3a8090" top="#5aa880" y={-2.4} />
    <Rays f={f} o={0.3} />
    <School f={f} p={[0, 2.2, -4]} c="#ffd23a" stripe="#f2631f" /><School f={f} p={[1, 0.4, -3]} c="#6fe0ff" stripe="#1a6fb0" dir={-1} n={5} s={0.18} />
    <Motes f={f} n={60} />
  </>),
  JARDIM: ({f, fx}) => (<>
    <Dome zone="JARDIM" />
    <Seabed b={{key: 'jardim', low: '#c8a468', high: '#f0d8a0', dark: '#8a7a58'}} />
    <Litter seed={2} tone="#c0a070" />
    <Rays f={f} o={0.18} />
    {[[-5.2, -5, 0, 2.2], [-3.4, -3.6, 1, 1.4], [-2.2, -4.6, 2, 2.0], [-0.6, -5.2, 3, 1.7], [0.9, -4.2, 4, 1.3], [2.6, -5, 5, 2.1], [3.9, -3.2, 6, 1.5], [5.4, -4.4, 7, 1.9], [-4.3, -1.8, 8, 1.0], [-2.75, -1.25, 9, 0.85], [2.85, -1.3, 10, 0.8], [4.4, -1.9, 11, 1.1],
      [-1.5, -3.3, 12, 1.0], [0.2, -2.9, 14, 0.7], [2.0, -3.4, 13, 1.1], [-6, -2.6, 16, 1.6], [6.3, -2.4, 18, 1.5], [-3.7, -0.4, 22, 0.55], [3.7, -0.3, 23, 0.55], [-1.2, -6.5, 24, 2.4], [1.6, -6.8, 27, 2.6]].map(([x, z, v, s], i) => <Coral key={i} v={v} p={[x, -0.02, z]} s={s} />)}
    {[[-3.4, -2.7, 2.2, 1.3], [-0.9, -4.6, 2.4, 1.5], [3.4, -4.1, 2.6, 1.6], [-5, -3.4, 1.8, 1.2], [5, -3, 1.8, 1.2], [-2.5, -1.9, 0.9, 0.5], [2.4, -2.1, 1.0, 0.55]].map(([x, z, w, hh], i) => <Rock key={i} seed={i + 1} p={[x, -0.1, z]} s={[w, hh, w * 0.8]} c="#6a6a8a" top="#5aa860" />)}
    <Coral v={15} p={[-3.4, 1.05, -2.5]} s={0.6} /><Coral v={5} p={[3.4, 1.35, -3.9]} s={0.8} /><Coral v={21} p={[-0.9, 1.25, -4.4]} s={0.8} />
    {[[-3.4, -2.0, '#ff6aa8', 1.1], [-1.7, -2.2, '#ffa040', 0.9], [1.3, -2.5, '#b070ff', 1.0], [3.3, -2.3, '#ff6aa8', 1.2], [-2.35, -0.6, '#b070ff', 0.7], [2.5, -0.5, '#ffa040', 0.65], [-4.4, -0.6, '#40e0c0', 0.8], [4.3, -0.5, '#40e0c0', 0.75]].map(([x, z, c, s], i) => <Anem key={i} f={f + i * 7} p={[x as number, 0, z as number]} s={s as number} c={c as string} />)}
    {[[-4.8, -3, 1.3], [-1.2, -4, 1.1], [1.9, -3.8, 1.4], [4.9, -2.6, 1.2], [-3.05, -0.9, 0.7], [-6.2, -4, 1.8], [6, -4.6, 1.9], [0.4, -6, 1.6], [3.1, -0.9, 0.55]].map(([x, z, s], i) => <Weed key={i} f={f} p={[x, 0, z]} s={s} ph={i * 1.7} c={i % 2 ? '#3fae6a' : '#6fb848'} />)}
    <Far seed={11} c="#3a6a88" top="#4a9a70" coral />
    <School f={f} p={[0, 2.25, -3]} c="#ff9f43" stripe="#fff2d8" /><School f={f} p={[0, 1.7, -4.5]} c="#c878f0" stripe="#ffe060" dir={-1} /><School f={f} p={[2, 0.85, -2]} n={4} c="#5fd8ff" stripe="#ffffff" s={0.16} />
    {fx.turtle && <Turtle f={f} p={[1.55, 1.25, -0.35]} s={1} />}
    <Motes f={f} />
  </>),
  ATALHO: ({f, fx}) => (<>
    <Dome zone="ATALHO" />
    <Rays f={f * 3} o={0.16} />
    <group position={[0, -1.75, 0]}><Seabed b={{key: 'atalho', low: '#8a8a70', high: '#b8b080', dark: '#4a6068', relief: 1.1}} />
      {Array.from({length: 24}, (_, i) => { const x = ((i * 1.1 - f * 0.085) % 22 + 33) % 22 - 11, z = -1.4 - (i % 5) * 1.1; return <group key={i} position={[x, 0, z]}>
        {i % 2 === 0 && <Rock seed={i} p={[0, -0.1, -0.3]} s={[1.4 + (i % 3) * 0.5, 0.8 + (i % 4) * 0.4, 1.2]} c="#4a6a80" top="#5a9a68" />}
        <Coral v={i} p={[0.35, i % 2 ? 0 : 0.4, 0.15]} s={1.0 + (i % 4) * 0.3} />{i % 3 === 0 && <Weed f={f} p={[-0.5, 0, 0.2]} s={1.2} ph={i} />}</group>; })}</group>
    {Array.from({length: 26}, (_, i) => { const x = ((h(i) * 12 - f * (0.16 + h(i + 2) * 0.16)) % 12 + 18) % 12 - 6; return <Flat key={'s' + i} p={[x, h(i + 1) * 2.8 - 0.1, h(i + 3) * 2.5 - 2.2]} w={0.7 + h(i + 4)} h={0.035} m={soft('#dff8ff', 0.5, true, A.speedTex())} />; })}
    <Far seed={21} c="#2a5a80" top="#3a8a70" y={-2.2} />
    <Turtle f={f * 2} p={[0.05, 0.52, -0.16]} s={1.55} rz={-0.06 + 0.04 * Math.sin(f / 18)} />
    {fx.school && <School f={f} p={[0, 2.1, -1.5]} c="#ffd23a" stripe="#f2631f" v={0.05} />}
    <Motes f={f} rush={1} />
  </>),
  BALEIA: ({f, fx}) => {
    const wx = 1.6 - (fx.pass ? (fx.u ?? 0) * 2.2 : 0);
    return (<>
      <Dome zone="BALEIA" />
      <group position={[0, -1.3, 0]}><Seabed b={{key: 'baleia', low: '#3a6a80', high: '#6a9aa0', dark: '#1c3a58', relief: 1.6}} />
        {Array.from({length: 16}, (_, i) => <Coral key={i} v={i * 2 + 1} p={[-7 + i * 0.95, 0, -3.5 - h(i) * 5]} s={0.7 + h(i + 1)} />)}
        <Rock seed={1} p={[-4.6, -0.1, -4]} s={[3, 2, 2.4]} c="#2a5070" top="#3a8a80" /><Rock seed={4} p={[4.6, -0.1, -3.4]} s={[2.8, 1.6, 2.2]} c="#2a5070" top="#3a8a80" />
        {[-5.6, -3, 3.2, 5.4].map((x, i) => <Weed key={i} f={f} p={[x, 0, -2.4 - (i % 2)]} s={1.3} c="#2f8a72" ph={i} />)}</group>
      <Far seed={31} c="#1c466a" top="#2a6a70" y={-1.8} />
      <Rays f={f} o={0.12} />
      <Whale f={f} p={[wx - 1.2, 2.15 + Math.sin(f / 45) * 0.12, -5]} s={1.08} />
      {[0, 1, 2].map((i) => { const u = ((f + i * 22) % 66) / 66; return <Flat key={i} p={[wx - 4.3 - u * 0.9, 2.15, -4.6]} w={0.5 + u * 2.6} h={0.5 + u * 2.6} m={soft('#d8f4ff', 0.8 * (1 - u), true, A.ringTex())} />; })}
      {[0, 1, 2, 3].map((i) => <Flat key={i} p={[-2.6 + i * 0.5, 3.0 + Math.sin(f / 20 + i) * 0.1, -4]} w={0.16} h={0.16} m={pearlM('', 0.8)} />)}
      <School f={f} p={[0, 0.5, -3]} n={6} c="#9ad8f0" stripe="#ffffff" s={0.14} />
      <Motes f={f} />
    </>);
  },
  LADRAO: ({f, fx, st}) => {
    const d = st.people.find((p) => p.who === 'nado');
    const ox = OX('LADRAO');
    const tx = d ? d.p[0] - ox + 0.22 : -0.2, ty = d ? d.p[1] + 1.02 : 1.35;
    return (<>
      <Dome zone="LADRAO" />
      <Seabed b={{key: 'ladrao', low: '#4a6080', high: '#7890a8', dark: '#28385c', relief: 1.3}} />
      <Litter seed={3} tone="#7080a0" />
      <Rays f={f} o={0.07} />
      {[[-3.9, -3.2, 3.2, 3.2], [3.8, -2.9, 3.6, 3.8], [0.2, -6, 5, 2.8], [-5.6, -1.8, 2.4, 2.2], [5.8, -1.5, 2.2, 2.6], [-1.9, -4.6, 2.2, 1.6], [2.1, -4.4, 1.8, 1.3], [-2.9, -1.5, 1.0, 0.55]].map(([x, z, w, hh], i) => <Rock key={i} seed={i + 2} p={[x, -0.15, z]} s={[w, hh, w * 0.75]} c="#34486e" top="#3a7a78" />)}
      {[[-2.6, -1.4, 2, 0.8], [-4.2, -1.0, 5, 1.0], [3.4, -1.2, 9, 0.7], [-3.8, -2.2, 13, 0.9], [4.2, -2.0, 3, 0.9], [1.2, -3.4, 17, 0.9]].map(([x, z, v, s], i) => <Coral key={i} v={v} p={[x, 0, z]} s={s} />)}
      <Weed f={f} p={[-1.9, 0, -2]} s={1.1} c="#2f8a72" ph={2} /><Weed f={f} p={[2.9, 0, -0.9]} s={0.8} c="#2f8a72" ph={4} /><Weed f={f} p={[-4.8, 0, -3]} s={1.7} c="#2f7a72" ph={1} />
      <Anem f={f} p={[2.4, 0, -1.6]} s={0.7} c="#a070e0" /><Anem f={f + 9} p={[-3.2, 0, -0.7]} s={0.6} c="#4090e0" />
      <Far seed={41} c="#1c2e54" top="#2a4a6a" />
      {fx.octo && <Octopus f={f} p={[fx.octo === 'far' ? 2.3 : 1.55, 1.35 + Math.sin(f / 24) * 0.06, -0.35]} s={0.95} />}
      {fx.grab && <Grab f={f} from={[1.15, 1.05, 0.14]} to={[tx, ty, 0.14]} />}
      <Motes f={f} c="#bcd8ff" o={0.4} />
    </>);
  },
  ABISMO: ({f, fx}) => (<>
    <Dome zone="ABISMO" />
    {/* the ledge ends on the right: beyond it, only dark water */}
    <Seabed b={{key: 'abismo', low: '#405c80', high: '#6a88a8', dark: '#24345c', relief: 1.1, drop: 1.75}} />
    <Rock seed={4} p={[-4, -0.1, -3]} s={[3.2, 2.6, 2.4]} c="#30486e" top="#3a7a78" /><Rock seed={1} p={[1.65, -2.7, -0.9]} s={[1.0, 2.6, 2.4]} c="#263a60" top="#344e78" />
    <Rock seed={9} p={[1.55, -3.2, -2.6]} s={[1.4, 3.2, 2]} c="#1e3054" top="#2c4470" /><Rock seed={7} p={[4.8, -4.5, -4]} s={[3, 5.6, 2.6]} c="#14264a" top="#1e3864" />
    <Rock seed={2} p={[3.0, -1.35, -2.2]} s={[1.2, 1.15, 1]} c="#223660" top="#324c7c" />
    <Glow p={[3.0, -0.05, -1.9]} w={2.6} hh={1.7} c="#ffd060" o={0.3 + 0.08 * Math.sin(f / 16)} />
    <Chest f={f} p={[3.0, -0.2, -2.1]} s={0.45} open />
    <Weed f={f} p={[-2.6, 0, -1.4]} s={0.9} c="#2f8a72" ph={2} /><Coral v={8} p={[-3.4, 0, -1.4]} s={0.9} /><Coral v={2} p={[-1.8, 0, -3]} s={1.1} /><Coral v={19} p={[0.4, 0, -3.6]} s={0.9} />
    <Rock seed={3} p={[-0.6, -0.1, -4.4]} s={[2.2, 1.5, 1.8]} c="#2a4066" top="#3a6a78" /><Litter seed={4} tone="#607090" />
    {fx.dog && <Dog f={f} mode={fx.dog} p={[0.95, (fx.dog === 'sit' ? 0.36 : 0.8) + Math.sin(f / 19) * 0.05, 0.05]} s={1.15} flip={fx.dog === 'swim' && fx.flipdog} />}
    <Jelly f={f} p={[-1.9, 2.1, -2.6]} s={0.9} i={1} /><Jelly f={f} p={[1.8, 2.3, -3.4]} s={1.05} c="#d8a0ff" i={2} />
    <Far seed={51} c="#162a52" top="#244068" y={-1.6} />
    <Motes f={f} c="#bcd8ff" o={0.4} />
  </>),
  ESTRADA: ({f, fx}) => (<>
    <Dome zone="ESTRADA" />
    <group position={[0, -0.75, 0]}><Seabed b={{key: 'estrada', low: '#2a3e68', high: '#4a6090', dark: '#141e3c', relief: 1.8}} /></group>
    {/* a road of living lights running down into the deep */}
    {Array.from({length: 9}, (_, i) => { const z = 0.4 - i * 0.75, w = 2.15 - i * 0.14, c = ['#8ff4ff', '#d8a0ff', '#9affc0'][i % 3];
      return <React.Fragment key={i}><Jelly f={f} p={[-w + i * 0.12, 0.55 - i * 0.02 + (i % 2) * 0.5, z - 0.5]} s={0.8} c={c} i={i} />
        <Fish p={[w + i * 0.12, 0.35 + ((i + 1) % 2) * 0.55 + Math.sin(f / 15 + i) * 0.06, z - 0.5]} s={0.34} c="#3a5aa0" stripe="#70e0ff" flip wag={Math.sin(f / 3 + i) * 0.5} glow />
        {[-1, 1].map((k) => <group key={k} position={[k * (w * 0.62) + i * 0.1, -0.62, z - 0.3]}><Anem f={f + i * 5 + k} p={[0, 0, 0]} s={0.45} c={c} /><Glow p={[0, 0.25, 0.1]} w={0.8} c={c} o={0.4 + 0.12 * Math.sin(f / 12 + i)} /></group>)}</React.Fragment>; })}
    {fx.behind && <><Glow p={[-1.9 + (fx.u ?? 0) * 1.6, 2.2, -6.2]} w={1.2} hh={0.5} c="#ff4050" o={0.9} /><Shark f={f} p={[-3.4 + (fx.u ?? 0) * 1.6, 2.15, -6.4]} s={1.3} flip /></>}
    {[[-4.6, -5, 3, 3.4], [4.8, -5.5, 3.2, 4], [-5.8, -2, 2, 2.2], [5.8, -2.4, 2.2, 2.6], [-2.8, -8, 3, 2.4], [3, -8.5, 3.4, 3]].map(([x, z, w, hh], i) => <Rock key={i} seed={i + 1} p={[x, -1, z]} s={[w, hh, w * 0.7]} c="#1c2c54" top="#24507a" />)}
    <Far seed={61} c="#0e1c40" top="#18325c" y={-1.5} />
    <Motes f={f} c="#bcd8ff" o={0.5} />
  </>),
  CIDADE: City, PRACA: City,
  TUBARAO: ({f, fx}) => {
    const s = fx.shark as {p: V; to?: V; open?: number; flip?: boolean; s?: number} | undefined, u = fx.u ?? 0, e = u * u * (3 - 2 * u);
    const sp: V | null = s ? [s.p[0] + ((s.to?.[0] ?? s.p[0]) - s.p[0]) * e, s.p[1] + ((s.to?.[1] ?? s.p[1]) - s.p[1]) * e, s.p[2] + ((s.to?.[2] ?? s.p[2]) - s.p[2]) * e] : null;
    return (<>
      <Dome zone="TUBARAO" />
      <group position={[0, -1, 0]}><Seabed b={{key: 'tubarao', low: '#223456', high: '#3c5276', dark: '#101a34', relief: 1.5}} />
        <Litter seed={5} tone="#50607c" />
        {[[-4.6, -4, 3, 2.8], [5, -5, 3.2, 3.4], [-2.4, -6, 2.4, 1.8], [2.2, -6.5, 2.6, 2.2], [-6, -1.6, 2, 1.6], [6, -2, 2.2, 2]].map(([x, z, w, hh], i) => <Rock key={i} seed={i + 3} p={[x, -0.15, z]} s={[w, hh, w * 0.75]} c="#1a2a4c" top="#263e64" />)}
        {/* ribs of an old wreck */}
        {[-3, -2.2, -1.4, -0.6].map((x, i) => <mesh key={x} material={mat('#2c2430')} geometry={new THREE.TorusGeometry(1.1 - i * 0.08, 0.07, 8, 24, Math.PI)} position={[x - 0.3, 0, -5]} rotation={[0, 0.9, 0]} castShadow />)}
        <Weed f={f} p={[-3.4, 0, -2]} s={1.4} c="#1f6a62" ph={1} /><Weed f={f} p={[3.6, 0, -2.4]} s={1.6} c="#1f6a62" ph={3} /></group>
      <Rays f={f} o={0.05} c="#8ab0ff" />
      <Far seed={71} c="#0c1830" top="#14284a" y={-1.8} />
      {sp && <Shark f={f} p={sp} open={s!.open ?? 0} flip={s!.flip} s={s!.s ?? 1} />}
      <Motes f={f} c="#a8c0ff" o={0.35} />
    </>);
  },
  ISCA: ({f, fx}) => {
    const reveal = fx.reveal ?? 0;
    return (<>
      <Dome zone="ISCA" />
      <Seabed b={{key: 'isca', low: '#1c2838', high: '#34425a', dark: '#0a1020', relief: 1.4}} />
      {[[-4, -2.6, 2.6, 2.6], [-2.2, -4.4, 2.2, 1.6], [4.9, -2.8, 2.6, 3.4], [-5.6, -1, 1.8, 1.8], [1, -5.5, 3, 1.8]].map(([x, z, w, hh], i) => <Rock key={i} seed={i + 5} p={[x, -0.15, z]} s={[w, hh, w * 0.75]} c="#222c44" top="#2c3e58" />)}
      {/* stalactites of the cave */}
      {Array.from({length: 16}, (_, i) => <mesh key={i} material={mat('#1a2236')} geometry={new THREE.ConeGeometry(0.16 + h(i) * 0.24, 0.6 + h(i + 1) * 1.3, 8)} position={[-6 + i * 0.8, 4.2 - h(i + 1) * 0.5, -3.6 - h(i + 2) * 1.5]} rotation={[Math.PI, 0, 0]} />)}
      <Litter seed={6} tone="#3a4454" />
      {reveal > 0 && <><group position={[2.6, 1.0, -1.35]} scale={1.25}><Angler f={f} p={[0, 0, 0]} mouth={fx.mouth ?? (f % 30 < 15 ? 1 : 0)} /></group>
        {reveal < 1 && <Flat p={[2.2, 1.6, -0.62]} w={6} h={4.6} m={soft('#060c16', (1 - reveal) * 0.9, false, A.glowTex())} />}</>}
      {/* the lure: a warm light that looks like home */}
      <Glow p={[1.3, 1.25, -0.75]} w={2.5} hh={2.9} c="#ffb860" o={fx.lureoff ? 0.1 : 0.5 + 0.06 * Math.sin(f / 9)} />
      <Glow p={[1.3, 2.55, -0.55]} w={0.7} c="#fff0a0" o={0.96} />
      <Flat p={[1.3, 2.55, -0.5]} w={0.2} h={0.2} m={soft('#ffffff', 1, true, A.glowTex())} />
      <Motes f={f} c="#ffe0a0" o={0.25} n={50} />
    </>);
  },
  NAVIO: ({f}) => (<>
    <Dome zone="NAVIO" />
    <Seabed b={{key: 'navio', low: '#3a5458', high: '#6a8078', dark: '#1c2c38', relief: 1.2}} />
    <Litter seed={7} tone="#607070" />
    <Rays f={f} o={0.1} />
    <Ship f={f} p={[0.3, 0, -3.65]} />
    <Rock seed={6} p={[-4.6, -0.15, -2]} s={[2.4, 1.3, 2]} c="#2a4450" top="#3a7a60" /><Rock seed={2} p={[4.6, -0.15, -1.9]} s={[2.2, 1.5, 1.8]} c="#2a4450" top="#3a7a60" />
    <Rock seed={4} p={[-3.4, -0.2, -4.2]} s={[2, 1.1, 1.6]} c="#2a4450" top="#3a7a60" /><Rock seed={8} p={[4, -0.2, -4.4]} s={[2.4, 1.4, 1.8]} c="#2a4450" top="#3a7a60" />
    {[[-3.4, -1.6, 1.0], [3.6, -1.9, 1.3], [2.7, -1.1, 0.7], [-5, -3.2, 1.6], [5.4, -3.4, 1.7]].map(([x, z, s], i) => <Weed key={i} f={f} p={[x, 0, z]} s={s} c="#2f7a62" ph={i * 2} />)}
    <Barrel p={[-2.5, 0.25, -1.5]} s={0.6} rz={1.3} /><Crate p={[2.2, -0.08, -1.6]} s={0.42} r={0.5} />
    <Coral v={4} p={[-3.9, 0, -1.2]} s={0.7} /><Coral v={16} p={[3.9, 0, -0.9]} s={0.6} />
    <Jelly f={f} p={[-2.9, 2.9, -2]} s={0.75} i={3} />
    <School f={f} p={[1, 3.1, -2]} n={5} c="#7ab0c8" stripe="#d8f0f8" s={0.16} />
    <Far seed={81} c="#102a3a" top="#1c4448" />
    <Motes f={f} c="#bce0ff" o={0.4} />
  </>),
  PORAO: ({f, fx}) => (<>
    <Dome zone="PORAO" />
    <Hold f={f} mast={fx.mast !== false} />
    <Weed f={f} p={[-3.6, 0, -1.4]} s={0.55} c="#2f6a52" /><Weed f={f} p={[3.7, 0, -1.6]} s={1.1} c="#2f6a52" ph={3} />
    <Rays f={f} o={0.06} c="#ffe8c0" />
    <Motes f={f} c="#ffe8c0" o={0.35} n={60} />
  </>),
  BAU: ({f, fx}) => (<>
    <Dome zone="BAU" />
    <Seabed b={{key: 'bau', low: '#3a3c58', high: '#585c80', dark: '#1c1e34', relief: 1.5}} />
    <Litter seed={8} tone="#606480" />
    {[[-3.5, -2.4, 3, 3.2], [3.5, -2.4, 3, 3.2], [-1.9, -4.6, 2.4, 2.4], [1.9, -4.8, 2.6, 2.8], [0, -6.4, 3.4, 2.2], [-5.4, -0.8, 2, 2.4], [5.4, -0.8, 2, 2.4]].map(([x, z, w, hh], i) => <Rock key={i} seed={i + 2} p={[x, -0.15, z]} s={[w, hh, w * 0.75]} c="#2c3252" top="#424a74" />)}
    {[[-2.4, -1.6, 7], [2.5, -1.5, 14], [-3.0, -0.6, 21], [3.1, -0.7, 3]].map(([x, z, v], i) => <Coral key={i} v={v} p={[x, 0, z]} s={0.7} />)}
    <Chest f={f} p={[0, 0, -0.45]} s={0.9} open={!!fx.open} />
    {fx.open && <Flat p={[0, 0.9 + Math.sin(f / 18) * 0.03, -0.2]} w={0.3} h={0.3} m={pearlM(fx.mem ?? 'mao')} />}
    <Jelly f={f} p={[-2.1, 2.0, -1.6]} s={0.75} c="#ffe0a0" i={5} /><Jelly f={f} p={[2.2, 1.8, -1.8]} s={0.7} c="#d8a0ff" i={6} />
    <Far seed={91} c="#141a30" top="#242c4a" />
    <Motes f={f} c="#ffe8a8" o={0.5} />
  </>),
  COBRANCA: ({f, fx, lf}) => {
    const rise = fx.rise ? Math.min(1, lf / 90) : 0;
    return (<>
      <Dome zone="COBRANCA" />
      <group position={[0, -0.65, 0]}><Seabed b={{key: 'cobranca', low: '#242a4c', high: '#3c4470', dark: '#10122a', relief: 1.5}} /><Litter seed={9} tone="#484c70" /></group>
      <Glow p={[1.2, 2.3, -4.6]} w={9} hh={7} c="#8060ff" o={0.22} />
      {!fx.gone && <Leviathan f={f} p={[1.2, 2.2 + rise * 2.4 + Math.sin(f / 40) * 0.08, -3.4]} eye={f % 140 < 5 ? 0.1 : fx.eye ?? 1} />}
      <Chest f={f} p={[-2.6, -0.4, -1.5]} s={0.75} open />
      {[[-4.6, -2.5, 2.4, 2.6], [5.4, -2.2, 2.2, 2.4], [-3.4, -5, 2.6, 2], [-1.6, -6.5, 2.2, 1.4]].map(([x, z, w, hh], i) => <Rock key={i} seed={i + 4} p={[x, -0.8, z]} s={[w, hh, w * 0.75]} c="#20244a" top="#30306a" />)}
      {[[-3.6, -1.2, '#8060e0'], [3.8, -1.3, '#4080e0'], [2.4, -0.9, '#a060d0']].map(([x, z, c], i) => <group key={i} position={[x as number, -0.6, z as number]}><Anem f={f + i * 9} p={[0, 0, 0]} s={0.7} c={c as string} /><Glow p={[0, 0.3, 0.1]} w={1} c={c as string} o={0.3} /></group>)}
      <Far seed={95} c="#0e1030" top="#1c1c4c" y={-1.4} />
      <Motes f={f} c="#c8b0ff" o={0.5} />
    </>);
  },
  PRAIA: ({f, fx}) => (<>
    <Dome zone="PRAIA" />
    <group position={[0, 0, 0]}><B p={[0, -0.2, 0.9]} s={[60, 0.36, 8.4]} c="#f0c888" /></group>
    <Litter seed={10} tone="#e0b880" />
    <Beach f={f} />
    {fx.porch && <Dog f={f} mode="sit" p={[1.5, 0.34, -0.1]} s={1.05} />}
  </>),
  INS: ({f, fx, lf}) => <Flat p={[0, 1.62, 0]} w={3.78} h={2.126} m={insMat(insertTex(fx, f, lf))} />,
};
const insMats = new Map<string, THREE.MeshBasicMaterial>();
const insMat = (t: THREE.Texture) => { let m = insMats.get(t.uuid); if (!m) { m = new THREE.MeshBasicMaterial({map: t, fog: false, toneMapped: false}); insMats.set(t.uuid, m); } return m; };

const shotFx = (st: Stage, lf: number) => { const s = SHOT_OF[st.shot]; return {...s.fx, u: Math.min(1, lf / Math.max(1, st.len - 1))}; };

export const SetBefore: React.FC<{f: number; st: Stage; cam: THREE.Vector3}> = ({st, f}) => {
  const S = SETS[st.set], fx = shotFx(st, st.lf);
  return <group position={[OX(st.set as SetId), 0, 0]}><S f={f} st={st} fx={fx} lf={st.lf} u={fx.u} /></group>;
};

// ---------- in front of the cast ----------
const Breath: React.FC<{f: number; p: V; n: number; seed: number; s?: number}> = ({f, p, n, seed, s = 1}) => <>{Array.from({length: n}, (_, i) => {
  const per = 46, u = ((f + i * (per / n) + seed * 13) % per) / per, x = p[0] + 0.12 * s + Math.sin(u * 9 + i) * 0.05 + u * 0.1, y = p[1] + u * 0.85 * s, d = (0.022 + h(i + seed) * 0.04) * (0.6 + u * 0.7) * s;
  return <Flat key={i} p={[x, y, p[2] + 0.07]} w={d} h={d} m={soft('#ffffff', 0.9 * (1 - u * u), false, A.bubbleTex())} />;
})}</>;
export const SetAfter: React.FC<{f: number; st: Stage; cam: THREE.Vector3}> = ({f, st, cam}) => {
  const fx = shotFx(st, st.lf), ox = OX(st.set as SetId), dry = st.set === 'PRAIA' || st.set === 'INS';
  const d = st.people.find((p) => p.who === 'nado' || p.who === 'nadok'), l = st.people.find((p) => p.who === 'lia');
  const head = (p: NonNullable<typeof d>): V => [p.p[0], p.p[1] + (p.who.endsWith('k') ? 0.62 : 0.93), p.p[2]];
  const u = fx.u as number;
  let fly: React.ReactNode = null;
  if (fx.lose && d && l) { const a = head(d), b: V = [l.p[0], l.p[1] + 0.82, l.p[2] + 0.1], k = Math.max(0, Math.min(1, (u - 0.15) / 0.7)), e = k * k * (3 - 2 * k), s = 0.38 - 0.28 * Math.max(0, (k - 0.6) / 0.4);
    fly = <Flat p={[a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e + 0.42 * Math.sin(Math.PI * e), 0.2 + cam.z * 0]} w={s} h={s} m={pearlM(fx.lose)} />; }
  return (<>
    {!dry && st.people.filter((p) => p.who === 'nado' || p.who === 'lia' || p.who === 'nadok' || p.who === 'liak').map((p, i) => <Breath key={i} f={f} p={head(p)} n={p.act === 'choke' ? 16 : p.talk ? 7 : 3} seed={i * 3 + 1} s={p.who.endsWith('k') ? 0.7 : 1} />)}
    {st.clasp && <Flat m={soft('#ffffff', 1, false, A.claspTex())} p={[st.clasp[0], st.clasp[1] - 0.005, st.clasp[2] + 0.07]} w={st.people.some((p) => p.who === 'nadok') ? 0.16 : 0.23} h={st.people.some((p) => p.who === 'nadok') ? 0.12 : 0.172} order={20} />}
    {fly}
    {/* a free memory drifting in the water (what the shark hunts) */}
    {fx.loose && <Flat m={pearlM(fx.loose.mem)} p={[ox + fx.loose.p[0] + ((fx.loose.to?.[0] ?? fx.loose.p[0]) - fx.loose.p[0]) * u, fx.loose.p[1] + ((fx.loose.to?.[1] ?? fx.loose.p[1]) - fx.loose.p[1]) * u + Math.sin(f / 11) * 0.03, fx.loose.p[2]]} w={0.34 * (fx.loose.s ?? 1)} h={0.34 * (fx.loose.s ?? 1)} />}
    {/* the necklace itself, floating free */}
    {fx.necklace && <NecklaceFree f={f} x={ox + fx.necklace.p[0] + ((fx.necklace.to?.[0] ?? fx.necklace.p[0]) - fx.necklace.p[0]) * u} y={fx.necklace.p[1] + ((fx.necklace.to?.[1] ?? fx.necklace.p[1]) - fx.necklace.p[1]) * u} z={fx.necklace.p[2]} />}
    {/* foreground weeds at the frame edges give depth in wide shots */}
    {fx.fg && <group position={[ox, 0, 0]}><Weed f={f} p={[-2.9, -0.1, 1.1]} s={0.85} ph={1} c="#1f5a44" /><Weed f={f} p={[3.0, -0.1, 1.0]} s={0.7} ph={4} c="#1f5a44" /></group>}
  </>);
};
const NecklaceFree: React.FC<{f: number; x: number; y: number; z: number}> = ({f, x, y, z}) => (<group position={[x, y + Math.sin(f / 10) * 0.03, z]}>
  <Glow p={[0, 0, -0.01]} w={0.8} c="#a0ffff" o={0.5} />
  {Array.from({length: 13}, (_, i) => { const a = i / 13 * Math.PI * 2 + Math.sin(f / 30) * 0.2; return <Flat key={i} p={[Math.cos(a) * 0.17, Math.sin(a) * 0.12, i * 0.0005]} w={0.085} h={0.085} m={pearlM('')} />; })}
</group>);
