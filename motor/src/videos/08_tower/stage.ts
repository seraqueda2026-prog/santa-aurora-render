// 08_tower staging, following the film's setup: a vertical prison of many levels, two prisoners on each level. The food
// platform starts at the top, where the upper levels eat as much as they want, and comes down past every level leaving
// scraps. The man lives on level 21 with a cellmate who explains the rules. Every month people are moved to random levels
// (the shuffle), so he drops to the bottom. He and a woman meet, ride the platform down, look for what is below the
// lowest level and find a sealed hatch with light behind it. They send a note up the shaft to whoever runs the place.
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {SHOT_REAL as R} from './timeline';
import {trayTop, CELL_H, TRAY_Z} from './places';
export {TOTAL, shotAt};
export type Fx = {props: string[]; bars: boolean; hatch: number; noteUp: number};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: Fx};
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ramp = (t: number, a: number, b: number) => cl((t - a) / (b - a));
const at = (n: string, t: number) => Math.round((t - R[n]) * 30);
/** shots filmed from inside the cell, behind the bars */
export const CELL_SHOTS = ['hook', 'cell', 'judge', 'rules', 'platform', 'drop', 'arrive', 'empty', 'notworst', 'monthly', 'shuffle'];
/** shots with food on the tray */
const FOOD_SHOTS = ['hook', 'cell', 'platform', 'drop', 'glutton', 'greedy', 'below', 'monthly', 'shuffle', 'pair', 'feed', 'deeper'];
const CELL: V3 = [0, CELL_H, 0.4], CELLMATE: V3 = [-1.2, CELL_H, 0.6], BOT: V3 = [0, 0, 0.4];
const onTray = (x: number, z: number, t: number): V3 => [x, trayTop(t), z];
export function stage(f: number): Stage {
  const s = shotAt(f), n = s.name, t = f / 30, P: PersonP[] = [];
  const add = (o: PersonP) => { P.push(o); };
  const fx: Fx = {props: [], bars: CELL_SHOTS.includes(n), hatch: ramp(t, R.feat, R.reveal + 0.5), noteUp: 0};
  if (FOOD_SHOTS.includes(n)) fx.props.push('food');
  const Z = TRAY_Z, top = trayTop(t);
  switch (n) {
    case 'hook':   // the platform is already falling with food; he jolts awake, points at it; the cellmate sneers
      add({who: 'leo', p: CELL, ...seq(at(n, t), [[-30, 'tired', 'closed'], [20, 'bounce', 'shock'], [66, 'point', 'angry'], [120, 'bounce', 'angry']]), gaze: [0, top + 0.5, Z]});
      add({who: 'man', p: CELLMATE, ...seq(at(n, t), [[-30, 'idle', 'closed'], [40, 'cross', 'smug'], [110, 'talk', 'smirk']]), gaze: [0, 1.5, 0.4]}); break;
    case 'cell':   // the cellmate has already been awake for days: arms crossed, bored; he is quick to wake up
      add({who: 'leo', p: CELL, ...seq(at(n, t), [[-30, 'point', 'angry'], [at(n, R.cell + 0.7), 'shrug', 'worried']]), gaze: 'cam'});
      add({who: 'man', p: CELLMATE, act: 'cross', expr: 'smug', gaze: [-0.8, 1.5, 0.4]}); break;
    case 'judge':   // the cellmate explains the rules, bored, counting on his fingers
      add({who: 'man', p: CELLMATE, ...seq(at(n, t), [[-30, 'point', 'smirk'], [30, 'think', 'smug']]), gaze: [0.4, 1.5, 0.4]});
      add({who: 'leo', p: CELL, act: 'idle', expr: 'worried', gaze: [-1.2, 1.5, 0.6]}); break;
    case 'rules':
      add({who: 'man', p: CELLMATE, ...seq(at(n, t), [[-30, 'point', 'smirk'], [at(n, R.rules + 0.5), 'talk', 'neutral']]), gaze: 'cam'});
      add({who: 'leo', p: CELL, act: 'idle', expr: 'worried', gaze: [-1.2, 1.5, 0.6]}); break;
    case 'platform': case 'drop':   // the platform comes down from the top with food
      add({who: 'leo', p: CELL, act: n === 'drop' ? 'bounce' : 'point', expr: n === 'drop' ? 'worried' : 'surprised', gaze: [0, top + 0.5, Z]});
      add({who: 'man', p: CELLMATE, act: 'idle', expr: 'neutral', gaze: [0, top + 0.5, Z]}); break;
    case 'glutton': case 'greedy':   // the upper levels eat as much as they want
      add({who: 'goldman', p: onTray(-0.7, Z, t), ...seq(at(n, t), [[-30, 'idle', 'smug'], [at(n, R.glutton + 1.2), 'bounce', 'grin']]), gaze: 'cam'});
      if (n === 'greedy') {   // violence: a shove over the food
        add({who: 'rancher', p: onTray(0.9, Z + 0.1, t), ...seq(at(n, t), [[-30, 'bounce', 'grin'], [at(n, R.greedy + 0.5), 'push', 'angry']]), gaze: [-0.7, 1.5, Z]});
        add({who: 'goldman', p: onTray(-0.7, Z, t), act: 'shrug', expr: 'shock', gaze: [0.9, 1.5, Z]}); } break;
    case 'below':   // he looks down the shaft: nobody below has food
      add({who: 'leo', p: CELL, act: 'lookSide', expr: 'worried', gaze: [0, 40, Z]}); break;
    case 'arrive': case 'empty':   // what reaches level 21 is scraps
      add({who: 'leo', p: CELL, ...seq(at(n, t), n === 'arrive' ? [[-30, 'walk', 'worried']] : [[-30, 'slump', 'sad']]), gaze: 'cam'});
      add({who: 'man', p: CELLMATE, act: 'shrug', expr: 'sad', gaze: [0.4, 1.5, 0.4]}); break;
    case 'notworst':
      add({who: 'leo', p: CELL, act: 'shrug', expr: 'smirk', gaze: 'cam'});
      add({who: 'man', p: CELLMATE, act: 'idle', expr: 'worried', gaze: [0.4, 1.5, 0.4]}); break;
    case 'monthly': case 'shuffle':   // every month people are moved to other levels at random
      add({who: 'leo', p: CELL, act: 'think', expr: 'worried', gaze: [0, top, Z]});
      add({who: 'man', p: CELLMATE, act: 'cross', expr: 'neutral', gaze: [0, top, Z]}); break;
    case 'fall':   // moved to the bottom
      add({who: 'leo', p: BOT, act: 'bounce', expr: 'shock', gaze: 'cam'}); break;
    case 'bottom':
      add({who: 'leo', p: BOT, ...seq(at(n, t), [[-30, 'tired', 'sad'], [at(n, R.bottom + 1.8), 'slump', 'sad']]), gaze: 'cam'}); break;
    case 'decide':
      add({who: 'leo', p: BOT, ...seq(at(n, t), [[-30, 'slump', 'angry'], [at(n, R.decide + 1.2), 'think', 'worried']]), gaze: 'cam'}); break;
    case 'refuse':   // he walks towards the platform
      add({who: 'leo', p: [0, 0, 0.4 + 2.0 * ramp(t, R.refuse, R.refuse + 1.2)], act: 'walk', expr: 'angry', gaze: [0, 1.5, Z]}); break;
    case 'woman':   // alliance: she offers her hand
      add({who: 'youngwoman', p: onTray(1.1, Z + 0.1, t), ...seq(at(n, t), [[-30, 'walk', 'neutral'], [at(n, R.woman + 0.6), 'wave', 'happy']]), gaze: [-0.6, 1.5, Z]});
      add({who: 'leo', p: onTray(-0.6, Z - 0.1, t), act: 'idle', expr: 'surprised', gaze: [1.1, 1.5, Z]}); break;
    case 'pair': case 'feed': case 'deeper':   // they ride down and share the food with the levels they pass
      add({who: 'leo', p: onTray(-0.7, Z - 0.1, t), ...seq(at(n, t), n === 'feed' ? [[-30, 'present', 'happy']] : [[-30, 'talk', 'neutral']]), gaze: [0.7, 1.5, Z]});
      add({who: 'youngwoman', p: onTray(0.7, Z + 0.1, t), ...seq(at(n, t), n === 'feed' ? [[-30, 'present', 'happy']] : [[-30, 'point', 'neutral']]), gaze: [-0.7, 1.5, Z]});
      if (n === 'feed') {   // betrayal: the cellmate, back on the platform, takes the food for himself
        add({who: 'man', p: onTray(-1.3, Z - 0.2, t), act: 'bounce', expr: 'grin', gaze: [0.3, 1.5, Z]});
        fx.props.push('food'); } break;
    case 'dark':
      add({who: 'youngwoman', p: onTray(0.7, Z + 0.1, t), act: 'idle', expr: 'worried', gaze: [0, 0, Z]});
      add({who: 'leo', p: onTray(-0.7, Z - 0.1, t), act: 'idle', expr: 'worried', gaze: [0, 0, Z]}); break;
    case 'pit':   // the lowest level: nothing to eat; two prisoners fight over a scrap on the floor
      add({who: 'leo', p: onTray(-0.6, Z - 0.1, t), act: 'idle', expr: 'shock', gaze: [0, 1.5, Z - 3]});
      add({who: 'youngwoman', p: onTray(0.7, Z + 0.1, t), act: 'idle', expr: 'surprised', gaze: [0, 1.5, Z - 3]});
      add({who: 'magee', p: [-1.6, 0, 0.6], act: 'push', expr: 'rage', gaze: [-0.4, 1.5, 0.8]});
      add({who: 'shopper2', p: [-0.5, 0, 0.8], act: 'bounce', expr: 'shock', gaze: [-1.6, 1.5, 0.6]}); break;
    case 'idea':
      add({who: 'leo', p: onTray(-0.7, Z - 0.1, t), act: 'eureka', expr: 'happy', gaze: [0.7, 1.5, Z]});
      add({who: 'youngwoman', p: onTray(0.7, Z + 0.1, t), act: 'lookSide', expr: 'smirk', gaze: [-0.7, 1.5, Z]}); break;
    case 'note':   // the note is written
      add({who: 'youngwoman', p: onTray(0.4, Z + 0.1, t), act: 'present', expr: 'neutral', gaze: 'cam'});
      add({who: 'leo', p: onTray(-0.7, Z - 0.1, t), act: 'idle', expr: 'happy', gaze: [0.4, 1.5, Z]});
      fx.props.push('note:youngwoman'); break;
    case 'climb':   // the note goes up the shaft
      add({who: 'youngwoman', p: onTray(0.7, Z + 0.1, t), act: 'idle', expr: 'worried', gaze: [0, 30, Z - 3]});
      add({who: 'leo', p: onTray(-0.7, Z - 0.1, t), act: 'idle', expr: 'worried', gaze: [0, 30, Z - 3]});
      fx.noteUp = ramp(t, R.climb, R.feat); fx.props.push('noteUp:' + fx.noteUp.toFixed(3)); break;
    case 'feat':   // the sealed hatch at the bottom starts to open
      add({who: 'leo', p: BOT, act: 'idle', expr: 'surprised', gaze: [0, 1.5, -1]});
      add({who: 'youngwoman', p: [0.9, 0, 0.5], act: 'idle', expr: 'shock', gaze: [0, 1.5, -1]}); break;
    case 'reveal': case 'end':   // the light behind the hatch
      add({who: 'leo', p: BOT, act: 'idle', expr: n === 'end' ? 'worried' : 'surprised', gaze: [0, 1.5, -1]});
      add({who: 'youngwoman', p: [0.9, 0, 0.5], act: 'idle', expr: n === 'end' ? 'neutral' : 'shock', gaze: [0, 1.5, -1]}); break;
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 9, nStoryCars: 0, fx};
}
