// Where each set is built (x offset, metres) and the boxes the camera frames (set wides and objects), local to the set.
export const SETS = ['QUARTO', 'COZINHA', 'QUINTAL', 'IMOB', 'PREDIO', 'BANCO', 'JOALHERIA', 'SALA', 'PORTO', 'NOITE', 'REST', 'TEATRO', 'HANGAR', 'ESCOLA', 'ANTIGO', 'PADRUA', 'GARAGEM', 'LOJA', 'FESTA', 'PADARIA', 'INS'] as const;
export type SetId = (typeof SETS)[number];
export const OX = (s: string) => 100 + 60 * SETS.indexOf(s as SetId);
type V3 = [number, number, number];
const box = (s: SetId, x: number, y: number, z: number, hw: number, hh: number): [V3, V3] => [[OX(s) + x, y, z], [hw, hh, 0.02]];
export const PROPBOX: Record<string, [V3, V3]> = {
  set_INS: box('INS', 0, 1.8, 0, 1.42, 0.8),
  set_QUARTO: box('QUARTO', 0, 1.35, -0.8, 2.6, 1.45),
  set_COZINHA: box('COZINHA', 0, 1.3, -0.8, 2.6, 1.42),
  set_QUINTAL: box('QUINTAL', 0.2, 1.25, -0.9, 3.1, 1.55),
  set_IMOB: box('IMOB', 0, 1.35, -0.8, 2.6, 1.45),
  set_PREDIO: box('PREDIO', 0, 2.5, -3.0, 3.6, 2.75),
  set_BANCO: box('BANCO', 0, 1.35, -0.8, 2.8, 1.5),
  set_JOALHERIA: box('JOALHERIA', 0, 1.3, -0.8, 2.6, 1.42),
  set_SALA: box('SALA', 0, 1.3, -0.8, 2.7, 1.45),
  set_PORTO: box('PORTO', 0, 1.9, -3.0, 4.4, 2.3),
  set_NOITE: box('NOITE', 0, 1.3, -0.8, 2.4, 1.38),
  set_REST: box('REST', 0, 1.4, -0.9, 3.0, 1.6),
  set_TEATRO: box('TEATRO', 0, 1.7, -1.4, 3.6, 2.0),
  set_HANGAR: box('HANGAR', 0, 1.7, -2.4, 4.0, 2.05),
  set_ESCOLA: box('ESCOLA', 0, 1.6, -1.8, 3.8, 1.95),
  set_ANTIGO: box('ANTIGO', 0, 1.35, -0.8, 2.5, 1.42),
  set_PADRUA: box('PADRUA', 0, 1.6, -1.6, 3.6, 1.9),
  set_GARAGEM: box('GARAGEM', 0, 1.35, -1.2, 3.4, 1.65),
  set_LOJA: box('LOJA', 0, 1.3, -0.9, 2.8, 1.5),
  set_FESTA: box('FESTA', 0, 1.6, -1.5, 3.8, 1.95),
  set_PADARIA: box('PADARIA', 0, 1.35, -0.8, 2.7, 1.45),
  // objects
  geladeira: box('COZINHA', 1.75, 1.25, -1.3, 0.75, 0.95),
  celular: box('COZINHA', 0, 1.2, 0, 0.9, 0.6),
  carro: box('QUINTAL', 0.75, 0.75, -0.9, 1.7, 0.85),
  predio: box('PREDIO', 0, 2.6, -3.0, 2.4, 2.7),
  relogios: box('JOALHERIA', 0, 1.25, -0.9, 1.5, 0.75),
  bicicleta: box('SALA', -1.75, 0.75, -1.0, 1.0, 0.75),
  iate: box('PORTO', 0.2, 2.0, -5.0, 3.6, 1.7),
  piano: box('TEATRO', 0.7, 1.35, -1.2, 1.5, 0.95),
  jato: box('HANGAR', 0, 1.55, -2.8, 3.4, 1.4),
  carga: box('ESCOLA', 0, 0.85, -0.9, 2.2, 0.95),
  carros: box('GARAGEM', 0, 0.9, -1.8, 3.2, 1.1),
  padaria: box('PADRUA', 0, 1.65, -2.2, 3.0, 1.75),
  forno: box('PADARIA', 1.5, 1.05, -1.5, 0.9, 0.95),
  baleiro: box('PADARIA', -0.3, 1.2, -0.45, 0.55, 0.42),
};
export const BOXES: [number, number, number, number, number, number, string][] = [];
