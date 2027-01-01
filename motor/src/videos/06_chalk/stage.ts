// 06_chalk staging: a boy draws invisible walls at dawn, then a giant slide over the square; at noon watermelon-sized hail
// falls, his slide pours it all into the river in 29 seconds; the mayor's umbrella comes out as a floating toilet.
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {SHOT_REAL as R} from './timeline';
import {SX, CORETO, WALLS, RING, GUARDS, MAYOR_T, BIRD, TOWER, WT} from './places';
import {ramp, storm} from './motion';
export {TOTAL, shotAt};
export type Fx = {props: string[]; storm: number; hail: boolean};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: Fx};
const at = (n: string, t: number) => Math.round((t - R[n]) * 30);
type W = PersonP['who'];
const CROWD: [W, number, number][] = [['woman', -5.0, 5.2], ['shopper2', -3.4, 6.0], ['grandma', -6.6, 6.4], ['youngwoman', 4.0, 5.4], ['magee', 5.6, 6.2], ['kid', 2.6, 6.6], ['rancher', 7.2, 5.0], ['shopper', -1.6, 4.6]];
function crowd(P: PersonP[], o: (i: number) => Partial<PersonP>) { CROWD.forEach(([who, x, z], i) => P.push({who, p: [SX + x, 0, z], act: 'idle', expr: 'neutral', bg: true, seed: 40 + i, gaze: [SX, 1.5, CORETO.z], ...o(i)} as PersonP)); }
export function stage(f: number): Stage {
  const s = shotAt(f), n = s.name, t = f / 30, P: PersonP[] = [];
  const fx: Fx = {props: [], storm: storm(t), hail: t > WT.granizo - 1.2 && t < WT.trigesimo + 1.5 && n !== 'rule' && n !== 'thirty'};
  const add = (o: PersonP) => { P.push(o); return o; };
  const boy = (p: V3, o: Partial<PersonP>) => { add({who: 'chalkboy', p, act: 'point', expr: 'smirk', ...o} as PersonP); fx.props.push('chalk'); };
  switch (n) {
    case 'dawn': boy([WALLS[0][0] - 1.6, 0, WALLS[0][1] + 0.9], {gaze: [WALLS[0][0], 1.2, WALLS[0][1]]}); break;
    case 'walls': { const u = ramp(t, R.walls, R.baker - 0.2);
      boy([SX - 8.5 + 13 * u, 0, 9.6 + 0.8 * Math.sin(u * 6)], {...seq(at(n, t), [[-30, 'walk', 'grin'], [at(n, 3.5), 'point', 'smirk'], [at(n, 4.0), 'walk', 'grin']]), gaze: 'cam'});
      add({who: 'grandma', p: [SX - 6, 0, 5.2], act: 'idle', expr: 'tired', bg: true, seed: 3, gaze: [SX - 4, 1, 10]}); break; }
    case 'baker': { const x = Math.min(WALLS[0][0] - 0.35, SX - 10.6 + 1.25 * (t - R.baker));
      add({who: 'baker', p: [x, 0, WALLS[0][1] - 0.1], ...seq(at(n, t), [[-30, 'walk', 'happy'], [at(n, WT.bateu), 'tired', 'shock']]), dir: 1, gaze: 'cam'}); fx.props.push('tray'); break; }
    case 'postman': { const x = Math.min(WALLS[2][0] - 0.6, SX - 0.4 + 4.0 * (t - R.postman)), fall = ramp(t, WT.caiu, WT.caiu + 0.35);
      add({who: 'postman', p: [x, 0.25 * (1 - fall), WALLS[2][1] + 0.2], sit: fall < 0.5, act: fall > 0 ? 'cheer' : 'idle', expr: fall > 0 ? 'shock' : 'happy', roll: -1.35 * fall, gaze: 'cam'} as PersonP); fx.props.push('bike'); break; }
    case 'mayor':
      add({who: 'mayor', p: [RING.x, 0, RING.z], ...seq(at(n, t), [[-30, 'point', 'angry'], [at(n, WT.giz), 'point', 'rage']]), gaze: [RING.x - 3, 1, RING.z + 2]});
      add({who: 'cop', p: [RING.x + 1.4, 0, RING.z + 0.6], act: 'cross', expr: 'angry', gaze: [RING.x - 2, 1, RING.z + 2]});
      boy([RING.x - 2.6, 0, RING.z + 2.2], {act: 'shrug', expr: 'smirk', gaze: [RING.x, 1.4, RING.z]}); break;
    case 'guard': {
      add({who: 'mayor', p: [RING.x, 0, RING.z], act: t > WT.preso ? 'cheer' : 'cross', expr: t > WT.preso ? 'shock' : 'angry', gaze: [RING.x + 2.5, 1, RING.z + 1.6]});
      add({who: 'woman', p: [RING.x - 1.0, 0, RING.z - 0.6], act: 'idle', expr: 'surprised', bg: true, seed: 5});
      add({who: 'cop', p: [RING.x + 2.9, 0, RING.z + 1.4], ...seq(at(n, t), [[-30, 'point', 'smug'], [at(n, WT.rabiscou), 'wave', 'neutral'], [at(n, WT.preso), 'push', 'shock']]), gaze: [RING.x, 1, RING.z]});
      fx.props.push('chalkcop'); break; }
    case 'ignore': boy([SX - 2.0, 0, 3.0], {act: 'idle', expr: 'happy', gaze: 'cam'}); break;
    case 'coreto': case 'hurry': { const u = n === 'coreto' ? ramp(t, R.coreto + 0.1, R.coreto + 1.1) : 1; boy([CORETO.x, CORETO.h * Math.min(1, u * 1.15), CORETO.z + 4.3 - 2.0 * u], {...seq(at(n, t), n === 'hurry' ? [[-30, 'point', 'angry'], [at(n, 24.9), 'cheer', 'angry'], [at(n, 25.4), 'point', 'angry']] : [[-30, 'walk', 'grin'], [at(n, R.coreto + 1.15), 'point', 'grin']]), pointUp: true, sweat: n === 'hurry', gaze: [SX, 8, 4]}); break; }
    case 'slide': boy([CORETO.x, CORETO.h, CORETO.z + 2.3], {act: 'point', expr: 'grin', pointUp: true}); crowd(P, () => ({act: 'idle', expr: 'surprised'})); break;
    case 'crazy': crowd(P, (i) => ({act: i % 3 === 0 ? 'point' : 'bounce', expr: i % 2 ? 'grin' : 'smirk', bg: i > 2, gaze: [SX, 2, CORETO.z]})); break;
    case 'noon': case 'notRain': crowd(P, (i) => ({act: 'idle', expr: n === 'noon' ? 'neutral' : 'worried', gaze: [SX + (i - 4), 30, 0], bg: i > 2})); break;
    case 'hail': crowd(P, (i) => ({act: 'walk', expr: 'shock', p: [SX + CROWD[i][1] * (1 - 0.6 * ramp(t, R.hail, R.rule)), 0, CROWD[i][2] - 6 * ramp(t, R.hail, R.rule)] as V3, bg: i > 3})); break;
    case 'rule': case 'thirty':
      add({who: 'bakergirl', p: [BIRD[0] + 0.9, 0, BIRD[2] + 0.8], act: n === 'rule' ? 'point' : 'cheer', expr: n === 'rule' ? 'happy' : 'surprised', gaze: [BIRD[0], BIRD[1], BIRD[2]]}); fx.props.push(''); break;
    case 'shields': case 'vanish':
      GUARDS.forEach((g, i) => add({who: 'cop', p: g, ...seq(at(n, t), n === 'shields' ? [[-30, 'point', 'proud']] : [[-30, 'point', 'proud'], [at(n, WT.sumia), 'cheer', 'shock'], [at(n, WT.paf + i * 0.2), 'tired', 'tired']]), pointUp: true, gaze: i ? 'cam' : [g[0], 4, g[2]]} as PersonP));
      if (n === 'vanish') fx.props.push('galo'); break;
    case 'slideWork': crowd(P, (i) => ({act: i % 2 ? 'cheer' : 'idle', expr: 'surprised', p: [SX + CROWD[i][1] * 0.4, 0, CROWD[i][2] - 6] as V3, gaze: [SX, 5, 10], bg: true})); break;
    case 'count': boy([SX + 0.6, 0, 2.9], {act: 'think', expr: 'smirk', gaze: [SX, 8, 6]}); break;
    case 'smoke': crowd(P, (i) => ({act: 'cheer', expr: 'grin', p: [SX + CROWD[i][1] * 0.6, 0, CROWD[i][2] - 5] as V3, gaze: 'cam', bg: i > 3})); boy([SX + 0.4, 0, 1.4], {act: 'cheer', expr: 'grin', gaze: 'cam'}); break;
    case 'almost': case 'umbrella': case 'toilet': {
      const walk = n === 'toilet' ? ramp(t, R.toilet, 62) : 0;
      add({who: 'mayor', p: [MAYOR_T[0] - 4 * walk, 0, MAYOR_T[2] + 3 * walk], ...seq(at(n, t), n === 'umbrella' ? [[-30, 'point', 'angry'], [at(n, WT.errou), 'cheer', 'shock']] : n === 'toilet' ? [[-30, 'walk', 'tired']] : [[-30, 'idle', 'worried']]),
        pointUp: true, gaze: n === 'toilet' ? 'cam' : [MAYOR_T[0], 2.6, MAYOR_T[2] + 0.4], sweat: n !== 'toilet'} as PersonP);
      if (n === 'umbrella') fx.props.push('chalk'); if (n === 'toilet' || (n === 'umbrella' && t > WT.errou + 0.15)) fx.props.push('toilet');
      if (n === 'toilet') { add({who: 'kid', p: [MAYOR_T[0] - 6.5, 0, MAYOR_T[2] + 4.5], act: 'bounce', expr: 'grin', gaze: [MAYOR_T[0], 2, MAYOR_T[2]], bg: true, seed: 9}); add({who: 'grandma', p: [MAYOR_T[0] - 7.5, 0, MAYOR_T[2] - 1.5], act: 'idle', expr: 'smirk', bg: true, seed: 10}); }
      break; }
  }
  autoGaze(P, []);
  const clock = t < R.coreto ? 5.0 + t / 600 : t < R.noon ? 11 + 52 / 60 + ramp(t, R.coreto, R.noon) * (8 / 60) : t < R.toilet ? 12 + (t - R.noon) / 3600 : 17.5;
  void TOWER;
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock, nStoryCars: 0, fx};
}
