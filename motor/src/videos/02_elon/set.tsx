// 02_elon set: downtown + grocery (kit) for the street beats, the vault and the bay (story sets) elsewhere; the phone in his hand.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useMats, Set, type Mats} from '../../engine/kits/grocery/store';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {Car} from '../../engine/kits/downtown/street';
import {shotAt} from '../../engine/core/clock';
import {charPts} from '../../engine/camera/camera';
import {Vault, Bay, Ferraris, Burger, SodaPyramid, Phone} from './sets';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: '02_elon/voice.wav', bed: null};
export const useSetData = () => useMats();
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
/** which world each beat plays in */
export const WORLD: Record<string, 'town' | 'vault' | 'bay'> = {hook: 'town', vault: 'vault', phone: 'town', ferrari: 'town', yacht: 'bay', team: 'bay', league: 'bay',
  burger: 'town', soda: 'town', planes: 'bay', zero: 'bay', reveal: 'bay', bay: 'bay', worth: 'bay', rich: 'bay'};
export const SetBefore: React.FC<P> = ({d, f, st, tod}) => {
  const w = WORLD[shotAt(f).name], t = f / 30;
  if (w === 'vault') return <Vault f={f} />;
  if (w === 'bay') return <Bay f={f} tod={tod} t={t} />;
  return (<>
    <Set m={d} f={f} /><Town tod={tod} /><StreetClock hours={st.clock} /><SodaPyramid /><Burger t={t} />
    {st.cars.map((c, i) => <Car key={i} c={c} />)}<Ferraris t={t} />
  </>);
};
export const SetAfter: React.FC<P> = ({f, st, cam, vel}) => {
  if (!st.extra.includes('phone')) return null;
  const i = st.people.findIndex((p) => p.who === 'youngman'); if (i < 0) return null;
  const q = charPts(st.people[i], f, cam, vel[i]);
  return <Phone at={q.handR} cam={cam} t={f / 30} />;
};
