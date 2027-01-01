// Where each set is built (x offset, metres) and the boxes the camera frames (set wides and creatures), local to the set.
export const SETS = ['RASO', 'JARDIM', 'ATALHO', 'BALEIA', 'LADRAO', 'ABISMO', 'ESTRADA', 'CIDADE', 'PRACA', 'TUBARAO', 'ISCA', 'NAVIO', 'PORAO', 'BAU', 'COBRANCA', 'PRAIA', 'INS'] as const;
export type SetId = (typeof SETS)[number];
export const OX = (s: string) => 100 + 60 * SETS.indexOf(s as SetId);
type V3 = [number, number, number];
const box = (s: SetId, x: number, y: number, z: number, hw: number, hh: number): [V3, V3] => [[OX(s) + x, y, z], [hw, hh, 0.02]];
export const PROPBOX: Record<string, [V3, V3]> = {
  set_INS: box('INS', 0, 1.8, 0, 1.42, 0.8),
  set_RASO: box('RASO', 0, 1.5, -0.5, 2.3, 1.3),
  set_JARDIM: box('JARDIM', 0, 1.15, -0.8, 2.8, 1.35),
  set_ATALHO: box('ATALHO', 0, 1.15, 0, 2.2, 1.25),
  set_BALEIA: box('BALEIA', 0, 1.7, -2, 3.6, 1.9),
  set_LADRAO: box('LADRAO', 0.3, 1.2, -0.5, 2.5, 1.3),
  set_ABISMO: box('ABISMO', 0.5, 0.9, -0.5, 2.8, 1.45),
  set_ESTRADA: box('ESTRADA', 0, 1.25, -1.2, 3.2, 1.6),
  set_CIDADE: box('CIDADE', 0, 1.5, -1.6, 3.6, 1.8),
  set_PRACA: box('PRACA', 0, 1.35, -1.2, 3.0, 1.6),
  set_TUBARAO: box('TUBARAO', 0, 1.35, -0.8, 3.0, 1.55),
  set_ISCA: box('ISCA', 0.2, 1.35, -0.8, 2.8, 1.45),
  set_NAVIO: box('NAVIO', 0.3, 1.7, -2.6, 3.8, 2.0),
  set_PORAO: box('PORAO', 0, 1.35, -1.0, 2.7, 1.45),
  set_BAU: box('BAU', 0, 0.95, -0.3, 2.0, 1.1),
  set_COBRANCA: box('COBRANCA', 0.2, 1.8, -1.5, 3.5, 2.1),
  set_PRAIA: box('PRAIA', 0, 1.2, -0.8, 2.9, 1.35),
  tartaruga: box('JARDIM', 1.55, 1.25, -0.35, 0.85, 0.55),
  casco: box('JARDIM', 1.55, 1.38, -0.35, 0.48, 0.34),
  atalho: box('ATALHO', 0, 0.95, 0, 1.7, 1.05),
  baleia: box('BALEIA', 0.4, 2.2, -5, 3.1, 1.25),
  polvo: box('LADRAO', 1.5, 1.35, -0.4, 0.8, 0.75),
  cao: box('ABISMO', 0.95, 0.78, 0.05, 0.55, 0.45),
  abismo: box('ABISMO', 2.4, 0.5, -1.2, 1.3, 0.9),
  luzes: box('ESTRADA', 0, 1.1, -0.8, 2.4, 1.15),
  relogios: box('PRACA', 0, 2.25, -2.0, 1.8, 0.65),
  tubarao: box('TUBARAO', 1.5, 1.55, -0.5, 1.5, 0.75),
  isca: box('ISCA', 1.35, 1.35, -0.6, 0.9, 0.9),
  peixao: box('ISCA', 1.2, 1.45, -1.2, 2.2, 1.35),
  nome: box('NAVIO', 0.4, 1.55, -2.55, 1.35, 0.5),
  paredes: box('PORAO', 0, 1.75, -1.8, 1.9, 0.9),
  bau: box('BAU', 0, 0.55, -0.1, 0.75, 0.55),
  leviata: box('COBRANCA', 1.2, 2.25, -3, 2.4, 1.7),
  olho: box('COBRANCA', 0.75, 2.35, -2.9, 1.0, 0.65),
};
export const BOXES: [number, number, number, number, number, number, string][] = [];
