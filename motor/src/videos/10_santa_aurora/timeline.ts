// Take t001 only, first 5.0 s (cut from ../../../../../timeline.ts; identity timeline)
export const FPS = 30;
export const OLD_TOTAL = 150;
export const WORDS: [string, number, number][] = [["Seu", 0.0, 0.36], ["bolo", 0.36, 0.62], ["está", 0.62, 0.84], ["uma", 0.84, 1.04], ["delícia,", 1.04, 1.76], ["dona", 1.86, 2.06], ["Zuleide", 2.06, 2.48], ["tentou", 2.94, 3.22], ["dizer", 3.22, 3.52], ["o", 3.52, 3.72], ["padre", 3.72, 3.98], ["Anselmo,", 3.98, 4.44], ["na", 4.44, 4.64], ["feira", 4.64, 4.92], ["de", 4.92, 5.06]];
export const CAPS: [number, number][] = [[0, 2], [3, 4], [5, 6], [7, 9], [10, 11], [12, 14]];
export const SHOT_START: Record<string, number> = {"s001": 0, "s002": 88};
export const SHOT_REAL: Record<string, number> = {"s001": 0.0, "s002": 2.94};
export const WORDS_REAL = WORDS;
export const END_REAL = 5.0;
export const VOICE_END = 5.0;
export const WARP: [number, number][] = [[0, 0], [5.0, 5.0]];
export const warp = (t: number) => t;
