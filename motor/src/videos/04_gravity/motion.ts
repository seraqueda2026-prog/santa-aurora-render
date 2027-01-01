// 04_gravity motion: pure functions of real time t (seconds) for the balls, the sheets, the truck and the clock.
import {SHOT_REAL as R} from './timeline';
import {SX, POST_X, POST_Z, SHEET_Y, BALL_AREA, N_BALLS, BALL_R, TRUCK, WT} from './places';
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ramp = (t: number, a: number, b: number) => cl((t - a) / (b - a));
export const sm = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };
const G = 9.8;
/** deterministic per-index randoms 0..1 */
export const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------------- the truck ----------------
/** x of the truck centre, tip (0 upright .. 1 on its side), doors (0 shut .. 1 open) */
export function truckAt(t: number) {
  const drive = ramp(t, R.tuesday, WT.tombou), x = TRUCK.x1 - 22 * (1 - drive) * (1 - drive) - 0.0, slide = ramp(t, WT.tombou, WT.tombou + 0.5);
  const tipRaw = ramp(t, WT.tombou - 0.05, WT.tombou + 0.42), tip = tipRaw < 1 ? tipRaw * tipRaw : 1 + 0.05 * Math.sin((t - WT.tombou - 0.42) * 22) * Math.exp(-(t - WT.tombou - 0.42) * 8);
  return {x: x + 1.2 * sm(slide), tip: t < R.tuesday ? 1 : tip, doors: sm(ramp(t, WT.espalhou - 0.25, WT.espalhou + 0.1)), wheel: (x - TRUCK.x1) / 0.45};
}
/** the rear opening of the tipped truck (where the balls pour out) */
export const SPILL: [number, number, number] = [TRUCK.x1 + 1.2 - TRUCK.len / 2 - 0.3, TRUCK.w / 2, TRUCK.z + TRUCK.w / 2 + TRUCK.h / 2];

// ---------------- the sheets ----------------
/** sheet stretch: 0 = not out, 0.3 = gathered at the posts, 1 = taut across the cell */
export function sheetK(t: number) {
  if (t < R.order + 0.4) return 0;
  if (t < WT.subiram - 0.1) return 0.3 * sm(ramp(t, R.order + 0.4, R.order + 1.4));
  return 0.3 + 0.7 * sm(ramp(t, WT.subiram - 0.1, WT.ceu + 0.2));
}
/** extra sag pulse when the balls land */
export const sagAt = (t: number) => 0.22 + 0.32 * ramp(t, WT.voltou + 1.0, WT.direto + 0.2) * (1 - 0.6 * ramp(t, WT.direto + 0.2, WT.telha)) * (1 + 0.25 * Math.sin((t - WT.direto) * 14) * Math.exp(-Math.max(0, t - WT.direto) * 1.5));
/** sheet cells: [x0, x1, z0, z1] */
export const CELLS: [number, number, number, number][] = [];
for (let i = 0; i < POST_X.length - 1; i++) for (let j = 0; j < POST_Z.length - 1; j++) CELLS.push([POST_X[i], POST_X[i + 1], POST_Z[j], POST_Z[j + 1]]);
/** sheet surface height at (x, z) (when taut) */
export function sheetY(x: number, z: number, t: number) {
  for (const [x0, x1, z0, z1] of CELLS) if (x >= x0 && x <= x1 && z >= z0 && z <= z1) {
    const u = (2 * (x - x0) / (x1 - x0) - 1), v = (2 * (z - z0) / (z1 - z0) - 1);
    return SHEET_Y - sagAt(t) * (1 - u * u) * (1 - v * v);
  }
  return 0;
}

// ---------------- the balls ----------------
export type Ball = {x: number; y: number; z: number; s: number; rx: number; rz: number};
export type BallMode = 'real' | 'imagRise' | 'imagCrash' | 'none';
const target = (i: number) => [BALL_AREA.x0 + (BALL_AREA.x1 - BALL_AREA.x0) * rnd(i, 1), BALL_AREA.z0 + (BALL_AREA.z1 - BALL_AREA.z0) * rnd(i, 2)];
/** where ball i rests on the square before noon */
function spillAt(i: number, t: number): Ball {
  const ts = WT.espalhou - 0.05 + 1.9 * Math.pow(rnd(i, 3), 1.6), [tx, tz] = target(i), [ox, oy, oz] = SPILL;
  const jx = (rnd(i, 4) - 0.5) * 0.8, jz = (rnd(i, 5) - 0.5) * 1.6, dx = tx - ox, dz = tz - oz, dist = Math.hypot(dx, dz), dur = 0.6 + dist / 7.5;
  if (t < ts) return {x: ox, y: oy, z: oz, s: 0, rx: 0, rz: 0};
  const p = cl((t - ts) / dur), u = 1 - (1 - p) * (1 - p), x = ox + jx * (1 - u) + dx * u, z = oz + jz * (1 - u) + dz * u;
  const drop = Math.max(0, (oy + 0.3 - BALL_R) * (1 - p * 5)), hop = p < 1 ? 0.12 * Math.abs(Math.sin(p * 9 + i)) * (1 - p) : 0;
  const roll = (dist * u) / BALL_R;
  return {x, y: BALL_R + drop + hop, z, s: 1, rx: roll * dz / (dist || 1), rz: -roll * dx / (dist || 1)};
}
export function ballAt(i: number, t: number, mode: BallMode): Ball {
  if (mode === 'none') return {x: 0, y: -50, z: 0, s: 0, rx: 0, rz: 0};
  if (mode === 'imagRise') {   // imagined: the balls lift off the street into the sky (no sheets)
    const b = spillAt(i, 99), tr = R.riseImag + 0.3 + 0.6 * rnd(i, 6), h = Math.max(0, t - tr), y = BALL_R + 1.6 * h * h * (0.7 + 0.6 * rnd(i, 7));
    return {...b, y, x: b.x + 0.4 * h * (rnd(i, 8) - 0.5), z: b.z + 0.4 * h * (rnd(i, 9) - 0.5), rx: h * 2 + i, rz: h};
  }
  if (mode === 'imagCrash') {   // imagined: they come down on the roofs of the north row
    const x = SX - 21 + 42 * rnd(i, 10), z = -13.5 - 9 * rnd(i, 11), ts = R.crashImag + 0.1 + 2.0 * rnd(i, 12), roof = roofYAt(x, z), y0 = 26 + 10 * rnd(i, 13);
    const y = Math.max(roof + BALL_R * 0.4, y0 - 0.5 * G * 1.6 * Math.max(0, t - ts) ** 2 - 14 * Math.max(0, t - ts));
    return {x, y, z, s: 1, rx: t * 3 + i, rz: t};
  }
  // ---- real: spill -> rest -> rise at noon -> hover -> fall on the sheets -> bounce like popcorn
  const b = spillAt(i, Math.min(t, WT.deu));
  if (t < WT.meiodia2 + 0.15) return b;
  const tr = WT.meiodia2 + 0.15 + 0.5 * rnd(i, 6), H = 6.5 + 9 * rnd(i, 7), tf = WT.voltou + 0.05;
  const hUp = (tt: number) => H * sm(ramp(tt, tr, WT.dez2 + 0.6)) + 0.35 * Math.sin(tt * 1.3 + i) * ramp(tt, tr + 1, tr + 2);
  const driftX = (tt: number) => 0.6 * (rnd(i, 8) - 0.5) * ramp(tt, tr, tf), driftZ = (tt: number) => 0.6 * (rnd(i, 9) - 0.5) * ramp(tt, tr, tf);
  if (t < tf) return {x: b.x + driftX(t), y: b.y + hUp(t), z: b.z + driftZ(t), s: 1, rx: b.rx + (t - tr) * (1 + rnd(i, 14)), rz: b.rz + (t - tr) * 0.7};
  const x = b.x + driftX(tf), z = b.z + driftZ(tf), y0 = b.y + hUp(tf), floor = (tt: number) => sheetY(x, z, tt) + BALL_R;
  const tl = tf + Math.sqrt(2 * Math.max(0.01, y0 - floor(tf + 1.4)) / G);
  if (t < tl) return {x, y: y0 - 0.5 * G * (t - tf) ** 2, z, s: 1, rx: t * 2 + i, rz: t};
  // bounces: trampoline restitution 0.5 then 0.45..
  let v = G * (tl - tf) * 0.5, tt = t - tl, k = 0;
  while (k < 5) { const dur = 2 * v / G; if (tt < dur) return {x, y: floor(t) + v * tt - 0.5 * G * tt * tt, z, s: 1, rx: t * 3 + i, rz: t}; tt -= dur; v *= 0.45; k++; }
  return {x, y: floor(t), z, s: 1, rx: i, rz: 0};
}
/** roof heights of the north row (pitched, ridge along x) - used for the imagined crash */
export function roofYAt(x: number, z: number) { const k = Math.floor((x - SX + 22) / 6.6), eave = 9.2 + 2.6 * rnd(k, 40), d = Math.abs(z + 18.5); return eave + Math.max(0, 2.4 - d * 0.6); }

// ---------------- the clock ----------------
/** clock time in hours for the tower face */
export function clockAt(t: number) {
  if (t < R.tuesday) return 12 + (t / 60) * 0.05;                    // noon (gravity off in the opening)
  if (t < R.minute) return 11 + 58 / 60;
  if (t < R.noon) return 11 + 59 / 60 + ramp(t, R.minute, R.noon) * (0.9 / 60);
  if (t < R.cab) return 12 + ramp(t, R.noon, R.cab) * (1 / 60);
  return t < R.evening ? 12.6 : 18 + 0.1 * ramp(t, R.evening, 55.6);
}
/** gravity is off (floating props, swaying hair) */
export const gravityOff = (t: number) => t < R.tie || (t >= WT.meiodia2 && t < WT.voltou);
export {N_BALLS};
