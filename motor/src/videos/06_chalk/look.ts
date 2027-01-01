// 06_chalk light: golden dawn (5 am), bright day, a dark blue storm at noon (the hail), golden evening for the toilet.
import type {Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';
import {storm} from './motion';
export const TOD: [number, Tod][] = [[0, 'golden'], [R.coreto, 'day'], [R.toilet, 'golden']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 3, 0] as [number, number, number], lampPt: [0, 3, 0] as [number, number, number], cool: [0, 2, 0] as [number, number, number], warm: [0, 2, 0] as [number, number, number]};
const START = Object.entries(R).sort((a, b) => a[1] - b[1]);
const shotOf = (f: number) => { let n = START[0][0]; for (const [k, s] of START) if (f / 30 >= s - 1e-6) n = k; return n; };
const ASIDE = ['rule', 'thirty'];
/** the storm darkens the scene (the kit's night mood), except in the "rule" aside */
export const MOOD = (f: number) => (ASIDE.includes(shotOf(f)) ? 0 : 0.62 * storm(f / 30));
export const DOF = 0;
export const CAPTIONS = false;
export const FOG_K = (_f: number) => 2.2;
export const FILTER = (f: number): {filter?: string; transform?: string} => (ASIDE.includes(shotOf(f)) ? {filter: 'sepia(0.28) saturate(0.85) brightness(1.04)'} : {});
