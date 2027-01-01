// 02_elon staging: "você" (youngman) spends the whole fortune in one hour. Old frame = real frame (identity timeline).
import {TOTAL, shotAt, W, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {VX, BX, YACHT, STADIUM, AIR, DINER, SODA, clockAt, yachtPt} from './places';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};
/** where "você" stands in each beat */
export const SPOT: Record<string, V3> = {
  hook: [11.7, 0, 6.5], phone: [11.7, 0, 6.5], ferrari: [3.2, 0, 7.7], burger: [DINER.x + 0.6, 0, DINER.z - 1.4], soda: [0.45, 0, SODA.z + 2.6],
  vault: [VX - 0.6, 0, 1.0], yacht: [BX, 0, -15], team: [STADIUM.x + 7, 0, STADIUM.z + 4], league: [STADIUM.x + 7, 0, STADIUM.z + 4],
  planes: [AIR.x0 + 98, 0, AIR.z0 + 33], zero: [AIR.x0 + 98, 0, AIR.z0 + 33], reveal: [BX + 0.3, 0, -27.5], bay: [BX + 0.3, 0, -27.5], worth: [BX + 0.3, 0, -27.5], rich: [BX + 0.3, 0, -27.5],
};
const walker = (who: PersonP['who'], x0: number, z: number, v: number, lf: number, seed: number): PersonP => ({who, p: [x0 + v * lf, 0, z], act: 'walk', expr: 'neutral', bg: true, seed, lf});
export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, n = s.name, P: PersonP[] = [], K: CarP[] = [], C: CartP[] = [], X: string[] = [], me = SPOT[n];
  const you = (o: Partial<PersonP>) => P.push({who: 'youngman', p: me, act: 'idle', expr: 'neutral', ...o} as PersonP);
  const town = ['hook', 'phone', 'ferrari', 'burger', 'soda'].includes(n);
  if (town && n !== 'ferrari') K.push({p: [6.75, 0, 9.45], ry: Math.PI, col: '#2f4f6a'});
  if (town) K.push({p: [-6.75, 0, 9.45], ry: Math.PI, col: '#3f6a4a'}, {p: [20.25, 0, 9.45], ry: Math.PI, col: '#3f6a4a'}, {p: [-15.75, 0, 9.45], ry: Math.PI, col: '#c9a24a'});
  switch (n) {
    case 'hook': X.push('phone');
      you({...seq(lf, [[-30, 'present', 'surprised'], [W('hook', '850'), 'present', 'shock'], [W('hook', 'dólares'), 'bounce', 'grin']]), gaze: 'cam'});
      P.push(walker('woman', 24, 5.0, -0.035, lf, 3), walker('shopper2', 1, 5.6, 0.03, lf, 7));
      P.push({who: 'kid', p: [9.0, 0, 5.4], act: 'talk', expr: 'happy', bg: true, seed: 5}); break;
    case 'phone': if (lf < W('phone', 'final')) X.push('phone');
      you({...seq(lf, [[-30, 'present', 'happy'], [W('phone', 'você'), 'point', 'grin'], [W('phone', 'final'), 'think', 'smirk'], [W('phone', 'ninguém'), 'lookSide', 'surprised']]), gaze: 'cam', pointUp: true});
      P.push(walker('shopper', 20, 5.2, -0.03, lf, 9), walker('man', 3, 5.7, 0.034, lf, 11)); break;
    case 'ferrari':
      you({...seq(lf, [[0, 'cheer', 'grin'], [W('ferrari', 'ferrari'), 'point', 'happy'], [W('ferrari', 'levaria'), 'tired', 'tired'], [W('ferrari', 'pensa'), 'eureka', 'smug']]), gaze: [0, 1, 12]});
      P.push({who: 'kid', p: [2.0, 0, 6.2], ...seq(lf, [[0, 'bounce', 'surprised'], [40, 'cheer', 'happy']]), gaze: [0, 1, 12]}, {who: 'grandma', p: [0.4, 0, 7.1], act: 'idle', expr: 'shock', gaze: [0, 1, 12]}); break;
    case 'vault':
      you({...seq(lf, [[0, 'idle', 'surprised'], [W('vault', 'cofre'), 'cheer', 'grin'], [W('vault', 'toneladas'), 'proud', 'smug']]), gaze: [VX, 4, -18]});
      P.push({who: 'goldman', p: [VX + 1.6, 0, 0.4], ...seq(lf, [[0, 'present', 'proud'], [W('vault', 'lotaria'), 'present', 'smug']])}); break;
    case 'yacht':
      you({...seq(lf, [[0, 'present', 'proud'], [W('yacht', 'arranha'), 'point', 'happy'], [W('yacht', 'quase'), 'shrug', 'smug']]), gaze: lf < W('yacht', 'arranha') ? [YACHT.x, 4, YACHT.z] : 'cam', pointUp: true});
      break;
    case 'team':
      you({...seq(lf, [[0, 'cheer', 'grin'], [W('team', 'valioso'), 'proud', 'smug'], [W('team', '17'), 'bounce', 'grin']]), gaze: 'cam'});
      break;
    case 'league':
      you({...seq(lf, [[0, 'think', 'smirk'], [W('league', 'liga'), 'eureka', 'grin'], [W('league', 'outros'), 'present', 'proud']]), gaze: 'cam'});
      break;
    case 'burger':
      you({...seq(lf, [[0, 'present', 'happy'], [W('burger', 'hambúrguer'), 'point', 'grin'], [W('burger', '190'), 'proud', 'smug']]), gaze: 'cam', pointUp: true});
      P.push({who: 'kid', p: [DINER.x - 1.5, 0, DINER.z - 1.0], act: 'bounce', expr: 'happy', seed: 4}, walker('woman', DINER.x + 9, DINER.z - 0.7, -0.03, lf, 2), walker('youngwoman', DINER.x - 14, DINER.z - 0.6, 0.032, lf, 8)); break;
    case 'soda':
      you({...seq(lf, [[0, 'present', 'happy'], [W('soda', 'refrigerante'), 'cheer', 'grin'], [W('soda', '330'), 'proud', 'smug']]), gaze: 'cam'});
      C.push({p: [me[0] - 1.0, 0, me[2] + 0.2], ry: 0.25, fill: 1});
      P.push({who: 'shopper', p: [-1.2, 0, SODA.z + 1.0], act: 'idle', expr: 'shock', bg: true, seed: 6}); break;
    case 'planes':
      you({...seq(lf, [[0, 'present', 'proud'], [W('planes', 'troco'), 'wave', 'happy'], [W('planes', 'aviões'), 'cheer', 'grin']]), gaze: 'cam'});
      break;
    case 'zero': X.push('phone');
      you({...seq(lf, [[-30, 'present', 'worried'], [W('zero', '2'), 'present', 'surprised'], [W('zero', 'zerou'), 'cheer', 'grin']]), gaze: 'cam'});
      break;
    case 'reveal': X.push('phone');
      you({...seq(lf, [[-30, 'present', 'neutral'], [W('reveal', 'surpresa'), 'present', 'surprised']]), gaze: 'cam'});
      break;
    case 'bay':
      you({act: 'present', expr: 'surprised', lf: 30, gaze: 'cam'});
      break;
    case 'worth': X.push('phone');
      you({...seq(lf, [[-30, 'present', 'shock'], [W('worth', 'bilhões'), 'bounce', 'grin']]), gaze: 'cam'});
      break;
    case 'rich':
      you({...seq(lf, [[0, 'proud', 'smug'], [W('rich', 'continua'), 'wink', 'wink']]), gaze: 'cam'});
      break;
  }
  autoGaze(P, []);
  const t = f / 30;
  return {people: P, carts: C, extra: X, cars: K, meters: [], things: {}, clock: 2 + (3600 - clockAt(t)) / 3600, nStoryCars: K.length};
}
