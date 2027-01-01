// 02_elon set layout (pure data: used by sets.tsx (render), stage.ts, takes.ts PROPS and solids.ts (checkers)).
// Downtown (kit) sits at the origin; the story's own sets are built far away so they never share a frame with it.
import {SHOT_REAL} from './timeline';
export type V3 = [number, number, number];
export type Box = [number, number, number, number, number, number, string];
/** the money vault (interior, x VX-14..VX+14, z -30..6, ceiling 10 m) */
export const VX = -400;
/** the bay: pier + yacht (sea at z < -6), the city and the skyscraper (z 14..40), the stadium, the airport (z 95..175) */
export const BX = 400;
export const WATER_Y = -1.2;
export const YACHT = {x: BX + 12, z: -31, ry: -0.6, deck: 2.5, len: 30};   // hull along local +x (bow), turned bow-toward-the-shore          // centre of the hull, foredeck height
export const TOWER = {x: BX - 18, z: 34, w: 14, h: 92};                   // the skyscraper
export const STADIUM = {x: BX + 2, z: 68, rx: 30, rz: 23, h: 15};        // outer ellipse radii, rim height
export const FIELD = {w: 44, d: 22};                                       // pitch (x along the length)
export const AIR = {x0: BX - 46, z0: 104, cols: 10, rows: 10, dx: 10, dz: 7.4};   // plane grid origin + spacing
export const PLANE_AT = (i: number): [number, number] => [AIR.x0 + (i % AIR.cols) * AIR.dx, AIR.z0 + Math.floor(i / AIR.cols) * AIR.dz];
/** the downtown diner (far side, kit unit x -12..-6.5) gets the giant burger on its roof */
export const DINER = {x: -9.25, z: 22, roofY: 8.7};
/** red sports cars: one every 0.5 s from "Comprando" on, alternate lanes, 20 m/s */
export const FERRARI = {t0: SHOT_REAL.ferrari, every: 1.0, n: 16, v: 16, lanes: [11.7, 14.4] as [number, number]};
/** eastbound cars (even) are already rolling from the far end when the beat starts; westbound (odd) come from behind the camera */
export const ferrariAt = (i: number, t: number): {x: number; z: number; ry: number} | null => {
  const e = i % 2 === 0, k = Math.floor(i / 2), t0 = e ? FERRARI.t0 - 2.6 + k * FERRARI.every : FERRARI.t0 + 0.1 + k * FERRARI.every;
  if (t < t0 || t < FERRARI.t0 - 0.01) return null;
  const d = (t - t0) * FERRARI.v, x = e ? -70 + d : 46 - d;
  if (x > 72 || x < -72) return null;
  return {x, z: FERRARI.lanes[e ? 0 : 1], ry: e ? 0 : Math.PI};
};
/** soda pyramid in the grocery aisle */
export const SODA = {x: 0, z: -7.2, layers: 7, step: 0.17};

/** money: dollars left on the phone at real time t (purchases land on the price word) */
const BUYS: [number, number][] = [[22.69, 0.5e9], [25.06, 2e9], [30.1, 17e9], [36.14, 294.5e9], [40.27, 190e9], [44.22, 330e9]];
export const FORTUNE = 850e9;
export function balanceAt(t: number) {
  let b = FORTUNE;
  if (t > 16.44) b -= Math.min(20.57, t) - 16.44 > 0 ? Math.floor((Math.min(20.57, t) - 16.44) * 2) * 0.32e6 : 0;   // a Ferrari every half second
  for (const [at, v] of BUYS) b -= v * Math.min(1, Math.max(0, (t - at) / 0.55));
  if (t > 47.2) b *= Math.max(0, 1 - (t - 47.2) / 3.4);                           // the change buys 100 planes, gone at "zerou"
  return t >= 50.64 ? 0 : Math.max(0, b);
}
/** seconds left on the one-hour clock (the narration jumps 55, 45, 30, 15, 5, 1 min, then 3-2-1) */
const CLK: [number, number][] = [[0, 3600], [15.54, 3600], [20.57, 3300], [26.93, 2700], [31.9, 1800], [36.89, 900], [41.62, 300], [45.73, 60], [49.3, 3], [49.82, 2], [50.27, 1], [50.64, 0]];
export function clockAt(t: number) {
  for (let i = 1; i < CLK.length; i++) if (t < CLK[i][0]) { const [a, va] = CLK[i - 1], [b, vb] = CLK[i]; if (va - vb <= 1) return va; return va - (va - vb) * (t - a) / (b - a); }
  return 0;
}
/** worth of everything bought, shown in green on the phone at the reveal (climbs to the fortune on "850") */
export const worthAt = (t: number) => FORTUNE * Math.min(1, Math.max(0, (t - 53.75) / 0.9));
/** yacht local (x along the hull, z across) -> world */
export const yachtPt = (lx: number, lz: number): [number, number] => [YACHT.x + lx * Math.cos(YACHT.ry) + lz * Math.sin(YACHT.ry), YACHT.z - lx * Math.sin(YACHT.ry) + lz * Math.cos(YACHT.ry)];
/** city blocks (deterministic): [x, z, w, d, h, colour index] relative to BX */
export const BLOCKS: [number, number, number, number, number, number][] = (() => { let s = 31; const r = () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
  const o: [number, number, number, number, number, number][] = [];
  for (let x = -70; x <= 70; x += 13) for (const z of [26, 39]) {
    if (Math.abs(x - (TOWER.x - BX)) < 12 && Math.abs(z - TOWER.z) < 12) continue;
    if (Math.abs(x + 4) < 7) continue;                 // avenue
    if (z === 39 && Math.abs(x) < 38) continue;        // the stadium lot
    o.push([x, z, 9 + r() * 2.5, 9 + r() * 2.5, 11 + r() * 22 * (1 - Math.abs(x) / 110), Math.floor(r() * 9)]); }
  return o; })();
