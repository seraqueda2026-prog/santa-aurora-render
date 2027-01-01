// 08_tower camera: one take per beat, cuts every 1.5-2 s, whips on the big moves (the tray dropping, the shuffle, the
// fall, the climb), a slow push on the words that matter.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
const P = (x: number, y: number, z: number, r: number) => `pos:${x},${y},${z},${r}`;
export const PROPS: Props = {};
export const TAKES: Take[] = [
  {name: 'hook', why: 'the platform falls with food; he jolts awake; quick cuts between the two cellmates', keys: [K(R.hook, ['leo', 'man'], 'MS', 6, 4, 46, {push: 1.0}), K(0.9, 'leo', 'MCU', -12, 2, 40, {move: 'whip', dur: 0.25, push: 1.0}), K(1.8, 'man', 'MCU', 14, 2, 40, {move: 'whip', dur: 0.25, push: 1.0}), K(2.7, ['leo', 'man'], 'MS', -8, 6, 46, {move: 'whip', dur: 0.25}), K(3.5, 'leo', 'CU', -6, 2, 40, {move: 'whip', dur: 0.2, push: 1.0}), K(4.3, 'man', 'MS', 10, 0, 44, {move: 'whip', dur: 0.25}), K(5.1, ['leo', 'man'], 'MS', 0, 4, 46, {move: 'whip', dur: 0.25, push: 1.0})]},
  {name: 'cell', why: 'he wakes up', keys: [K(R.cell, ['leo', 'man'], 'MS', -10, 2, 44, {push: 1.0})]},
  {name: 'man', why: 'the stranger explains the rules', keys: [K(R.judge, ['man', 'leo'], 'MS', 0, 4, 46, {push: 1.0})]},
  {name: 'rules', why: 'every day a tray of food comes down', keys: [K(R.rules, ['man', 'leo'], 'MS', 0, 2, 46, {push: 1.0})]},
  {name: 'platform', why: 'the tray comes down the shaft', keys: [K(R.platform, 'leo', 'MS', 0, 8, 50, {move: 'pullpush', dur: 1.2, push: 1.04})]},
  {name: 'drop', why: 'food passes his floor', keys: [K(R.drop, 'leo', 'MS', -6, 8, 50, {move: 'whip', dur: 0.3})]},
  {name: 'glutton', why: 'the first one eats everything', keys: [K(R.glutton, 'goldman', 'MS', 10, 6, 44, {push: 1.05})]},
  {name: 'greedy', why: 'nobody cares who is below', keys: [K(R.greedy, ['goldman', 'rancher'], 'MS', -14, 6, 46, {push: 1.05})]},
  {name: 'below', why: 'he looks down the shaft', keys: [K(R.below, 'leo', 'MS', 0, 6, 50, {move: 'pullpush', dur: 1.2})]},
  {name: 'arrive', why: 'almost everything is gone', keys: [K(R.arrive, ['leo', 'goldman'], 'MS', 8, 4, 44, {move: 'arc', dur: 0.9})]},
  {name: 'empty', why: 'what is left', keys: [K(R.empty, 'leo', 'MCU', -8, 2, 40, {push: 1.06})]},
  {name: 'notworst', why: 'but that is not the worst', keys: [K(R.notworst, 'leo', 'MS', 6, 2, 44, {push: 1.04})]},
  {name: 'monthly', why: 'every month the prisoners are moved', keys: [K(R.monthly, 'man', 'MS', 0, 6, 50, {move: 'pullpush', dur: 1.5, push: 1.05})]},
  {name: 'shuffle', why: 'the shuffle', keys: [K(R.shuffle, 'leo', 'MCU', 14, 2, 40, {move: 'whip', dur: 0.25})]},
  {name: 'fall', why: 'he wakes at the bottom', keys: [K(R.fall, 'leo', 'WS', 0, 8, 52, {move: 'whip', dur: 0.3})]},
  {name: 'bottom', why: 'the bottom, no food, no choice', keys: [K(R.bottom, 'leo', 'MS', 10, 4, 46, {push: 1.05})]},
  {name: 'decide', why: 'he decides not to accept it', keys: [K(R.decide, 'leo', 'MCU', -10, 2, 40, {push: 1.08})]},
  {name: 'refuse', why: 'he walks to the tray', keys: [K(R.refuse, 'leo', 'FS', 8, 4, 46, {move: 'arc', dur: 1.0})]},
  {name: 'woman', why: 'he meets a woman who wants to change the system', keys: [K(R.woman, ['youngwoman', 'leo'], 'MS', 12, 4, 46, {push: 1.04})]},
  {name: 'pair', why: 'the two of them ride the tray', keys: [K(R.pair, ['leo', 'youngwoman'], 'MS', -8, 4, 46, {push: 1.05})]},
  {name: 'feed', why: 'feeding everyone on the way down', keys: [K(R.feed, ['leo', 'youngwoman'], 'MS', 14, 6, 46, {push: 1.04}), K(R.feed + 1.0, 'man', 'MCU', -10, 2, 42, {move: 'whip', dur: 0.25})]},
  {name: 'deeper', why: 'the lower floors hide worse things', keys: [K(R.deeper, ['leo', 'youngwoman'], 'MS', 0, 6, 50, {move: 'pullpush', dur: 1.5})]},
  {name: 'dark', why: 'the dark bottom', keys: [K(R.dark, 'youngwoman', 'MCU', -6, 2, 40, {push: 1.06})]},
  {name: 'pit', why: 'what they find', keys: [K(R.pit, ['leo', 'youngwoman'], 'MS', 8, -6, 46, {push: 1.04}), K(R.pit + 0.9, ['magee', 'shopper2'], 'MS', 0, 4, 46, {move: 'whip', dur: 0.25})]},
  {name: 'idea', why: 'an idea', keys: [K(R.idea, 'leo', 'MCU', -12, 2, 40, {move: 'pullpush', dur: 0.5, push: 1.1})]},
  {name: 'note', why: 'a message to whoever controls the place', keys: [K(R.note, 'youngwoman', 'MCU', 6, 2, 40, {push: 1.05})]},
  {name: 'climb', why: 'they have to reach the last floor', keys: [K(R.climb, 'youngwoman', 'MS', 0, 14, 50, {move: 'pullpush', dur: 1.0})]},
  {name: 'feat', why: 'something nobody has ever done', keys: [K(R.feat, ['leo', 'youngwoman'], 'MS', 0, 2, 48, {push: 1.04})]},
  {name: 'reveal', why: 'the sky at the top', keys: [K(R.reveal, ['leo', 'youngwoman'], 'WS', 0, 2, 50, {move: 'pullpush', dur: 1.2})]},
  {name: 'end', why: 'the message and the view', keys: [K(R.end, ['leo', 'youngwoman'], 'MS', 0, 2, 46, {push: 1.03})]},
];
export const KICKS: Kick[] = [{t: R.drop, a: 0.6, z: 0.02}, {t: R.greedy, a: 0.4, z: 0.02}, {t: R.fall, a: 0.9, z: 0.03}, {t: R.decide, a: 0.6, z: 0.02}, {t: R.feat, a: 0.5, z: 0.02}];
export const WHIPS: Whip[] = [{t: R.platform, s: 1}, {t: R.shuffle, s: -1}, {t: R.fall, s: 1}, {t: R.woman, s: -1}, {t: R.reveal, s: -1}];
export const FLASHES: Flash[] = [];
