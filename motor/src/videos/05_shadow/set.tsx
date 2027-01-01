// 05_shadow set: the kit downtown (the town), Vicente's house, or the bank interior; then the shadows and the props.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useMats, Set, type Mats} from '../../engine/kits/grocery/store';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {shotAt} from '../../engine/core/clock';
import {House, Bank, Shadows, Props} from './sets';
import {INSIDE, HOUSE, type Stage} from './stage';
import {SUN} from './look';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};   // the final mix is muxed after the render
export const useSetData = () => useMats();
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
/** bank wall clock: 11:58 before, 11:59 on "11h59", 12:00 on the stroke */
const bankClock = (t: number) => (t < 50.0 ? 11 + 58 / 60 + 30 / 3600 : t < 59.2 ? 11 + 59 / 60 + Math.min(59, (t - 50.0) * 6.5) / 3600 : 12 + (t - 59.2) / 3600);
export const SetBefore: React.FC<P> = ({d, f, st, tod}) => {
  const n = shotAt(f).name, t = f / 30;
  if (INSIDE.includes(n)) return <Bank t={t} clock={bankClock(t)} />;
  if (HOUSE.includes(n)) return <House t={t} tally={st.fx.tally} />;
  return (<><Set m={d} f={f} /><Town tod={tod} /><StreetClock hours={st.clock} /></>);
};
export const SetAfter: React.FC<P> = ({f, st, cam, vel}) => (<>
  <Shadows f={f} st={st} sun={SUN(f)} />
  <Props f={f} st={st} cam={cam} vel={vel} />
</>);
