// 05_shadow light: a low morning sun with long shadows in the town; the sun climbs to noon (shadows hide under the feet);
// the bank is a lamp-lit interior (the chandelier); the flashback of his plan is desaturated.
import type {Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';
import {CHAND, CASE} from './places';
const INSIDE = ['diamond', 'clock59', 'enter', 'waiting', 'look', 'floor', 'noon', 'reach2', 'cuffs', 'ceiling', 'chandelier', 'twelve', 'arrest', 'line', 'teto'];
export const TOD: [number, Tod][] = [[0, 'day'], [R.diamond, 'workshop'], [R.train, 'day'], [R.clock59, 'workshop'], [R.plan, 'day'], [R.ceiling, 'workshop']];
export const INTERIOR = {shots: INSIDE, centre: [CHAND.x, CHAND.z] as [number, number], pool: [CASE[0], 0, CASE[2] + 0.6] as [number, number, number],
  lamp: [CHAND.x, CHAND.y + 1.2, CHAND.z + 0.5] as [number, number, number], lampPt: [CHAND.x, CHAND.y - 0.3, CHAND.z] as [number, number, number],
  cool: [CHAND.x - 6, 3.5, -2] as [number, number, number], warm: [CHAND.x, CHAND.y - 0.2, CHAND.z + 1] as [number, number, number]};
export const MOOD = (_f: number) => 0;
export const DOF = 0;
export const CAPTIONS = false;
const START = Object.entries(R).sort((a, b) => a[1] - b[1]);
export const shotOf = (f: number) => { let n = START[0][0]; for (const [k, s] of START) if (f / 30 >= s - 1e-6) n = k; return n; };
export const FOG_K = (f: number) => (INSIDE.includes(shotOf(f)) ? 4 : 1.6);
const MORNING: [number, number, number] = [-9, 6.5, 3], NOON: [number, number, number] = [-0.15, 12, 0.12];
const NOONISH = ['under', 'second', 'train', 'watch', 'doubt', 'plan'];
/** sun offset (sun position relative to the subject) per frame: drives the world sun AND the characters' planar shadows */
export const SUN = (f: number): [number, number, number] => {
  const n = shotOf(f), t = f / 30;
  if (n === 'sunUp') { const u = Math.min(1, Math.max(0, (t - R.sunUp - 0.2) / (R.under - R.sunUp - 0.4))), e = u * u * (3 - 2 * u); return [MORNING[0] + (NOON[0] - MORNING[0]) * e, MORNING[1] + (NOON[1] - MORNING[1]) * e, MORNING[2] + (NOON[2] - MORNING[2]) * e]; }
  if (NOONISH.includes(n)) return NOON;
  if (n === 'gap') return [-5, 9, 2];
  if (n === 'bankExt') return [-3, 9, 3];
  return MORNING;
};
export const FILTER = (f: number): {filter?: string; transform?: string} => (shotOf(f) === 'plan' ? {filter: 'saturate(0.35) sepia(0.25) contrast(1.05)'} : {});
