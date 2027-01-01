// 05_shadow camera: one take per beat; most town shots look down a little so the shadows on the pavement read.
// az 0 = camera on +z looking -z (town: from the street onto the near sidewalk and the shop fronts).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
import {CASE, VIC_B, CHAND, BCLOCK, DOOR, YARD, WT} from './places';
const P = (x: number, y: number, z: number, r: number) => `pos:${x},${y},${z},${r}`;
export const PROPS: Props = {};
export const TAKES: Take[] = [
  {name: 'rule', why: 'a man walks; his long shadow walks one step ahead of him', keys: [K(R.rule, ['magee', P(-0.5, 0.0, 6.0, 1.6)], 'FS', 16, 30, 46, {push: 1.05, track: 14})]},
  {name: 'trip', why: 'her shadow trips on a banana peel; she sees it and steps round', keys: [K(R.trip, ['youngwoman', P(-0.2, 0.0, 6.0, 1.8)], 'FS', 12, 30, 46, {push: 1.04, track: 14})]},
  {name: 'hand', why: 'the kid\'s shadow raises its hand; a second later, so does he', keys: [K(R.hand, ['kid', P(4.0, 0.1, 6.0, 0.6)], 'FS', -8, 18, 44, {push: 1.05})]},
  {name: 'safe', why: 'no robberies: a purse left on the bench', keys: [K(R.safe, P(-6, 1.0, 6.4, 2.6), 'FS', 14, 12, 46, {push: 1.05})]},
  {name: 'cops', why: 'the police only look at the ground', keys: [K(R.cops, P(10.3, 0.9, 6.6, 2.0), 'FS', 10, 20, 46, {push: 1.05})]},
  {name: 'reach', why: 'the thief\'s shadow reaches into the purse before his hand does', keys: [K(R.reach, ['thief', 'shopper'], 'MS', 20, 34, 46, {push: 1.06})]},
  {name: 'caught', why: 'the cop grabs him first', keys: [K(R.caught, ['cop', 'thief'], 'MS', 8, 8, 44, {push: 1.05})]},
  {name: 'vicente', why: 'Vicente: the best cop in town', keys: [K(R.vicente, 'vicentecop', 'MS', 10, 6, 42, {push: 1.06})]},
  {name: 'arrests', why: 'thirty years arresting people by their shadow', keys: [K(R.arrests, ['vicentecop', 'thief'], 'MS', 14, 16, 44, {push: 1.05})]},
  {name: 'house', why: 'the bank takes his house: a board nailed over the door', keys: [K(R.house, ['vicente', 'goldman'], 'FS', 20, 8, 46, {push: 1.04}),
    K(WT.divida - 0.1, 'vicente', 'MS', 14, 4, 42, {move: 'pullpush', dur: 0.45, push: 1.05})]},
  {name: 'idea', why: 'he walks off ... and gets an idea', keys: [K(R.idea, 'vicente', 'MS', 10, 4, 42, {push: 1.06, track: 14})]},
  {name: 'gap', why: 'the only gap: noon (the street clock)', keys: [K(R.gap, ['vicente', P(10.6, 3.3, 7.75, 0.5)], 'FS', 16, 2, 46, {push: 1.05})]},
  {name: 'sunUp', why: 'time-lapse: the sun climbs, his shadow swings round and shrinks', keys: [K(R.sunUp, 'vicente', 'FS', 20, 32, 46, {push: 1.05})]},
  {name: 'under', why: 'noon: the shadow hides under his feet', keys: [K(R.under, P(2.6, 0.25, 6.8, 0.55), 'MS', 10, 26, 44, {push: 1.06})]},
  {name: 'second', why: 'for one second nobody knows what you will do (the cop is lost)', keys: [K(R.second, ['vicente', 'cop'], 'MS', 8, 10, 44, {push: 1.05})]},
  {name: 'bankExt', why: 'the bank', keys: [K(R.bankExt, P(22.4, 3.0, 4.4, 3.4), 'FS', 2, 6, 48, {push: 1.06})]},
  {name: 'diamond', why: 'the biggest diamond in town, in the bank\'s own display case', keys: [K(R.diamond, P(CASE[0], 1.4, CASE[2], 0.32), 'CU', 6, 8, 40, {push: 1.08})]},
  {name: 'train', why: 'a year of training at noon in the backyard, ten thousand times', keys: [K(R.train, ['vicente', P(YARD[0], 1.0, YARD[2], 0.4)], 'MS', 80, 14, 44, {push: 1.05}),
    K(WT.mil - 0.2, P(YARD[0] - 2.0, 1.3, -9.4, 1.6), 'FS', 10, 6, 46, {move: 'arc', dur: 0.5, push: 1.04})]},
  {name: 'celeste', why: 'Celeste, his old partner', keys: [K(R.celeste, 'celeste', 'MS', 10, 4, 42, {push: 1.06})]},
  {name: 'watch', why: 'noon: Celeste watches his closed curtains', keys: [K(R.watch, 'celeste', 'MS', 160, 4, 42, {push: 1.05}),
    K(WT.meiodia2 - 0.5, P(DOOR[0], 1.7, DOOR[2], 2.6), 'FS', 6, 6, 46, {move: 'whip', dur: 0.35, blur: 3, push: 1.05})]},
  {name: 'doubt', why: 'and she grew suspicious', keys: [K(R.doubt, 'celeste', 'MCU', 170, 2, 40, {push: 1.08})]},
  {name: 'clock59', why: 'Tuesday, 11:59', keys: [K(R.clock59, P(BCLOCK[0], BCLOCK[1], BCLOCK[2], 0.75), 'CU', 0, 0, 40, {push: 1.08})]},
  {name: 'enter', why: 'Vicente walks into the bank', keys: [K(R.enter, 'vicente', 'FS', 175, 8, 48, {push: 1.04, track: 14})]},
  {name: 'waiting', why: 'Celeste sitting inside, waiting', keys: [K(R.waiting, 'celeste', 'MS', 30, 6, 42, {push: 1.06})]},
  {name: 'look', why: 'they look at each other', keys: [K(R.look, 'vicente', 'MCU', 40, 2, 40, {push: 1.05})]},
  {name: 'floor', why: 'she looks at the floor ... nothing', keys: [K(R.floor, 'celeste', 'MCU', -50, 2, 40, {push: 1.05}),
    K(WT.nada - 0.25, P(VIC_B[0], 0.0, VIC_B[2] - 0.2, 0.9), 'FS', 10, 62, 46, {move: 'pullpush', dur: 0.3, push: 1.04})]},
  {name: 'noon', why: 'the clock strikes noon', keys: [K(R.noon, P(BCLOCK[0], BCLOCK[1], BCLOCK[2], 0.75), 'CU', 0, 0, 40, {push: 1.1})]},
  {name: 'reach2', why: 'he reaches out', keys: [K(R.reach2, 'vicente', 'MS', -34, 6, 42, {push: 1.06})]},
  {name: 'cuffs', why: 'arrested before he touches the glass', keys: [K(R.cuffs, ['vicente', 'celeste'], 'MS', 14, 6, 44, {push: 1.05})]},
  {name: 'plan', why: 'flashback: he planned everything by the sun', keys: [K(R.plan, 'vicente', 'FS', 80, 22, 46, {push: 1.05})]},
  {name: 'ceiling', why: 'inside the bank there is no sun: tilt up to the ceiling', keys: [K(R.ceiling, 'vicente', 'MS', 6, 8, 44, {push: 1.04}),
    K(WT.bate - 0.3, P(CHAND.x, CHAND.y, CHAND.z, 1.2), 'FS', 8, -34, 64, {move: 'pullpush', dur: 0.7, push: 1.04})]},
  {name: 'chandelier', why: 'a chandelier with twelve lamps', keys: [K(R.chandelier, P(CHAND.x, CHAND.y, CHAND.z, 1.2), 'FS', 10, -34, 64, {push: 1.06})]},
  {name: 'twelve', why: 'replay from above: twelve shadows grab the diamond one second before him', keys: [K(R.twelve, P(VIC_B[0], 0.0, VIC_B[2], 2.4), 'FS', 12, 80, 64, {push: 1.05})]},
  {name: 'arrest', why: 'Celeste puts the cuffs on', keys: [K(R.arrest, ['celeste', 'vicente'], 'MS', 10, 6, 44, {push: 1.05})]},
  {name: 'line', why: '"thirty years looking at the floor, Vicente"', keys: [K(R.line, 'celeste', 'MCU', 20, 2, 40, {push: 1.07})]},
  {name: 'teto', why: '"and you forgot to look at the ceiling" - tilt up to the chandelier', keys: [K(R.teto, 'vicente', 'MCU', -12, 2, 40, {push: 1.05}),
    K(WT.olhar - 0.15, P(CHAND.x, CHAND.y, CHAND.z, 1.2), 'FS', -6, -34, 64, {move: 'pullpush', dur: 0.6, push: 1.05})]},
];
export const KICKS: Kick[] = [{t: WT.casa, a: 0.6, z: 0.02}, {t: WT.meiodia3, a: 0.9, z: 0.03}, {t: WT.preso, a: 1.3, z: 0.05}, {t: WT.mesmo, a: 0.9, z: 0.03}, {t: WT.teto, a: 0.6, z: 0.02}];
export const WHIPS: Whip[] = [{t: R.vicente, s: 1}, {t: R.bankExt, s: -1}, {t: R.celeste, s: 1}, {t: R.chandelier, s: -1}];
export const FLASHES: Flash[] = [];
