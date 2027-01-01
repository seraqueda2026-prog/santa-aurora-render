// 03_backpack camera: one take per beat (24 cuts = the sound mix's cut list), push-ins on the key words, inserts on the LED display
// ('chest:who'), whips into the memories, the judge and the paradox. az 0 = camera on +z looking -z (town: from the street onto the sidewalk).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
import {CX, LIAR, BIZ, GX, GZ, GATE_H, CELL, WT} from './places';
const P = (x: number, y: number, z: number, r: number) => `pos:${x},${y},${z},${r}`;
export const PROPS: Props = {};
export const TAKES: Take[] = [
  {name: 'lieRock', why: 'first frame: a liar grinning, a glowing stone hovering over his head', keys: [
    K(R.lieRock, ['shopper2', P(LIAR[0], 2.3, LIAR[2] - 0.12, 0.3)], 'MS', 14, 6, 40, {push: 1.07})]},
  {name: 'rockDrop', why: 'pull back: the stone drops into his backpack on "peso", the display jumps', keys: [
    K(R.rockDrop, ['shopper2', P(LIAR[0], 2.3, LIAR[2] - 0.12, 0.3)], 'FS', -12, 4, 42, {push: 1.04}),
    K(WT.peso - 0.05, 'shopper2', 'MS', -6, 3, 40, {move: 'pullpush', dur: 0.35, push: 1.05})]},
  {name: 'feather', why: 'a white lie: a feather floats down into the girl\'s pack', keys: [
    K(R.feather, ['youngwoman', 'woman'], 'MS', 22, 4, 42, {push: 1.05}),
    K(WT.pena - 0.3, 'youngwoman', 'MCU', 14, 3, 40, {move: 'arc', dur: 0.5, push: 1.06})]},
  {name: 'boulder', why: 'low angle: a glowing boulder over the businessman, it drops on "pedra" (crack + dust)', keys: [
    K(R.boulder, ['goldman', P(BIZ[0], 2.45, BIZ[2] - 0.12, 0.9)], 'FS', -14, -6, 50, {push: 1.05})]},
  {name: 'limit', why: 'insert: the display climbs 99.1 .. 99.9 .. 100.0 red, sparks', keys: [
    K(R.limit, 'chest:man', 'CU', 4, 2, 34, {push: 1.12, settle: [0.08, 0.3]})]},
  {name: 'snap', why: 'the straps burst, the bag drops, stones spill', keys: [
    K(R.snap, 'man', 'WS', 18, 4, 44, {push: 1.05, settle: [0.1, 0.3]})]},
  {name: 'gates', why: 'banished: he walks out through the city gate, the gate shuts', keys: [
    K(R.gates, P(GX, GATE_H * 0.5, GZ + 0.5, 3.2), 'FS', 6, 4, 52, {push: 1.05})]},
  {name: 'honest', why: 'everyone tells the truth: light packs, happy street', keys: [
    K(R.honest, P(1, 1.0, 6.4, 2.6), 'FS', 8, 5, 50, {push: 1.04, arc: -10})]},
  {name: 'leo', why: '"menos o Léo": a giant backpack dragging down the sidewalk; punch-in on "Léo"', keys: [
    K(R.leo, 'leo', 'WS', 10, 3, 44, {push: 1.04}),
    K(WT.leo - 0.1, 'leo', 'FS', 6, 2, 42, {move: 'pullpush', dur: 0.3, push: 1.06})]},
  {name: 'lieKid', why: 'memory (desaturated): little Léo lies to his mother', keys: [
    K(R.lieKid, ['kid', 'woman'], 'MS', 14, 6, 42, {push: 1.06})]},
  {name: 'lieTeen', why: 'memory: teen Léo lies to a girl', keys: [
    K(R.lieTeen, ['leo', 'youngwoman'], 'MS', -16, 4, 42, {push: 1.06})]},
  {name: 'lieAdult', why: 'memory: adult Léo lies to his boss', keys: [
    K(R.lieAdult, ['leo', 'goldman'], 'MS', 12, 4, 42, {push: 1.06})]},
  {name: 'ninety', why: 'insert: 99.0 kg, at the limit', keys: [
    K(R.ninety, 'chest:leo', 'CU', -4, 2, 34, {push: 1.1, settle: [0.08, 0.3]})]},
  {name: 'doors', why: 'the courthouse doors open, Léo walks in against the daylight', keys: [
    K(R.doors, 'leo', 'WS', 178, 8, 52, {push: 1.05})]},
  {name: 'judge', why: 'whip to the judge (low angle): "você roubou o ouro do cofre?"', keys: [
    K(R.judge, 'judge', 'MS', 4, 2, 42, {push: 1.04}),
    K(WT.roubou - 0.1, 'judge', 'MCU', 2, 1, 40, {move: 'pullpush', dur: 0.35, push: 1.05})]},
  {name: 'explode', why: 'imagined: if he lies, the backpack explodes', keys: [
    K(R.explode, 'leo', 'FS', 8, 4, 42, {push: 1.06}),
    K(WT.explodiria - 0.05, 'leo', 'WS', 10, 6, 50, {move: 'pullpush', dur: 0.3, push: 1.03})]},
  {name: 'cell', why: 'imagined: the truth = prison forever (old Léo, the bars slam on "preso")', keys: [
    K(R.cell, P(CELL.x + 0.2, 1.0, CELL.z - 0.8, 1.25), 'FS', 2, 4, 50, {push: 1.06})]},
  {name: 'smile', why: 'he looks at the judge ... and smiles', keys: [
    K(R.smile, 'leo', 'MCU', 6, 2, 40, {push: 1.05}),
    K(WT.sorriu - 0.1, 'leo', 'CU', 2, 1, 38, {move: 'pullpush', dur: 0.4, push: 1.06})]},
  {name: 'declare', why: '"minha mochila vai estourar agora" (the room gasps)', keys: [
    K(R.declare, ['leo', 'judge'], 'MS', -24, 6, 44, {push: 1.05}),
    K(WT.agora - 0.1, 'leo', 'MCU', -14, 3, 40, {move: 'pullpush', dur: 0.35, push: 1.06})]},
  {name: 'glitch', why: 'whip wide: the universe short-circuits (lights flicker, chandeliers swing, papers float)', keys: [
    K(R.glitch, ['leo', 'judge'], 'WS', 22, 18, 52, {push: 1.05, arc: 10})]},
  {name: 'flip', why: 'insert: 99.9 / 100 flipping, green / red, sparks', keys: [
    K(R.flip, 'chest:leo', 'CU', 3, 2, 34, {push: 1.1, settle: [0.08, 0.3]})]},
  {name: 'inflate', why: 'the backpack breathes in and out, sparks, the room in shock', keys: [
    K(R.inflate, 'leo', 'FS', -10, 3, 42, {push: 1.06})]},
  {name: 'zero', why: 'insert: the weight falls to 0.0 on "zerou", then pull back to Léo', keys: [
    K(R.zero, 'chest:leo', 'CU', 0, 2, 34, {push: 1.08}),
    K(WT.zerou + 0.25, 'leo', 'MS', 4, 3, 42, {move: 'pullpush', dur: 0.5, push: 1.05})]},
  {name: 'free', why: 'he walks out through the front doors, free, gold dust; wink on "frente"', keys: [
    K(R.free, 'leo', 'WS', 182, 7, 50, {push: 1.06, track: 16}),
    K(WT.frente - 0.3, 'leo', 'MS', 180, 3, 42, {move: 'dolly', dur: 0.5, push: 1.08})]},
];

export const KICKS: Kick[] = [
  {t: WT.peso, a: 0.8, z: 0.03}, {t: WT.pedra, a: 1.5, z: 0.05}, {t: WT.estouram, a: 1.2, z: 0.04}, {t: 15.4, a: 1.0, z: 0.03},
  {t: WT.explodiria, a: 1.6, z: 0.06}, {t: WT.preso, a: 1.2, z: 0.04}, {t: WT.agora, a: 0.8, z: 0.03}, {t: WT.curto, a: 1.0, z: 0.03},
  {t: WT.zerou, a: 1.3, z: 0.05}, {t: WT.frente, a: 0.5, z: 0.02},
];
export const WHIPS: Whip[] = [{t: R.lieKid, s: 1}, {t: R.judge, s: -1}, {t: R.flip, s: 1}];
export const FLASHES: Flash[] = [{t: WT.explodiria, a: 0.6}, {t: WT.zerou, a: 0.45}];
