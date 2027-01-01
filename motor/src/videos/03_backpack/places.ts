// 03_backpack layout (pure data: sets.tsx, stage.ts, takes.ts, solids.ts).
// Downtown (kit) at the origin = the town (near sidewalk z 4.25-8.3, shops at z 4.12, street beyond).
// The courthouse (court room + cell) is built at x ~ 400, the city wall with its gate at x ~ -400.
import {SHOT_REAL as R} from './timeline';
export type V3 = [number, number, number];
/** court room: x CX-HW..CX+HW, z Z1 (bench end) .. Z0 (doors), height CH */
export const CX = 400, HW = 7.5, Z0 = 12, Z1 = -12, CH = 7.2;
export const BENCH = {z: -9.4, y: 1.25};                     // the judge's raised bench (front face z, deck height)
export const JUDGE: V3 = [CX, BENCH.y, -10.3];
export const RAIL_Z = 0.6;                                    // bar rail between the well and the public seats
export const LEO_C: V3 = [CX + 0.25, 0, -4.6];              // where Léo stands before the judge
export const DOOR_W = 3.0;                                    // double door opening (centred on CX, in the z = Z0 wall)
/** the cell: a stone room east of the court (door = bars on its +z side) */
export const CELL = {x: CX + 20, z: 0, w: 4.2, d: 4.0, h: 3.6};
/** the city wall (runs along x at z = GZ), gate opening centred on GX */
export const GX = -400, GZ = 0, GATE_W = 4.4, GATE_H = 5.2;
/** town spots (downtown near sidewalk) */
export const LIAR: V3 = [-26.2, 0, 6.4];
export const GIRL: V3 = [29.0, 0, 6.3];
export const MOM: V3 = [30.4, 0, 6.0];
export const BIZ: V3 = [-14.0, 0, 6.6];
export const SNAP: V3 = [22.4, 0, 6.5];
export const LEO_ST: V3 = [-4.8, 0, 6.6];
/** memories (desaturated): Léo as a kid / teen / adult */
export const MEM_KID: V3 = [7.0, 0, 6.2], MEM_TEEN: V3 = [-31.5, 0, 6.4], MEM_ADULT: V3 = [28.0, 0, 6.5];
/** shot start helper */
export const S = (n: string) => R[n];

/** key words (real seconds) */
export const WT = {peso: 2.99, pena: 6.55, pedra: 9.55, cem: 11.5, estouram: 12.9, banido: 14.0, sempre: 15.12, menos: 17.68, leo: 18.47, mentiu: 19.12,
  limite: 21.63, n99: 22.12, hoje: 24.43, tribunal: 25.8, juiz: 26.59, roubou: 27.73, cofre: 29.07, mentisse: 29.92, explodiria: 30.97, preso: 34.08,
  olhou: 35.62, sorriu: 36.52, disse: 37.08, estourar: 38.34, agora: 38.89, universo: 39.73, curto: 40.62, verdade: 41.89, estouraria: 43.32,
  mentira: 44.61, estourar2: 45.99, paradoxo: 46.92, peso2: 47.7, zerou: 47.96, saiu: 49.4, livre: 49.66, porta: 50.18, frente: 50.66};
