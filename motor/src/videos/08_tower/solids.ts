// 08_tower solids for the checkers: the shaft walls and the storey ledges.
import {NSTORY, H, SHAFT_X, SHAFT_Z0, SHAFT_Z1, TOP} from './places';
type Box = [number, number, number, number, number, number, string];
const story: Box[] = [
  [-SHAFT_X - 0.3, -SHAFT_X, 0, TOP + 5, SHAFT_Z1, SHAFT_Z0, 'shaft wall W'],
  [SHAFT_X, SHAFT_X + 0.3, 0, TOP + 5, SHAFT_Z1, SHAFT_Z0, 'shaft wall E'],
  [-SHAFT_X, SHAFT_X, 0, TOP + 5, SHAFT_Z0, SHAFT_Z0 - 0.2, 'shaft back wall'],
];
for (let k = 0; k < NSTORY; k++) story.push([-SHAFT_X, SHAFT_X, k * H - 0.2, k * H, SHAFT_Z1, SHAFT_Z0, `ledge ${k}`]);
export const SOLIDS: Box[] = story;
export const LOGIC_SOLIDS: Box[] = story;
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
