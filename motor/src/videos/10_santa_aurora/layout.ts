// Where each set is built (x offset, metres), and the solid boxes the checkers use. Only the set of the current take is drawn.
export const SETS = ['FEIRA', 'AEREA', 'RUA', 'PREF', 'ESCOLA', 'ONIBUS', 'PRACA', 'PRACA_FIM', 'MERCADO', 'MERCADO_N', 'CASA', 'CASA_N', 'JANTAR', 'QUARTO', 'QUARTO_NINA', 'SALA_CELESTE', 'GABINETE'] as const;
export type SetId = (typeof SETS)[number];
/** AEREA shares the FEIRA block, PRACA_FIM the square, MERCADO_N the shop, CASA_N the house */
const BASE: Record<SetId, number> = {FEIRA: 120, AEREA: 120, RUA: 180, PREF: 240, ESCOLA: 300, ONIBUS: 360, PRACA: 420, PRACA_FIM: 420, MERCADO: 480, MERCADO_N: 480,
  CASA: 540, CASA_N: 540, JANTAR: 600, QUARTO: 660, QUARTO_NINA: 720, SALA_CELESTE: 780, GABINETE: 840};
export const OX = (s: string) => BASE[s as SetId];
export const INTERIORS: SetId[] = ['ONIBUS', 'MERCADO_N', 'CASA', 'CASA_N', 'JANTAR', 'QUARTO', 'QUARTO_NINA', 'SALA_CELESTE', 'GABINETE'];
export const isExterior = (s: string) => ['FEIRA', 'AEREA', 'RUA', 'PREF', 'ESCOLA', 'PRACA', 'PRACA_FIM'].includes(s);
export const ROOMS = ['MERCADO', 'CASA', 'JANTAR', 'QUARTO', 'QUARTO_NINA', 'SALA_CELESTE', 'GABINETE'] as SetId[];
type Box = [number, number, number, number, number, number, string]; // x0 x1 y0 y1 z0 z1 name
const b = (s: SetId, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, n: string): Box => [OX(s) + x0, OX(s) + x1, y0, y1, z0, z1, n];
export const BOXES: Box[] = [
  ...(['FEIRA', 'RUA', 'PREF', 'ESCOLA', 'PRACA'] as SetId[]).map((s) => b(s, -22, 22, 0, 4, -6, s === 'PRACA' ? -3.4 : -2.4, 'houses ' + s)),
  ...ROOMS.flatMap((s) => [b(s, -6, 6, 0, 3.2, -1.9, -1.5, 'back wall ' + s), b(s, -5.4, -5.0, 0, 3.2, -1.5, 2, 'left wall ' + s), b(s, 5.0, 5.4, 0, 3.2, -1.5, 2, 'right wall ' + s)]),
  b('ONIBUS', -4, 4, 0, 2.6, -1.7, -1.35, 'bus wall'),
  b('MERCADO', -4.6, -3.2, 0, 1.9, -1.4, -0.7, 'freezer'),
  b('PREF', 0.35, 1.5, 0, 0.62, 0.22, 0.5, 'counter'),
  b('GABINETE', -0.5, 0.5, 0, 0.42, 0.35, 0.8, 'low table'),
];
