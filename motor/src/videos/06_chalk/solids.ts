// 06_chalk solids for the checkers.
import {SX, TOWER, CORETO} from './places';
type Box = [number, number, number, number, number, number, string];
const story: Box[] = [[TOWER.x - TOWER.w / 2, TOWER.x + TOWER.w / 2, 0, TOWER.h, TOWER.z - TOWER.w / 2, TOWER.z + TOWER.w / 2, 'tower'],
  [CORETO.x - CORETO.r, CORETO.x + CORETO.r, 0, 4.5, CORETO.z - CORETO.r, CORETO.z + CORETO.r, 'bandstand'], [SX - 30, SX + 30, 0, 12, -25, -18, 'north row']];
export const SOLIDS: Box[] = story;
export const LOGIC_SOLIDS: Box[] = story.filter((b) => b[2] < 1.0);
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
