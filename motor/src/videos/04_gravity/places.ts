// 04_gravity layout (pure data: sets.tsx, stage.ts, takes.ts, solids.ts).
// A European town square built away from the kit downtown (x ~ 600, so the sun shadows follow the subject):
// cobbled square x SX-22..SX+22, z -16..18; houses all round; the town hall + clock tower on the north side (z ~ -18);
// a grid of lamp posts in the middle (the sheets are tied to them); the bakery on the east side; a street gap on the west
// (the truck comes in along z = TRUCK.z and tips over); a doghouse yard in the south-west corner; the truck cab interior far away.
import {SHOT_REAL as R} from './timeline';
export type V3 = [number, number, number];
export const SX = 600;
/** lamp post grid (sheets span the cells between them) */
export const POST_X = [-9, -3, 3, 9].map((x) => SX + x), POST_Z = [-6, 0, 6];
export const SHEET_Y = 1.05;                     // tie height on the posts
/** where the balls end up (inside the sheet area) */
export const BALL_AREA = {x0: SX - 8.6, x1: SX + 8.6, z0: -5.6, z1: 5.6};
export const N_BALLS = 3000, BALL_R = 0.11;
/** clock tower (town hall) on the north side */
export const TOWER = {x: SX, z: -19.5, w: 6.5, h: 25, clockY: 17.2};
/** the truck: drives in from the west street along z, stops, tips over onto its right side; rear doors face the square centre (-x) */
export const TRUCK = {z: 9.6, x1: SX + 10.5, len: 6.2, w: 2.3, h: 2.9};
/** the bakery front (east row, facade at x = SX + 22.6 facing -x) */
export const BAKERY = {x: SX + 22.6, z: -3.5};
export const GIRL: V3 = [SX + 19.6, 0, -3.2];
/** doghouse yard (south-west) */
export const DOGHOUSE: V3 = [SX - 16.5, 0, 13.2];
export const DOGMAN: V3 = [SX - 15.0, 0, 14.4];
/** truck cab interior set (the driver stuck to the ceiling) */
export const CAB = {x: SX + 120, z: 0};
/** key words (real seconds) */
export const WT = {cidade: 0.3, desliga: 1.5, dez: 2.64, meiodia: 4.54, ninguem: 5.22, amarra: 7.84, chao: 9.0, sapatos: 9.76, chumbo: 10.44,
  terca: 11.28, caminhao: 12.3, tombou: 12.68, praca: 13.18, espalhou: 13.78, mil: 14.22, bolas: 14.74, rua: 15.84, faltava: 16.4, minuto: 17.02,
  subissem: 19.1, caissem: 19.72, telhado: 21.58, inteira: 22.34, po: 23.34, catar: 24.56, entao: 25.64, padeiro: 26.44, ideia: 27.32, maluca: 27.54,
  mandou: 28.14, esticar: 29.36, lencois: 29.94, praca2: 31.24, segurar: 31.82, postes: 32.86, deu: 33.42, meiodia2: 33.84, mil2: 34.64, subiram: 35.6,
  ceu: 36.6, dez2: 37.0, gravidade: 38.52, voltou: 38.98, todas: 39.8, cairam: 40.24, direto: 41.2, lencois2: 41.84, quicando: 43.04, pipoca: 43.64,
  quebrar: 44.44, telha: 45.44, cidade3: 46.1, comemorou: 47.08, quer: 47.7, quase: 48.38, inteira2: 48.6, motorista: 49.4, esqueceu: 50.44,
  afivelar: 51.3, cinto: 51.8, passou: 52.18, resto: 52.6, preso: 53.38, teto: 54.04, cabine: 54.38};
export const S = (n: string) => R[n];
