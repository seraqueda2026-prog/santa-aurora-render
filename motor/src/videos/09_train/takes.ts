// 09_train camera: a cut every 1.5-2 s, whips between the cars, punch-ins on the words that matter, a glide on the wide shots.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
// the train as a whole, framed from outside (subject 'prop:train')
export const PROPS: Props = {train: [[0, 1.6, 0], [2.6, 2.2, 22]]};
export const TAKES: Take[] = [
  {name: 'hook', why: 'a guard shoves a passenger into the door', keys: [K(R.hook, ['cop', 'shopper'], 'MS', 8, 4, 46, {push: 1.04}), K(R.hook + 0.9, 'shopper', 'MCU', -10, 2, 40, {move: 'whip', dur: 0.25, push: 1.05}), K(R.hook + 1.8, 'cop', 'MCU', 14, 2, 40, {move: 'whip', dur: 0.25}), K(R.hook + 2.6, ['shopper', 'cop'], 'MS', 0, 4, 46, {move: 'whip', dur: 0.25})]},
  {name: 'ext1', why: 'a far zoom over the train and the forest', keys: [K(R.ext1, 'prop:train', 'EWS', 28, 12, 50, {move: 'pullpush', dur: 1.9})]},
  {name: 'ext2', why: 'the train through the forest and the hills', keys: [K(R.ext2, 'prop:train', 'EWS', -52, 9, 50, {move: 'arc', dur: 1.4})]},
  {name: 'tail1', why: 'the tail section', keys: [K(R.tail1, ['grandma', 'kid'], 'MS', 0, 4, 46, {push: 1.04}), K(R.tail1 + 1.0, 'kid', 'CU', 20, 2, 40, {move: 'whip', dur: 0.25})]},
  {name: 'ext3', why: 'the snow going past the window', keys: [K(R.ext3, 'rancher', 'MCU', 70, 2, 44, {move: 'pullpush', dur: 1.6})]},
  {name: 'rule', why: 'the rule of the train', keys: [K(R.rule, 'cop', 'MS', -10, 2, 44, {push: 1.04}), K(R.rule + 1.0, 'shopper', 'MCU', 14, 2, 40, {move: 'whip', dur: 0.25})]},
  {name: 'front1', why: 'those born at the front stay at the front', keys: [K(R.front1, 'magee', 'MCU', 10, 16, 40, {push: 1.04}), K(R.front1 + 1.0, 'goldman', 'MCU', -10, 16, 40, {move: 'whip', dur: 0.25})]},
  {name: 'tail2', why: 'whoever is born at the back', keys: [K(R.tail2, 'shopper2', 'MCU', -8, 2, 40, {push: 1.05}), K(R.tail2 + 1.2, 'cop', 'MS', 12, 2, 46, {move: 'whip', dur: 0.25})]},
  {name: 'front2', why: 'sushi and parties', keys: [K(R.front2, 'magee', 'MCU', -6, 16, 40, {push: 1.04}), K(R.front2 + 0.9, 'goldman', 'MCU', 8, 16, 40, {move: 'whip', dur: 0.25})]},
  {name: 'front3', why: 'the sushi', keys: [K(R.front3, 'goldman', 'MCU', 14, 24, 40, {move: 'whip', dur: 0.25, push: 1.06})]},
  {name: 'tail3', why: 'the protein bars', keys: [K(R.tail3, ['grandma', 'thief'], 'MS', 0, 2, 46, {push: 1.04})]},
  {name: 'bars', why: 'a bar of protein', keys: [K(R.bars, 'shopper', 'CU', -12, 0, 40, {move: 'whip', dur: 0.25})]},
  {name: 'guard', why: 'the armed guard', keys: [K(R.guard, 'cop', 'MCU', 10, 2, 42, {push: 1.05})]},
  {name: 'shove', why: 'whoever complains gets hit', keys: [K(R.shove, ['cop', 'shopper2', 'rancher'], 'MS', -4, 2, 46, {move: 'whip', dur: 0.25}), K(R.shove + 0.7, 'shopper2', 'CU', 14, 2, 40, {move: 'whip', dur: 0.25})]},
  {name: 'sistema', why: 'the system lasts for years', keys: [K(R.sistema, 'rancher', 'MCU', -16, 2, 40, {push: 1.04})]},
  {name: 'curtis0', why: 'Curtis decides', keys: [K(R.curtis0, 'rancher', 'CU', 12, 2, 40, {move: 'whip', dur: 0.25, push: 1.06})]},
  {name: 'bunks', why: 'behind them nobody sees the rest', keys: [K(R.bunks, ['grandma', 'kid'], 'WS', 0, 6, 50, {move: 'pullpush', dur: 1.4})]},
  {name: 'people', why: 'they sleep packed together', keys: [K(R.people, ['shopper', 'shopper2', 'thief'], 'MS', 0, 6, 46, {push: 1.04})]},
  {name: 'queue', why: 'the same food every day', keys: [K(R.queue, ['shopper', 'grandma'], 'WS', -22, 8, 50, {move: 'arc', dur: 1.2})]},
  {name: 'doors', why: 'the doors slam every morning', keys: [K(R.doors, ['cop', 'rancher'], 'FS', -8, -6, 50, {push: 1.04})]},
  {name: 'punish', why: 'punished in front of everyone', keys: [K(R.punish, ['cop', 'shopper', 'rancher'], 'MS', 6, 2, 52, {push: 1.02}), K(R.punish + 1.2, 'grandma', 'MS', -12, 2, 44, {move: 'whip', dur: 0.25})]},
  {name: 'lead', why: 'Curtis leads', keys: [K(R.lead, ['rancher', 'thief'], 'MS', 180, 4, 46, {move: 'pullpush', dur: 1.0})]},
  {name: 'run', why: 'the revolt goes car by car', keys: [K(R.run, 'rancher', 'MCU', 0, 2, 40, {move: 'pullpush', dur: 1.0})]},
  {name: 'cars', why: 'a new door, a new car', keys: [K(R.cars, ['bakergirl', 'rancher'], 'MS', -20, 4, 46, {move: 'whip', dur: 0.25})]},
  {name: 'green', why: 'the greenhouse', keys: [K(R.green, 'bakergirl', 'MS', -12, 2, 44, {push: 1.04})]},
  {name: 'aqua', why: 'the aquarium', keys: [K(R.aqua, 'kid', 'CU', -8, 2, 40, {move: 'whip', dur: 0.25}), K(R.aqua + 1.2, ['kid', 'bakergirl'], 'MS', 10, 2, 46, {move: 'whip', dur: 0.25})]},
  {name: 'school', why: 'children who never saw outside', keys: [K(R.school, 'kid', 'MS', 0, 3, 46, {push: 1.03})]},
  {name: 'victory', why: 'every victory', keys: [K(R.victory, 'rancher', 'MCU', 0, 2, 40, {push: 1.06}), K(R.victory + 1.0, 'thief', 'MCU', -16, 2, 40, {move: 'whip', dur: 0.25})]},
  {name: 'step', why: 'a step further', keys: [K(R.step, 'rancher', 'MS', -24, 2, 46, {move: 'pullpush', dur: 1.0})]},
  {name: 'front5', why: 'at the front', keys: [K(R.front5, ['rancher', 'cop'], 'MS', -6, 2, 46, {move: 'whip', dur: 0.25})]},
  {name: 'truth', why: 'he finds out the truth', keys: [K(R.truth, 'rancher', 'CU', -10, 2, 40, {push: 1.06})]},
  {name: 'notchance', why: 'it was not chance', keys: [K(R.notchance, 'judge', 'MS', 0, 2, 44, {push: 1.04})]},
  {name: 'plan', why: 'it was planned', keys: [K(R.plan, ['judge', 'rancher'], 'MS', -10, 2, 46, {push: 1.04})]},
  {name: 'gauge', why: 'the number the system accepts', keys: [K(R.gauge, ['judge', 'rancher'], 'MS', 8, 2, 46, {push: 1.04}), K(R.gauge + 1.0, 'rancher', 'CU', 70, 6, 40, {move: 'whip', dur: 0.25})]},
  {name: 'herd', why: 'the rebels are used', keys: [K(R.herd, ['cop', 'thief'], 'MS', 0, 4, 46, {move: 'whip', dur: 0.25})]},
  {name: 'shock', why: 'he was only a piece', keys: [K(R.shock, 'rancher', 'CU', 0, 2, 40, {move: 'whip', dur: 0.25, push: 1.08})]},
  {name: 'pawn', why: 'a piece on the board', keys: [K(R.pawn, ['judge', 'rancher'], 'MS', 0, 2, 46, {push: 1.04})]},
  {name: 'wilford', why: 'the man who controls the train', keys: [K(R.wilford, 'judge', 'CU', -6, 2, 40, {push: 1.05})]},
  {name: 'offer', why: 'the top job', keys: [K(R.offer, ['judge', 'rancher'], 'MS', 6, 2, 46, {push: 1.04})]},
  {name: 'decide', why: 'he has to decide', keys: [K(R.decide, 'rancher', 'CU', -14, 2, 40, {push: 1.05})]},
  {name: 'final', why: 'the power he just broke', keys: [K(R.final, 'rancher', 'MS', 20, 4, 46, {move: 'pullpush', dur: 1.0})]},
  {name: 'endwin', why: 'the last hold on the snow', keys: [K(R.endwin, 'rancher', 'MS', -30, 2, 46, {push: 1.03})]},
];
export const KICKS: Kick[] = [{t: R.hook, a: 0.5, z: 0.02}, {t: R.shove, a: 0.6, z: 0.02}, {t: R.punish, a: 0.5, z: 0.02}, {t: R.truth, a: 0.4, z: 0.02}, {t: R.shock, a: 0.5, z: 0.02}];
export const WHIPS: Whip[] = [{t: R.ext2, s: 1}, {t: R.front1, s: -1}, {t: R.tail2, s: 1}, {t: R.lead, s: -1}, {t: R.aqua, s: 1}, {t: R.shock, s: -1}, {t: R.wilford, s: 1}];
export const FLASHES: Flash[] = [];
