// Which depth zone every set is in (look presets: engine/look/look.ts) and the warm / cold practical lights of each set.
import {shotAt} from '../../engine/core/clock';
import {ZONES, type Zone} from '../../engine/look/look';
import {SHOT_OF} from './stage';
export const LOOK = (f: number): Zone => ZONES[SHOT_OF[shotAt(f).name].set];
export const FLASH: Record<string, string> = {TUBARAO: '#9ab8ff', ISCA: '#ffe0a0', PORAO: '#ffe0b0', BAU: '#ffe8a8', COBRANCA: '#c8a8ff', PRAIA: '#fff4dc'};
/** two point lights per set, local coordinates: [x, y, z, colour, intensity] */
export type PL = [number, number, number, string, number];
export const LAMPS: Record<string, PL[]> = {
  ABISMO: [[2.9, 0.2, -1.6, '#ffc860', 5]],
  ESTRADA: [[-2, 1.2, -1.5, '#70e0ff', 7], [2, 1.2, -2.5, '#c080ff', 7]],
  CIDADE: [[2.35, 2.0, -1.7, '#b8ffd8', 5], [-4.4, 2.0, -1.7, '#b8ffd8', 5]],
  PRACA: [[-2.3, 2.4, -1.2, '#ffe0a0', 4], [2.3, 2.4, -1.2, '#b8ffd8', 4]],
  ISCA: [[1.3, 2.4, -0.2, '#ffd080', 12], [1.3, 1.0, 0.4, '#ffb060', 4]],
  NAVIO: [[0.3, 1.8, -1.2, '#ffd8a0', 4]],
  PORAO: [[0.5, 2.5, -0.9, '#ffb060', 8], [-2.6, 1.6, 0.4, '#80b0e0', 3]],
  BAU: [[0, 1.2, 0.35, '#ffd870', 3.5], [-2.4, 2.0, 0.6, '#8090ff', 3]],
  COBRANCA: [[0.8, 2.4, -2.2, '#ffb050', 9], [-3, 2, 0.5, '#6070ff', 4]],
};
