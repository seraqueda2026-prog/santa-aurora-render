// 04_gravity light: bright day in the square; the cab is a lamp-lit interior (workshop rig); the imagined disaster is desaturated.
import type {Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';
import {CAB} from './places';
export const TOD: [number, Tod][] = [[0, 'day'], [R.cab, 'workshop']];
export const INTERIOR = {shots: ['cab', 'evening'], centre: [CAB.x, CAB.z] as [number, number], pool: [CAB.x, 0, CAB.z] as [number, number, number],
  lamp: [CAB.x + 0.3, 5.5, CAB.z + 5.0] as [number, number, number], lampPt: [CAB.x, 1.7, CAB.z + 0.8] as [number, number, number],
  cool: [CAB.x - 0.6, 1.5, CAB.z - 0.6] as [number, number, number], warm: [CAB.x, 1.6, CAB.z + 0.4] as [number, number, number]};
export const MOOD = (_f: number) => 0;
export const DOF = 0;
export const CAPTIONS = false;
const START = Object.entries(R).sort((a, b) => a[1] - b[1]);
const shotOf = (f: number) => { let n = START[0][0]; for (const [k, s] of START) if (f / 30 >= s - 1e-6) n = k; return n; };
export const FOG_K = (f: number) => { const n = shotOf(f); return n === 'cab' || n === 'evening' ? 4 : 2.2; };
export const FILTER = (f: number): {filter?: string; transform?: string} => {
  const n = shotOf(f);
  if (n === 'riseImag' || n === 'crashImag') return {filter: 'saturate(0.3) sepia(0.2) contrast(1.06)'};
  if (n === 'evening') return {filter: 'sepia(0.18) saturate(1.15) hue-rotate(-8deg)'};
  return {};
};
