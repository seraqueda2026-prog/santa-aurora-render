// Who stands where, shot by shot (positions come resolved from projeto/plan.py). Lips follow the word timings of the speaker.
import {TOTAL, shotAt} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, type ActName} from '../../engine/chars/rig';
import type {Who} from '../../engine/chars/charparts';
import type {PropK} from '../../engine/look/handprops';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {SHOTS, type Shot} from './shots';
import {OX} from './layout';
import {WORDS, SPEAKER} from './timeline';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; set: string; shot: string; lf: number; len: number};

const BYID: Record<string, Shot> = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
const INDEX: Record<string, number> = Object.fromEntries(SHOTS.map((s, i) => [s.id, i]));
export const ROLE = (who: string) => who.startsWith('davi') ? 'DAVI' : who.startsWith('livia') ? 'LÍVIA' : who.startsWith('caio') ? 'CAIO' : who === 'func' ? 'FUNCIONÁRIO' : who === 'comprador' ? 'COMPRADOR' : who === 'policial' ? 'POLICIAL' : '';
/** speaker of the word being said at time t ('' in the pauses) */
const speaking = (t: number) => { let lo = 0, hi = WORDS.length - 1, i = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (WORDS[m][1] <= t) { i = m; lo = m + 1; } else hi = m - 1; }
  return i >= 0 && t < WORDS[i][2] + 0.06 ? SPEAKER[i] : ''; };

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, shot = BYID[s.name], ox = OX(shot.set), P: PersonP[] = [], who = speaking(f / 30);
  const prevShot = SHOTS[INDEX[s.name] - 1], sameTake = prevShot && prevShot.take === shot.take;
  for (const id in shot.people) {
    const o = shot.people[id], u = o.to ? Math.min(1, lf / Math.max(1, (o.d ?? 1) * s.len)) : 0;
    const at = (k: number) => (o.to ? o.p[k] + (o.to[k] - o.p[k]) * u : o.p[k]), x = at(0), y = at(1), z = at(2);
    const talk = who !== '' && ROLE(id) === who;
    let act = (o.a ?? (o.pr ? 'hold' : 'idle')) as ActName;
    if (act === 'walk' && o.to && u >= 1) act = 'idle';
    const prev = sameTake ? (prevShot.people[id]?.a ?? (prevShot.people[id]?.pr ? 'hold' : 'idle')) as ActName : act;
    const moving = !!o.to && u < 1;
    P.push({who: id as Who, p: [ox + x, y, z], floor: y, act: act === 'idle' && talk ? 'talk' : act, expr: o.e as PersonP['expr'], lf, talk, prop: o.pr as PropK | undefined, sit: o.sit, kneel: o.kneel,
      view: moving && o.view === undefined ? undefined : (o.view as PersonP['view']), gaze: o.gaze === 'cam' ? 'cam' : o.gaze ? [ox + o.gaze[0], o.gaze[1], o.gaze[2]] : undefined, taps: o.taps,
      ...(prev !== act && lf < 6 ? {from: {act: prev}, k: lf / 6} : {})});
  }
  const start = Math.round(BYID[shot.take].start * 30);
  shot.bg.forEach(([w, x, z, v]: [Who, number, number, number], i: number) => {
    const xx = v ? x + v * (f - start) / 30 : x;
    P.push({who: w, p: [ox + xx, 0, z], act: v ? 'walk' : 'idle', expr: (['happy', 'neutral', 'neutral', 'smug'] as const)[i % 4], bg: true, seed: i * 1.7 + 0.3, ...(!v && shot.fx.day === undefined && /rage|cheer/.test(JSON.stringify(shot.people)) ? {expr: 'surprised' as const} : {})});
  });
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 15.4, nStoryCars: 0, set: shot.set, shot: shot.id, lf, len: s.len};
}
export const SHOT_OF = BYID;
