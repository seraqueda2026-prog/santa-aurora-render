// 03_backpack light story: sunny town + city gate (day), the courthouse is a lamp-lit interior (workshop rig, warm chandeliers).
import type {Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';
import {CX, CELL} from './places';
const COURT = ['doors', 'judge', 'explode', 'smile', 'declare', 'glitch', 'flip', 'inflate', 'zero', 'free', 'cell'];
export const TOD: [number, Tod][] = [[0, 'day'], [R.doors, 'workshop'], [R.explode, 'workshop'], [R.cell, 'workshop'], [R.smile, 'workshop']];
export const INTERIOR = {shots: COURT, centre: [CX + 8, -2] as [number, number], pool: [CX, 0, -4.6] as [number, number, number],
  lamp: [CX + 0.5, 6.4, -2.6] as [number, number, number], lampPt: [CX, 5.6, -4.0] as [number, number, number], cool: [CX - 6.5, 3.4, -1] as [number, number, number], warm: [CX, 4.5, -3] as [number, number, number]};
void CELL;
/** night mood 0..1 (0 = none) */
export const MOOD = (_f: number) => 0;
/** no lens blur at all (user rule) */
export const DOF = 0;
/** no captions in this channel (user rule) */
export const CAPTIONS = false;
/** fog distance scale: the court interior needs no fog; the gate looks over open country */
const START = Object.entries(R).sort((a, b) => a[1] - b[1]);
const shotOf = (f: number) => { let n = START[0][0]; for (const [k, s] of START) if (f / 30 >= s - 1e-6) n = k; return n; };
export const FOG_K = (f: number) => { const n = shotOf(f); return COURT.includes(n) ? 3.0 : n === 'gates' ? 2.6 : 1.2; };
/** memories / imagined outcomes are desaturated; the short circuit jitters the frame */
const FLASH = ['lieKid', 'lieTeen', 'lieAdult', 'explode', 'cell'];
const hz = (f: number) => { const x = Math.sin(f * 12.9898) * 43758.5453; return x - Math.floor(x); };
export const FILTER = (f: number): {filter?: string; transform?: string} => {
  const n = shotOf(f), t = f / 30;
  if (FLASH.includes(n)) return {filter: 'saturate(0.32) sepia(0.18) contrast(1.06) brightness(1.02)'};
  const g = n === 'glitch' ? Math.min(1, Math.max(0, (t - (R.glitch + 0.25)) / 0.8)) : n === 'inflate' || n === 'flip' ? 0.7 : 0;
  if (g > 0 && hz(f) < 0.34 * g) { const dx = (hz(f + 7) - 0.5) * 36 * g; return {filter: `hue-rotate(${Math.round((hz(f + 3) - 0.5) * 120)}deg) contrast(1.25) saturate(1.4)`, transform: `translateX(${dx.toFixed(1)}px)`}; }
  return {};
};
