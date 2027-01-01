// TEMPLATE set: pick kits (engine/kits/*) + story props. Rendered before (SetBefore) and after (SetAfter) the characters.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useMats, Set, type Mats} from '../../engine/kits/grocery/store';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {Car} from '../../engine/kits/downtown/street';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const useSetData = () => useMats();
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({d, f, st, tod}) => (<>
  <Set m={d} f={f} /><Town tod={tod} /><StreetClock hours={st.clock} />
  {st.cars.map((c, i) => <Car key={i} c={c} />)}
</>);
/** cake stall (new, simple): table + cloth + cakes, beside the two characters */
const B: React.FC<{p: [number, number, number]; s: [number, number, number]; c: string}> = ({p, s, c}) => (
  <mesh position={p} castShadow receiveShadow><boxGeometry args={s} /><meshStandardMaterial color={c} roughness={0.9} /></mesh>);
const Cake: React.FC<{p: [number, number, number]; c: string; top: string}> = ({p, c, top}) => (<group position={p}>
  <mesh position={[0, 0.07, 0]} castShadow><cylinderGeometry args={[0.15, 0.15, 0.14, 24]} /><meshStandardMaterial color={c} roughness={0.8} /></mesh>
  <mesh position={[0, 0.155, 0]}><cylinderGeometry args={[0.16, 0.16, 0.035, 24]} /><meshStandardMaterial color={top} roughness={0.6} /></mesh>
</group>);
export const SetAfter: React.FC<P> = () => (<group position={[1.45, 0, 7.25]}>
  <B p={[0, 0.34, 0]} s={[1.0, 0.68, 0.55]} c="#c8432a" />
  <B p={[0, 0.7, 0]} s={[1.1, 0.05, 0.65]} c="#fbf3e0" />
  <Cake p={[-0.3, 0.72, 0.05]} c="#e9b64a" top="#fbf3e0" />
  <Cake p={[0.08, 0.72, -0.08]} c="#7a3b22" top="#e07a9a" />
  <Cake p={[0.4, 0.72, 0.08]} c="#f2d27a" top="#c8432a" />
</group>);
