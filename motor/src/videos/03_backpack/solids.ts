// 03_backpack solids for the checkers: the downtown kit + the courthouse shell and furniture + the city wall.
import {townSolids} from '../../engine/kits/downtown/townData';
import {CX, HW, Z0, Z1, CH, BENCH, RAIL_Z, CELL, GX, GZ, GATE_W} from './places';
type Box = [number, number, number, number, number, number, string];
const story: Box[] = [
  [CX - 4.75, CX + 4.75, 0, 1.9, Z1, BENCH.z + 0.45, 'bench'],
  [CX - HW - 0.3, CX - HW, 0, CH, Z1, Z0, 'court wall W'], [CX + HW, CX + HW + 0.3, 0, CH, Z1, Z0, 'court wall E'], [CX - HW, CX + HW, 0, CH, Z1 - 0.3, Z1, 'court wall N'],
  [CX - 4.4, CX - 1.8, 0, 0.8, -3.0, -1.8, 'table L'], [CX + 1.8, CX + 4.4, 0, 0.8, -3.0, -1.8, 'table R'],
  [CX - HW, CX - 1.05, 0, 1.0, RAIL_Z - 0.1, RAIL_Z + 0.1, 'rail L'], [CX + 1.05, CX + HW, 0, 1.0, RAIL_Z - 0.1, RAIL_Z + 0.1, 'rail R'],
  [CELL.x - CELL.w / 2 - 0.4, CELL.x + CELL.w / 2 + 0.4, 0, CELL.h, CELL.z - CELL.d / 2 - 0.4, CELL.z - CELL.d / 2, 'cell wall'],
  [GX - 60, GX - GATE_W / 2, 0, 7.5, GZ - 1.1, GZ + 1.1, 'city wall W'], [GX + GATE_W / 2, GX + 60, 0, 7.5, GZ - 1.1, GZ + 1.1, 'city wall E'],
];
export const SOLIDS: Box[] = [...townSolids(), ...story];
export const LOGIC_SOLIDS: Box[] = [...townSolids().filter((b) => b[2] < 1.0 && !b[6].startsWith('far car')), ...story.filter((b) => b[2] < 1.0)];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
