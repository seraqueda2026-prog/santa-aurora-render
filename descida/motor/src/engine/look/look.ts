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

export const ZONES: Record<string, Zone> = {
  RASO: Z({}),
  JARDIM: Z({top: '#7fe6f0', mid: '#2598c8', bot: '#0d5a8a', fog: '#2590bc', near: 7, far: 30, sunI: 4.8, tint: '#edfaff'}),
  ATALHO: Z({top: '#62d4ee', mid: '#1b7ab6', bot: '#0b4a7c', fog: '#1d7cb2', near: 7, far: 28, tint: '#e6f6ff'}),
  BALEIA: Z({top: '#48aede', mid: '#12598f', bot: '#07294e', fog: '#17649a', near: 9, far: 36, sunI: 4.0, sky: '#9ad4ff', ground: '#4a7890', tint: '#dcefff', caustic: 0.4}),
  LADRAO: Z({top: '#2f7cbc', mid: '#143f76', bot: '#061a3c', fog: '#17477c', near: 7, far: 27, sun: '#d8ecff', sunI: 3.9, sky: '#7ab4f0', ground: '#40486a', hemiI: 1.45, tint: '#d2e6ff', caustic: 0.28, grade: G([0.024, -0.008], [0.36, 0.42])}),
  ABISMO: Z({top: '#286aa8', mid: '#0f3262', bot: '#030c22', fog: '#123866', near: 7, far: 26, sun: '#cfe2ff', sunI: 3.6, sky: '#6aa0e8', ground: '#303a60', hemiI: 1.45, tint: '#cbdcff', caustic: 0.2, bloom: 0.5, grade: G([0.028, -0.01], [0.4, 0.4])}),
  ESTRADA: Z({top: '#1c508c', mid: '#0a2250', bot: '#02081a', fog: '#0c2656', near: 7, far: 25, sun: '#b8d4ff', sunI: 2.8, sky: '#5080d0', ground: '#28305a', hemiI: 1.35, tint: '#c6d8ff', caustic: 0.1, bloom: 0.75, halo: ['#9ad8ff', 0.2], grade: G([0.03, -0.012], [0.42, 0.4])}),
  CIDADE: Z({top: '#2a7080', mid: '#134250', bot: '#0a242e', fog: '#16464f', near: 7, far: 28, sun: '#c8fff0', sunI: 3.4, sky: '#7ed0c8', ground: '#4a5a52', hemiI: 1.45, tint: '#d4f2ee', caustic: 0.2, bloom: 0.55, grade: G([0.0, -0.014], [0.4, 0.4], [1.0, 1.15, 1.05])}),
  PRACA: Z({top: '#2a7080', mid: '#134250', bot: '#0a242e', fog: '#16464f', near: 7, far: 28, sun: '#c8fff0', sunI: 3.4, sky: '#7ed0c8', ground: '#4a5a52', hemiI: 1.45, tint: '#d4f2ee', caustic: 0.2, bloom: 0.55, grade: G([0.0, -0.014], [0.4, 0.4], [1.0, 1.15, 1.05])}),
  TUBARAO: Z({top: '#1a4878', mid: '#081a38', bot: '#020813', fog: '#0b2040', near: 7, far: 25, sun: '#a8c8ff', sunI: 3.2, sky: '#5078c0', ground: '#202a4a', hemiI: 1.3, rim: '#9ac0ff', rimI: 1.5, tint: '#bfd0f8', caustic: 0.12, grade: G([0.03, -0.012], [0.46, 0.38], [1.0, 1.05, 1.0])}),
  ISCA: Z({top: '#0c1a2c', mid: '#050b14', bot: '#010204', fog: '#060c16', near: 6, far: 22, sun: '#8090c0', sunI: 1.6, sky: '#304068', ground: '#14141c', hemiI: 1.2, ambI: 0.3, rim: '#7090d0', rimI: 1.2, tint: '#bcc6e4', caustic: 0, bloom: 0.8, halo: ['#ffd8a0', 0.14], grade: G([0.02, -0.006], [0.5, 0.36], [1.0, 1.1, 1.05])}),
  NAVIO: Z({top: '#245878', mid: '#0a1d30', bot: '#030a14', fog: '#0e2a3e', near: 8, far: 28, sun: '#c0e4ee', sunI: 3.4, sky: '#6aa8c0', ground: '#2a3a40', hemiI: 1.35, rim: '#a8e0ff', rimI: 1.4, tint: '#c8dcea', caustic: 0.18, grade: G([0.012, -0.012], [0.44, 0.38])}),
  PORAO: Z({top: '#3a2a20', mid: '#1c1410', bot: '#0a0806', fog: '#1c1410', near: 8, far: 26, sun: '#ffe0b0', sunI: 3.0, sunOff: [2, 8, 7], sky: '#b89880', ground: '#4a3424', hemiI: 1.4, amb: '#c8b0a0', rim: '#ffd0a0', tint: '#f0e0d4', caustic: 0.14, bloom: 0.45, halo: ['#ffd8a8', 0.14], grade: G([0.016, 0.008], [0.5, 0.36], [1.0, 1.1, 1.05])}),
  BAU: Z({top: '#243660', mid: '#0d1424', bot: '#04060e', fog: '#101a30', near: 7, far: 24, sun: '#c8d0ff', sunI: 2.6, sky: '#6878b0', ground: '#30283a', hemiI: 1.35, rim: '#ffe0a0', rimI: 1.3, tint: '#dcdaf4', caustic: 0.08, bloom: 0.7, halo: ['#ffe8a8', 0.18], grade: G([0.024, 0.0], [0.5, 0.36])}),
  COBRANCA: Z({top: '#221858', mid: '#0a0e28', bot: '#01030a', fog: '#100f34', near: 8, far: 27, sun: '#c0c0ff', sunI: 3.6, sky: '#8880e0', ground: '#2c2858', hemiI: 1.9, rim: '#c0a0ff', rimI: 1.8, tint: '#c4c4f2', caustic: 0.06, bloom: 0.75, halo: ['#c0a8ff', 0.2], grade: G([0.026, 0.014], [0.5, 0.36])}),
  PRAIA: Z({top: '#5a7ad0', mid: '#e8a0a0', bot: '#ffd890', fog: '#f4bc98', near: 16, far: 90, sun: '#ffc27a', sunI: 5.4, sunOff: [9, 6, 5], sky: '#b0a8d8', ground: '#d8a878', hemiI: 1.4, amb: '#d0b8c8', rim: '#ffd0a0', tint: '#fff0e2', halo: ['#ffd7a8', 0.18], caustic: 0, bloom: 0.35, grade: G([0.014, 0.012], [0.28, 0.44], [1.02, 1.25, 1.12])}),
  INS: Z({top: '#0c1830', mid: '#0c1830', bot: '#0c1830', fog: '#0c1830', near: 30, far: 90, caustic: 0, bloom: 0.08, tint: '#ffffff', grade: G([0.0, 0.0], [0.16, 0.5], [1.0, 1.08, 1.0])}),
};
export const LOOK_COLOUR: ColourOpts = {vib: [0.22, 0.08, 0.32, 0.55], hue: [0.22, 0.1, 0.0, -0.1], hue2: [0.0, 0.92]};
export const LOOK_BLACK: [number, number, number] = [8 / 255, 10 / 255, 22 / 255];
export const LOOK_NOISE = 0.03;
export const LOOK_DOF = {cInfScale: 0.5};
export const LOOK_PREM = {
  shadow: {extent: 14, mapSize: 2048, dist: 30, far: 70}, cookie: {strength: 0.22, tile: 20}, macro: 0.13, ground: 0.16,
  ao: {strength: 1.0, radius: 0.8, gain: 6, color: '#1a1c40', scale: 0.5}, pool: {gain: 0.1, edge: 0.06, radius: 0.5},
  ink: {farOpacity: 0.45, fadeNear: 8, fadeFar: 24}, macroGround: 1.6,
};
