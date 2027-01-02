// LOOK: light, water haze, grade and post presets. Same pipeline as the reference project (toon ramp + premium world-space
// terms + ink + AO + bloom + lens blur + grade); the "time of day" of that project is here the DEPTH ZONE of each set.
import * as THREE from 'three';
import {getInputProps} from 'remotion';
import type {GradeParams} from './ink';
import {patchToon, type ColourOpts} from './premium';

const _exp = (() => { try { return String((getInputProps() as any)?.exp ?? ''); } catch { return ''; } })().split('+');
export const X = (k: string) => _exp.includes(k);

/** soft 5-step toon ramp: cool core shadow -> clean white */
export const LOOK_RAMP = (() => {
  const d = new Uint8Array([74, 78, 112, 255, 126, 132, 164, 255, 194, 198, 214, 255, 240, 240, 244, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 5, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
})();

const _h = {h: 0, s: 0, l: 0};
export function lookColor(c: THREE.ColorRepresentation): THREE.Color {
  const col = new THREE.Color(c); col.getHSL(_h); let {h, s, l} = _h;
  if (s > 0.45) s = Math.min(1, s * 1.1);
  if (l < 0.14) l = 0.14 + (l - 0.14) * 0.4;
  return col.setHSL(h, s, l);
}
/** toon material of the look. gloss: 0 matte, 1 wet / polished */
export const lookToon = (o: THREE.MeshToonMaterialParameters, gloss = 0): THREE.MeshToonMaterial =>
  patchToon(new THREE.MeshToonMaterial({...o, gradientMap: LOOK_RAMP, ...(o.color !== undefined ? {color: lookColor(o.color as THREE.ColorRepresentation)} : {})}), gloss);

export type Zone = {
  top: string; mid: string; bot: string;              // water (sky dome) gradient
  fog: string; near: number; far: number;
  sun: string; sunI: number; sunOff: [number, number, number];
  sky: string; ground: string; hemiI: number; amb: string; ambI: number; rim: string; rimI: number;
  tint: string;                                       // light painted on the cut-out characters
  halo: [string, number];
  caustic: number;                                    // animated water light on upward surfaces
  bloom: number;
  grade: GradeParams;
};
const G = (tintS: [number, number], vig: [number, number] = [0.3, 0.42], sat: [number, number, number] = [1.05, 1.3, 1.15]): GradeParams =>
  ({ky: [0.0, 0.1, 0.26, 0.51, 0.77, 0.915, 0.99], sat, tintS, tintM: [0.004, 0.0], tintH: [-0.004, 0.004], vig});
const Z = (o: Partial<Zone>): Zone => ({
  top: '#9ff4f0', mid: '#3cc4d8', bot: '#147aa8', fog: '#3fbad0', near: 7, far: 34,
  sun: '#fff4dc', sunI: 4.6, sunOff: [4, 10, 6], sky: '#bfefff', ground: '#c9b48a', hemiI: 1.5, amb: '#bfe6f2', ambI: 0.25, rim: '#e0fbff', rimI: 1.0,
  tint: '#f6ffff', halo: ['#e6fbff', 0.14], caustic: 0.55, bloom: 0.4, grade: G([0.014, -0.004]), ...o});

// interiors: warm room light; exteriors: time of day
const IN = (o: Partial<Zone> = {}): Zone => Z({top: '#5a5078', mid: '#3a3458', bot: '#1c1830', fog: '#3a3458', near: 14, far: 50, sun: '#fff0d8', sunI: 3.3, sunOff: [3.5, 8, 7], sky: '#e8e0ff', ground: '#a88a6a', hemiI: 1.35, amb: '#d8ccd8', rim: '#ffe8d0', rimI: 0.9, tint: '#fff8f0', halo: ['#fff0d8', 0.08], caustic: 0, bloom: 0.35, grade: G([0.01, 0.004]), ...o});
const DAY = (o: Partial<Zone> = {}): Zone => Z({top: '#5aa8f0', mid: '#a8d8ff', bot: '#e8f4ff', fog: '#cfe8ff', near: 18, far: 70, sun: '#fff0d0', sunI: 4.3, sunOff: [5, 9, 6], sky: '#bfe0ff', ground: '#b8a080', hemiI: 1.35, amb: '#c8d8f0', rim: '#fff4e0', rimI: 0.9, tint: '#fffaf2', halo: ['#ffffff', 0.08], caustic: 0, bloom: 0.3, grade: G([0.008, -0.002]), ...o});
const NIGHT = (o: Partial<Zone> = {}): Zone => Z({top: '#0e1640', mid: '#26306a', bot: '#4a4a88', fog: '#222a58', near: 14, far: 55, sun: '#b8c8ff', sunI: 2.7, sky: '#7080d0', ground: '#40385a', hemiI: 1.45, amb: '#8088c0', rim: '#a8c0ff', rimI: 1.4, tint: '#dce0ff', halo: ['#c8d0ff', 0.12], caustic: 0, bloom: 0.65, grade: G([0.022, -0.006], [0.42, 0.4]), ...o});
export const ZONES: Record<string, Zone> = {
  QUARTO: IN({top: '#46608a', fog: '#46608a'}),
  COZINHA: IN({sun: '#fff4dc', sunI: 3.5, tint: '#fffaf0'}),
  QUINTAL: DAY(),
  IMOB: IN({sun: '#f0f4ff', tint: '#f8fbff'}),
  PREDIO: DAY(),
  BANCO: DAY({top: '#f0a878', mid: '#f8c890', bot: '#ffe8b8', fog: '#f8d0a8', sun: '#ffc884', sunOff: [8, 7, 5], tint: '#fff0e0', grade: G([0.014, 0.01])}),
  JOALHERIA: IN({amb: '#c8b8e0', sunI: 2.8, tint: '#fbf4ff', bloom: 0.5}),
  SALA: IN({sunI: 3.0, sun: '#ffe4c0', tint: '#fff2e4'}),
  PORTO: DAY({top: '#3a90e0', fog: '#c0e4ff', sunI: 4.6}),
  NOITE: NIGHT(),
  REST: IN({top: '#3a1a40', fog: '#3a1a40', sunI: 2.9, sun: '#ffd8b0', tint: '#fff0e8', bloom: 0.6}),
  TEATRO: IN({top: '#1a0a18', mid: '#2a1020', bot: '#0a040c', fog: '#2a1020', sunI: 2.7, sun: '#ffe8c0', tint: '#ffeede', bloom: 0.6, grade: G([0.02, 0.01], [0.48, 0.38])}),
  HANGAR: DAY({top: '#f08a78', mid: '#f8b890', bot: '#ffe0a8', fog: '#f8c8a8', sun: '#ffc27a', sunOff: [9, 7, 6], tint: '#fff0e2', grade: G([0.016, 0.012])}),
  ESCOLA: DAY(),
  ANTIGO: IN({sun: '#ffd8a0', sunI: 2.9, sky: '#d8b890', amb: '#c8a880', tint: '#ffe8c8', bloom: 0.6, grade: G([0.01, 0.03], [0.55, 0.34], [0.8, 0.75, 0.7])}),
  PADRUA: NIGHT(),
  GARAGEM: IN({sun: '#f4f8ff', amb: '#c0c8e0', tint: '#f8faff'}),
  LOJA: IN({sunI: 3.4}),
  FESTA: NIGHT({sunI: 3.0, tint: '#f4e8ff', bloom: 0.75}),
  PADARIA: IN({sun: '#fff2dc', sunI: 2.8, sky: '#f0e8ff', ground: '#a89080', amb: '#d8ccc8', tint: '#fff6ec', grade: G([0.01, 0.004])}),
  INS: Z({top: '#0c1830', mid: '#0c1830', bot: '#0c1830', fog: '#0c1830', near: 30, far: 90, caustic: 0, bloom: 0.08, tint: '#ffffff', grade: G([0.0, 0.0], [0.16, 0.5], [1.0, 1.08, 1.0])}),
};
export const LOOK_COLOUR: ColourOpts = {vib: [0.22, 0.08, 0.32, 0.55], hue: [0.22, 0.1, 0.0, -0.1], hue2: [0.0, 0.92]};
export const LOOK_BLACK: [number, number, number] = [8 / 255, 10 / 255, 22 / 255];
export const LOOK_NOISE = 0.03;
export const LOOK_DOF = {cInfScale: 0.5};
export const LOOK_PREM = {
  shadow: {extent: 14, mapSize: 2048, dist: 30, far: 70}, cookie: {strength: 0.22, tile: 20}, macro: 0.13, ground: 0.16,
  ao: {strength: 0.55, radius: 0.35, gain: 3, color: '#3a2448', scale: 0.5}, pool: {gain: 0.1, edge: 0.06, radius: 0.5},
  ink: {farOpacity: 0.45, fadeNear: 8, fadeFar: 24}, macroGround: 1.6,
};
