// Solid set geometry for the checkers, and gate waivers (each with its reason).
import {BOXES} from './layout';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = BOXES;
export const LOGIC_SOLIDS: Box[] = BOXES;
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
