// 07_liar layout. Town = the kit downtown (near sidewalk z 4.25-8.3; CAFE unit x 30.4..36, RIALTO x -31..-25.4);
// the bank interior (as in 05_shadow) at BX ~ 600; his house (05_shadow's house) at HX ~ -600; the office at OFX, the
// hospital room at HOX, the engagement party garden at PX.
import {SHOT_REAL as R} from './timeline';
export type V3 = [number, number, number];
// ---- reused from 05_shadow (bank + house)
export const BX = 600, BZ0 = 8, BZ1 = -10, BH = 9.0;
export const CASE: V3 = [BX, 0, -1.6];
export const CHAND = {x: BX, y: 3.05, z: -0.75, r: 2.45, n: 12};
export const LAMPS: V3[] = Array.from({length: CHAND.n}, (_, i) => [CHAND.x + Math.cos(i / CHAND.n * Math.PI * 2) * CHAND.r, CHAND.y - 0.15, CHAND.z + Math.sin(i / CHAND.n * Math.PI * 2) * CHAND.r] as V3);
export const BCLOCK: V3 = [BX, 4.3, BZ1 + 0.12];
export const HX = -600;
export const DOOR: V3 = [HX + 0.0, 0, 3.05];
export const YARD: V3 = [HX + 1.0, 0, -6.2];
export const WATCH: V3 = [HX + 3.6, 0, 13.0];
export const BANANA: V3 = [-1.0, 0.02, 6.1];
// ---- new rooms
export const OFX = 900;               // office: x OFX-4..OFX+4, z -4..4, h 3.2
export const HOX = 1000;              // hospital room: x HOX-3.5..HOX+3.5, z -3.5..3.5, h 3.2
export const PX = -800;               // engagement party lawn
/** town spots */
export const CAFE_T: V3 = [33.0, 0, 6.6];    // cafe table on the sidewalk
export const DATE_T: V3 = [-29.7, 0, 6.6];   // date table in front of the cinema
export const TELLER: V3 = [BX + 2.0, 0, -6.9];
export const NEIGH: V3 = [HX + 9.0, 0, 6.2];  // the neighbour's garden (next house)
/** key words (real seconds, tightened voice) */
export const WT = {verdade: 2.14, menos: 2.68, garcom: 3.58, frio: 5.4, cara: 6.7, encontro: 7.66, baixinho: 9.16, gordinho: 9.76, dente: 11.92, rolar: 12.7,
  demitido: 14.0, sopa: 15.12, banco: 15.88, trezentos: 16.52, oitocentos: 18.2, saiu: 19.62, tenho: 20.26, tela: 22.08, errou: 23.08, deu: 23.74,
  mentira: 25.98, vizinho: 26.82, falar: 28.14, tres: 29.02, bomdia: 30.36, mae: 32.06, medo: 33.2, segurei: 33.78, inventei: 34.72, lindo: 36.8, dor: 37.72,
  ama: 39.38, sorriu: 39.96, paz: 40.98, enfermeiras: 41.58, porta: 45.06, churrasco: 45.84, tem: 46.42, sogra: 47.26, depende: 48.1, planeta: 50.32,
  casar: 52.2, bonitao: 52.8, mentir: 54.14, acreditar: 55.86, verdade2: 57.24, baixinho2: 58.0, gordinho2: 58.62, amo: 59.56, tambem: 60.94, tira: 61.6,
  dente2: 62.58, frase: 63.72, certeza: 65.16, verdade3: 66.06};
export const S = (n: string) => R[n];
