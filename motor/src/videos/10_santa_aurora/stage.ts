// Take t001 (FEIRA): padre (preacher) and Zuleide at the cake stall, downtown sidewalk.
import {TOTAL, shotAt} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};
export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [], Mt: MeterP[] = [];
  const K: CarP[] = [{p: [6.75, 0, 9.45], ry: Math.PI, col: '#2f4f6a'}, {p: [-6.75, 0, 9.45], ry: Math.PI, col: '#a8443a'}];
  if (s.name === 's001') {
    P.push({who: 'preacher', p: [-0.55, 0, 7.4], ...seq(lf, [[0, 'present', 'happy']]), talk: true});
    P.push({who: 'zuleide', p: [0.55, 0, 7.45], act: 'idle', expr: 'grin'});
  } else {
    P.push({who: 'preacher', p: [-0.55, 0, 7.4], act: 'idle', expr: 'worried'});
    P.push({who: 'zuleide', p: [0.55, 0, 7.45], act: 'idle', expr: 'happy'});
  }
  autoGaze(P, Mt);
  return {people: P, carts: [], extra: [], cars: K, meters: Mt, things: {}, clock: 9 + f / 30 / 120, nStoryCars: K.length};
}
