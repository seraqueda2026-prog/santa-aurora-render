// 03_backpack staging: in this world every lie you tell turns into weight inside your backpack (LED weight on the strap).
// Old frame = real frame (identity timeline). Times below are real seconds of the tightened voice.
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {SHOT_REAL as R} from './timeline';
import {CX, LEO_C, JUDGE, CELL, GX, GZ, LIAR, GIRL, MOM, BIZ, SNAP, LEO_ST, MEM_KID, MEM_TEEN, MEM_ADULT, Z0, WT} from './places';
export {TOTAL, shotAt};
/** a stone / feather / effect the set draws this frame */
export type Stone = {p: V3; s: number; glow: number; spin: number; kind?: 'stone' | 'feather'};
export type Fx = {stones: Stone[]; dust: {p: V3; k: number; s: number}[]; crack: {p: V3; k: number} | null; blast: {p: V3; k: number} | null;
  sparks: {who: string; k: number} | null; gold: number; glitch: number; gate: number; doors: number; cellDoor: number; flash: number};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: Fx};

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ramp = (t: number, a: number, b: number) => cl((t - a) / (b - a));
const sm = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };
/** local staging frame of real time t inside shot n */
const at = (n: string, t: number) => Math.round((t - R[n]) * 30);
export {WT};
/** a stone that hovers (glowing) above a head, then drops into the pack at tLand */
function dropStone(p: V3, h: number, t: number, t0: number, tLand: number, s: number, fall = 0.32): Stone | null {
  if (t < t0 || t > tLand) return null;
  const hover = h + 0.95 + 0.05 * Math.sin(t * 4.2), u = ramp(t, tLand - fall, tLand), y = hover + (h + 0.05 - hover) * u * u;
  return {p: [p[0], y, p[2] - 0.12], s, glow: (1 - u) * cl((t - t0) / 0.4), spin: t * 1.3};
}
const dust = (p: V3, t: number, t0: number, s0 = 1, s = s0 * 0.5) => (t >= t0 && t < t0 + 0.8 ? [{p, k: (t - t0) / 0.8, s}] : []);
const D = (v: number) => (Math.floor(v * 10 + 1e-6) / 10).toFixed(1);
const GREEN = '#7cff9a', YEL = '#ffd24a', RED = '#ff4a3a';
const walker = (who: PersonP['who'], x0: number, z: number, v: number, lf: number, seed: number, pk = 0.85, disp = '0.6'): PersonP =>
  ({who, p: [x0 + v * lf, 0, z], act: 'walk', expr: 'happy', bg: true, seed, lf, pack: {k: pk, col: ['#c0763a', '#3f6a9a', '#a8443a', '#6a8a3a'][seed % 4], disp, dcol: GREEN}});
/** the court public (seated on the benches) */
const PUBLIC: [PersonP['who'], number, number][] = [
  ['woman', -2.9, 2.55], ['magee', -4.6, 2.55], ['shopper2', 2.1, 2.55], ['grandma', 3.9, 2.55], ['youngwoman', 5.5, 2.55],
  ['rancher', -3.6, 4.35], ['kid', -1.9, 4.35], ['preacher', 2.6, 4.35], ['shopper', 4.5, 4.35],
  ['man', -4.5, 6.15], ['youngman', -2.4, 6.15], ['woman', 2.0, 6.15], ['goldman', 3.9, 6.15], ['kid', 5.6, 6.15],
  ['grandma', -3.2, 7.95], ['shopper2', 3.1, 7.95],
];
function court(P: PersonP[], t: number, mood: 'calm' | 'gasp' | 'shock') {
  PUBLIC.forEach(([who, dx, z], i) => P.push({who, p: [CX + dx, 0, z], sit: true, act: mood === 'calm' ? (i % 3 ? 'idle' : 'talk') : mood === 'gasp' ? 'idle' : (i % 2 ? 'cheer' : 'idle'),
    expr: mood === 'calm' ? (i % 2 ? 'neutral' : 'worried') : 'surprised', bg: true, seed: 20 + i, gaze: [CX, 1.2, -4]} as PersonP));
  P.push({who: 'cop', p: [CX - 5.6, 0, -6.2], act: 'idle', expr: 'neutral', bg: true, seed: 41, gaze: [CX, 1, -4]}, {who: 'cop', p: [CX + 5.6, 0, -6.4], act: 'idle', expr: 'neutral', bg: true, seed: 42, gaze: [CX, 1, -4]});
}
const judge = (P: PersonP[], o: Partial<PersonP>) => P.push({who: 'judge', p: JUDGE, act: 'idle', expr: 'neutral', gaze: [LEO_C[0], 1.1, LEO_C[2]], ...o} as PersonP);
const BIGLEO = (disp: string, dcol: string, k = 2.0, rocks = 5): PersonP['pack'] => ({k, col: '#8a5a32', disp, dcol, rocks});

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, n = s.name, t = f / 30, P: PersonP[] = [], X: string[] = [];
  const fx: Fx = {stones: [], dust: [], crack: null, blast: null, sparks: null, gold: 0, glitch: 0, gate: 0, doors: 0, cellDoor: 0, flash: 0};
  const add = (o: PersonP) => { P.push(o); return o; };
  const st = (x: Stone | null) => { if (x) fx.stones.push(x); };
  switch (n) {
    // ---------------- the rule: lies weigh ----------------
    case 'lieRock': case 'rockDrop': {
      const landed = t >= WT.peso;
      add({who: 'shopper2', p: LIAR, ...seq(at(n, t), n === 'lieRock' ? [[-30, 'talk', 'fake'], [at(n, 1.6), 'present', 'fake']] : [[-30, 'present', 'fake'], [at(n, WT.peso), 'tired', 'surprised'], [at(n, WT.peso + 0.5), 'idle', 'worried']]),
        gaze: 'cam', pack: {k: 1.0, col: '#3f6a9a', disp: landed ? D(7.8) : '3.2', dcol: landed ? YEL : GREEN, rocks: landed ? 1 : 0}});
      st(dropStone(LIAR, 1.0, t, 0, WT.peso, 0.17));
      add({who: 'woman', p: [LIAR[0] + 1.7, 0, LIAR[2] - 0.7], act: 'idle', expr: 'surprised', bg: true, seed: 3, gaze: [LIAR[0], 1.5, LIAR[2]], pack: {k: 0.8, col: '#a8443a', disp: '0.9', dcol: GREEN}});
      add({who: 'kid', p: [LIAR[0] - 1.5, 0, LIAR[2] - 0.6], act: 'bounce', expr: 'surprised', bg: true, seed: 5, gaze: [LIAR[0], 1.8, LIAR[2]], pack: {k: 0.6, col: '#6a8a3a'}});
      add(walker('youngwoman', LIAR[0] + 9, 5.0, -0.03, lf, 2));
      break; }
    case 'feather': {
      const landed = t >= WT.pena;
      add({who: 'youngwoman', p: GIRL, ...seq(at(n, t), [[-30, 'talk', 'fake'], [at(n, 5.9), 'shrug', 'smirk'], [at(n, WT.pena), 'idle', 'happy']]), gaze: [MOM[0], 1.2, MOM[2]],
        pack: {k: 0.8, col: '#d06a8a', disp: landed ? '1.5' : '1.4', dcol: GREEN}});
      add({who: 'woman', p: MOM, act: 'cross', expr: 'smirk', gaze: [GIRL[0], 1.0, GIRL[2]], pack: {k: 0.85, col: '#3f6a9a', disp: '2.1', dcol: GREEN}});
      if (t < WT.pena + 0.1) { const u = ramp(t, R.feather, WT.pena); fx.stones.push({p: [GIRL[0] + 0.5 * Math.sin(u * 7) * (1 - u), 0.85 + 2.4 * (1 - u), GIRL[2] - 0.1], s: 0.3, glow: 0.5 * (1 - u), spin: Math.sin(u * 7) * 0.6, kind: 'feather'}); }
      add(walker('man', GIRL[0] - 7, 5.2, 0.03, lf, 7));
      break; }
    case 'boulder': {
      const landed = t >= WT.pedra;
      add({who: 'goldman', p: BIZ, ...seq(at(n, t), [[-30, 'talk', 'fake'], [at(n, 8.2), 'proud', 'smug'], [at(n, WT.pedra), 'tired', 'shock']]), gaze: 'cam',
        pack: {k: 1.35, col: '#5a4a3a', disp: landed ? '64.0' : '52.0', dcol: landed ? YEL : YEL, rocks: landed ? 4 : 3}});
      st(dropStone(BIZ, 1.1, t, R.boulder, WT.pedra, 0.5, 0.28));
      fx.dust.push(...dust([BIZ[0], 0.15, BIZ[2]], t, WT.pedra, 1.6));
      fx.crack = landed ? {p: [BIZ[0], 0.012, BIZ[2]], k: ramp(t, WT.pedra, WT.pedra + 0.25)} : null;
      add({who: 'shopper', p: [BIZ[0] + 1.6, 0, BIZ[2] - 0.8], act: 'idle', expr: landed ? 'shock' : 'neutral', bg: true, seed: 4, gaze: [BIZ[0], 1.4, BIZ[2]], pack: {k: 0.8, col: '#c0763a', disp: '1.1', dcol: GREEN}});
      add({who: 'kid', p: [BIZ[0] - 1.4, 0, BIZ[2] - 0.5], act: landed ? 'cheer' : 'idle', expr: 'surprised', bg: true, seed: 9, gaze: [BIZ[0], 1.4, BIZ[2]], pack: {k: 0.6, col: '#3f6a9a'}});
      break; }
    case 'limit': case 'snap': {
      const v = t < WT.cem - 0.08 ? 99.0 + Math.min(0.9, (t - R.limit) * 0.75) : 100, over = t >= WT.cem - 0.08, sn = ramp(t, WT.estouram - 0.05, WT.estouram + 0.25);
      add({who: 'man', p: SNAP, ...seq(at(n, t), [[-30, 'tired', 'worried'], [at(n, WT.cem), 'tired', 'shock'], [at(n, WT.estouram), 'cheer', 'surprised']]), gaze: 'cam', sweat: true,
        pack: {k: 1.65, col: '#7a5a3a', disp: over ? '100.0' : D(v), dcol: over ? RED : YEL, rocks: 4, snap: sn}});
      if (over && n === 'limit') fx.sparks = {who: 'man', k: 1};
      if (n === 'snap') { fx.dust.push(...dust([SNAP[0] + 0.5, 0.2, SNAP[2]], t, WT.estouram + 0.1, 1.5));
        for (let i = 0; i < 4; i++) { const u = ramp(t, WT.estouram, WT.estouram + 0.6), a = -1.1 + i * 0.7; if (u > 0 && u < 1) fx.stones.push({p: [SNAP[0] + 0.4 + Math.cos(a) * 1.4 * u, 1.2 + 1.6 * u - 4.5 * u * u, SNAP[2] + 0.2 + Math.sin(a) * 0.5 * u], s: 0.22, glow: 0, spin: u * 6 + i}); } }
      add({who: 'grandma', p: [SNAP[0] - 1.5, 0, SNAP[2] - 0.7], act: 'idle', expr: 'shock', bg: true, seed: 6, gaze: [SNAP[0], 1.3, SNAP[2]], pack: {k: 0.75, col: '#8f6aa8', disp: '0.8', dcol: GREEN}});
      break; }
    case 'gates': {
      const u = ramp(t, R.gates, R.gates + 1.3);
      fx.gate = ramp(t, 14.95, 15.4);
      add({who: 'man', p: [GX + 0.4, 0, GZ + 3.2 - 5.2 * u], act: 'tiredWalk', expr: 'sad', view: 'back'} as PersonP);
      add({who: 'cop', p: [GX - 3.4, 0, GZ + 1.4], act: 'point', expr: 'angry', gaze: [GX, 1.2, GZ - 1]});
      add({who: 'cop', p: [GX + 3.6, 0, GZ + 1.6], act: 'cross', expr: 'angry', gaze: [GX, 1.2, GZ - 1]});
      add({who: 'grandma', p: [GX - 2.0, 0, GZ + 6.0], act: 'idle', expr: 'worried', bg: true, seed: 8, gaze: [GX, 1, GZ], pack: {k: 0.7, col: '#8f6aa8'}});
      add({who: 'shopper', p: [GX + 2.4, 0, GZ + 6.6], act: 'idle', expr: 'sad', bg: true, seed: 12, gaze: [GX, 1, GZ], pack: {k: 0.8, col: '#c0763a'}});
      break; }
    case 'honest': {
      const ws: [PersonP['who'], number, number, number, string][] = [['woman', -4.5, 5.0, 0.03, '0.4'], ['shopper2', 5.5, 5.6, -0.03, '1.1'], ['youngwoman', -2.0, 6.6, 0.028, '0.7'],
        ['kid', 3.0, 7.2, -0.026, '0.2'], ['man', -6.5, 7.4, 0.03, '0.9'], ['grandma', 7.0, 4.9, -0.024, '0.5'], ['magee', 0.2, 5.3, 0.026, '0.3'], ['shopper', 8.5, 7.0, -0.03, '0.6']];
      ws.forEach(([w, x, z, v, d], i) => add({...walker(w, x, z, v, lf, i, 0.75, d), bg: false, expr: 'happy'}));
      break; }
    // ---------------- Léo ----------------
    case 'leo': {
      const u = ramp(t, R.leo, R.leo + 1.5);
      add({who: 'leo', p: [LEO_ST[0] - 1.1 + 1.1 * u, 0, LEO_ST[2]], ...seq(at(n, t), [[-30, 'tiredWalk', 'tired'], [at(n, WT.leo), 'tired', 'smug']]), sweat: true, gaze: 'cam',
        pack: BIGLEO('99.0', YEL)});
      fx.dust.push(...dust([LEO_ST[0] - 1.1 + 1.1 * u, 0.1, LEO_ST[2]], t, R.leo + 0.1, 0.8), ...dust([LEO_ST[0] - 0.4 + 1.1 * u, 0.1, LEO_ST[2]], t, R.leo + 0.75, 0.8));
      add(walker('woman', LEO_ST[0] + 7, 5.1, -0.03, lf, 1, 0.7, '0.4')); add(walker('kid', LEO_ST[0] - 6, 5.3, 0.028, lf, 3, 0.55, '0.1'));
      break; }
    case 'lieKid': {
      add({who: 'kid', p: MEM_KID, ...seq(at(n, t), [[-30, 'talk', 'fake'], [at(n, R.lieKid + 0.75), 'tired', 'surprised']]), gaze: [MEM_KID[0] + 1.3, 1.3, MEM_KID[2]],
        pack: {k: 0.75, col: '#8a5a32', disp: t > R.lieKid + 0.75 ? '12.4' : '9.8', dcol: GREEN, rocks: t > R.lieKid + 0.75 ? 1 : 0}});
      st(dropStone(MEM_KID, 0.82, t, R.lieKid, R.lieKid + 0.75, 0.12, 0.25));
      add({who: 'woman', p: [MEM_KID[0] + 1.3, 0, MEM_KID[2] - 0.3], act: 'cross', expr: 'angry', gaze: [MEM_KID[0], 0.8, MEM_KID[2]], pack: {k: 0.8, col: '#3f6a9a'}});
      break; }
    case 'lieTeen': {
      add({who: 'leo', p: MEM_TEEN, ...seq(at(n, t), [[-30, 'talk', 'fake'], [at(n, R.lieTeen + 0.6), 'tired', 'surprised']]), gaze: [MEM_TEEN[0] - 1.2, 1.2, MEM_TEEN[2]],
        pack: {k: 1.25, col: '#8a5a32', disp: t > R.lieTeen + 0.6 ? '41.0' : '33.6', dcol: YEL, rocks: t > R.lieTeen + 0.6 ? 3 : 2}});
      st(dropStone(MEM_TEEN, 1.0, t, R.lieTeen, R.lieTeen + 0.6, 0.15, 0.25));
      add({who: 'youngwoman', p: [MEM_TEEN[0] - 1.3, 0, MEM_TEEN[2] - 0.2], act: 'cross', expr: 'smirk', gaze: [MEM_TEEN[0], 1, MEM_TEEN[2]], pack: {k: 0.8, col: '#d06a8a'}});
      break; }
    case 'lieAdult': {
      add({who: 'leo', p: MEM_ADULT, ...seq(at(n, t), [[-30, 'present', 'fake'], [at(n, R.lieAdult + 0.5), 'tired', 'worried']]), gaze: [MEM_ADULT[0] + 1.3, 1.3, MEM_ADULT[2]],
        pack: {k: 1.7, col: '#8a5a32', disp: t > R.lieAdult + 0.5 ? '78.5' : '66.0', dcol: YEL, rocks: 4}});
      st(dropStone(MEM_ADULT, 1.15, t, R.lieAdult, R.lieAdult + 0.5, 0.19, 0.22));
      add({who: 'goldman', p: [MEM_ADULT[0] + 1.4, 0, MEM_ADULT[2] - 0.3], act: 'cross', expr: 'smug', gaze: [MEM_ADULT[0], 1.2, MEM_ADULT[2]], pack: {k: 1.2, col: '#5a4a3a'}});
      break; }
    case 'ninety':
      add({who: 'leo', p: LEO_ST, act: 'tired', expr: 'tired', sweat: true, gaze: 'cam', pack: BIGLEO('99.0', YEL)});
      break;
    // ---------------- the court ----------------
    case 'doors': {
      fx.doors = ramp(t, R.doors - 0.4, R.doors + 0.5);
      const u = ramp(t, R.doors + 0.3, R.doors + 2.6);
      add({who: 'leo', p: [CX + 0.2, 0, Z0 - 1.0 - 4.2 * u], act: u < 1 ? 'tiredWalk' : 'tired', expr: 'worried', sweat: true, pack: BIGLEO('99.0', YEL)});
      court(P, t, 'calm'); judge(P, {act: 'cross', expr: 'angry'});
      break; }
    case 'judge':
      judge(P, seq(at(n, t), [[-30, 'talk', 'angry'], [at(n, WT.roubou), 'point', 'angry'], [at(n, WT.cofre), 'talk', 'angry']]));
      add({who: 'leo', p: LEO_C, act: 'tired', expr: 'worried', sweat: true, pack: BIGLEO('99.0', YEL)});
      court(P, t, 'calm');
      break;
    case 'explode': {
      const b = t >= WT.explodiria;
      add({who: 'leo', p: LEO_C, ...seq(at(n, t), [[-30, 'talk', 'fake'], [at(n, WT.explodiria), 'cheer', 'shock']]), gaze: 'cam', pack: b ? undefined : BIGLEO('100.0', RED)});
      fx.blast = b ? {p: [LEO_C[0], 1.2, LEO_C[2] - 0.3], k: ramp(t, WT.explodiria, WT.explodiria + 0.9)} : null;
      if (b) for (let i = 0; i < 7; i++) { const u = ramp(t, WT.explodiria, WT.explodiria + 1.1), a = i * 0.9; if (u < 1) fx.stones.push({p: [LEO_C[0] + Math.cos(a) * 3.2 * u, 1.3 + 3.5 * u - 5 * u * u, LEO_C[2] - 0.3 + Math.sin(a) * 2.2 * u], s: 0.28, glow: 0, spin: u * 8 + i}); }
      if (!b && t > WT.mentisse) fx.sparks = {who: 'leo', k: ramp(t, WT.mentisse, WT.explodiria)};
      court(P, t, b ? 'shock' : 'gasp'); judge(P, {act: b ? 'cheer' : 'idle', expr: b ? 'shock' : 'angry'});
      break; }
    case 'cell':
      fx.cellDoor = ramp(t, WT.preso - 0.3, WT.preso);
      add({who: 'oldleo', p: [CELL.x + 0.3, 0, CELL.z - 1.2], sit: true, act: 'slump', expr: 'sad', gaze: 'cam', pack: {k: 1.7, col: '#6a4a2a', disp: '99.0', dcol: YEL, rocks: 5}});
      break;
    case 'smile':
      add({who: 'leo', p: LEO_C, ...seq(at(n, t), [[-30, 'tired', 'worried'], [at(n, WT.olhou), 'lookSide', 'worried'], [at(n, WT.sorriu), 'idle', 'smug']]), sweat: t < WT.sorriu, gaze: t < WT.sorriu ? [JUDGE[0], 2.2, JUDGE[2]] : 'cam',
        pack: BIGLEO('99.0', YEL)});
      court(P, t, 'calm'); judge(P, {act: 'cross', expr: 'angry'});
      break;
    case 'declare':
      add({who: 'leo', p: LEO_C, ...seq(at(n, t), [[-30, 'present', 'smug'], [at(n, WT.estourar), 'point', 'grin'], [at(n, WT.agora), 'proud', 'smug']]), gaze: [JUDGE[0], 2.2, JUDGE[2]], pointUp: true,
        pack: BIGLEO('99.0', YEL)});
      court(P, t, t > WT.agora ? 'gasp' : 'calm'); judge(P, {act: t > WT.agora ? 'idle' : 'cross', expr: t > WT.agora ? 'shock' : 'angry'});
      break;
    case 'glitch': case 'inflate': {
      fx.glitch = n === 'glitch' ? ramp(t, WT.universo - 0.2, WT.curto) : 0.8;
      const fl = Math.floor(t * 9) % 2, k = n === 'inflate' ? 1.95 + 0.35 * Math.sin(t * 11) : 2.0;
      add({who: 'leo', p: LEO_C, ...seq(at(n, t), n === 'glitch' ? [[-30, 'proud', 'smug'], [at(n, WT.universo), 'idle', 'surprised']] : [[-30, 'idle', 'surprised'], [at(n, WT.mentira), 'shrug', 'worried']]),
        gaze: n === 'glitch' ? [CX, 3, -4] : 'cam', pack: BIGLEO(fl ? '100' : '99.9', fl ? RED : GREEN, k)});
      fx.sparks = {who: 'leo', k: fx.glitch};
      court(P, t, 'shock'); judge(P, {act: 'cheer', expr: 'shock'});
      break; }
    case 'flip': {
      const fl = Math.floor((t - R.flip) * (t < WT.estouraria ? 4 : 9)) % 2;
      add({who: 'leo', p: LEO_C, act: 'idle', expr: 'surprised', gaze: 'cam', pack: BIGLEO(fl ? '100' : '99.9', fl ? RED : GREEN)});
      fx.sparks = {who: 'leo', k: 1}; fx.glitch = 0.6;
      break; }
    case 'zero': {
      const z = t >= WT.zerou - 0.05, v = z ? Math.max(0, 99.9 * (1 - (t - WT.zerou + 0.05) / 0.35)) : 99.9, k = z ? 2.0 - 1.1 * sm(ramp(t, WT.zerou, WT.zerou + 0.5)) : 2.0;
      add({who: 'leo', p: LEO_C, act: z ? 'cheer' : 'idle', expr: z ? 'grin' : 'surprised', gaze: 'cam', pack: {k, col: '#8a5a32', disp: v <= 0.05 ? '0.0' : D(v), dcol: v <= 0.05 ? GREEN : z ? YEL : RED, rocks: z ? 0 : 5}});
      fx.sparks = z ? null : {who: 'leo', k: 0.7}; fx.gold = z ? ramp(t, WT.zerou, WT.zerou + 0.3) : 0;
      break; }
    case 'free': {
      fx.doors = 1; fx.gold = 1;
      const u = ramp(t, R.free - 0.25, WT.frente - 0.35);
      add({who: 'leo', p: [CX + 0.2, 0, 3.2 + 4.4 * u], ...seq(at(n, t), [[-30, 'walk', 'happy'], [at(n, WT.frente - 0.35), 'idle', 'happy'], [at(n, WT.frente - 0.05), 'wink', 'wink']]),
        gaze: 'cam', pack: {k: 0.9, col: '#8a5a32', disp: '0.0', dcol: GREEN}});
      court(P, t, 'shock'); judge(P, {act: 'idle', expr: 'shock'});
      break; }
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: X, cars: [], meters: [], things: {}, clock: 10.2, nStoryCars: 0, fx};
}
