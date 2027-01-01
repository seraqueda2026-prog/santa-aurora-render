// 09_train solids for the checkers: the two side walls and the end walls of a car.
import {W, CH, ZB, ZF} from './places';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [
  [-W - 0.2, -W, 0, CH, ZF, ZB, 'wall W'],
  [W, W + 0.2, 0, CH, ZF, ZB, 'wall E'],
  [-W, W, 0, CH, ZB, ZB - 0.2, 'end back'],
];
export const LOGIC_SOLIDS: Box[] = SOLIDS;
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
