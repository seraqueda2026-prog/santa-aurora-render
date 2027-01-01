// 04_gravity solids for the checkers: houses, the tower, lamp posts.
import {SX, POST_X, POST_Z, TOWER} from './places';
type Box = [number, number, number, number, number, number, string];
const story: Box[] = [[TOWER.x - TOWER.w / 2, TOWER.x + TOWER.w / 2, 0, TOWER.h, TOWER.z - TOWER.w / 2, TOWER.z + TOWER.w / 2, 'tower'],
  ...POST_X.flatMap((x) => POST_Z.map((z): Box => [x - 0.12, x + 0.12, 0, 3.6, z - 0.12, z + 0.12, 'post'])),
  [SX - 30, SX + 30, 0, 12, -25, -18, 'north row'], [SX - 30, SX + 30, 0, 12, 18, 25, 'south row']];
export const SOLIDS: Box[] = story;
export const LOGIC_SOLIDS: Box[] = story.filter((b) => b[2] < 1.0);
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
