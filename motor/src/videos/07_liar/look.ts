// 07_liar light: day in town, golden for the first date and the party; the office, the bank and the hospital are lamp-lit
// interiors (one INTERIOR record whose values follow the current room); the hospital is at night (MOOD); the neighbour's
// three days are a fast day/night flicker; the "beautiful place" is a warm dream.
import {LOOK_LIGHT, todAt, type Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';
import {BX, OFX, HOX, WT} from './places';
import {BANK, OFFICE, HOSP, INSIDE} from './stage';
type V3 = [number, number, number];
export const TOD: [number, Tod][] = [[0, 'day'], [R.date, 'golden'], [R.fired, 'workshop'], [R.nobody, 'day'], [R.mom, 'workshop'], [R.place, 'golden'], [R.peace, 'workshop'],
  [R.crowd, 'day'], [R.party, 'golden']];
const START = Object.entries(R).sort((a, b) => a[1] - b[1]);
export const shotOf = (f: number) => { let n = START[0][0]; for (const [k, s] of START) if (f / 30 >= s - 1e-6) n = k; return n; };
let cur = 'hook';
type Room = {centre: [number, number]; pool: V3; lamp: V3; lampPt: V3; cool: V3; warm: V3};
const ROOMS: Record<'bank' | 'office' | 'hosp', Room> = {
  bank: {centre: [BX, -4.5], pool: [BX + 2, 0, -6.0], lamp: [BX + 2, 3.6, -7.9], lampPt: [BX + 2, 2.6, -7.0], cool: [BX - 6, 3.5, -2], warm: [BX + 2, 2.2, -6]},
  office: {centre: [OFX, -0.8], pool: [OFX + 0.2, 0, -0.8], lamp: [OFX + 0.3, 2.9, 0.6], lampPt: [OFX, 2.4, -1.2], cool: [OFX + 1.6, 1.9, -3.4], warm: [OFX - 0.5, 2.2, 0.8]},
  hosp: {centre: [HOX, -1.2], pool: [HOX - 0.1, 0, -1.3], lamp: [HOX - 0.9, 2.6, -0.4], lampPt: [HOX - 1.2, 1.9, -1.0], cool: [HOX + 1.8, 2.0, -3.0], warm: [HOX - 1.2, 1.9, -1.0]},
};
const room = (): Room => ROOMS[BANK.includes(cur) ? 'bank' : OFFICE.includes(cur) ? 'office' : 'hosp'];
export const INTERIOR = {shots: INSIDE, get centre() { return room().centre; }, get pool() { return room().pool; }, get lamp() { return room().lamp; },
  get lampPt() { return room().lampPt; }, get cool() { return room().cool; }, get warm() { return room().warm; }};
/** MOOD (0 day .. 1 night): also records the current shot for INTERIOR (Lights reads moodAt(f) first) */
export const MOOD = (f: number) => {
  cur = shotOf(f); const t = f / 30;
  if (HOSP.includes(cur)) return 0.42;
  if (cur === 'dog' && t > WT.tres - 0.3 && t < WT.bomdia - 0.1) { const u = (t - (WT.tres - 0.3)) / (WT.bomdia - 0.1 - (WT.tres - 0.3)); return 0.55 * Math.pow(Math.sin(u * Math.PI * 3), 2); }
  return 0;
};
/** sun offset per frame: the default sun outdoors; indoors it comes from high above the back wall (shadows fall to the floor) */
export const SUN = (f: number): [number, number, number] => { if (INSIDE.includes(shotOf(f))) return [1.5, 12, -4]; const s = LOOK_LIGHT[todAt(f)].sunOff as unknown as [number, number, number]; return [s[0], s[1], s[2]]; };
export const DOF = 0;
export const CAPTIONS = false;
export const FOG_K = (f: number) => (INSIDE.includes(shotOf(f)) ? 4 : 1.6);
export const FILTER = (f: number): {filter?: string; transform?: string} => (shotOf(f) === 'place' ? {filter: 'saturate(1.25) brightness(1.07) sepia(0.12)'} : {});
