// 06_chalk motion: pure functions of real time t - the chalk drawings (draw-on progress, glow, smoke) and the hail.
import {SHOT_REAL as R} from './timeline';
import {SX, SLIDE, slideY, onSlide, RIVER, WALLS, RING, GUARDS, MAYOR_T, BIRD, WT, HAIL0, HAIL1, type V3} from './places';
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ramp = (t: number, a: number, b: number) => cl((t - a) / (b - a));
export const sm = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };
export const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------------- drawings: polylines in world space ----------------
export type Drawing = {id: string; lines: V3[][]; fill?: V3[]; draw: [number, number]; smoke: number; end: number; glow?: number};
const rect = (cx: number, cz: number, yaw: number, w = 2.4, h = 2.3): {lines: V3[][]; fill: V3[]} => {
  const c = Math.cos(yaw), s = Math.sin(yaw), P = (u: number, y: number): V3 => [cx + c * u, y, cz - s * u];
  const a = P(-w / 2, 0.02), b = P(w / 2, 0.02), cc = P(w / 2, h), d = P(-w / 2, h);
  return {lines: [[a, b, cc, d, a], [P(-w / 2, h * 0.5), P(w / 2, h * 0.52)], [P(-w * 0.1, 0.02), P(-w * 0.12, h * 0.5)], [P(w * 0.2, h * 0.52), P(w * 0.18, h)]], fill: [a, b, cc, d]};
};
const circle = (cx: number, cy: number, cz: number, r: number, n = 28, flat = true): V3[] => Array.from({length: n + 1}, (_, k) => { const a = k / n * Math.PI * 2; return flat ? [cx + Math.cos(a) * r, cy, cz + Math.sin(a) * r] : [cx + Math.cos(a) * r, cy + Math.sin(a) * r, cz]; });
export const DRAWINGS: Drawing[] = (() => {
  const o: Drawing[] = [];
  // the walls in the dawn street (drawn one after the other, gone when he climbs the bandstand)
  WALLS.forEach(([x, z, yaw], i) => { const r = rect(x, z, yaw); o.push({id: 'wall' + i, lines: r.lines, fill: r.fill, draw: [0.3 + i * 0.9 + (i > 1 ? 0.6 : 0), 0.9 + i * 0.9 + (i > 1 ? 0.6 : 0)], smoke: R.coreto - 0.2, end: R.coreto + 0.8}); });
  // the ring the guard scribbles by mistake: a low wall round the mayor and the crowd
  { const ring: V3[] = circle(RING.x, 0.02, RING.z, RING.r, 32), top: V3[] = circle(RING.x, 1.6, RING.z, RING.r, 32);
    o.push({id: 'ring', lines: [ring, top, ...Array.from({length: 8}, (_, k) => [ring[k * 4], top[k * 4]] as V3[])], draw: [WT.rabiscou, WT.muro + 0.4], smoke: R.coreto - 0.2, end: R.coreto + 0.8}); }
  // the giant slide: rails and edges first, then the grid, glowing; gone in smoke on the thirtieth second
  { const {x0, x1, z0, z1} = SLIDE, Y = slideY, lines: V3[][] = [];
    lines.push([[x0, Y(z0), z0], [x1, Y(z0), z0]], [[x0, Y(z0), z0], [x0, Y(z1), z1]], [[x1, Y(z0), z0], [x1, Y(z1), z1]], [[x0, Y(z1), z1], [x1, Y(z1), z1]]);
    for (const x of [x0, x1]) lines.push([[x, Y(z0) + 1.0, z0], [x, Y(z1) + 1.0, z1]]);
    for (let z = z0 + 4; z < z1; z += 4) lines.push([[x0, Y(z), z], [x1, Y(z), z]]);
    for (let x = x0 + 4; x < x1; x += 4) lines.push([[x, Y(z0), z0], [x, Y(z1), z1]]);
    for (const x of [x0, x1]) for (let z = z0; z <= z1; z += 5) lines.push([[x, 0, z], [x, Y(z), z]]);   // posts down to the ground
    o.push({id: 'slide', lines, fill: [[x0, Y(z0), z0], [x1, Y(z0), z0], [x1, Y(z1), z1], [x0, Y(z1), z1]], draw: [WT.desenhou, R.noon - 0.3], smoke: WT.trigesimo, end: WT.fumaca2 + 0.6, glow: 1}); }
  // the demo bird (the rule): drawn, flies a little, smoke
  { const b = BIRD, L = (pts: [number, number][]) => pts.map(([u, v]) => [b[0] + u, b[1] + v, b[2]] as V3);
    o.push({id: 'bird', lines: [L([[-0.6, 0.1], [-0.25, 0.25], [0, 0], [0.25, 0.25], [0.6, 0.1]]), L([[0, 0], [0.12, -0.12], [0.3, -0.1]]), circle(b[0] + 0.05, b[1] + 0.05, b[2], 0.12, 10, false)], draw: [WT.desenha - 0.4, WT.vida], smoke: WT.fumaca - 0.3, end: WT.fumaca + 0.6}); }
  // shields over the guards: drawn, then they vanish in the hail
  GUARDS.forEach((g, i) => o.push({id: 'shield' + i, lines: [circle(g[0], 2.1, g[2], 0.7, 20), circle(g[0], 2.1, g[2], 0.45, 16)], fill: circle(g[0], 2.1, g[2], 0.7, 20), draw: [WT.escudos - 0.8 + i * 0.25, WT.escudos - 0.2 + i * 0.25], smoke: WT.sumia, end: WT.sumia + 0.6}));
  // the mayor's umbrella: a wobbly attempt that turns into a toilet
  { const m = MAYOR_T, L = (pts: [number, number][]) => pts.map(([u, v]) => [m[0] + u, 1.7 + v, m[2] + 0.4] as V3);
    o.push({id: 'umbrella', lines: [L([[-0.7, 0.5], [-0.4, 0.8], [0, 0.95], [0.35, 0.75], [0.75, 0.55], [-0.7, 0.5]]), L([[0, 0.95], [0.05, 0.1], [0.25, -0.05]])], draw: [WT.desenhar, WT.errou - 0.1], smoke: WT.errou, end: WT.errou + 0.6}); }
  return o;
})();
/** reveal 0..1, alive (glowing), smoke 0..1 */
export function drawingState(d: Drawing, t: number) {
  const u = ramp(t, d.draw[0], d.draw[1]), sk = ramp(t, d.smoke, d.end);
  return {u: t < d.smoke ? u : 1, visible: t >= d.draw[0] && t < d.smoke, smoke: t >= d.smoke && t < d.end ? sk : -1};
}

// ---------------- the hail (watermelon-sized ice) ----------------
export const N_HAIL = 1100, HAIL_R = 0.23;
export type Ice = {x: number; y: number; z: number; s: number; r: number};
export function iceAt(i: number, t: number): Ice {
  const t0 = HAIL0 + (HAIL1 - HAIL0 - 1.2) * rnd(i, 1), x = SX - 26 + 52 * rnd(i, 2), z = -17 + 40 * rnd(i, 3), s = 0.75 + 0.5 * rnd(i, 4), v = 15 + 6 * rnd(i, 5);
  if (t < t0) return {x, y: -50, z, s: 0, r: 0};
  const slide = onSlide(x, z) && t0 < HAIL1, top = 34;
  const floor = slide ? slideY(z) + HAIL_R * s : HAIL_R * s, tl = t0 + (top - floor) / v;
  if (t < tl) return {x, y: top - v * (t - t0), z, s, r: t * 3};
  if (!slide) { const b = t - tl, h = Math.max(0, 1.2 * b - 4.9 * b * b); return {x, y: floor + h, z, s, r: tl * 3}; }
  // rolls down the slide toward the river, then drops in
  const b = t - tl, dz = 2.0 * b + 2.4 * b * b, zz = z + dz;
  if (zz < SLIDE.z1) return {x, y: slideY(zz) + HAIL_R * s, z: zz, s, r: dz / (HAIL_R * s)};
  const tz = (-2.0 + Math.sqrt(4 + 9.6 * (SLIDE.z1 - z))) / 4.8, fb = b - tz, vz = 2.0 + 4.8 * tz;
  const y = SLIDE.y1 - 4.9 * fb * fb; if (y < RIVER.y - 0.3) return {x, y: -50, z, s: 0, r: 0};
  return {x, y, z: SLIDE.z1 + vz * fb, s, r: b * 5};
}
/** splash points: hail entering the river this frame */
export function splashes(t: number): V3[] {
  const o: V3[] = [];
  for (let i = 0; i < N_HAIL; i += 3) { const a = iceAt(i, t), b = iceAt(i, t - 0.1); if (b.y > RIVER.y && a.y <= RIVER.y + 0.05 && a.s > 0 && a.z > RIVER.z0) o.push([a.x, RIVER.y, a.z]); if (o.length > 40) break; }
  return o;
}
/** storm darkness 0..1 */
export const storm = (t: number) => (t < R.noon ? 0 : t < WT.trigesimo ? ramp(t, R.noon + 0.2, WT.escureceu + 0.3) : 1 - ramp(t, WT.trigesimo + 0.5, R.almost));
