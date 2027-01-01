// Named things the camera can frame (inserts and set wide shots). Position relative to the set origin; half = half width / height / depth.
import {OX, type SetId} from './layout';
export type Insert = {set: SetId; p: [number, number, number]; half: [number, number, number]};
const I = (set: SetId, x: number, y: number, z: number, hw: number, hh: number): Insert => ({set, p: [x, y, z], half: [hw, hh, 0.02]});
export const INSERTS: Record<string, Insert> = {
  riscos_CASA: I('CASA', -2.35, 0.78, -1.46, 0.55, 0.62),
  frase_CASA: I('CASA', 0.1, 1.95, -1.46, 0.95, 0.22),
  escritura_CASA: I('CASA', 2.55, 1.0, 0.15, 0.3, 0.38),
  desenho_parede_CASA: I('CASA', 2.55, 1.0, 0.15, 0.42, 0.32),
  cartaz_PREF: I('PREF', 2.25, 1.45, -1.35, 0.5, 0.62),
  celular_tela_QUARTO: I('QUARTO', 2.6, 0.98, 0.15, 0.22, 0.38),
  bilhete_QUARTO: I('QUARTO', 2.6, 0.95, 0.15, 0.42, 0.3),
  bilhete2_QUARTO: I('QUARTO', 2.6, 0.95, 0.15, 0.42, 0.3),
  forminha_QUARTO: I('QUARTO', 2.6, 0.86, 0.15, 0.24, 0.2),
  desenho_ESCOLA: I('ESCOLA', -2.4, 1.1, -0.35, 0.52, 0.42),
  preco_ESCOLA: I('ESCOLA', 2.6, 0.95, 0.15, 0.32, 0.4),
  placa_queijo_MERCADO: I('MERCADO', 2.5, 1.1, 0.15, 0.55, 0.36),
  retrato_SALA_CELESTE: I('SALA_CELESTE', 1.9, 1.45, -1.42, 0.38, 0.47),
  freezer_aberto_MERCADO_N: I('MERCADO', -3.9, 0.95, -0.68, 0.75, 0.95),
  estragado_MERCADO: I('MERCADO', 2.5, 0.85, 0.15, 0.55, 0.35),
  envelope_MERCADO: I('MERCADO', 2.5, 0.95, 0.15, 0.4, 0.3),
  escritura_GABINETE: I('GABINETE', 2.7, 0.9, 0.35, 0.32, 0.4),
  pasta_GABINETE: I('GABINETE', 2.7, 0.9, 0.35, 0.42, 0.3),
  planta_GABINETE: I('GABINETE', 2.7, 0.95, 0.35, 0.62, 0.4),
  relogio_PRACA: I('PRACA', 1.9, 2.35, -1.5, 0.45, 0.45),
  caneta_PRACA: I('PRACA', -0.3, 2.1, 1.0, 0.35, 0.28),
  set_RUA: I('RUA', 0, 1.35, -2.2, 6.5, 1.6),
  set_PRACA: I('PRACA', 0, 1.1, -0.8, 5.5, 1.3),
};
export const insertBox = (k: string): [[number, number, number], [number, number, number]] => { const i = INSERTS[k]; return [[OX(i.set) + i.p[0], i.p[1], i.p[2]], i.half]; };
