// 09_train set: the car (its kind follows the shot), the snow outside, and the gauge in the office.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import {Train, Armed} from './sets';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};   // the final mix is muxed after the render
export const useSetData = () => useMats();
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({f, st}) => <><Train f={f} car={st.fx.car} gauge={st.fx.gauge} /><Armed people={st.people} /></>;
export const SetAfter: React.FC = () => null;
