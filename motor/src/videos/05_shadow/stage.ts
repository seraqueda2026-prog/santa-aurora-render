// 05_shadow staging: in this town your shadow does everything one second before you. Vicente, the best shadow-reading
// cop, loses his house to the bank and plans the perfect robbery at noon (no shadow) - inside the bank, under a chandelier.
// A person's shadow = the same person one second later (stage(f + 30)), unless the entry carries `sh` (a custom shadow pose).
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {SHOT_REAL as R} from './timeline';
import {BX, CASE, VIC_B, CEL_B, HX, DOOR, YARD, WATCH, BANANA, BANKFRONT, WT} from './places';
export {TOTAL, shotAt};
export type SP = PersonP & {sh?: Partial<PersonP>; noShadow?: boolean};
export type Fx = {light: 'sun' | 'chand' | 'none'; shO: number; props: string[]; flash: number; tally: number};
export type Stage = {people: SP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: Fx};
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ramp = (t: number, a: number, b: number) => cl((t - a) / (b - a));
const at = (n: string, t: number) => Math.round((t - R[n]) * 30);
/** shots that play inside the bank */
export const INSIDE = ['diamond', 'clock59', 'enter', 'waiting', 'look', 'floor', 'noon', 'reach2', 'cuffs', 'ceiling', 'chandelier', 'twelve', 'arrest', 'line', 'teto'];
export const HOUSE = ['house', 'idea', 'train', 'watch', 'doubt', 'plan'];
const walker = (who: PersonP['who'], x0: number, z: number, v: number, t: number, t0: number, seed: number): SP => ({who, p: [x0 + v * (t - t0), 0, z], act: 'walk', expr: 'happy', bg: true, seed, dir: v > 0 ? 1 : -1} as SP);
/** the bank people in the background */
function bankBg(P: SP[], t: number, scared = false) {
  P.push({who: 'goldman', p: [BX - 4.2, 0, -7.4], act: scared ? 'cheer' : 'idle', expr: scared ? 'shock' : 'smug', bg: true, seed: 11, gaze: [BX, 1, 0]} as SP);
  P.push({who: 'cop', p: [BX + 5.6, 0, -3.5], act: scared ? 'point' : 'idle', expr: scared ? 'surprised' : 'neutral', bg: true, seed: 12, gaze: [BX, 0, 0]} as SP);
  P.push({who: 'grandma', p: [BX - 3.0, 0, 3.6], act: 'idle', expr: scared ? 'shock' : 'neutral', bg: true, seed: 13, gaze: [BX, 1, -1]} as SP);
  void t;
}
export function stage(f: number): Stage {
  const s = shotAt(f), n = s.name, t = f / 30, P: SP[] = [];
  const inside = INSIDE.includes(n), house = HOUSE.includes(n);
  const fx: Fx = {light: inside ? 'chand' : 'sun', shO: inside ? 0.3 : 0.42, props: [], flash: 0, tally: 0};
  const add = (o: SP) => { P.push(o); return o; };
  switch (n) {
    // ---------------- the rule ----------------
    case 'rule':
      add({...walker('magee', -3.2, 6.2, 1.0, t, 0, 1), bg: false, expr: 'neutral'});
      add(walker('youngwoman', 6.5, 7.3, -0.9, t, 0, 2)); add(walker('kid', -7, 5.4, 0.8, t, 0, 3)); break;
    case 'trip': {   // her shadow trips on the banana peel; she sees it and steps round it
      const x = BANANA[0] - 1.9 + 0.9 * (t - R.trip), side = 0.75 * Math.sin(Math.PI * ramp(t, WT.tropeca + 0.35, WT.desviar + 0.2));
      add({who: 'youngwoman', p: [x, 0, BANANA[2] + side], ...seq(at(n, t), [[-30, 'walk', 'happy'], [at(n, WT.tropeca + 0.25), 'walk', 'surprised'], [at(n, WT.desviar + 0.2), 'walk', 'smug']]), dir: 1,
        sh: {p: [x + 0.9, 0, BANANA[2]], ...seq(at(n, t), [[-30, 'walk', 'happy'], [at(n, WT.tropeca - 0.1), 'slump', 'shock']]), roll: t > WT.tropeca - 0.1 ? -0.9 * ramp(t, WT.tropeca - 0.1, WT.tropeca + 0.25) : 0}} as SP);
      fx.props.push('banana'); add(walker('man', 7, 7.5, -0.8, t, R.trip, 4)); break; }
    case 'hand':
      add({who: 'kid', p: [3.0, 0, 6.3], ...seq(at(n, t), [[-30, 'idle', 'neutral'], [at(n, WT.levanta + 0.4), 'point', 'happy']]), pointUp: true, gaze: 'cam'});
      add({who: 'woman', p: [4.6, 0, 5.6], act: 'idle', expr: 'smirk', gaze: [3, 0, 7], bg: true, seed: 5}); break;
    case 'safe':
      add({who: 'grandma', p: [-6.8, 0, 6.0], act: 'idle', expr: 'happy', gaze: 'cam'}); fx.props.push('purse');
      add(walker('shopper2', -14, 6.9, 0.9, t, R.safe, 6)); add(walker('youngwoman', 4, 7.3, -0.8, t, R.safe, 7)); add({who: 'kid', p: [-4.4, 0, 5.4], act: 'bounce', expr: 'happy', bg: true, seed: 8}); break;
    case 'cops':
      add({who: 'cop', p: [9.4, 0, 6.6], act: 'cross', expr: 'neutral', gaze: [10.6, 0, 8.2]});
      add({who: 'cop', p: [11.2, 0, 6.2], act: 'idle', expr: 'neutral', gaze: [10.2, 0, 8.0], bg: false, seed: 9} as SP);
      add(walker('youngwoman', 4, 7.6, 1.0, t, R.cops, 10)); add(walker('shopper', 16, 7.3, -0.9, t, R.cops, 11)); break;
    case 'reach': case 'caught': {
      const grab = n === 'caught';
      add({who: 'shopper', p: [12.2, 0, 6.6], act: 'idle', expr: grab ? 'shock' : 'neutral', gaze: [10, 1, 6], basket: true});
      add({who: 'thief', p: [13.2, 0, 6.3], ...seq(at(n, t), grab ? [[-30, 'push', 'shock']] : [[-30, 'idle', 'smirk'], [at(n, WT.mao + 0.4), 'push', 'smirk']]), gaze: [12.2, 0.6, 6.6],
        sh: grab ? undefined : {...seq(at(n, t), [[-30, 'idle', 'smirk'], [at(n, WT.mao - 0.6), 'push', 'smirk']])}} as SP);
      add({who: 'cop', p: grab ? [14.0, 0, 6.6] : [16.6, 0, 7.0], ...seq(at(n, t), grab ? [[-30, 'point', 'angry']] : [[-30, 'idle', 'neutral'], [at(n, WT.carteira), 'point', 'angry']]), gaze: [13.2, 0, 6.8]});
      break; }
    // ---------------- Vicente ----------------
    case 'vicente':
      add({who: 'vicentecop', p: [24.0, 0, 6.4], ...seq(at(n, t), [[-30, 'proud', 'smug'], [at(n, WT.policial), 'cross', 'proud']]), gaze: 'cam'});
      add({who: 'cop', p: [26.2, 0, 6.0], act: 'cross', expr: 'proud', bg: true, seed: 14, gaze: 'cam'}); break;
    case 'arrests':
      add({who: 'vicentecop', p: [-12.4, 0, 6.6], ...seq(at(n, t), [[-30, 'point', 'angry'], [at(n, WT.sombra2 - 0.6), 'cross', 'smug']]), gaze: [-11.2, 0, 7.6]});
      add({who: 'thief', p: [-10.9, 0, 6.2], act: 'tired', expr: 'sad', gaze: [-12.4, 1, 6.6], sh: {act: 'tired', expr: 'sad'}} as SP);
      add({who: 'shopper2', p: [-9.6, 0, 6.8], act: 'shrug', expr: 'worried', bg: true, seed: 15}); break;
    case 'house':
      add({who: 'vicente', p: [DOOR[0] + 1.6, 0, DOOR[2] + 2.4], ...seq(at(n, t), [[-30, 'tired', 'sad'], [at(n, WT.divida), 'slump', 'sad']]), gaze: [DOOR[0], 1.4, DOOR[2]]});
      add({who: 'goldman', p: [DOOR[0] - 0.7, 0, DOOR[2] + 0.7], ...seq(at(n, t), [[-30, 'push', 'smug'], [at(n, WT.casa), 'point', 'smug']]), gaze: [DOOR[0], 1.4, DOOR[2]]});
      fx.props.push('board', 'box'); break;
    case 'idea': {
      const u = ramp(t, R.idea, WT.ideia - 0.2);
      add({who: 'vicente', p: [DOOR[0] + 2.0 + 3.2 * u, 0, 8.2], ...seq(at(n, t), [[-30, 'walk', 'sad'], [at(n, WT.ideia - 0.2), 'eureka', 'smug']]), dir: 1, gaze: 'cam'});
      fx.props.push('board'); break; }
    case 'gap':
      add({who: 'vicente', p: [9.0, 0, 7.2], ...seq(at(n, t), [[-30, 'idle', 'neutral'], [at(n, WT.brecha), 'point', 'smirk']]), pointUp: true, gaze: [10.6, 4, 7.75]}); break;
    case 'sunUp': case 'under':
      add({who: 'vicente', p: [2.6, 0, 6.8], act: n === 'under' ? 'proud' : 'idle', expr: n === 'under' ? 'smug' : 'neutral', gaze: n === 'under' ? 'cam' : [2.6, 9, 6]});
      add(walker('woman', -6, 7.6, 0.8, t, R.sunUp, 16)); break;
    case 'second':
      add({who: 'vicente', p: [10.0, 0, 6.8], ...seq(at(n, t), [[-30, 'wave', 'grin'], [at(n, WT.segundo2 + 0.5), 'cheer', 'grin'], [at(n, WT.fazer - 0.4), 'point', 'smug']]), gaze: 'cam'});
      add({who: 'cop', p: [11.7, 0, 6.3], act: 'shrug', expr: 'worried', gaze: [10.0, 0, 7.0]}); break;
    case 'bankExt':
      add(walker('shopper', BANKFRONT[0] - 6, 6.2, 0.9, t, R.bankExt, 17)); add(walker('magee', BANKFRONT[0] + 5, 7.0, -0.8, t, R.bankExt, 18)); break;
    case 'train': {   // noon in the backyard: the grab over and over
      const k = Math.floor((t - R.train) / 0.36) % 2;
      add({who: 'vicente', p: [YARD[0] - 0.2, 0, YARD[2] + 1.0], act: k ? 'push' : 'idle', expr: 'angry', sweat: true, gaze: [YARD[0], 0.9, YARD[2]]});
      fx.props.push('fakecase'); fx.tally = ramp(t, R.train, R.celeste); break; }
    // ---------------- Celeste ----------------
    case 'celeste':
      add({who: 'celeste', p: [-20.6, 0, 6.6], ...seq(at(n, t), [[-30, 'cross', 'neutral'], [at(n, WT.parceira), 'idle', 'smirk']]), gaze: 'cam'});
      add({who: 'cop', p: [-18.8, 0, 6.2], act: 'idle', expr: 'neutral', bg: true, seed: 19, gaze: [-20.6, 1, 6.6]}); break;
    case 'watch': case 'doubt':
      add({who: 'celeste', p: WATCH, ...seq(at(n, t), n === 'doubt' ? [[-30, 'cross', 'angry']] : [[-30, 'idle', 'neutral'], [at(n, WT.meiodia2 - 0.3), 'think', 'smirk']]), gaze: [DOOR[0], 1.8, DOOR[2]]});
      fx.props.push('curtain'); break;
    // ---------------- the bank ----------------
    case 'diamond': bankBg(P, t); break;
    case 'clock59': break;
    case 'enter': {
      const u = ramp(t, R.enter, R.waiting);
      add({who: 'vicente', p: [BX + 0.4, 0, 6.6 - 5.4 * u], act: u < 1 ? 'walk' : 'idle', expr: 'neutral', gaze: [BX, 1, -2]});
      add({who: 'celeste', p: CEL_B, sit: true, act: 'idle', expr: 'neutral', gaze: [BX + 0.4, 1, 3]} as SP); fx.props.push('paper'); bankBg(P, t); break; }
    case 'waiting': case 'look': case 'floor':
      add({who: 'vicente', p: [BX + 0.2, 0, 0.6 - 0.6 * ramp(t, R.waiting, R.look)], act: 'idle', expr: n === 'look' ? 'neutral' : 'smirk', gaze: n === 'waiting' ? [BX, 1, CASE[2]] : [CEL_B[0], 1, CEL_B[2]]});
      add({who: 'celeste', p: CEL_B, sit: true, act: 'idle', expr: n === 'floor' ? 'smirk' : 'neutral', gaze: n === 'floor' ? [BX, 0, 0] : [BX, 1.1, 0.4]} as SP); fx.props.push('paper'); bankBg(P, t); break;
    case 'noon': case 'reach2': case 'cuffs': {
      const r2 = n !== 'noon';
      add({who: 'vicente', p: VIC_B, ...seq(at(n, t), r2 ? [[-30, 'push', n === 'cuffs' ? 'shock' : 'smirk']] : [[-30, 'idle', 'smirk']]), gaze: [CASE[0], 1.2, CASE[2]],
        sh: {act: 'push', expr: 'smirk'}} as SP);
      add({who: 'celeste', p: n === 'cuffs' ? [BX + 0.75, 0, -0.3] : CEL_B, sit: n !== 'cuffs', ...seq(at(n, t), n === 'cuffs' ? [[-30, 'pull', 'angry']] : [[-30, 'idle', 'smirk']]), gaze: [BX, 1, -0.5]} as SP);
      if (n === 'cuffs') fx.props.push('cuffs'); else fx.props.push('paper');
      bankBg(P, t, n === 'cuffs'); break; }
    case 'ceiling': case 'chandelier': case 'arrest': case 'line': case 'teto':
      add({who: 'vicente', p: VIC_B, ...seq(at(n, t), n === 'teto' ? [[-30, 'tired', 'worried'], [at(n, WT.olhar - 0.2), 'lookSide', 'shock']] : [[-30, 'tired', 'sad']]), gaze: n === 'teto' && t > WT.olhar - 0.2 ? [BX, 4, -1] : [BX + 0.8, 1, -0.3]});
      add({who: 'celeste', p: [BX + 0.8, 0, -0.25], act: n === 'line' ? 'cross' : 'pull', expr: n === 'line' || n === 'teto' ? 'smug' : 'angry', gaze: n === 'line' ? 'cam' : [BX, 1.2, -0.5]});
      fx.props.push('cuffs'); bankBg(P, t, true); break;
    case 'twelve': {   // replay from above: the twelve shadows grab one second before him
      const g0 = WT.antes + 0.2;
      add({who: 'vicente', p: VIC_B, ...seq(at(n, t), [[-30, 'idle', 'smirk'], [at(n, g0 + 1.0), 'push', 'smirk']]), gaze: [CASE[0], 1.2, CASE[2]],
        sh: {...seq(at(n, t), [[-30, 'idle', 'smirk'], [at(n, g0), 'push', 'smirk']])}} as SP);
      fx.shO = 0.55; break; }
    // ---------------- flashback: he planned it all by the sun ----------------
    case 'plan':
      add({who: 'vicente', p: [YARD[0] - 0.2, 0, YARD[2] + 1.0], act: 'push', expr: 'smug', gaze: [YARD[0], 0.9, YARD[2]]}); fx.props.push('fakecase'); fx.tally = 1; break;
  }
  void HX;
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: n === 'gap' ? 11.97 : 10.2, nStoryCars: 0, fx};
}
