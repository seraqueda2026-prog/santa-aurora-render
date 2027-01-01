// 07_liar camera: one take per beat, punch-ins on the jokes, whips at the big place changes.
// az 0 = camera on +z looking -z (town: from the street onto the near sidewalk and the shop fronts).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
import {DOOR, HX, HOX, PX, NEIGH, WT} from './places';
import {BED} from './stage';
const P = (x: number, y: number, z: number, r: number) => `pos:${x},${y},${z},${r}`;
export const PROPS: Props = {};
export const TAKES: Take[] = [
  {name: 'hook', why: 'a street where everybody tells the plain truth', keys: [K(R.hook, ['woman', 'man'], 'FS', 8, 6, 44, {push: 1.05}), K(1.25, ['kid', 'grandma'], 'FS', -6, 6, 44, {move: 'whip', dur: 0.3, blur: 3, push: 1.05})]},
  {name: 'menos', why: 'except me (wink)', keys: [K(R.menos, 'liar', 'MCU', 6, 2, 40, {push: 1.08})]},
  {name: 'cafe', why: 'the waiter: the coffee is cold and I don\'t like your face', keys: [K(R.cafe, ['liar', 'goldman'], 'MS', -12, 6, 44, {push: 1.05}),
    K(WT.cara - 0.6, 'goldman', 'MCU', 8, 2, 40, {move: 'pullpush', dur: 0.35, push: 1.06})]},
  {name: 'date', why: 'first date, golden hour: "you are short, chubby ..."', keys: [K(R.date, ['anna', 'liar'], 'MS', 8, 6, 44, {push: 1.04}),
    K(WT.baixinho - 0.15, 'anna', 'MCU', 6, 2, 40, {move: 'pullpush', dur: 0.35, push: 1.06})]},
  {name: 'tooth', why: '"... and a green thing on your tooth"', keys: [K(R.tooth, 'liar', 'CU', 4, 0, 38, {push: 1.1})]},
  {name: 'fired', why: 'fired: "you smell like soup"', keys: [K(R.fired, ['magee', 'liar'], 'MS', -24, 8, 46, {push: 1.05}),
    K(WT.sopa - 0.3, 'magee', 'MCU', 10, 2, 40, {move: 'pullpush', dur: 0.35, push: 1.06})]},
  {name: 'bank', why: 'the bank: I had 300, I needed 800', keys: [K(R.bank, 'liar', 'FS', 8, 10, 48, {push: 1.04, track: 14}),
    K(R.bank + 2.1, 'liar', 'MS', 14, 4, 42, {dur: 0.7, push: 1.05})]},
  {name: 'lie', why: 'and without meaning to: "I have 800"', keys: [K(R.lie, 'liar', 'MCU', -8, 2, 40, {push: 1.08})]},
  {name: 'teller', why: 'she checked the screen: the system must be wrong - here are your 800', keys: [K(R.teller, ['youngwoman', 'liar'], 'MS', -16, 14, 46, {push: 1.05}),
    K(WT.deu - 0.35, 'liar', 'MCU', 10, 2, 40, {move: 'pullpush', dur: 0.35, push: 1.06})]},
  {name: 'nobody', why: 'nobody here knows what a lie is', keys: [K(R.nobody, 'liar', 'MS', 4, 4, 44, {push: 1.04, track: 14})]},
  {name: 'dog', why: 'told the neighbour his dog could talk; three days waiting for a good morning', keys: [K(R.dog, ['rancher', 'liar', P(NEIGH[0] + 0.9, 0.4, NEIGH[2] - 0.2, 0.5)], 'FS', 10, 10, 46, {push: 1.04}),
    K(WT.tres - 0.3, ['rancher', P(NEIGH[0] + 0.9, 0.4, NEIGH[2] - 0.2, 0.5)], 'MS', 18, 8, 44, {move: 'pullpush', dur: 0.4, push: 1.05})]},
  {name: 'mom', why: 'the night my mother was dying, afraid', keys: [K(R.mom, ['grandma', 'liar'], 'MS', 10, 14, 42, {push: 1.05})]},
  {name: 'hand', why: 'I held her hand and made it up', keys: [K(R.hand, ['liar', 'grandma'], 'MS', 26, 8, 42, {push: 1.06})]},
  {name: 'place', why: 'a beautiful place, no pain, everyone you love', keys: [K(R.place, 'grandma', 'FS', 6, 6, 46, {push: 1.04}),
    K(38.0, ['grandma', 'man', 'woman', 'rancher'], 'FS', 6, 8, 48, {dur: 0.9, push: 1.03})]},
  {name: 'peace', why: 'she smiled ... and fell asleep in peace', keys: [K(R.peace, 'grandma', 'MCU', 4, 6, 40, {push: 1.07})]},
  {name: 'nurses', why: 'the nurses heard it', keys: [K(R.nurses, ['nurse', P(HOX + 3.2, 1.4, 1.7, 0.5)], 'MS', -22, 6, 44, {push: 1.05})]},
  {name: 'crowd', why: 'the next day the whole world was at my door', keys: [K(R.crowd, ['liar', P(HX, 1.0, 7.0, 3.6)], 'FS', -32, 22, 50, {push: 1.04})]},
  {name: 'qa', why: '"is there barbecue?" "there is." "and is my mother-in-law going?" "depends."', keys: [K(R.qa, 'rancher', 'MCU', 10, 2, 40, {push: 1.05}),
    K(WT.tem - 0.15, 'liar', 'MCU', 6, 2, 40, {move: 'whip', dur: 0.3, blur: 3, push: 1.05}),
    K(46.75, 'shopper2', 'MCU', -8, 2, 40, {move: 'whip', dur: 0.3, blur: 3, push: 1.05}),
    K(WT.depende - 0.3, 'liar', 'MCU', 6, 2, 40, {move: 'whip', dur: 0.3, blur: 3, push: 1.06})]},
  {name: 'famous', why: 'the most important man on the planet', keys: [K(R.famous, ['liar', P(0, 1.3, 5.6, 1.5)], 'FS', 2, 2, 46, {push: 1.06})]},
  {name: 'party', why: 'but the girl from the date was marrying the town hunk', keys: [K(R.party, ['anna', 'hunk'], 'MS', 4, 6, 44, {push: 1.04}),
    K(WT.bonitao - 0.2, 'hunk', 'MS', 10, -4, 42, {move: 'pullpush', dur: 0.35, push: 1.06})]},
  {name: 'couldlie', why: 'I could lie anything; she would believe it', keys: [K(R.couldlie, 'liar', 'MCU', 16, 2, 40, {push: 1.06})]},
  {name: 'walkup', why: 'I went over and told the truth', keys: [K(R.walkup, ['liar', 'anna', 'hunk'], 'FS', -8, 8, 46, {push: 1.04, track: 14})]},
  {name: 'confess', why: '"I am short. I am chubby. And I love you."', keys: [K(R.confess, 'liar', 'MCU', 10, 2, 40, {push: 1.08})]},
  {name: 'answer', why: '"me too. but take that thing off your tooth"', keys: [K(R.answer, 'anna', 'MCU', -6, 2, 40, {push: 1.06}),
    K(WT.tira - 0.2, ['anna', 'liar'], 'MS', 6, 4, 44, {move: 'pullpush', dur: 0.35, push: 1.05})]},
  {name: 'final', why: 'the only sentence of my life I was sure was true', keys: [K(R.final, ['liar', 'anna', 'hunk'], 'MS', 6, 6, 44, {push: 1.03}),
    K(65.4, P(PX + 0.3, 1.6, -3.0, 3.6), 'FS', 6, 16, 50, {dur: 1.4, push: 1.02})]},
];
export const KICKS: Kick[] = [{t: WT.cara, a: 0.6, z: 0.02}, {t: WT.dente, a: 0.7, z: 0.03}, {t: WT.demitido, a: 0.9, z: 0.03}, {t: WT.saiu, a: 0.8, z: 0.03},
  {t: WT.deu, a: 0.6, z: 0.02}, {t: WT.porta, a: 0.7, z: 0.02}, {t: WT.depende, a: 0.6, z: 0.02}, {t: WT.bonitao, a: 0.6, z: 0.02}, {t: WT.amo, a: 0.5, z: 0.02}, {t: WT.dente2, a: 0.6, z: 0.02}];
export const WHIPS: Whip[] = [{t: R.cafe, s: 1}, {t: R.fired, s: -1}, {t: R.bank, s: 1}, {t: R.dog, s: -1}, {t: R.crowd, s: 1}, {t: R.famous, s: -1}, {t: R.party, s: 1}];
export const FLASHES: Flash[] = [];
void DOOR;
