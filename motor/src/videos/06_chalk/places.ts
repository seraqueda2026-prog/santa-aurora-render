// 06_chalk layout: the European square (as in 04_gravity) with a bandstand in the middle and a river on the south side.
// Everything a person draws with chalk comes alive (for thirty seconds) - drawn as glowing chalk lines.
import {SHOT_REAL as R} from './timeline';
export type V3 = [number, number, number];
export const SX = 600;
export const TOWER = {x: SX, z: -19.5, w: 6.5, h: 25, clockY: 17.2};
export const CORETO = {x: SX, z: -2.0, r: 3.0, h: 0.7, colH: 2.9};
/** the river (south): promenade z 18..22, water z 22..34 (surface y -0.6), far bank beyond */
export const RIVER = {z0: 22, z1: 34, y: -0.6};
/** the giant chalk slide: a tilted plane over the whole square, high at the north, low at the river */
export const SLIDE = {x0: SX - 16, x1: SX + 16, z0: -14, z1: 21.6, y0: 9.5, y1: 1.3};
export const slideY = (z: number) => SLIDE.y0 + (z - SLIDE.z0) * (SLIDE.y1 - SLIDE.y0) / (SLIDE.z1 - SLIDE.z0);
export const onSlide = (x: number, z: number) => x > SLIDE.x0 && x < SLIDE.x1 && z > SLIDE.z0 && z < SLIDE.z1;
/** the dawn street: four drawn walls; the baker walks into wall 1, the postman rides into wall 3 */
export const WALLS: [number, number, number][] = [[SX - 9.5, 8.4, 0.15], [SX - 4.0, 10.6, -0.2], [SX + 2.6, 9.0, 0.1], [SX + 8.6, 11.0, -0.15]];   // x, z, yaw
export const BAKER0: V3 = [SX - 13.6, 0, 8.4];
export const POST0: V3 = [SX - 2.0, 0, 9.2];
/** the mayor's corner (east side): the chalk ring the guard draws by mistake */
export const RING = {x: SX + 9, z: -6.5, r: 2.6};
/** the guards on duty outside the slide (east street) */
export const GUARDS: V3[] = [[SX + 17.0, 0, 4.2], [SX + 18.6, 0, 5.4]];
export const MAYOR_T: V3 = [SX + 18.6, 0, -8.5];   // where the mayor tries his umbrella
export const BIRD: V3 = [SX - 6, 1.6, 4];
/** key words (real seconds, tightened voice) */
export const WT = {garoto: 0.92, cinco: 1.76, desenhando: 3.0, paredes: 3.4, padeiro: 6.16, bateu: 6.54, carteiro: 7.6, caiu: 8.04, prefeito: 9.22, confiscar: 10.02,
  giz: 10.6, guarda: 11.52, rabiscou: 11.86, muro: 12.38, preso: 13.74, fora: 14.66, ligou: 15.78, subiu: 16.44, coreto: 16.88, desenhou: 17.84, escorregador: 18.48,
  gigante: 19.06, rio: 21.04, moradores: 21.5, enlouquecido: 22.88, pressa: 24.26, meiodia: 26.64, ponto: 27.96, escureceu: 28.78, chuva: 29.96, granizo: 31.24,
  melancias: 32.3, desenha: 35.06, vida: 35.88, trinta: 37.36, fumaca: 39.14, escudos: 41.12, sumia: 43.18, paf: 43.84, galo: 44.28, jogou: 46.62, rio2: 48.52,
  vinte9: 49.02, trigesimo: 50.72, fumaca2: 51.92, ninguem: 52.54, quase: 54.12, prefeito2: 55.16, desenhar: 55.92, guardachuva: 56.42, errou: 57.06, vaso: 59.56,
  flutuando: 60.38, cabeca: 61.34};
export const HAIL0 = WT.granizo - 1.0, HAIL1 = WT.trigesimo;
export const S = (n: string) => R[n];
