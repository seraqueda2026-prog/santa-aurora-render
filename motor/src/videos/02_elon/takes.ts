// 02_elon camera: one continuous take per beat (cuts only at a new place or a punchline), push-ins on the key word,
// pull-back / crane reveals for the purchases. az 0 = camera on +z looking -z (downtown: from the street onto the near sidewalk).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
import {VX, BX, YACHT, TOWER, STADIUM, AIR, DINER, SODA} from './places';
export const PROPS: Props = {
  money: [[VX, 3.6, -15], [12, 3.6, 9]],
  yacht: [[YACHT.x + 1, 4.5, YACHT.z], [15.5, 5, 3.6]],
  tower: [[TOWER.x, 50, TOWER.z - TOWER.w / 2 - 1], [8, 50, 1]],
  stadium: [[STADIUM.x, 6, STADIUM.z], [17, 6, 13]],
  planes: [[AIR.x0 + 45, 2.5, AIR.z0 + 33], [48, 3, 36]],
  bay: [[BX + 1, 10, 20], [26, 12, 56]],
  burger: [[DINER.x, DINER.roofY + 2.6, DINER.z + 2.6], 2.8],
  soda: [[SODA.x, 1.25, SODA.z], [0.65, 1.25, 0.65]],
};
export const TAKES: Take[] = [
  {name: 'hook', why: 'first frame = the phone with $850.000.000.000; pull back to his shocked face on "850"', keys: [
    K(R.hook, 'pos:12.25,0.84,6.45,0.3', 'CU', 8, 4, 40, {push: 1.08}),
    K(T('hook', 'Musk'), 'youngman', 'MS', 14, 3, 40, {move: 'pullpush', lead: 0.25, dur: 0.75, push: 1.06}),
    K(T('hook', 'dólares'), 'youngman', 'MCU', 22, 2, 38, {move: 'arc', dur: 0.6, push: 1.05})]},
  {name: 'vault', why: 'cut to the vault: the two in front of the money mountain, crane up to show how big it is on "cofre"', keys: [
    K(R.vault, ['youngman', 'goldman'], 'MS', 0, 3, 40, {push: 1.05}),
    K(T('vault', 'cofre'), 'youngman', 'FS', 6, -14, 64, {move: 'pullpush', dur: 0.9, push: 1.04, sy: -0.35})]},
  {name: 'phone', why: 'back on the street: the phone close, then him (street clock = the hour), slow push on "ninguém espera"', keys: [
    K(R.phone, 'pos:12.25,0.86,6.58,0.3', 'CU', -8, 4, 40, {push: 1.07}),
    K(T('phone', 'você'), 'youngman', 'MS', -16, 3, 40, {move: 'pullpush', dur: 0.75, push: 1.06}),
    K(T('phone', 'final'), 'youngman', 'MCU', 14, 2, 38, {move: 'arc', dur: 1.3, push: 1.1})]},
  {name: 'ferrari', why: '"Valendo": along the street, red sports cars streaming past; tired on "um mês", punch-in on "pensa grande"', keys: [
    K(R.ferrari, 'youngman', 'MS', 100, 3, 46, {push: 1.05, sx: 0.28}),
    K(T('ferrari', 'levaria'), 'youngman', 'MCU', 70, 2, 40, {move: 'arc', dur: 0.8, push: 1.05}),
    K(T('ferrari', 'pensa'), 'youngman', 'CU', 40, 0, 38, {move: 'pullpush', dur: 0.45, push: 1.1})]},
  {name: 'yacht', why: 'the pier and the superyacht; whip to the skyscraper over the city on "arranha-céu"; shrug on "quase nada"', keys: [
    K(R.yacht, 'youngman', 'FS', -37, 6, 50, {push: 1.03}),
    K(T('yacht', 'arranha'), 'pos:382,62,26,8', 'FS', 160, -10, 66, {move: 'whip', pan: true, dur: 0.45, blur: 3}),
    K(T('yacht', 'quase'), 'youngman', 'MCU', -30, 2, 40, {move: 'whip', dur: 0.45, blur: 3, push: 1.06})]},
  {name: 'team', why: 'he cheers in the middle of the pitch, the packed stands + scoreboard behind; push on "17 bilhões"', keys: [
    K(R.team, 'youngman', 'FS', 180, 4, 48, {push: 1.06}),
    K(T('team', '17'), 'youngman', 'MS', 172, 2, 42, {move: 'pullpush', dur: 0.5, push: 1.05})]},
  {name: 'league', why: 'thinking, punch-in on "liga", then crane up out of the stadium as the 31 league flags pop up', keys: [
    K(R.league, 'youngman', 'MCU', 186, 2, 40, {push: 1.06}),
    K(T('league', 'liga'), 'youngman', 'CU', 182, 0, 40, {move: 'pullpush', dur: 0.35, push: 1.02}),
    K(T('league', 'os'), 'prop:stadium', 'FS', 20, 40, 52, {move: 'pullpush', dur: 1.1, push: 1.03})]},
  {name: 'burger', why: 'in front of the diner, low angle up to the giant burger on the roof; arc to him on "190"', keys: [
    K(R.burger, ['youngman', 'prop:burger'], 'FS', 182, -14, 64, {push: 1.04}),
    K(T('burger', '190'), 'youngman', 'MCU', 166, 2, 40, {move: 'arc', dur: 0.7, push: 1.06})]},
  {name: 'soda', why: 'the grocery aisle: him + the pyramid of red bottles; arc to him on "330"', keys: [
    K(R.soda, ['youngman', 'prop:soda'], 'FS', -3, 6, 46, {push: 1.05}),
    K(T('soda', '330'), 'youngman', 'MCU', -9, 2, 40, {move: 'arc', dur: 0.7, push: 1.06})]},
  {name: 'planes', why: 'on the tarmac, then crane up and back to show the 100 jets on "cem aviões"', keys: [
    K(R.planes, 'youngman', 'MS', 90, 3, 40, {push: 1.05}),
    K(T('planes', '100'), 'youngman', 'WS', 96, 16, 56, {move: 'pullpush', dur: 1.2, push: 1.03, sy: -0.25})]},
  {name: 'zero', why: 'the phone close for 3-2-1; pull out to him cheering on "zerou" (+ kick)', keys: [
    K(R.zero, 'pos:452.15,0.93,136.47,0.3', 'CU', 90, 4, 40, {push: 1.1}),
    K(T('zero', 'zerou'), 'youngman', 'MS', 90, 3, 42, {move: 'pullpush', dur: 0.35, push: 1.05})]},
  {name: 'reveal', why: 'sunset on the yacht: phone close, crane out over the bay (everything he bought), cut back to the phone on "850"', keys: [
    K(R.reveal, 'pos:399.78,0.92,-27.27,0.3', 'CU', 200, 3, 40, {push: 1.05}),
    ]},
  {name: 'bay', why: 'cut wide: the sunset bay with everything he bought (yacht, city + skyscraper, stadium, jets), slow arc + push', keys: [
    K(R.bay, 'prop:bay', 'FS', 186, 24, 56, {push: 1.07, arc: -5})]},
  {name: 'worth', why: 'cut back to the phone: the green worth lands on "850 bilhões"', keys: [
    K(R.worth, 'pos:399.78,0.91,-27.3,0.3', 'CU', 196, 3, 40, {push: 1.06})]},
  {name: 'rich', why: 'him on the bow at sunset, push in to the wink on "homem mais rico do mundo"', keys: [
    K(R.rich, 'youngman', 'MS', 200, 4, 42, {push: 1.05}),
    K(T('rich', 'homem'), 'youngman', 'MCU', 194, 2, 38, {move: 'pullpush', dur: 0.6, push: 1.1})]},
];
export const KICKS: Kick[] = [
  {t: T('hook', '850'), a: 1.0, z: 0.03}, {t: T('ferrari', 'Valendo'), a: 1.2, z: 0.04}, {t: T('zero', 'zerou'), a: 1.4, z: 0.05},
  {t: T('worth', '850'), a: 0.8, z: 0.03},
];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [{t: R.vault, a: 0.5}, {t: R.reveal, a: 0.4}];
