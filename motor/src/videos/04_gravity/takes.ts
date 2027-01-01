// 04_gravity camera: one take per beat, push-ins on the key words, whips on the turns. az 0 = camera on +z looking -z.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
import {SX, TOWER, TRUCK, DOGHOUSE, CAB, WT} from './places';
const P = (x: number, y: number, z: number, r: number) => `pos:${x},${y},${z},${r}`;
export const PROPS: Props = {};
const CLOCK = (r: number, y = TOWER.clockY) => P(TOWER.x, y, TOWER.z + TOWER.w / 2 + 0.1, r);
export const TAKES: Take[] = [
  {name: 'dog', why: 'first frame: a dog asleep, floating over its doghouse on a leash held by a man in lead boots', keys: [
    K(R.dog, ['man', P(DOGHOUSE[0] + 0.1, 3.15, DOGHOUSE[2] + 0.3, 0.7)], 'MS', 16, 2, 46, {push: 1.07})]},
  {name: 'clock10', why: 'the town hall clock at noon (low angle)', keys: [
    K(R.clock10, CLOCK(2.6), 'FS', 6, -16, 42, {push: 1.08})]},
  {name: 'square', why: 'the whole square: people in lead boots, leaves, papers and apples floating', keys: [
    K(R.square, P(SX - 3, 1.6, -5.5, 3.6), 'FS', 12, 14, 50, {push: 1.05, arc: 8})]},
  {name: 'safe', why: 'nobody ever got hurt: grandma calm on her bench', keys: [
    K(R.safe, ['grandma', 'magee'], 'MS', 22, 4, 42, {push: 1.06})]},
  {name: 'tie', why: 'they tie the furniture down (a sofa roped to pegs)', keys: [
    K(R.tie, ['man', P(SX - 13, 0.6, -11.5, 1.3)], 'FS', 26, 10, 44, {push: 1.05}),
    K(WT.amarra + 0.2, 'man', 'MS', 18, 4, 42, {move: 'pullpush', dur: 0.4, push: 1.05})]},
  {name: 'boots', why: 'lead boots clunking on the cobbles (low, at the feet)', keys: [
    K(R.boots, P(SX - 3.0, 0.15, 9.3, 0.3), 'CU', 8, 6, 40, {push: 1.06, pan: true})]},
  {name: 'tuesday', why: 'Tuesday: the red delivery truck drives into the square', keys: [
    K(R.tuesday, P(SX + 1, 1.5, TRUCK.z, 4.5), 'FS', 160, 8, 50, {pan: true, push: 1.04})]},
  {name: 'tip', why: 'it tips over (kick)', keys: [
    K(R.tip, P(TRUCK.x1 + 0.5, 1.3, TRUCK.z + 1.3, 3.4), 'FS', 150, 8, 48, {push: 1.05})]},
  {name: 'spill', why: 'the doors swing open: 3000 bowling balls pour across the square', keys: [
    K(R.spill, P(SX + 4, 0.5, 6.5, 5.5), 'FS', 118, 30, 52, {push: 1.04}),
    K(WT.bolas - 0.1, P(SX + 1.5, 0.3, 4.6, 1.8), 'MS', 128, 10, 44, {move: 'pullpush', dur: 0.5, push: 1.05})]},
  {name: 'minute', why: 'one minute to noon: the clock at 11:59, people point at it', keys: [
    K(R.minute, CLOCK(2.3), 'FS', -4, -10, 40, {push: 1.08}),
    K(WT.minuto + 0.3, ['woman', 'kid', 'magee'], 'MS', 6, 8, 44, {move: 'pullpush', dur: 0.45, push: 1.05})]},
  {name: 'riseImag', why: 'imagined: the balls lift off past the rooftops (low angle)', keys: [
    K(R.riseImag, P(SX, 7, 0, 5), 'FS', 12, -20, 60, {push: 1.04})]},
  {name: 'crashImag', why: 'imagined: they rain down on the roofs, tiles flying (kick on "po")', keys: [
    K(R.crashImag, P(SX, 11, -19, 9), 'FS', 4, 22, 55, {push: 1.04})]},
  {name: 'pick', why: 'no time to pick them up one by one', keys: [
    K(R.pick, ['man', 'woman', 'youngman'], 'MS', 14, 8, 44, {push: 1.05})]},
  {name: 'idea', why: 'the baker daughter has a crazy idea (punch-in)', keys: [
    K(R.idea, 'bakergirl', 'MS', -75, 4, 42, {push: 1.05}),
    K(WT.ideia - 0.2, 'bakergirl', 'MCU', -70, 2, 40, {move: 'pullpush', dur: 0.35, push: 1.06})]},
  {name: 'order', why: 'she orders everyone: sheets out, to the lamp posts', keys: [
    K(R.order, 'bakergirl', 'FS', 70, 12, 48, {push: 1.04, arc: -10})]},
  {name: 'stretch', why: 'crane up: sheets tied to the posts all over the square', keys: [
    K(R.stretch, P(SX, 1.0, 0, 9.2), 'FS', 20, 36, 52, {push: 1.05, arc: 10})]},
  {name: 'noon', why: 'noon: the bell swings (kick)', keys: [
    K(R.noon, CLOCK(3.2, 20), 'FS', 0, -10, 44, {push: 1.08})]},
  {name: 'up', why: '3000 balls rise together; the sheets are pulled taut under them', keys: [
    K(R.up, P(SX, 4.5, 0, 4.5), 'FS', 14, -12, 60, {push: 1.05})]},
  {name: 'hover', why: 'up among the floating balls, the square far below', keys: [
    K(R.hover, P(SX + 1, 8.5, 0, 5), 'FS', 12, 30, 60, {push: 1.05})]},
  {name: 'fall', why: 'gravity back: they all drop onto the sheets', keys: [
    K(R.fall, P(SX, 3.5, 0, 6.5), 'FS', 24, 34, 54, {push: 1.04})]},
  {name: 'bounce', why: 'low over a sheet: balls popping like popcorn', keys: [
    K(R.bounce, P(SX - 1.5, 1.6, 1.0, 3.2), 'MS', 20, 8, 50, {push: 1.05})]},
  {name: 'roofs', why: 'not a single roof tile broken', keys: [
    K(R.roofs, P(SX + 6, 10.5, 21.5, 6), 'FS', 180, 10, 50, {push: 1.04})]},
  {name: 'cheer', why: 'the whole town celebrates, confetti', keys: [
    K(R.cheer, ['bakergirl', 'goldman'], 'MS', 0, 6, 44, {push: 1.06})]},
  {name: 'almost', why: '"well, almost": whip to the toppled truck', keys: [
    K(R.almost, P(TRUCK.x1 + 1.5, 1.4, TRUCK.z + 1.5, 2.6), 'FS', 150, 6, 44, {push: 1.06})]},
  {name: 'cab', why: 'inside: the driver stuck to the ceiling, the belt dangling unbuckled', keys: [
    K(R.cab, P(CAB.x, 1.25, CAB.z, 1.05), 'FS', 0, 2, 52, {push: 1.06})]},
  {name: 'evening', why: 'the rest of the day: sunset through the windshield, still on the ceiling', keys: [
    K(R.evening, P(CAB.x + 0.1, 1.3, CAB.z, 0.95), 'FS', 6, 3, 52, {push: 1.08})]},
];
export const KICKS: Kick[] = [
  {t: WT.tombou + 0.35, a: 1.6, z: 0.05}, {t: WT.espalhou, a: 0.6, z: 0.02}, {t: WT.po, a: 1.4, z: 0.05}, {t: WT.deu, a: 0.8, z: 0.03},
  {t: WT.cairam, a: 1.0, z: 0.03}, {t: WT.direto, a: 1.2, z: 0.04}, {t: WT.comemorou, a: 0.6, z: 0.02},
];
export const WHIPS: Whip[] = [{t: R.tip, s: 1}, {t: R.idea, s: 1}, {t: R.almost, s: -1}];
export const FLASHES: Flash[] = [{t: WT.ideia, a: 0.25}];
