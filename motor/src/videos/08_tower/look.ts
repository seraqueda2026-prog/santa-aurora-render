// 08_tower light: the shaft is lit by its own storey lamps ('workshop'); the cell, the bottom and the tray each have their
// own lamp positions for INTERIOR; the top (reveal, end) is outdoors in golden light.
import {LOOK_LIGHT, todAt, type Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';
import {CELL_H} from './places';
type V3 = [number, number, number];
export const TOD: [number, Tod][] = [[0, 'workshop'], [R.reveal, 'golden']];
const START = Object.entries(R).sort((a, b) => a[1] - b[1]);
export const shotOf = (f: number) => { let n = START[0][0]; for (const [k, s] of START) if (f / 30 >= s - 1e-6) n = k; return n; };
const CELLS = ['hook', 'cell', 'judge', 'rules', 'platform', 'drop', 'arrive', 'empty', 'notworst', 'monthly', 'shuffle'];
const BOTTOMS = ['fall', 'bottom', 'decide', 'refuse', 'dark', 'pit', 'idea', 'note'];
const OUTSIDE = ['reveal', 'end'];
let cur = 'hook';
type Room = {centre: V3; pool: V3; lamp: V3; lampPt: V3; cool: V3; warm: V3};
const ROOMS: Record<'cell' | 'bottom' | 'tray', Room> = {
  cell: {centre: [0, CELL_H, 0], pool: [0, CELL_H, 0.6], lamp: [0, CELL_H + 3.2, 0.8], lampPt: [0, CELL_H + 2.4, 1.2], cool: [-3, CELL_H + 2, -1], warm: [2, CELL_H + 1.8, 0.8]},
  bottom: {centre: [0, 0, 0], pool: [0, 0, 0.6], lamp: [0, 3.2, 0.8], lampPt: [0, 2.4, 1.2], cool: [-3, 2, -1], warm: [2, 1.8, 0.8]},
  tray: {centre: [0, 60, 0], pool: [0, 60, 0.6], lamp: [0, 63, 1.0], lampPt: [0, 62, 1.5], cool: [-3, 62, -1], warm: [2, 61, 0.8]},
};
const room = (): Room => ROOMS[CELLS.includes(cur) ? 'cell' : BOTTOMS.includes(cur) ? 'bottom' : 'tray'];
export const INTERIOR = {shots: [...CELLS, ...BOTTOMS, 'glutton', 'greedy', 'below', 'woman', 'pair', 'feed', 'deeper', 'climb', 'feat'],
  get centre() { return room().centre; }, get pool() { return room().pool; }, get lamp() { return room().lamp; },
  get lampPt() { return room().lampPt; }, get cool() { return room().cool; }, get warm() { return room().warm; }};
/** MOOD (0 day .. 1 night); also records the current shot for INTERIOR (Lights reads moodAt(f) first) */
export const MOOD = (f: number) => {
  cur = shotOf(f);
  return ['deeper', 'dark', 'pit'].includes(cur) ? 0.45 : 0;
};
/** sun offset per frame: indoors it comes from high above the back wall; at the top it is the real sun */
export const SUN = (f: number): [number, number, number] => {
  if (OUTSIDE.includes(shotOf(f))) { const s = LOOK_LIGHT[todAt(f)].sunOff as unknown as [number, number, number]; return [s[0], s[1], s[2]]; }
  return [1.5, 12, -4];
};
export const DOF = 0;
export const CAPTIONS = false;
export const FOG_K = (f: number) => (OUTSIDE.includes(shotOf(f)) ? 1 : 3);
export const FILTER = (_f: number): {filter?: string; transform?: string} => ({});
