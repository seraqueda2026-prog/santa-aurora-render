// 06_chalk camera. az 0 = camera on +z looking -z (from the river side toward the town hall).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
import {SX, TOWER, CORETO, WALLS, RING, GUARDS, BIRD, MAYOR_T, WT} from './places';
const P = (x: number, y: number, z: number, r: number) => `pos:${x},${y},${z},${r}`;
const CLOCK = (r: number, y = TOWER.clockY) => P(TOWER.x, y, TOWER.z + TOWER.w / 2 + 0.1, r);
export const PROPS: Props = {};
export const TAKES: Take[] = [
  {name: 'dawn', why: 'first frame: at dawn a boy draws a glowing wall in the air', keys: [K(R.dawn, ['chalkboy', P(WALLS[0][0], 1.2, WALLS[0][1], 1.3)], 'MS', 22, 6, 44, {push: 1.06})]},
  {name: 'walls', why: 'he runs down the street drawing walls in front of everyone', keys: [K(R.walls, 'chalkboy', 'WS', 18, 12, 46, {push: 1.04, track: 14})]},
  {name: 'baker', why: 'the baker walks face-first into one (bread flies)', keys: [K(R.baker, ['baker', P(WALLS[0][0], 1.1, WALLS[0][1], 1.2)], 'FS', 30, 8, 46, {push: 1.05})]},
  {name: 'postman', why: 'the postman crashes his bike into another', keys: [K(R.postman, P(WALLS[2][0] - 1.2, 0.8, WALLS[2][1] + 0.2, 1.6), 'FS', 28, 8, 46, {push: 1.05})]},
  {name: 'mayor', why: 'the mayor orders his chalk confiscated', keys: [K(R.mayor, ['mayor', 'cop'], 'MS', 12, 6, 44, {push: 1.05})]},
  {name: 'guard', why: 'the guard scribbles by mistake: a ring wall, and he is stuck outside', keys: [K(R.guard, 'cop', 'MS', 20, 6, 42, {push: 1.05}),
    K(WT.preso - 0.2, P(RING.x + 0.6, 0.8, RING.z + 0.4, 3.0), 'FS', 24, 26, 48, {move: 'pullpush', dur: 0.45, push: 1.04})]},
  {name: 'ignore', why: 'the boy does not care', keys: [K(R.ignore, 'chalkboy', 'MS', -20, 4, 42, {push: 1.06})]},
  {name: 'coreto', why: 'up on the bandstand he draws a giant slide', keys: [K(R.coreto, ['chalkboy', P(SX, 3.8, CORETO.z + 1.2, 1.2)], 'FS', 10, 3, 52, {push: 1.05}), K(17.3, 'chalkboy', 'MS', 8, 9, 50, {dur: 1.1, push: 1.05})]},
  {name: 'slide', why: 'the whole slide: from over the square straight down to the river', keys: [K(R.slide, P(SX, 3.5, 4, 7), 'FS', 60, 28, 56, {push: 1.04, arc: 8})]},
  {name: 'crazy', why: 'the townspeople think he has gone mad', keys: [K(R.crazy, ['woman', 'shopper2', 'grandma'], 'MS', 14, 6, 44, {push: 1.05})]},
  {name: 'hurry', why: 'he had to finish before noon (the clock)', keys: [K(R.hurry, 'chalkboy', 'MS', -22, 8, 50, {push: 1.06}),
    K(26.2, CLOCK(2.4), 'FS', 0, -10, 40, {move: 'whip', dur: 0.35, blur: 3, push: 1.06})]},
  {name: 'noon', why: 'noon: the bell, the sky goes dark', keys: [K(R.noon, CLOCK(3.2, 20), 'FS', 0, -12, 44, {push: 1.06}),
    K(WT.escureceu - 0.2, P(SX, 24, -8, 9), 'FS', 8, -26, 56, {move: 'pullpush', dur: 0.6, push: 1.03})]},
  {name: 'notRain', why: 'everyone looks up: it is not rain', keys: [K(R.notRain, ['woman', 'shopper2'], 'MS', 10, 4, 44, {push: 1.06})]},
  {name: 'hail', why: 'hail the size of watermelons', keys: [K(R.hail, P(SX - 3, 1.4, 4, 4.5), 'FS', 18, 14, 50, {push: 1.04})]},
  {name: 'rule', why: '(the rule) whatever you draw comes alive: a girl draws a bird', keys: [K(R.rule, ['bakergirl', P(BIRD[0], BIRD[1], BIRD[2], 0.6)], 'MS', 12, 4, 42, {push: 1.06})]},
  {name: 'thirty', why: 'but only for thirty seconds: then smoke', keys: [K(R.thirty, P(BIRD[0] + 0.3, BIRD[1], BIRD[2], 1.0), 'FS', 6, 4, 42, {push: 1.06})]},
  {name: 'shields', why: 'the guards draw shields over their heads', keys: [K(R.shields, P((GUARDS[0][0] + GUARDS[1][0]) / 2, 1.5, (GUARDS[0][2] + GUARDS[1][2]) / 2, 2.0), 'FS', 34, 8, 46, {push: 1.05})]},
  {name: 'vanish', why: 'the shield vanishes ... bonk', keys: [K(R.vanish, 'cop', 'MS', 26, 6, 42, {push: 1.06})]},
  {name: 'slideWork', why: 'the slide pours all the hail into the river', keys: [K(R.slideWork, P(SX + 4, 2.5, 14, 6.5), 'FS', 72, 16, 54, {push: 1.04})]},
  {name: 'count', why: 'in twenty-nine seconds', keys: [K(R.count, 'chalkboy', 'MCU', 10, 2, 40, {push: 1.07})]},
  {name: 'smoke', why: 'on the thirtieth it all turns to smoke; nobody hurt', keys: [K(R.smoke, P(SX, 4, 2, 7), 'FS', 40, 24, 54, {push: 1.04})]},
  {name: 'almost', why: 'well, almost nobody', keys: [K(R.almost, 'mayor', 'MS', -30, 4, 42, {push: 1.05})]},
  {name: 'umbrella', why: 'the mayor draws an umbrella ... wrong stroke', keys: [K(R.umbrella, 'mayor', 'MS', -20, 6, 44, {push: 1.05, sy: -0.2})]},
  {name: 'toilet', why: 'and spends the whole day with a toilet floating over his head', keys: [K(R.toilet, ['mayor', P(MAYOR_T[0] - 2, 2.6, MAYOR_T[2] + 1.5, 0.45)], 'FS', -6, 6, 46, {push: 1.04, track: 14}),
    K(60.2, ['mayor', P(MAYOR_T[0] - 3, 2.4, MAYOR_T[2] + 2.2, 0.4)], 'MS', -4, 4, 44, {move: 'pullpush', dur: 0.5, push: 1.05})]},
];
void CORETO;
export const KICKS: Kick[] = [{t: WT.bateu, a: 1.0, z: 0.03}, {t: WT.caiu, a: 1.1, z: 0.03}, {t: WT.ponto, a: 0.8, z: 0.03}, {t: WT.granizo, a: 1.2, z: 0.04}, {t: WT.paf, a: 1.3, z: 0.05}, {t: WT.errou, a: 0.8, z: 0.03}];
export const WHIPS: Whip[] = [{t: R.mayor, s: 1}, {t: R.rule, s: -1}, {t: R.almost, s: 1}];
export const FLASHES: Flash[] = [];
