// 07_liar staging: in this world everybody can only tell the truth - except me. The waiter, the date ("short, chubby,
// green thing on your tooth"), the boss; the bank (my first lie: "I have 800" - the system must be wrong); the neighbour's
// "talking" dog; my mother's last night (the lie about a beautiful place); the whole world at my door; the planet's most
// important man; the date marries the town hunk ... I tell her the truth: "I love you." "Me too. Now take that thing off your tooth."
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {SHOT_REAL as R} from './timeline';
import {BX, HX, DOOR, OFX, HOX, PX, CAFE_T, DATE_T, TELLER, NEIGH, WT} from './places';
export {TOTAL, shotAt};
export type Fx = {props: string[]; dog: V3 | null};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: Fx};
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ramp = (t: number, a: number, b: number) => cl((t - a) / (b - a));
const at = (n: string, t: number) => Math.round((t - R[n]) * 30);
type W = PersonP['who'];
/** where each shot plays */
export const BANK = ['bank', 'lie', 'teller'];
export const OFFICE = ['fired'];
export const HOSP = ['mom', 'hand', 'peace', 'nurses'];
export const HOUSE = ['dog', 'crowd', 'qa'];
export const PARTY = ['place', 'party', 'couldlie', 'walkup', 'confess', 'answer', 'final'];
export const INSIDE = [...BANK, ...OFFICE, ...HOSP];
/** the bed: mother lying along x, feet at +x */
export const BED: V3 = [HOX - 0.25, 0.5, -1.55];
/** the party: the flower arch at PX, z -4 */
const ANNA_P: V3 = [PX - 0.55, 0, -3.3], HUNK_P: V3 = [PX + 0.6, 0, -3.4];
const walker = (who: W, x0: number, z: number, v: number, t: number, t0: number, seed: number): PersonP => ({who, p: [x0 + v * (t - t0), 0, z], act: 'walk', expr: 'neutral', bg: true, seed, dir: v > 0 ? 1 : -1} as PersonP);
/** the crowd at my door (House front, DOOR at z 3.05) */
const DOORCROWD: [W, number, number][] = [['rancher', -0.4, 5.0], ['shopper2', 0.5, 5.05], ['woman', -3.0, 6.3], ['man', 0.2, 6.6], ['kid', 2.8, 6.2], ['youngman', -1.0, 7.6], ['grandma', 1.8, 7.5],
  ['preacher', -3.6, 8.2], ['shopper', 3.6, 8.0], ['magee', 0.0, 8.8], ['goldman', -2.2, 9.2], ['youngwoman', 2.4, 9.3]];
export function stage(f: number): Stage {
  const s = shotAt(f), n = s.name, t = f / 30, P: PersonP[] = [];
  const fx: Fx = {props: [], dog: null};
  const add = (o: PersonP) => { P.push(o); return o; };
  const liar = (p: V3, o: Partial<PersonP>) => add({who: 'liar', p, act: 'idle', expr: 'neutral', ...o} as PersonP);
  switch (n) {
    // ---------------- the honest world ----------------
    case 'hook':
      add({who: 'woman', p: [-1.3, 0, 6.3], ...seq(at(n, t), [[-30, 'talk', 'neutral'], [at(n, 1.3), 'point', 'neutral']]), gaze: [0.1, 1.4, 6.6]});
      add({who: 'man', p: [0.1, 0, 6.6], act: 'slump', expr: 'sad', gaze: [-1.3, 1.4, 6.3]});
      add({who: 'kid', p: [2.2, 0, 6.0], act: 'point', expr: 'neutral', gaze: [3.4, 1.2, 6.4]});
      add({who: 'grandma', p: [3.4, 0, 6.4], act: 'cross', expr: 'angry', gaze: [2.2, 1, 6.0]});
      add(walker('shopper2', -7, 7.4, 0.9, t, 0, 3)); add(walker('youngman', 7, 7.6, -0.8, t, 0, 4)); break;
    case 'menos':
      liar([5.2, 0, 6.6], {...seq(at(n, t), [[-30, 'idle', 'smirk'], [at(n, 2.9), 'wink', 'wink']]), gaze: 'cam'});
      add(walker('woman', 2, 7.4, 0.7, t, R.menos, 5)); break;
    case 'cafe':
      liar([CAFE_T[0] - 0.62, 0.02, CAFE_T[2] + 0.05], {sit: true, ...seq(at(n, t), [[-30, 'idle', 'happy'], [at(n, WT.frio), 'idle', 'neutral'], [at(n, WT.cara), 'slump', 'shock']]), gaze: [CAFE_T[0] + 0.9, 1.5, CAFE_T[2] - 0.3]});
      add({who: 'goldman', p: [CAFE_T[0] + 0.85, 0, CAFE_T[2] - 0.35], ...seq(at(n, t), [[-30, 'present', 'neutral'], [at(n, WT.frio - 0.1), 'talk', 'neutral'], [at(n, 6.0), 'point', 'smug']]), gaze: [CAFE_T[0] - 0.6, 1.0, CAFE_T[2]]});
      fx.props.push(`table:${CAFE_T[0]},${CAFE_T[2]}`, `chair:${CAFE_T[0] - 0.62},${CAFE_T[2] - 0.2}`);
      add(walker('shopper', 26, 7.6, 0.8, t, R.cafe, 6)); break;
    case 'date':
      add({who: 'anna', p: [DATE_T[0] - 0.7, 0.02, DATE_T[2] + 0.05], sit: true, ...seq(at(n, t), [[-30, 'idle', 'neutral'], [at(n, 8.8), 'talk', 'neutral'], [at(n, WT.baixinho), 'point', 'neutral'], [at(n, WT.gordinho + 0.3), 'talk', 'neutral']]), gaze: [DATE_T[0] + 0.7, 1.0, DATE_T[2]]});
      liar([DATE_T[0] + 0.7, 0.02, DATE_T[2] + 0.05], {sit: true, ...seq(at(n, t), [[-30, 'idle', 'happy'], [at(n, WT.baixinho), 'idle', 'surprised'], [at(n, WT.gordinho), 'slump', 'worried']]), gaze: [DATE_T[0] - 0.7, 1.0, DATE_T[2]]});
      fx.props.push(`table:${DATE_T[0]},${DATE_T[2]}`, `chair:${DATE_T[0] - 0.7},${DATE_T[2] - 0.2}`, `chair:${DATE_T[0] + 0.7},${DATE_T[2] - 0.2}`); break;
    case 'tooth':
      liar([DATE_T[0] + 0.7, 0.02, DATE_T[2] + 0.05], {sit: true, ...seq(at(n, t), [[-30, 'idle', 'grin'], [at(n, 12.3), 'slump', 'sad']]), gaze: 'cam'});
      fx.props.push('tooth', `chair:${DATE_T[0] + 0.7},${DATE_T[2] - 0.2}`); break;
    case 'fired':
      add({who: 'magee', p: [OFX - 0.2, 0, -2.45], ...seq(at(n, t), [[-30, 'cross', 'angry'], [at(n, WT.demitido - 0.1), 'point', 'angry'], [at(n, 14.6), 'talk', 'smug']]), gaze: [OFX + 0.5, 1.2, 0.2]});
      liar([OFX + 1.3, 0, -0.6], {...seq(at(n, t), [[-30, 'idle', 'worried'], [at(n, WT.demitido), 'idle', 'sad'], [at(n, WT.sopa), 'tired', 'shock']]), gaze: [OFX - 0.2, 1.4, -2.4]});
      fx.props.push('box'); break;
    // ---------------- the bank: the first lie ----------------
    case 'bank': { const u = ramp(t, R.bank, R.bank + 1.9);
      liar([BX - 3.2 + (TELLER[0] - BX + 3.2) * u, 0, TELLER[2] + 0.4 * (1 - u)], {...seq(at(n, t), [[-30, 'walk', 'neutral'], [at(n, R.bank + 1.95), 'think', 'worried']]), gaze: u < 1 ? undefined : [TELLER[0], 1.6, TELLER[2] - 1.7]});
      add({who: 'youngwoman', p: [TELLER[0] + 0.75, 0.55, TELLER[2] - 1.75], act: 'idle', expr: 'neutral', gaze: [TELLER[0], 1.2, TELLER[2]]});
      add({who: 'cop', p: [BX + 5.0, 0, -3.2], act: 'idle', expr: 'neutral', bg: true, seed: 12, gaze: [BX, 0, 0]});
      add({who: 'grandma', p: [BX - 2.6, 0.02, 0.9], sit: true, act: 'idle', expr: 'neutral', bg: true, seed: 13});
      fx.props.push(`monitor:${TELLER[0] - 0.55},${TELLER[2] - 1.0}`); break; }
    case 'lie':
      liar(TELLER, {...seq(at(n, t), [[-30, 'idle', 'worried'], [at(n, WT.saiu - 0.05), 'cheer', 'shock'], [at(n, 20.0), 'talk', 'fake']]), gaze: [TELLER[0], 1.6, TELLER[2] - 1.7]}); break;
    case 'teller':
      add({who: 'youngwoman', p: [TELLER[0] + 0.75, 0.55, TELLER[2] - 1.75], ...seq(at(n, t), [[-30, 'idle', 'neutral'], [at(n, WT.errou - 0.1), 'shrug', 'surprised'], [at(n, WT.deu - 0.1), 'present', 'happy']]),
        gaze: t < WT.errou - 0.1 ? [TELLER[0] + 0.1, 1.3, TELLER[2] - 1.0] : [TELLER[0], 1.4, TELLER[2]]});
      liar(TELLER, {...seq(at(n, t), [[-30, 'idle', 'fake'], [at(n, WT.errou), 'idle', 'surprised'], [at(n, WT.deu + 0.05), 'present', 'grin']]), gaze: [TELLER[0], 1.6, TELLER[2] - 1.7]});
      fx.props.push(`monitor:${TELLER[0] + 0.1},${TELLER[2] - 1.0}`); if (t > WT.deu + 0.05) fx.props.push('cash'); break;
    case 'nobody': { const x = -3.6 + 1.0 * (t - R.nobody);
      liar([x, 0, 6.6], {act: 'walk', expr: 'smug', dir: 1, gaze: 'cam'}); fx.props.push('cash');
      add({who: 'preacher', p: [2.6, 0, 6.0], act: 'wave', expr: 'happy', bg: true, seed: 7, gaze: [x, 1.4, 6.6]}); add(walker('woman', 6, 7.4, -0.8, t, R.nobody, 8)); add(walker('kid', -9, 7.6, 1.2, t, R.nobody, 9)); break; }
    case 'dog': {
      const later = t > WT.tres - 0.3, D: V3 = [NEIGH[0] + 0.9, 0, NEIGH[2] - 0.2]; fx.dog = D;
      add({who: 'rancher', p: [NEIGH[0] - 0.4, 0.02, NEIGH[2] + 0.1], sit: later, ...seq(at(n, t), later ? [[-30, 'tired', 'tired']] : [[-30, 'idle', 'surprised'], [at(n, WT.falar), 'cheer', 'surprised']]), sweat: later, gaze: [D[0], 0.4, D[2]]});
      if (!later) liar([NEIGH[0] + 1.9, 0, NEIGH[2] + 0.4], {...seq(at(n, t), [[-30, 'talk', 'smirk'], [at(n, 27.4), 'point', 'smirk']]), gaze: [NEIGH[0] - 0.4, 1.3, NEIGH[2]]}); break; }
    // ---------------- mother ----------------
    case 'mom': case 'hand': case 'peace': {
      const sleep = n === 'peace' && t > WT.sorriu + 0.7;
      add({who: 'grandma', p: BED, sit: true, act: 'idle', expr: n === 'mom' ? 'worried' : n === 'hand' ? 'sad' : sleep ? 'closed' : 'happy', gaze: 'cam'});
      liar([HOX + 1.55, 0.02, -1.0], {sit: true, ...seq(at(n, t), n === 'hand' ? [[-30, 'push', 'sad'], [at(n, WT.inventei), 'talk', 'sad']] : [[-30, 'idle', 'sad']]), gaze: [BED[0], 1.2, BED[2]]});
      fx.props.push(`chair:${HOX + 1.55},-1.2`, 'blanket'); break; }
    case 'nurses':
      add({who: 'grandma', p: BED, sit: true, act: 'idle', expr: 'closed', bg: true, seed: 2});
      liar([HOX + 1.55, 0.02, -1.0], {sit: true, act: 'idle', expr: 'sad', gaze: [BED[0], 1.2, BED[2]]});
      add({who: 'nurse', p: [HOX + 2.5, 0, 0.9], act: 'idle', expr: 'surprised', seed: 21, gaze: [HOX + 0.5, 1.2, -0.6]});
      add({who: 'nurse', p: [HOX + 3.2, 0, 1.7], act: 'cross', expr: 'sad', seed: 22, gaze: [HOX + 0.5, 1.2, -0.6]});
      fx.props.push(`chair:${HOX + 1.55},-1.2`, 'blanket'); break;
    case 'place': {   // the lie: a beautiful place, no pain, everybody you love (dreamy lawn)
      add({who: 'grandma', p: [PX, 0, -1.0], ...seq(at(n, t), [[-30, 'idle', 'happy'], [at(n, WT.dor), 'cheer', 'happy']]), gaze: 'cam'});
      if (t > 38.1) { add({who: 'man', p: [PX - 1.6, 0, -1.8], act: 'wave', expr: 'happy', seed: 31, gaze: 'cam'}); add({who: 'woman', p: [PX + 1.5, 0, -1.9], act: 'wave', expr: 'happy', seed: 32, gaze: 'cam'});
        add({who: 'kid', p: [PX + 0.9, 0, -0.4], act: 'bounce', expr: 'grin', seed: 33, gaze: 'cam'}); add({who: 'rancher', p: [PX - 2.6, 0, -2.6], act: 'cheer', expr: 'happy', seed: 34, gaze: 'cam'}); }
      break; }
    // ---------------- famous ----------------
    case 'crowd':
      liar([DOOR[0], 0, DOOR[2] + 0.45], {...seq(at(n, t), [[-30, 'idle', 'surprised'], [at(n, 44.4), 'idle', 'shock']]), gaze: [DOOR[0], 1.4, DOOR[2] + 6]});
      DOORCROWD.forEach(([who, x, z], i) => add({who, p: [HX + x, 0, z], act: i % 3 === 0 ? 'point' : i % 3 === 1 ? 'idle' : 'bounce', expr: i % 2 ? 'surprised' : 'happy', bg: i > 3, seed: 40 + i, gaze: [DOOR[0], 1.4, DOOR[2]]} as PersonP)); break;
    case 'qa': {   // he stepped out into the crowd on the sidewalk: the questions
      liar([HX + 0.1, 0, 6.0], {...seq(at(n, t), [[-30, 'idle', 'neutral'], [at(n, WT.tem - 0.05), 'present', 'happy'], [at(n, WT.sogra), 'idle', 'neutral'], [at(n, WT.depende - 0.1), 'shrug', 'smirk']]), gaze: t < 46.8 ? [HX - 0.9, 1.5, 6.6] : [HX + 1.1, 1.5, 6.7]});
      add({who: 'rancher', p: [HX - 0.95, 0, 6.65], act: t < WT.tem ? 'talk' : 'cheer', expr: t < WT.tem ? 'neutral' : 'grin', gaze: [HX + 0.1, 1.4, 6.0]});
      add({who: 'shopper2', p: [HX + 1.15, 0, 6.75], act: t > 46.75 && t < 48.0 ? 'talk' : 'idle', expr: t < WT.depende ? 'neutral' : 'shock', gaze: [HX + 0.1, 1.4, 6.0]});
      ([['woman', -2.4, 5.7], ['man', 2.5, 5.8], ['kid', -1.6, 5.5], ['youngman', 1.7, 5.5], ['grandma', -3.4, 6.4], ['preacher', 3.5, 6.5], ['shopper', -4.2, 5.6], ['magee', 4.3, 5.7]] as [W, number, number][])
        .forEach(([who, x, z], i) => add({who, p: [HX + x, 0, z], act: i % 2 ? 'idle' : 'bounce', expr: 'happy', bg: true, seed: 50 + i, gaze: [HX + 0.1, 1.4, 6.0]} as PersonP)); break; }
    case 'famous':
      liar([-0.15, 0.45, 5.15], {...seq(at(n, t), [[-30, 'talk', 'proud'], [at(n, 49.5), 'cheer', 'grin'], [at(n, 50.3), 'proud', 'proud']]), gaze: 'cam'});
      fx.props.push('stage:0,5.2', 'podium:0.62,5.45');
      ([['woman', -1.9, 5.6], ['man', 1.9, 5.7], ['kid', -2.8, 6.1], ['youngwoman', 2.9, 6.2], ['shopper', -3.7, 5.5], ['rancher', 3.8, 5.6], ['cop', -4.6, 6.4], ['shopper2', 4.7, 6.5]] as [W, number, number][])
        .forEach(([who, x, z], i) => add({who, p: [x, 0, z], act: i % 2 ? 'cheer' : 'bounce', expr: 'grin', bg: i > 1, seed: 60 + i, gaze: [0, 1.6, 5.1]} as PersonP)); break;
    // ---------------- the party ----------------
    case 'party':
      add({who: 'anna', p: ANNA_P, act: 'idle', expr: 'happy', gaze: [HUNK_P[0], 1.6, HUNK_P[2]]});
      add({who: 'hunk', p: HUNK_P, ...seq(at(n, t), [[-30, 'idle', 'smug'], [at(n, WT.bonitao - 0.1), 'flex', 'smug']]), gaze: 'cam'});
      partyGuests(P, t); break;
    case 'couldlie':
      liar([PX + 1.7, 0, 1.0], {...seq(at(n, t), [[-30, 'think', 'smirk'], [at(n, WT.acreditar - 0.4), 'idle', 'worried']]), gaze: [PX, 1.5, -3.3]});
      partyGuests(P, t); break;
    case 'walkup': { const u = ramp(t, R.walkup, R.confess - 0.1);
      liar([PX + 3.6 - 2.4 * u, 0, -1.2 - 1.3 * u], {act: 'walk', expr: 'neutral', dir: -1, gaze: [ANNA_P[0], 1.5, ANNA_P[2]]});
      add({who: 'anna', p: ANNA_P, act: 'idle', expr: 'surprised', gaze: [PX + 2, 1.2, -2]}); add({who: 'hunk', p: HUNK_P, act: 'cross', expr: 'smug', gaze: [PX + 2, 1.2, -2]});
      partyGuests(P, t); break; }
    case 'confess': case 'answer': case 'final': {
      const L: V3 = [PX + 1.15, 0, -2.7];
      liar(L, {...seq(at(n, t), n === 'confess' ? [[-30, 'talk', 'sad'], [at(n, WT.gordinho2), 'talk', 'worried'], [at(n, 59.3), 'present', 'happy']]
        : n === 'answer' ? [[-30, 'idle', 'surprised'], [at(n, WT.tambem), 'idle', 'grin'], [at(n, WT.tira + 0.2), 'idle', 'grin']] : [[-30, 'idle', 'happy'], [at(n, 64.8), 'proud', 'proud']]), gaze: [ANNA_P[0], 1.5, ANNA_P[2]]});
      add({who: 'anna', p: ANNA_P, ...seq(at(n, t), n === 'confess' ? [[-30, 'idle', 'surprised'], [at(n, WT.amo), 'idle', 'happy']]
        : n === 'answer' ? [[-30, 'idle', 'happy'], [at(n, WT.tambem), 'talk', 'happy'], [at(n, WT.tira - 0.05), 'point', 'smirk']] : [[-30, 'idle', 'happy']]), gaze: [L[0], 1.3, L[2]]});
      add({who: 'hunk', p: [HUNK_P[0] + 1.6, 0, HUNK_P[2] - 0.6], act: n === 'final' ? 'slump' : 'cross', expr: n === 'final' ? 'shock' : 'angry', gaze: [L[0], 1.3, L[2]]});
      if (n !== 'final') fx.props.push('tooth');
      partyGuests(P, t); break; }
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: t < R.fired ? 9.3 : t < R.party ? 15.2 : 17.6, nStoryCars: 0, fx};
}
function partyGuests(P: PersonP[], t: number) {
  ([['goldman', -4.6, 1.3], ['woman', -2.6, -1.2], ['man', -5.8, 4.4], ['youngwoman', 5.6, 4.9], ['grandma', -3.2, 4.8], ['magee', 4.4, -0.3]] as [W, number, number][])
    .forEach(([who, x, z], i) => P.push({who, p: [PX + x, 0, z], act: i % 3 === 0 ? 'talk' : 'idle', expr: 'happy', bg: true, seed: 80 + i, gaze: [PX, 1.5, -3.3]} as PersonP));
  void t;
}
