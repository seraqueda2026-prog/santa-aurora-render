// 03_backpack set: downtown (kit) for the town beats, the courthouse (court room + cell) and the city gate elsewhere; effects on top.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useMats, Set, type Mats} from '../../engine/kits/grocery/store';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {shotAt} from '../../engine/core/clock';
import {Court, Cell, Gate, Effects} from './sets';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};   // the final mix is muxed after the render
export const useSetData = () => useMats();
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
/** which world each beat plays in */
export const WORLD: Record<string, 'town' | 'court' | 'cell' | 'gate'> = {
  lieRock: 'town', rockDrop: 'town', feather: 'town', boulder: 'town', limit: 'town', snap: 'town', gates: 'gate', honest: 'town', leo: 'town',
  lieKid: 'town', lieTeen: 'town', lieAdult: 'town', ninety: 'town', doors: 'court', judge: 'court', explode: 'court', cell: 'cell', smile: 'court',
  declare: 'court', glitch: 'court', flip: 'court', inflate: 'court', zero: 'court', free: 'court'};
export const SetBefore: React.FC<P> = ({d, f, st, tod}) => {
  const w = WORLD[shotAt(f).name], t = f / 30;
  if (w === 'court') return <Court t={t} fx={st.fx} />;
  if (w === 'cell') return <Cell t={t} fx={st.fx} />;
  if (w === 'gate') return <Gate t={t} fx={st.fx} />;
  return (<><Set m={d} f={f} /><Town tod={tod} /><StreetClock hours={st.clock} /></>);
};
export const SetAfter: React.FC<P> = ({f, st, cam, vel}) => <Effects f={f} fx={st.fx} people={st.people} cam={cam} vel={vel} />;
