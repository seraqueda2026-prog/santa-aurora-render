// 04_gravity set: the square (+ truck, balls, sheets, dog, effects) or the cab interior.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import {shotAt} from '../../engine/core/clock';
import {charPts} from '../../engine/camera/camera';
import {Square, Truck, Balls, Sheets, Dog, Cab, Effects} from './sets';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};   // the final mix is muxed after the render
export const useSetData = () => useMats();
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const IN_CAB = ['cab', 'evening'];
export const SetBefore: React.FC<P> = ({f, st}) => {
  const n = shotAt(f).name, t = f / 30;
  if (IN_CAB.includes(n)) return <Cab t={t} evening={n === 'evening'} />;
  return (<><Square t={t} clock={st.clock} off={st.fx.off} />{st.fx.truck && <Truck t={t} />}<Sheets t={t} /></>);
};
export const SetAfter: React.FC<P> = ({f, st, cam, vel}) => {
  const n = shotAt(f).name, t = f / 30;
  if (IN_CAB.includes(n)) return null;
  const holds: THREE.Vector3[] = [];
  for (const who of st.fx.holds) { const i = st.people.findIndex((p) => p.who === who); if (i < 0) continue; const q = charPts(st.people[i], f, cam, vel[i]);
    holds.push(q.handR.clone().add(new THREE.Vector3(0, 0.08, 0)), q.handL.clone().add(new THREE.Vector3(0, 0.08, 0))); }
  let hand: THREE.Vector3 | null = null;
  if (st.fx.dogHand) { const i = st.people.findIndex((p) => p.who === 'man'); if (i >= 0) hand = charPts(st.people[i], f, cam, vel[i]).handR; }
  return (<>
    <Balls t={t} mode={st.fx.balls} holds={holds} />
    {n === 'dog' && <Dog t={t} hand={hand} cam={cam} />}
    <Effects t={t} crash={st.fx.crash} dust={st.fx.dust} confetti={st.fx.confetti} />
  </>);
};
