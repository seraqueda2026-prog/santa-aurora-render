// 06_chalk set: the square with the bandstand and the river; chalk drawings, hail and props on top.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import {Square, Chalk, Hail, Props} from './sets';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const useSetData = () => useMats();
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({f, st}) => <Square t={f / 30} clock={st.clock} off={false} storm={st.fx.storm} />;
export const SetAfter: React.FC<P> = ({f, st, cam, vel}) => (<>
  <Chalk t={f / 30} cam={cam} />
  <Hail t={f / 30} on={st.fx.hail} />
  <Props f={f} people={st.people} cam={cam} vel={vel} props={st.fx.props} />
</>);
