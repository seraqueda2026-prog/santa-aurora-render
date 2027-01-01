// Light story: time of day per take (from the shotlist), interiors lit by their lamp, and the night mood.
import type {Tod} from '../../engine/look/look';
import {SHOTS} from './shots';
import {SHOT_START} from './timeline';
import {OX, INTERIORS} from './layout';
export const TOD: [number, Tod][] = SHOTS.filter((s, i) => i === 0 || SHOTS[i - 1].take !== s.take).map((s) => [s.start, s.tod]);
export const INTERIOR = {shots: SHOTS.filter((s) => (INTERIORS as string[]).includes(s.set)).map((s) => s.id), centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.6, 0.8] as [number, number, number], lampPt: [0, 2.4, 0.4] as [number, number, number], cool: [-3, 2.2, 1] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
const NIGHT: Record<string, number> = {CASA_N: 0.45, MERCADO_N: 0.4, QUARTO: 0.28, QUARTO_NINA: 0.4};
const NF = SHOTS.map((s) => [SHOT_START[s.id], s.set] as const);
/** night mood 0..1. The engine asks for it before lighting each frame, so the interior lamp is moved to the current set here. */
export const MOOD = (f: number) => {
  let i = 0; while (i + 1 < NF.length && NF[i + 1][0] <= f) i++;
  const set = NF[i][1], x = OX(set);
  INTERIOR.centre = [x, 0]; INTERIOR.pool = [x, 0, 0]; INTERIOR.lamp = [x, 2.6, 0.9]; INTERIOR.lampPt = [x, 2.4, 0.4]; INTERIOR.cool = [x - 3, 2.2, 1.2]; INTERIOR.warm = [x, 2.7, 0];
  return NIGHT[set] ?? 0;
};
