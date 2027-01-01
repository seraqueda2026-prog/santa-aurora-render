// 02_elon light story: day until the reveal, then a golden-hour sunset (the bay at the end).
import type {Tod} from '../../engine/look/look';
import {SHOT_START, SHOT_REAL} from './timeline';
export const TOD: [number, Tod][] = [[0, 'day'], [SHOT_REAL.reveal, 'golden']];
export const INTERIOR = {shots: [] as string[], centre: [0, -3] as [number, number], pool: [0, 0, -3] as [number, number, number],
  lamp: [0, 3.2, -2] as [number, number, number], lampPt: [0, 3.0, -2] as [number, number, number], cool: [0, 2.2, 2] as [number, number, number], warm: [0, 2.7, -2] as [number, number, number]};
/** night mood 0..1 (0 = none) */
export const MOOD = (_f: number) => 0;
/** no lens blur at all (user rule) */
export const DOF = 0;
/** no captions in this channel (user rule) */
export const CAPTIONS = false;
/** fog distance scale: the big outdoor sets (bay, stadium, airport) need a longer view than the downtown block */
const BIG = ['yacht', 'team', 'league', 'planes', 'zero', 'reveal', 'bay', 'worth', 'rich'];
const START = Object.entries(SHOT_START).sort((a, b) => a[1] - b[1]);
export const FOG_K = (f: number) => { let n = START[0][0]; for (const [k, s] of START) if (f >= s) n = k; return BIG.includes(n) ? 2.2 : n === 'vault' ? 1.6 : 1; };
