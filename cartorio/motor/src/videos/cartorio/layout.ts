// Where each set is built (x offset, metres), camera boxes for set wides, and the solid boxes the checkers use.
export const SETS = ['CARTORIO', 'CASA', 'CORREDOR', 'SALA', 'CALCADA', 'RUA', 'PRACA', 'ESCADA', 'PADARIA', 'CASAMAE', 'FACHADA', 'INS'] as const;
export type SetId = (typeof SETS)[number];
export const OX = (s: string) => 100 + 40 * SETS.indexOf(s as SetId);
export const INTERIORS: string[] = ['CARTORIO', 'CASA', 'CORREDOR', 'SALA', 'ESCADA', 'PADARIA'];
type V3 = [number, number, number];
const box = (s: SetId, x: number, y: number, z: number, hw: number, hh: number): [V3, V3] => [[OX(s) + x, y, z], [hw, hh, 0.02]];
export const PROPBOX: Record<string, [V3, V3]> = {
  set_INS: box('INS', 0, 1.8, 0, 1.42, 0.8),
  set_CARTORIO: box('CARTORIO', -0.2, 1.05, -0.7, 2.9, 1.1),
  set_CASAMAE: box('CASAMAE', 0, 1.25, -1.0, 2.3, 1.35),
  set_CORREDOR: box('CORREDOR', 0.5, 1.0, -1.4, 1.5, 1.05),
  set_CALCADA: box('CALCADA', 0, 1.0, -0.6, 2.3, 1.05),
  set_PRACA: box('PRACA', 0, 1.15, -0.8, 2.8, 1.2),
  set_SALA: box('SALA', -0.6, 1.0, -0.5, 2.4, 1.05),
  set_PADARIA: box('PADARIA', 0, 1.1, -0.6, 2.8, 1.15),
};
type Box = [number, number, number, number, number, number, string]; // x0 x1 y0 y1 z0 z1 name
const b = (s: SetId, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, n: string): Box => [OX(s) + x0, OX(s) + x1, y0, y1, z0, z1, n];
export const BOXES: Box[] = [
  ...(['CARTORIO', 'CASA', 'SALA', 'PADARIA'] as SetId[]).flatMap((s) => [b(s, -6, 6, 0, 3.2, -1.9, -1.5, 'back wall ' + s), b(s, -5.4, -5.0, 0, 3.2, -1.5, 2, 'left wall ' + s), b(s, 5.0, 5.4, 0, 3.2, -1.5, 2, 'right wall ' + s)]),
  b('CORREDOR', -6, 6, 0, 3.2, -1.9, -1.5, 'back wall CORREDOR'),
  b('CARTORIO', -0.55, 1.85, 0, 0.6, -0.55, -0.2, 'counter'),
  b('PADARIA', 1.55, 3.0, 0, 0.66, -0.7, -0.35, 'bakery counter'),
  ...(['RUA', 'CASAMAE', 'FACHADA', 'CALCADA'] as SetId[]).map((s) => b(s, -14, 14, 0, 4, -5, -2.2, 'houses ' + s)),
];
