// 05_shadow layout (pure data). Town = the kit downtown at the origin (near sidewalk z 4.25-8.3, shops at z 4.12; the
// FIRST NATIONAL BANK front is the unit x 19.4..25.4). Vicente's house + backyard at HX ~ -600; the bank interior at BX ~ 600.
import {SHOT_REAL as R} from './timeline';
export type V3 = [number, number, number];
/** the bank interior: room x BX-8..BX+8, z BZ1..BZ0 (door), height BH */
export const BX = 600, BZ0 = 8, BZ1 = -10, BH = 9.0;
export const CASE: V3 = [BX, 0, -1.6];                 // the display case with the diamond (top of the glass ~1.45 m)
export const VIC_B: V3 = [BX - 0.05, 0, -0.55];        // where Vicente stops in front of the case
export const CEL_B: V3 = [BX + 2.6, 0.02, 0.9];         // Celeste on the bench
/** the chandelier: 12 lamps on a ring above the case */
export const CHAND = {x: BX, y: 3.05, z: -0.75, r: 2.45, n: 12};
export const LAMPS: V3[] = Array.from({length: CHAND.n}, (_, i) => [CHAND.x + Math.cos(i / CHAND.n * Math.PI * 2) * CHAND.r, CHAND.y - 0.15, CHAND.z + Math.sin(i / CHAND.n * Math.PI * 2) * CHAND.r] as V3);
export const BCLOCK: V3 = [BX, 4.3, BZ1 + 0.12];        // wall clock over the tellers
/** Vicente's house (front faces +z onto a street at z ~ 9), backyard behind it */
export const HX = -600;
export const DOOR: V3 = [HX + 0.0, 0, 3.05];
export const YARD: V3 = [HX + 1.0, 0, -6.2];           // the training table in the backyard
export const WATCH: V3 = [HX + 3.6, 0, 13.0];          // Celeste watching from across the street
/** town spots (downtown near sidewalk) */
export const BANANA: V3 = [-1.0, 0.02, 6.1];
export const BANKFRONT: V3 = [22.4, 0, 4.12];
/** key words (real seconds, tightened voice) */
export const WT = {sombra: 0.94, segundo: 1.84, voce: 2.66, tropeca: 3.42, desviar: 4.7, levanta: 5.48, levantar: 6.66, roubo: 8.34, policiais: 9.04,
  pessoas: 10.32, chao: 11.32, mao: 12.3, carteira: 13.14, chegou: 14.66, vicente: 15.36, policial: 16.44, trinta: 17.56, prendendo: 18.2, sombra2: 19.32,
  banco: 20.82, casa: 21.44, divida: 22.28, meses: 22.96, ideia: 24.72, brecha: 25.86, meiodia: 27.36, ponto: 28.96, sol: 29.72, cabeca: 30.68,
  esconde: 31.84, pes: 32.78, segundo2: 33.46, fazer: 35.38, precisava: 37.42, diamante: 38.72, vitrine: 39.96, banco2: 40.72, treinou: 42.28, mil: 43.34,
  celeste: 44.44, parceira: 45.36, percebeu: 46.1, meiodia2: 48.72, desconfiou: 49.42, terca: 50.06, onze: 50.86, entrou: 52.8, sentada: 54.54,
  esperando: 55.56, olharam: 56.46, olhou: 57.08, chao2: 57.5, nada: 57.72, relogio: 58.56, meiodia3: 59.22, esticou: 59.94, preso: 61.04, vidro: 62.28,
  planejou: 62.88, sol2: 63.86, esqueceu: 64.44, bate: 65.86, lustre: 67.32, doze: 67.82, lampadas: 68.1, antes: 69.18, sombras: 70.0, pegado: 71.22,
  diamante2: 71.72, mesmo: 72.4, algemas: 74.34, trinta2: 75.26, chao3: 76.5, vicente2: 76.74, olhar: 78.1, teto: 78.52};
export const S = (n: string) => R[n];
