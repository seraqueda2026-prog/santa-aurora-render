// 02_elon solids for the checkers: the downtown kit + the story sets (vault piles, yacht, city blocks, tower, stadium stands, jets).
import {townSolids} from '../../engine/kits/downtown/townData';
import {VX, BX, WATER_Y, YACHT, TOWER, STADIUM, AIR, PLANE_AT, SODA, BLOCKS, yachtPt} from './places';
type Box = [number, number, number, number, number, number, string];
const yacht: Box[] = [-12, -6, 0, 6, 12].map((lx): Box => { const [x, z] = yachtPt(lx, 0), r = lx < 4 ? 3.4 : 2.6;
  return [x - r, x + r, WATER_Y - 1.3, YACHT.deck + (lx <= 3 ? 7.3 : 0), z - r, z + r, 'yacht']; });
const story: Box[] = [
  // vault: walls + the money mountain (back), gold piles
  [VX - 14.4, VX + 14.4, 0, 10, -30.4, -30, 'vault wall'], [VX - 14.4, VX - 14, 0, 10, -30, 14.8, 'vault wall'], [VX + 14, VX + 14.4, 0, 10, -30, 14.8, 'vault wall'], [VX - 14.4, VX + 14.4, 0, 10, 14.4, 14.8, 'vault wall'],
  [VX - 13, VX + 13, 0, 7, -29.6, -6.5, 'money'], [VX - 12, VX - 9, 0, 1.3, 1.5, 2.6, 'gold'], [VX + 9, VX + 12, 0, 1.3, 1.5, 2.6, 'gold'],
  // bay: yacht, the tower, the city blocks, the stadium ring, the jets
  ...yacht,
  [TOWER.x - TOWER.w / 2, TOWER.x + TOWER.w / 2, 0, TOWER.h, TOWER.z - TOWER.w / 2, TOWER.z + TOWER.w / 2, 'tower'],
  ...BLOCKS.map(([x, z, w, d, h]): Box => [BX + x - w / 2, BX + x + w / 2, 0, h + 0.5, z - d / 2, z + d / 2, 'city block']),
  [STADIUM.x - STADIUM.rx - 1, STADIUM.x + STADIUM.rx + 1, 0, STADIUM.h, STADIUM.z + STADIUM.rz - 9, STADIUM.z + STADIUM.rz + 1, 'stands N'],
  [STADIUM.x - STADIUM.rx - 1, STADIUM.x + STADIUM.rx + 1, 0, STADIUM.h, STADIUM.z - STADIUM.rz - 1, STADIUM.z - STADIUM.rz + 9, 'stands S'],
  ...Array.from({length: AIR.cols * AIR.rows}, (_, i): Box => { const [x, z] = PLANE_AT(i); return [x - 4.1, x + 4.1, 0, 3.2, z - 3.7, z + 4.8, 'jet']; }),
];
export const SOLIDS: Box[] = [...townSolids(), ...story];
/** the soda pyramid only matters for walking (the camera frames it as a prop) */
export const LOGIC_SOLIDS: Box[] = [...townSolids().filter((b) => b[2] < 1.0 && !b[6].startsWith('far car')), ...story.filter((b) => b[2] < 1.0),
  [SODA.x - 0.65, SODA.x + 0.65, 0, 2.5, SODA.z - 0.65, SODA.z + 0.65, 'soda pyramid']];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'bay0', kind: 'CROP', why: 'the sunset aerial of the whole bay is ~100 m away on purpose; the framing checker only sees 80 m (its camera far plane). Checked by eye in the stills.'},
];
