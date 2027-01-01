// 09_train light: the cars are lit by their own lamps (INTERIOR, one set per car kind); the snow outside is day light.
import {LOOK_LIGHT, todAt, type Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';
import {CH} from './places';
type V3 = [number, number, number];
export const TOD: [number, Tod][] = [[0, 'workshop']];
const START = Object.entries(R).sort((a, b) => a[1] - b[1]);
export const shotOf = (f: number) => { let n = START[0][0]; for (const [k, s] of START) if (f / 30 >= s - 1e-6) n = k; return n; };
/** the car kind of each shot (see stage.ts CAR_OF) */
export {CAR_OF} from './stage';
const OUTSIDE = ['ext1', 'ext2'];
type Room = {centre: V3; pool: V3; lamp: V3; lampPt: V3; cool: V3; warm: V3};
const ROOM: Room = {centre: [0, 1.8, 0], pool: [0, 0.2, 0.6], lamp: [0, CH - 0.2, 0.6], lampPt: [0, 2.6, 1.2], cool: [-2.2, 2.2, -2], warm: [2.2, 1.6, 2]};
export const INTERIOR = {shots: ['hook', 'tail1', 'rule', 'front1', 'tail2', 'front2', 'front3', 'tail3', 'bars', 'guard', 'shove', 'sistema', 'curtis0', 'bunks', 'people', 'queue', 'doors', 'punish', 'lead', 'run', 'cars', 'green', 'aqua', 'school', 'victory', 'step', 'front5', 'truth', 'notchance', 'plan', 'gauge', 'herd', 'shock', 'pawn', 'wilford', 'offer', 'decide', 'final', 'endwin'],
  get centre() { return ROOM.centre; }, get pool() { return ROOM.pool; }, get lamp() { return ROOM.lamp; },
  get lampPt() { return ROOM.lampPt; }, get cool() { return ROOM.cool; }, get warm() { return ROOM.warm; }};
/** MOOD (0 day .. 1 night); also records the current shot for INTERIOR (Lights reads moodAt(f) first) */
export const MOOD = (f: number) => { void shotOf(f); return 0; };
/** sun offset per frame: outside it is the real sun; inside it comes in from high above the window side */
export const SUN = (f: number): [number, number, number] => {
  if (OUTSIDE.includes(shotOf(f))) { const s = LOOK_LIGHT[todAt(f)].sunOff as unknown as [number, number, number]; return [s[0], s[1], s[2]]; }
  return [1.5, 12, -4];
};
export const DOF = 0;
export const CAPTIONS = false;
export const FOG_K = (f: number) => (OUTSIDE.includes(shotOf(f)) ? 3.5 : 3);   // outside: the haze starts far away, so the trees keep their colour
export const FILTER = (_f: number): {filter?: string; transform?: string} => ({});
