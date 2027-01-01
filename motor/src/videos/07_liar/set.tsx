// 07_liar set: the kit downtown (the town), the bank, the office / hospital rooms, his house, the party lawn; then props.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useMats, Set, type Mats} from '../../engine/kits/grocery/store';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {shotAt} from '../../engine/core/clock';
import {House, Bank, Rooms, Party, Dog, Props} from './sets';
import {BANK, OFFICE, HOSP, HOUSE, PARTY, type Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};   // the final mix is muxed after the render
export const useSetData = () => useMats();
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({d, f, st, tod}) => {
  const n = shotAt(f).name, t = f / 30;
  if (BANK.includes(n)) return <Bank t={t} clock={10.4 + t / 3600} />;
  if (OFFICE.includes(n)) return <Rooms t={t} which="office" />;
  if (HOSP.includes(n)) return <Rooms t={t} which="hospital" />;
  if (HOUSE.includes(n)) return <House t={t} tally={0} />;
  if (PARTY.includes(n)) return <Party t={t} />;
  return (<><Set m={d} f={f} /><Town tod={tod} /><StreetClock hours={st.clock} /></>);
};
export const SetAfter: React.FC<P> = ({f, st, cam, vel}) => (<>
  {st.fx.dog && <Dog p={st.fx.dog} cam={cam} t={f / 30} />}
  <Props f={f} people={st.people} cam={cam} vel={vel} props={st.fx.props} />
</>);
