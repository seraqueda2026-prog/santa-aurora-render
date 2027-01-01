// Take t001 from shotlist.json (s001 MS, s002 travels into the MCU by arc).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {};
export const TAKES: Take[] = [
  {name: 's001', why: 'FEIRA: two-shot at the cake stall, arc to the MCU', keys: [
    K(R.s001, ['preacher', 'zuleide'], 'MS', 18, 6, 40, {push: 1.06, settle: [0.08, 0.4]}),
    K(R.s002, ['preacher', 'zuleide'], 'MCU', -35, 6, 40, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.06})]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
