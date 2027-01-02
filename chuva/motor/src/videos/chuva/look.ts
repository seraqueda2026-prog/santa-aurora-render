// Which look every set has (look presets: engine/look/look.ts) and the warm / cold practical lights of each set.
import {shotAt} from '../../engine/core/clock';
import {ZONES, type Zone} from '../../engine/look/look';
import {SHOT_OF} from './stage';
export const LOOK = (f: number): Zone => ZONES[SHOT_OF[shotAt(f).name].set];
export const FLASH: Record<string, string> = {};
/** two point lights per set, local coordinates: [x, y, z, colour, intensity] */
export type PL = [number, number, number, string, number];
export const LAMPS: Record<string, PL[]> = {
  QUARTO: [[-1.9, 1.5, -1.6, '#ffcf80', 3], [1.6, 2.4, -0.4, '#c8f0ff', 2]],
  COZINHA: [[0, 2.4, -0.8, '#ffe0b0', 3]],
  JOALHERIA: [[-1.2, 1.6, -0.9, '#ffe8b0', 3.5], [1.2, 1.6, -0.9, '#d8f0ff', 3.5]],
  SALA: [[-2.2, 1.7, -1.6, '#ffc870', 4]],
  NOITE: [[1.25, 1.35, -0.7, '#ffc060', 6], [-2.2, 2.2, -1.2, '#7090ff', 3]],
  REST: [[-1.8, 2.6, -1.4, '#ffb060', 5], [1.8, 2.6, -1.4, '#ff80c0', 4]],
  TEATRO: [[0.7, 3.0, -0.6, '#ffe0a0', 9], [-2.6, 2.4, -1.6, '#ff8060', 4]],
  ANTIGO: [[-1.8, 1.6, -1.4, '#ffb860', 5]],
  PADRUA: [[-0.4, 1.7, -1.5, '#ffc870', 7], [2.6, 3.0, -0.8, '#a0c0ff', 4]],
  FESTA: [[-2, 2.8, -1.2, '#ffb050', 7], [2, 2.8, -1.2, '#ff70b0', 7]],
  PADARIA: [[1.5, 1.0, -0.9, '#ff9040', 2.5], [-1, 2.6, -0.6, '#f0f0ff', 2]],
  LOJA: [[0, 2.6, -0.8, '#fff0d0', 3]],
  GARAGEM: [[-1.6, 2.8, -1, '#fff4e0', 5], [1.6, 2.8, -1, '#d0e8ff', 5]],
};
