// 07_liar solids for the checkers: the downtown kit + the bank room walls.
import {townSolids} from '../../engine/kits/downtown/townData';
import {BX, BZ0, BZ1, BH} from './places';
type Box = [number, number, number, number, number, number, string];
const story: Box[] = [[BX - 8.2, BX - 8.0, 0, BH, BZ1, BZ0, 'bank wall W'], [BX + 8.0, BX + 8.2, 0, BH, BZ1, BZ0, 'bank wall E']];
export const SOLIDS: Box[] = [...townSolids(), ...story];
export const LOGIC_SOLIDS: Box[] = [...townSolids().filter((b) => b[2] < 1.0 && !b[6].startsWith('far car')), ...story.filter((b) => b[2] < 1.0)];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
