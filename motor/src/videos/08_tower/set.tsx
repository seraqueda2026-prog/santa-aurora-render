// 08_tower set: the shaft of levels (grey concrete, cell bars, two cots on level 21), the sealed hatch at the bottom, and the tray with its food and cables.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import {Shaft, Props} from './sets';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};   // the final mix is muxed after the render
export const useSetData = () => useMats();
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({f, st}) => <Shaft t={f / 30} bars={st.fx.bars} hatch={st.fx.hatch} />;
export const SetAfter: React.FC<P> = ({f, st, cam, vel}) => <Props f={f} people={st.people} cam={cam} vel={vel} props={st.fx.props} />;
