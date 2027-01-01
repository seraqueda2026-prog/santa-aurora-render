// 09_train staging, following the film: a train that never stops, the tail section behind the guards, the front cars with
// their sushi and parties, the greenhouse, the aquarium and the school, and the office at the front where the revolt is
// revealed as planned. Curtis (the rancher) leads the revolt car by car.
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {SHOT_REAL as R} from './timeline';
export {TOTAL, shotAt};
export type Fx = {car: string; gauge: number};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: Fx};
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ramp = (t: number, a: number, b: number) => cl((t - a) / (b - a));
const at = (n: string, t: number) => Math.round((t - R[n]) * 30);
/** the car kind of each shot: tail, front, green, aqua, school, office, or out (the snow outside) */
export const CAR_OF: Record<string, string> = {
  hook: 'tail', ext1: 'out', ext2: 'out', ext3: 'tail', tail1: 'tail', rule: 'tail', front1: 'front', tail2: 'tail',
  front2: 'front', front3: 'front', tail3: 'tail', bars: 'tail', guard: 'tail', shove: 'tail', sistema: 'tail', curtis0: 'tail',
  bunks: 'tail', people: 'tail', queue: 'tail', doors: 'tail', punish: 'tail', lead: 'tail', run: 'tail', cars: 'tail',
  green: 'green', aqua: 'aqua', school: 'school', victory: 'tail', step: 'tail', front5: 'front', truth: 'front',
  notchance: 'office', plan: 'office', gauge: 'office', herd: 'tail', shock: 'front', pawn: 'office', wilford: 'office',
  offer: 'office', decide: 'office', final: 'office', endwin: 'office',
};
export function stage(f: number): Stage {
  const s = shotAt(f), n = s.name, t = f / 30, P: PersonP[] = [];
  const add = (o: PersonP) => { P.push(o); };
  const car = CAR_OF[n] ?? 'tail';
  const fx: Fx = {car, gauge: n === 'gauge' ? ramp(t, R.gauge + 0.3, R.gauge + 2.2) : n === 'plan' || n === 'notchance' ? 0.15 : n === 'pawn' ? 0.5 : 0.85};
  const I: V3 = [0, 0, 0];   // a standing spot
  switch (n) {
    // ---- the tail: the guards keep the back of the train ----
    case 'hook':   // action first: a guard shoves a passenger into the door; Curtis watches
      add({who: 'cop', p: [0.3, 0, 1.2], ...seq(at(n, t), [[-30, 'push', 'angry'], [40, 'idle', 'angry']]), gaze: [-0.9, 1.5, 1.0]});
      add({who: 'shopper', p: [-0.9, 0, 1.0], ...seq(at(n, t), [[-30, 'bounce', 'shock'], [30, 'slump', 'worried']]), gaze: [0.3, 1.5, 1.2]});
      add({who: 'rancher', p: [-0.2, 0, -1.6], act: 'idle', expr: 'angry', gaze: [0, 1.5, 1.0]}); break;
    case 'tail1':
      add({who: 'grandma', p: [-1.2, 0, 0], act: 'idle', expr: 'tired', gaze: [0, 1.5, 4]});
      add({who: 'kid', p: [0.6, 0, 0.6], act: 'idle', expr: 'sad', gaze: [0, 1.5, 4]}); break;
    case 'rule':   // the rule of the train, said by a guard with a stick
      add({who: 'cop', p: [0, 0, -2], act: 'point', expr: 'angry', gaze: [-0.9, 1.5, 2]});
      add({who: 'shopper', p: [-1, 0, 2], act: 'idle', expr: 'sad', gaze: [0.8, 1.5, -2]}); break;
    case 'tail2':   // whoever is born at the back stays there
      add({who: 'shopper2', p: [0, 0, 1], ...seq(at(n, t), [[-30, 'slump', 'sad']]), gaze: [0, 1.5, 4]});
      add({who: 'cop', p: [1.2, 0, -1], act: 'idle', expr: 'smirk', gaze: [-0.8, 1.5, 1]}); break;
    case 'tail3':   // the protein bars
      add({who: 'grandma', p: [-1, 0, 2], act: 'idle', expr: 'tired', gaze: [0.6, 1.5, 2]});
      add({who: 'thief', p: [0.6, 0, 2.5], act: 'idle', expr: 'tired', gaze: [-0.6, 1.5, 2]}); break;
    case 'bars':   // a bar of protein, held out in a hand
      add({who: 'shopper', p: [-0.4, 0, 1.8], act: 'idle', expr: 'sad', gaze: [0.2, 1.5, 3]}); break;
    case 'guard':
      add({who: 'cop', p: [0.4, 0, -2], act: 'idle', expr: 'angry', gaze: 'cam'}); break;
    case 'shove':  // whoever complains gets hit
      add({who: 'cop', p: [0, 0, 0.8], ...seq(at(n, t), [[-30, 'push', 'angry'], [24, 'idle', 'angry']]), gaze: [-0.4, 1.5, 0.6]});
      add({who: 'shopper2', p: [-0.4, 0, 0.6], ...seq(at(n, t), [[-30, 'bounce', 'shock'], [22, 'slump', 'worried']]), gaze: [0, 1.5, 0.8]});
      add({who: 'rancher', p: [0.9, 0, 0.7], ...seq(at(n, t), [[-30, 'push', 'angry'], [20, 'idle', 'angry']]), gaze: [-0.4, 1.5, 0.8]}); break;
    case 'sistema':   // the system goes on for years
      add({who: 'rancher', p: [-0.5, 0, -1], act: 'think', expr: 'worried', gaze: [0.5, 1.5, 3]}); break;
    case 'curtis0':   // Curtis decides to open the first door
      add({who: 'rancher', p: [-0.4, 0, -1], ...seq(at(n, t), [[-30, 'think', 'worried'], [20, 'bounce', 'angry']]), gaze: [0.5, 1.5, 3]}); break;
    case 'bunks':   // behind them nobody sees the rest of the train
      add({who: 'grandma', p: [0, 0, -2], act: 'tired', expr: 'tired', gaze: [0, 1.5, 4]});
      add({who: 'kid', p: [1.0, 0, 1], act: 'idle', expr: 'closed', gaze: [0, 1.5, 4]}); break;
    case 'people':   // they sleep packed together
      add({who: 'shopper', p: [-0.8, 0, 1], act: 'slump', expr: 'closed', gaze: [0, 1.5, 4]});
      add({who: 'shopper2', p: [0.6, 0, 1.4], act: 'idle', expr: 'closed', gaze: [0, 1.5, 4]});
      add({who: 'thief', p: [0, 0, -0.8], act: 'idle', expr: 'tired', gaze: [0, 1.5, 4]}); break;
    case 'queue':
      add({who: 'shopper', p: [-1, 0, 2], ...seq(at(n, t), [[-30, 'walk', 'neutral']]), gaze: [0, 1.5, 4]});
      add({who: 'grandma', p: [0, 0, 0], act: 'walk', expr: 'neutral', gaze: [0, 1.5, 4]});
      add({who: 'kid', p: [1.1, 0, -1], act: 'idle', expr: 'neutral', gaze: [0, 1.5, 4]}); break;
    case 'doors':   // every morning the doors slam
      add({who: 'cop', p: [0, 0, -3], act: 'push', expr: 'angry', gaze: [0, 1.5, 3]});
      add({who: 'rancher', p: [-0.2, 0, -1], act: 'lookSide', expr: 'worried', gaze: [0, 1.5, 3]}); break;
    case 'punish':   // whoever tries to leave is punished in front of everyone
      add({who: 'cop', p: [0, 0, 2], ...seq(at(n, t), [[-30, 'push', 'angry'], [26, 'idle', 'angry']]), gaze: [-0.4, 1.5, 0]});
      add({who: 'rancher', p: [1.2, 0, 1.6], ...seq(at(n, t), [[-30, 'push', 'angry'], [24, 'bounce', 'angry']]), gaze: [-0.4, 1.5, 2]});
      add({who: 'shopper', p: [-0.4, 0, 0], act: 'slump', expr: 'shock', gaze: [0, 1.5, 2]});
      add({who: 'grandma', p: [1.2, 0, -1], act: 'idle', expr: 'shock', gaze: [0, 1.5, 2]}); break;
    case 'lead':   // Curtis leads the revolt
      add({who: 'rancher', p: [0, 0, -1], act: 'walk', expr: 'angry', gaze: [0, 1.5, -6]});
      add({who: 'thief', p: [-0.8, 0, -1.5], act: 'walk', expr: 'angry', gaze: [0, 1.5, -6]});
      add({who: 'shopper', p: [0.8, 0, -1.5], act: 'walk', expr: 'worried', gaze: [0, 1.5, -6]}); break;
    case 'run':   // the revolt goes car by car
      add({who: 'rancher', p: [0, 0, 0], ...seq(at(n, t), [[-30, 'walk', 'angry'], [16, 'bounce', 'angry']]), gaze: [0, 1.5, -6]});
      add({who: 'thief', p: [-0.8, 0, -1], act: 'walk', expr: 'angry', gaze: [0, 1.5, -6]}); break;
    case 'cars':   // a new door, a new car
      add({who: 'bakergirl', p: [0, 0, 0], act: 'walk', expr: 'happy', gaze: [0, 1.5, -6]});
      add({who: 'rancher', p: [-0.6, 0, -0.8], ...seq(at(n, t), [[-30, 'walk', 'angry'], [18, 'push', 'angry']]), gaze: [0, 1.5, -6]}); break;
    // ---- the front: the rich, and the greenhouse, the aquarium and the school along the way ----
    case 'front1':   // those born at the front stay at the front
      add({who: 'goldman', p: [-1, 0, -6.85], sit: true, act: 'idle', expr: 'smug', gaze: [0, 1.5, 4]});
      add({who: 'magee', p: [1, 0, -0.85], sit: true, act: 'talk', expr: 'smirk', gaze: [-1, 1.5, 4]}); break;
    case 'front2':   // sushi and parties
      add({who: 'goldman', p: [-1, 0, -6.85], sit: true, act: 'present', expr: 'happy', gaze: [0, 1.5, 4]});
      add({who: 'magee', p: [1, 0, -0.85], sit: true, act: 'talk', expr: 'grin', gaze: [-1, 1.5, 4]}); break;
    case 'front3':   // a close look at the sushi
      add({who: 'goldman', p: [-1, 0, -6.85], sit: true, act: 'point', expr: 'happy', gaze: [0, 1.0, 0]}); break;
    case 'green':   // the greenhouse
      add({who: 'bakergirl', p: [-0.5, 0, 0], act: 'idle', expr: 'happy', gaze: [0, 1.5, 4]});
      add({who: 'grandma', p: [0.8, 0, -1], act: 'idle', expr: 'surprised', gaze: [-0.4, 1.5, 4]}); break;
    case 'aqua':   // the aquarium
      add({who: 'kid', p: [-0.4, 0, 0], act: 'idle', expr: 'surprised', gaze: [1.2, 1.5, 0]});
      add({who: 'bakergirl', p: [0.7, 0, -1], act: 'idle', expr: 'happy', gaze: [1.2, 1.5, 0]}); break;
    case 'school':   // a classroom: the teacher at the board, a child in front of the camera
      add({who: 'kid', p: [-0.2, 0, 0], act: 'idle', expr: 'surprised', gaze: [0, 1.5, 4]});
      add({who: 'bakergirl', p: [0.4, 0, -16.5], act: 'present', expr: 'neutral', gaze: [0, 1.5, 4]}); break;
    case 'victory':   // every victory is a step further
      add({who: 'rancher', p: [0, 0, 0], act: 'cheer', expr: 'happy', gaze: 'cam'});
      add({who: 'thief', p: [-1, 0, 0.8], act: 'cheer', expr: 'happy', gaze: [0.5, 1.5, 4]}); break;
    case 'step':
      add({who: 'rancher', p: [0, 0, 0], act: 'walk', expr: 'happy', gaze: [0, 1.5, -6]}); break;
    case 'front5':   // up at the front, the door
      add({who: 'rancher', p: [0, 0, -3], act: 'walk', expr: 'worried', gaze: [0, 1.5, 4]});
      add({who: 'cop', p: [0.6, 0, 4], act: 'idle', expr: 'angry', gaze: [0, 1.5, -3]}); break;
    case 'truth':   // he finds out the truth
      add({who: 'rancher', p: [0, 0, 0], ...seq(at(n, t), [[-30, 'idle', 'shock']]), gaze: 'cam'}); break;
    // ---- the office at the front ----
    case 'notchance':   // the revolt was not chance
      add({who: 'judge', p: [0, 0, -4], act: 'idle', expr: 'smug', gaze: 'cam'}); break;
    case 'plan':   // it was planned
      add({who: 'judge', p: [0, 0, -4], act: 'talk', expr: 'smirk', gaze: [0, 1.5, 0]});
      add({who: 'rancher', p: [0, 0, 2], act: 'idle', expr: 'worried', gaze: [0, 1.5, -4]}); break;
    case 'gauge':   // the number the system accepts
      add({who: 'judge', p: [0, 0, -4], act: 'idle', expr: 'neutral', gaze: [-2, 1.9, 2]});
      add({who: 'rancher', p: [-0.4, 0, 0.8], act: 'lookSide', expr: 'worried', gaze: [-2, 1.9, 2]}); break;
    case 'herd':   // the rebels are used for it
      add({who: 'cop', p: [0, 0, -3], act: 'point', expr: 'angry', gaze: [0, 1.5, 3]});
      add({who: 'thief', p: [0, 0, 0], act: 'walk', expr: 'sad', gaze: [0, 1.5, 4]});
      add({who: 'shopper', p: [-0.8, 0, 0], act: 'walk', expr: 'sad', gaze: [0, 1.5, 4]});
      add({who: 'grandma', p: [0.8, 0, 0.5], act: 'walk', expr: 'sad', gaze: [0, 1.5, 4]}); break;
    case 'shock':   // he was only a piece
      add({who: 'rancher', p: [0, 0, 0], ...seq(at(n, t), [[-30, 'bounce', 'shock'], [20, 'idle', 'worried']]), gaze: 'cam'}); break;
    case 'pawn':
      add({who: 'judge', p: [0, 0, -4], act: 'talk', expr: 'smirk', gaze: [0, 1.5, 2]});
      add({who: 'rancher', p: [0, 0, 0], act: 'idle', expr: 'worried', gaze: [0, 1.5, -4]}); break;
    case 'wilford':   // the man who controls the train
      add({who: 'judge', p: [0, 0, -4], act: 'talk', expr: 'smug', gaze: 'cam'}); break;
    case 'offer':   // the top job of the machine
      add({who: 'judge', p: [0, 0, -4], act: 'present', expr: 'smirk', gaze: [0, 1.5, 2]});
      add({who: 'rancher', p: [0, 0, 0], act: 'think', expr: 'worried', gaze: [0, 1.5, -4]}); break;
    case 'decide':
      add({who: 'rancher', p: [0, 0, 0], ...seq(at(n, t), [[-30, 'think', 'worried']]), gaze: [0, 1.5, -6]}); break;
    case 'final':
      add({who: 'rancher', p: [0, 0, 0], act: 'idle', expr: 'worried', gaze: [0, 1.5, -6]}); break;
    case 'endwin':   // the last hold, the snow outside
      add({who: 'rancher', p: [0, 0, 0], act: 'idle', expr: 'neutral', gaze: [0, 1.5, -6]}); break;
    // ---- the snow outside: the train on its track, a man on the snow looking at it ----
    case 'ext1': case 'ext2': break;   // the far view: only the train and the forest, nobody outside
    case 'ext3':   // the train runs on: Curtis at a window, the snow going past
      add({who: 'rancher', p: [-0.6, 0, 0], act: 'walk', expr: 'worried', gaze: [-2.6, 1.5, 0]}); break;
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 9, nStoryCars: 0, fx};
}
