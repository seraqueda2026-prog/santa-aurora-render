// Who stands where, shot by shot (positions come resolved from projeto/plan.py). Lips follow the word timings of the speaker.
// Hand holding: when Davi and Lívia are close and the shot does not say otherwise, both inner arms reach the same point.
import {TOTAL, shotAt} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import type {PersonP, ActName} from '../../engine/chars/rig';
import type {Who} from '../../engine/chars/charparts';
import type {PropK} from '../../engine/look/handprops';
import {SHOTS, type Shot} from './shots';
import {OX} from './layout';
import {WORDS, SPEAKER} from './timeline';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: any[]; cars: any[]; meters: any[]; things: any; extra: string[]; set: string; shot: string; lf: number; len: number; clasp: [number, number, number] | null};

const BYID: Record<string, Shot> = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
const INDEX: Record<string, number> = Object.fromEntries(SHOTS.map((s, i) => [s.id, i]));
export const ROLE = (who: string) => who === 'nado' || who === 'nadok' ? 'DAVI' : who === 'lia' || who === 'liak' ? 'LÍVIA' : who === 'senhora' ? 'SENHORA' : who === 'maef' ? 'MAE' : '';
/** speaker of the word being said at time t ('' in the pauses) */
const speaking = (t: number) => { let lo = 0, hi = WORDS.length - 1, i = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (WORDS[m][1] <= t) { i = m; lo = m + 1; } else hi = m - 1; }
  return i >= 0 && t < WORDS[i][2] + 0.06 ? SPEAKER[i] : ''; };

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, shot = BYID[s.name], ox = OX(shot.set), P: PersonP[] = [], who = speaking(f / 30);
  const prevShot = SHOTS[INDEX[s.name] - 1], sameTake = prevShot && prevShot.take === shot.take;
  // fx.hide: object close-ups leave the cast out of the frame (no half heads at the edges)
  for (const id in shot.fx.hide ? {} : shot.people) {
    const o = shot.people[id];
    // movement: d = fraction of the shot; 'after' = movement starts at that fraction
    const u = o.to ? Math.max(0, Math.min(1, (lf - (o.after ?? 0) * s.len) / Math.max(1, (o.d ?? 1) * s.len))) : 0, e = u * u * (3 - 2 * u);
    const at = (k: number) => (o.to ? o.p[k] + (o.to[k] - o.p[k]) * e : o.p[k]), x = at(0), y = at(1), z = at(2);
    const talk = who !== '' && ROLE(id) === who;
    const act = (o.a ?? (o.ground ? 'idle' : 'float')) as ActName;
    const prev = sameTake && prevShot.people[id] ? (prevShot.people[id].a ?? (prevShot.people[id].ground ? 'idle' : 'float')) as ActName : act;
    P.push({who: id as Who, p: [ox + x, y, z], floor: o.ground ? undefined : y, act: act === 'idle' && talk ? 'talk' : act, expr: o.e as PersonP['expr'], lf, talk, prop: o.pr as PropK | undefined,
      view: o.view as PersonP['view'], dir: o.dir as any, roll: o.roll, pearls: o.pearls, glow: o.glow, blue: o.blue,
      gaze: o.gaze === 'cam' ? 'cam' : o.gaze ? [ox + o.gaze[0], o.gaze[1], o.gaze[2]] : undefined,
      seed: id.length * 1.37 + (id.charCodeAt(1) % 7),
      ...(prev !== act && lf < 8 ? {from: {act: prev}, k: lf / 8} : {})});
  }
  // hands
  let clasp: [number, number, number] | null = null;
  const d = P.find((p) => p.who === 'nado' || p.who === 'nadok'), l = P.find((p) => p.who === 'lia' || p.who === 'liak');
  if (d && l && !shot.fx.nolink) {
    const dist = Math.hypot(d.p[0] - l.p[0], d.p[2] - l.p[2]);
    if (dist < 0.98) {
      const small = d.who === 'nadok', h = small ? 0.38 : 0.56;
      clasp = [(d.p[0] + l.p[0]) / 2, (d.p[1] + l.p[1]) / 2 + h, (d.p[2] + l.p[2]) / 2 + 0.06];
      const k = shot.fx.linkin ? Math.min(1, Math.max(0, (lf / s.len - 0.35) / 0.3)) : 1;
      d.link = {p: clasp, k}; l.link = {p: clasp, k};
      if (k < 0.95) clasp = null;
    }
  }
  autoGaze(P, []);
  // fx.solo: a clean single. The others stay out of the picture (the arm still reaches for the hand just off frame)
  const seen = shot.fx.solo ? P.filter((p) => String(shot.fx.solo).split(',').includes(p.who)) : P;
  if (shot.fx.solo) clasp = null;
  return {people: seen, carts: [], cars: [], meters: [], things: {}, extra: [], set: shot.set, shot: shot.id, lf, len: s.len, clasp};
}
export const SHOT_OF = BYID;
