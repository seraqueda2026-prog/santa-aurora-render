// 04_gravity staging: a town where gravity switches off for 10 s at noon; a truck spills 3000 bowling balls one minute
// before noon; the baker's daughter has everyone stretch bed sheets between the lamp posts; the driver forgot his belt.
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {SHOT_REAL as R} from './timeline';
import {SX, TOWER, TRUCK, GIRL, DOGMAN, DOGHOUSE, CAB, WT} from './places';
import {truckAt, ramp, clockAt, gravityOff, type BallMode} from './motion';
export {TOTAL, shotAt};
export type Fx = {balls: BallMode; holds: string[]; dust: {p: V3; k: number; s: number}[]; crash: boolean; confetti: number; dogHand: boolean; off: boolean; truck: boolean};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: Fx};
const at = (n: string, t: number) => Math.round((t - R[n]) * 30);
const dust = (p: V3, t: number, t0: number, s = 1) => (t >= t0 && t < t0 + 0.9 ? [{p, k: (t - t0) / 0.9, s}] : []);
type W = PersonP['who'];
/** townspeople round the sheet area (at the posts and between them) */
const RING: [W, number, number][] = [['woman', -9.8, -6.6], ['man', -3, -6.9], ['shopper', 3.2, -6.9], ['magee', 9.8, -6.4], ['grandma', 10.2, 0.4], ['rancher', 9.9, 6.6],
  ['youngwoman', 3.0, 6.9], ['shopper2', -3.2, 6.9], ['kid', -9.9, 6.5], ['preacher', -10.3, 0.2], ['youngman', 0.2, -7.1], ['cop', 0.0, 7.2]];
function ring(P: PersonP[], o: (i: number) => Partial<PersonP>, skip: W[] = []) {
  RING.forEach(([who, x, z], i) => { if (skip.includes(who)) return; P.push({who, p: [SX + x, 0, z], act: 'idle', expr: 'neutral', boots: true, bg: true, seed: 30 + i, gaze: [SX, 1.2, 0], ...o(i)} as PersonP); });
}
export function stage(f: number): Stage {
  const s = shotAt(f), n = s.name, t = f / 30, lf = s.lf, P: PersonP[] = [];
  const fx: Fx = {balls: 'real', holds: [], dust: [], crash: false, confetti: 0, dogHand: false, off: gravityOff(t), truck: t >= R.tuesday};
  const add = (o: PersonP) => { P.push({boots: true, ...o}); return o; };
  const tr = truckAt(t);
  if (t < R.tuesday) fx.balls = 'none';
  switch (n) {
    // ---------------- the rule ----------------
    case 'dog':
      add({who: 'man', p: DOGMAN, ...seq(at(n, t), [[-30, 'point', 'surprised'], [at(n, 1.4), 'point', 'happy']]), pointUp: true, gaze: [DOGHOUSE[0], 2.3, DOGHOUSE[2]]});
      add({who: 'kid', p: [DOGHOUSE[0] + 2.6, 0, DOGHOUSE[2] + 0.4], act: 'bounce', expr: 'happy', gaze: [DOGHOUSE[0], 2.2, DOGHOUSE[2]], bg: true, seed: 3});
      add({who: 'woman', p: [DOGHOUSE[0] - 3.2, 0, DOGHOUSE[2] - 1.5], act: 'idle', expr: 'smirk', bg: true, seed: 5, gaze: [DOGHOUSE[0], 2.2, DOGHOUSE[2]]});
      fx.dogHand = true; break;
    case 'clock10':
      ring(P, (i) => ({act: i % 3 ? 'idle' : 'wave', expr: 'happy', gaze: [TOWER.x, 14, TOWER.z]})); break;
    case 'square':
      ring(P, (i) => ({act: ['idle', 'wave', 'cheer', 'idle'][i % 4] as PersonP['act'], expr: i % 2 ? 'happy' : 'smirk', gaze: 'cam'})); break;
    case 'safe':
      add({who: 'grandma', p: [SX - 15.8, 0.04, -8.4], sit: true, act: 'idle', expr: 'happy', gaze: 'cam'});
      add({who: 'magee', p: [SX - 14.2, 0, -8.0], act: 'cross', expr: 'smirk', gaze: [SX - 15.8, 1, -8.4]});
      ring(P, () => ({act: 'idle', expr: 'happy'}), ['grandma', 'magee']); break;
    case 'tie':
      add({who: 'man', p: [SX - 11.6, 0, -10.3], ...seq(at(n, t), [[-30, 'pull', 'angry'], [at(n, WT.amarra + 0.4), 'push', 'smirk']]), gaze: [SX - 13, 0.4, -11.5]});
      add({who: 'shopper', p: [SX + 16.4, 0, -8.4], act: 'pull', expr: 'happy', gaze: [SX + 17.5, 0.4, -9]});
      add({who: 'rancher', p: [SX - 14.6, 0, -10.0], act: 'cross', expr: 'proud', gaze: [SX - 13, 0.5, -11.5]}); break;
    case 'boots': {
      const u = ramp(t, R.boots - 0.4, R.boots + 2.0);
      add({who: 'shopper2', p: [SX - 4.5 + 3.2 * u, 0, 9.2], act: 'walk', expr: 'proud', gaze: 'cam'});
      add({who: 'kid', p: [SX - 6.0 + 2.6 * u, 0, 10.2], act: 'walk', expr: 'happy', bg: true, seed: 7}); break; }
    // ---------------- the truck ----------------
    case 'tuesday': case 'tip': case 'spill':
      ring(P, (i) => ({act: n === 'tuesday' ? 'idle' : i % 2 ? 'cheer' : 'idle', expr: n === 'tuesday' ? 'neutral' : 'shock', gaze: [tr.x, 1.2, TRUCK.z]}), ['cop', 'youngwoman', 'shopper2']);
      if (n !== 'tuesday') fx.dust.push(...dust([tr.x, 0.1, TRUCK.z + 3.4], t, WT.tombou + 0.35, 1.0), ...dust([tr.x - 2.5, 0.1, TRUCK.z + 3.6], t, WT.tombou + 0.4, 0.9));
      break;
    case 'minute':
      for (const [who, x, z, act] of [['woman', -2.2, -3.6, 'point'], ['magee', 0.6, -2.8, 'idle'], ['kid', 2.4, -3.9, 'point'], ['grandma', -0.8, -1.6, 'idle'], ['rancher', 1.9, -1.2, 'cross']] as [W, number, number, PersonP['act']][])
        add({who, p: [SX + x, 0, z], act, expr: 'worried', pointUp: true, gaze: [TOWER.x, TOWER.clockY, TOWER.z], bg: false});
      break;
    case 'riseImag': fx.balls = 'imagRise'; break;
    case 'crashImag': fx.balls = 'imagCrash'; fx.crash = true; break;
    case 'pick':
      add({who: 'man', p: [SX - 1.5, 0, 1.0], act: 'tired', expr: 'worried', sweat: true, gaze: 'cam'});
      add({who: 'woman', p: [SX + 1.6, 0, 2.2], act: 'cheer', expr: 'shock', gaze: [SX + 1.6, 2.5, 2.2]});
      add({who: 'youngman', p: [SX - 3.8, 0, -1.4], act: 'tired', expr: 'tired', sweat: true, gaze: [SX, 0, 0]});
      add({who: 'kid', p: [SX + 3.4, 0, -0.6], act: 'bounce', expr: 'worried', gaze: 'cam'});
      fx.holds = ['man', 'woman', 'youngman']; break;
    // ---------------- the idea ----------------
    case 'idea':
      add({who: 'bakergirl', p: GIRL, ...seq(at(n, t), [[-30, 'think', 'neutral'], [at(n, WT.ideia - 0.15), 'eureka', 'grin']]), gaze: 'cam'});
      add({who: 'goldman', p: [GIRL[0] + 1.3, 0, GIRL[2] - 1.0], act: 'cross', expr: 'worried', gaze: [GIRL[0], 0.9, GIRL[2]]}); break;
    case 'order':
      add({who: 'bakergirl', p: [SX + 11.2, 0, -1.0], ...seq(at(n, t), [[-30, 'point', 'angry'], [at(n, WT.lencois), 'present', 'grin']]), gaze: [SX, 1, 0]});
      ring(P, (i) => ({act: i % 2 ? 'walk' : 'pull', expr: 'happy', p: [SX + RING[i][1] * (0.9 + 0.1 * ramp(t, R.order, R.stretch)), 0, RING[i][2]] as V3}), ['grandma']); break;
    case 'stretch':
      ring(P, (i) => ({act: 'pull', expr: i % 3 ? 'proud' : 'angry', gaze: [SX, 1.0, 0]}));
      add({who: 'bakergirl', p: [SX + 10.6, 0, 3.4], act: 'cheer', expr: 'grin', gaze: 'cam'}); break;
    // ---------------- noon ----------------
    case 'noon': break;
    case 'up': case 'hover':
      ring(P, (i) => ({act: 'pull', expr: i % 2 ? 'surprised' : 'shock', gaze: [SX + RING[i][1] * 0.3, 8, RING[i][2] * 0.3]}));
      add({who: 'bakergirl', p: [SX + 10.6, 0, 3.4], act: 'point', pointUp: true, expr: 'grin', gaze: [SX, 8, 0]}); break;
    case 'fall': case 'bounce':
      ring(P, (i) => ({act: n === 'bounce' ? (i % 2 ? 'cheer' : 'pull') : 'pull', expr: n === 'bounce' ? 'grin' : 'shock', gaze: [SX, n === 'bounce' ? 2 : 6, 0]}));
      add({who: 'bakergirl', p: [SX + 10.6, 0, 3.4], act: n === 'bounce' ? 'bounce' : 'pull', expr: n === 'bounce' ? 'grin' : 'worried', gaze: [SX, 2, 0]}); break;
    case 'roofs': break;
    case 'cheer':
      ring(P, (i) => ({act: i % 3 === 1 ? 'bounce' : 'cheer', expr: i % 2 ? 'grin' : 'happy', gaze: 'cam'}));
      add({who: 'bakergirl', p: [SX + 1.0, 0, 7.8], act: 'cheer', expr: 'grin', gaze: 'cam'});
      add({who: 'goldman', p: [SX - 1.2, 0, 8.2], act: 'cheer', expr: 'grin', gaze: 'cam'});
      fx.confetti = ramp(t, R.cheer, R.cheer + 0.4); break;
    case 'almost':
      fx.confetti = 0.6; break;
    // ---------------- the driver ----------------
    case 'cab': case 'evening':
      add({who: 'driver', p: [CAB.x - 0.62, 1.66, CAB.z + 0.22], roll: -Math.PI / 2, act: n === 'cab' ? 'cheer' : 'slump', expr: n === 'cab' ? 'worried' : 'tired', gaze: 'cam', boots: false});
      fx.balls = 'none'; fx.truck = false; break;
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: clockAt(t), nStoryCars: 0, fx};
}
