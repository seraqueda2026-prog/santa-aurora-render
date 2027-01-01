// Who stands where, take by take and shot by shot. x/z are metres relative to the set origin (layout.ts); the camera looks toward -z.
import {TOTAL, shotAt} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, type ActName} from '../../engine/chars/rig';
import type {Who} from '../../engine/chars/charparts';
import type {PropK} from '../../engine/look/handprops';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {SHOTS, type Shot} from './shots';
import {OX} from './layout';
import {SHOT_START, OLD_TOTAL} from './timeline';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; set: string; shot: string; lf: number; len: number};

type XZ = [number, number];
type O = {a?: ActName; pr?: PropK | null; x?: number; z?: number; from?: XZ; to?: XZ; dur?: number; sit?: boolean; kneel?: boolean; tear?: boolean; floor?: number; apron?: boolean;
  since?: string; bg?: boolean; view?: 'front' | 'side' | 'back'};
type C = [number, number, O?];

/** cast of each take (key = first shot of the take): base position + things that last the whole take */
const CAST: Record<string, Record<string, C>> = {
  s001: {zuleide: [-0.55, 0], preacher: [0.55, 0]},
  s006: {davi: [0, 0.2]},
  s007: {rancher: [-0.55, 0], anna: [0.55, 0]},
  s011: {davi: [-0.6, 0], zuleide: [0.6, 0], preacher: [1.75, -0.9]},
  s019: {davi: [-0.5, 0, {apron: true}], goldman: [0.7, 0]},
  s021: {davi: [-1.6, 0]},
  s022: {lucia: [-0.6, 0], davi: [0.5, 0], bia: [1.5, 0.05, {since: 's023'}]},
  s029: {mayor: [-0.6, 0], shopper2: [0.65, 0]},
  s031: {davi: [-1.6, 0.1]},
  s033: {lucia: [0.7, 0, {pr: 'celular'}], davi: [-0.7, -0.35], bia: [2.0, -0.6]},
  s040: {davi: [0, 0], davie: [-1.45, -0.7, {since: 's042'}], bia: [1.15, 0, {since: 's045'}]},
  s071: {lucia: [-1.05, -0.2, {sit: true}], davi: [0, -0.2, {sit: true}], bia: [1.05, -0.2, {sit: true}]},
  s079: {davi: [-1.6, 0]},
  s080: {goldman: [0.4, 0]},
  s082: {woman: [-0.65, 0], driver: [0.75, 0, {sit: true}]},
  s084: {rancher: [-0.6, 0], magee: [0.6, 0]},
  s089: {professora: [-1.1, 0], nina: [0, 0], davi: [1.1, 0]},
  s096: {nina: [-0.6, 0], goldman: [0.7, 0]},
  s097: {davi: [-0.6, 0], shopper: [0.9, 0]},
  s101: {mayor: [0, 0, {pr: 'agenda'}]},
  s103: {davi: [-1.6, 0]},
  s104: {grandma: [-0.45, 0], nina: [0.65, 0], davi: [-1.5, 0.05, {since: 's112'}]},
  s117: {davi: [1.4, 0], nina: [2.5, 0]},
  s121: {goldman: [-1.5, -0.15], davi: [-0.35, 0], nina: [0.75, 0]},
  s126: {goldman: [-0.9, 0, {since: 's127'}], davi: [0.35, 0, {since: 's128'}], nina: [1.35, 0, {since: 's128'}]},
  s131: {lucia: [0, 0, {pr: 'papel'}]},
  s132: {goldman: [-1.5, 0], davi: [-0.3, 0], nina: [0.8, 0]},
  s138: {nina: [-0.55, 0], davi: [0.55, 0]},
  s145: {davi: [-0.7, 0], mayor: [0.7, 0], shopper2: [1.85, -0.5, {since: 's151'}]},
  s159: {anna: [-1.05, 0, {pr: 'papel'}], rancher: [0, 0, {pr: 'papel'}], magee: [1.05, 0, {pr: 'papel'}]},
  s161: {mayor: [0, 0]},
  s162: {},
  s163: {davi: [-0.8, 0], mayor: [0.55, 0], shopper2: [1.65, -0.1, {pr: 'contrato'}]},
  s169: {lucia: [-0.6, 0], davi: [0.75, -0.1, {since: 's170'}]},
  s173: {grandma: [-0.45, 0]},
  s174: {nina: [0, 0, {pr: 'folheto'}]},
  s175: {davi: [-0.45, 0], bia: [0.65, 0], davik: [-1.85, -0.75, {since: 's180'}]},
  s183: {magee: [-6.5, 0, {pr: 'caneta'}], rancher: [-5.4, 0, {pr: 'caneta'}], anna: [-4.3, 0, {pr: 'caneta'}], zuleide: [-3.2, 0, {pr: 'caneta'}], preacher: [-2.15, 0],
    grandma: [-1.75, -0.75], nina: [-1.1, 0], davi: [0, -0.35, {floor: 0.22}], mayor: [1.2, 0], shopper2: [2.3, 0], lucia: [3.4, 0], shopper: [4.5, 0]},
  s225: {mayor: [-0.5, 0], cop: [0.5, 0]},
  s226: {},
  s227: {goldman: [-0.6, 0], nina: [0.65, 0]},
  s228: {nina: [0, 0, {pr: 'folheto'}]},
  s229: {davi: [-1.9, 0, {apron: true, pr: 'pano'}], goldman: [0.3, 0]},
  s231: {},
  s232: {shopper: [-0.95, 0, {pr: 'carimbo'}], zuleide: [0.1, 0, {pr: 'bolo'}], magee: [1.1, 0, {pr: 'prato'}]},
  s233: {lucia: [-0.75, 0], davi: [0.25, 0], bia: [1.15, 0]},
  s235: {nina: [-1.6, 0.25], davi: [0.4, -0.15]},
  s236: {bia: [-1.55, 0], nina: [-0.55, 0], davi: [0.55, 0], lucia: [1.6, 0]},
  s240: {nina: [-1.15, 0], davi: [0, 0], bia: [1.0, 0]},
};

/** per shot: what changes */
const SHOT: Record<string, Record<string, O>> = {
  s001: {preacher: {a: 'hold', pr: 'prato'}},
  s002: {preacher: {pr: 'prato'}}, s003: {preacher: {pr: 'prato'}}, s004: {preacher: {pr: 'prato'}},
  s005: {preacher: {a: 'hold', pr: 'chapeu'}},
  s006: {davi: {from: [-0.8, 0.2], to: [0.6, 0.2]}},
  s007: {rancher: {a: 'present'}}, s008: {rancher: {a: 'think'}}, s009: {anna: {a: 'idle'}}, s010: {anna: {a: 'cross'}},
  s011: {davi: {a: 'hold', pr: 'prato'}, zuleide: {a: 'shrug'}}, s012: {davi: {pr: 'prato'}}, s014: {davi: {pr: 'prato'}}, s015: {davi: {pr: 'prato'}},
  s016: {davi: {pr: 'prato'}, zuleide: {a: 'wave'}}, s017: {preacher: {a: 'headhands'}},
  s019: {davi: {a: 'wave'}}, s020: {davi: {a: 'hold', pr: 'caixa'}, goldman: {a: 'point'}},
  s022: {}, s023: {bia: {from: [3.8, 0.05], to: [1.5, 0.05], dur: 0.6}},
  s024: {davi: {a: 'lookSide'}}, s026: {davi: {a: 'lookSide'}}, s028: {lucia: {a: 'hold'}},
  s029: {mayor: {a: 'hold', pr: 'placa'}},
  s033: {bia: {a: 'bounce'}}, s036: {bia: {a: 'bounce'}}, s038: {davi: {a: 'hold', pr: 'papel'}},
  s040: {davi: {a: 'hold', pr: 'bolo'}},
  s043: {davi: {a: 'proud'}}, s044: {davi: {a: 'eureka'}}, s046: {davi: {a: 'point'}}, s047: {davi: {a: 'present'}}, s048: {bia: {a: 'bounce'}},
  s050: {davi: {a: 'hold', pr: 'celular'}}, s051: {bia: {a: 'hold', pr: 'celular'}}, s053: {bia: {pr: 'celular'}}, s055: {davi: {a: 'hold', pr: 'papel'}}, s056: {bia: {a: 'hold', pr: 'papel'}},
  s058: {davi: {a: 'hold', pr: 'celular'}}, s060: {davi: {a: 'hold', pr: 'papel'}}, s061: {bia: {a: 'cross'}}, s062: {bia: {a: 'cross'}},
  s065: {bia: {tear: true}}, s066: {bia: {tear: true}}, s067: {bia: {tear: true}, davi: {a: 'slump'}}, s068: {davi: {kneel: true}, bia: {tear: true}}, s069: {bia: {tear: true}, davi: {kneel: true}},
  s070: {davi: {kneel: false}},
  s073: {bia: {a: 'hold', pr: 'pao'}}, s076: {davi: {a: 'talk'}},
  s079: {davi: {from: [-2.4, 0], to: [2.2, 0]}},
  s080: {goldman: {a: 'hold', pr: 'queijo'}}, s081: {goldman: {a: 'hold', pr: 'queijo'}},
  s083: {driver: {a: 'hold'}},
  s084: {rancher: {from: [-2.6, 0], to: [-0.6, 0]}, magee: {from: [2.6, 0], to: [0.6, 0]}}, s085: {rancher: {a: 'cross'}, magee: {a: 'cross'}}, s088: {magee: {a: 'wink'}},
  s089: {professora: {a: 'point'}}, s093: {nina: {tear: true}}, s094: {nina: {a: 'hold', pr: 'folheto'}},
  s096: {nina: {a: 'hold', pr: 'envelope'}, goldman: {a: 'present'}},
  s097: {davi: {from: [-3.2, 0], to: [-0.6, 0]}, shopper: {a: 'idle'}}, s098: {davi: {a: 'talk'}}, s099: {shopper: {a: 'hold', pr: 'agenda'}},
  s100: {davi: {from: [-0.6, 0], to: [-0.1, -1.9], dur: 0.9}, shopper: {from: [0.9, 0], to: [1.5, 0], dur: 0.4}},
  s101: {mayor: {a: 'hold'}},
  s103: {davi: {from: [-2.2, 0], to: [1.5, 0]}},
  s105: {grandma: {a: 'lookSide'}},
  s111: {},
  s112: {davi: {from: [-3.2, 0.05], to: [-1.35, 0.05], dur: 0.55}}, s113: {davi: {a: 'hug', kneel: true}, grandma: {a: 'hug'}},
  s114: {davi: {kneel: true, a: 'talk'}}, s115: {davi: {kneel: true}}, s116: {davi: {kneel: true}, grandma: {a: 'idle'}},
  s117: {nina: {from: [3.6, 0], to: [2.2, 0]}}, s118: {nina: {a: 'hug', x: 1.86}, davi: {a: 'hug'}}, s119: {}, s120: {davi: {a: 'proud'}},
  s122: {goldman: {a: 'point'}}, s123: {davi: {from: [-0.35, 0], to: [-2.2, 0.8], dur: 0.9}}, s125: {nina: {from: [0.75, 0], to: [2.9, 0], dur: 0.9}},
  s127: {goldman: {a: 'headhands'}}, s128: {goldman: {a: 'point'}}, s130: {davi: {a: 'slump'}},
  s133: {davi: {a: 'talk'}}, s136: {goldman: {a: 'point'}},
  s143: {nina: {from: [-0.55, 0], to: [-2.9, 0]}}, s144: {davi: {a: 'slump'}},
  s146: {}, s149: {davi: {a: 'idle'}}, s151: {shopper2: {a: 'hold', pr: 'maquete'}}, s152: {mayor: {a: 'hold', pr: 'caneta'}}, s154: {mayor: {a: 'hold', pr: 'xicara'}},
  s157: {shopper2: {a: 'hold', pr: 'chave'}}, s158: {davi: {a: 'point'}},
  s163: {}, s165: {mayor: {a: 'hold', pr: 'escritura'}},
  s169: {lucia: {a: 'hold', pr: 'pano', sit: true}}, s170: {lucia: {sit: true}}, s171: {lucia: {sit: true}},
  s175: {bia: {from: [2.7, 0], to: [0.65, 0], dur: 0.9, pr: 'travesseiro', a: 'hold'}},
  s176: {davi: {kneel: true}, bia: {kneel: true, pr: 'travesseiro'}}, s177: {davi: {kneel: true}, bia: {kneel: true, pr: 'travesseiro'}},
  s178: {davi: {kneel: true}}, s179: {davi: {kneel: true}}, s180: {davi: {kneel: true}}, s181: {davi: {kneel: true}}, s182: {},
  s183: {davi: {from: [0, 1.0], to: [0, -0.35], dur: 0.5}},
  s186: {mayor: {a: 'think'}}, s187: {davi: {a: 'talk'}}, s188: {preacher: {a: 'idle'}}, s189: {zuleide: {a: 'idle'}},
  s197: {mayor: {a: 'hold', pr: 'mic', x: 0.95}}, s198: {mayor: {pr: 'mic', a: 'hold'}}, s199: {mayor: {pr: 'mic'}, davi: {a: 'slump'}},
  s201: {rancher: {a: 'hold'}, anna: {a: 'hold'}}, s203: {davi: {a: 'point'}}, s204: {davi: {a: 'talk'}}, s205: {davi: {a: 'present'}}, s206: {mayor: {a: 'point'}},
  s208: {zuleide: {a: 'hold', pr: 'canetaT'}}, s209: {rancher: {a: 'hold', pr: 'canetaT'}}, s210: {magee: {a: 'hold', pr: 'canetaT'}},
  s212: {anna: {a: 'hold'}}, s213: {anna: {a: 'point'}}, s215: {shopper2: {a: 'point'}},
  s218: {mayor: {a: 'hold', pr: 'mic'}}, s219: {mayor: {a: 'hold', pr: 'mic'}}, s220: {mayor: {a: 'headhands'}},
  s222: {rancher: {pr: 'canetaT'}, anna: {pr: 'canetaT'}, zuleide: {pr: 'canetaT'}},
  s224: {shopper2: {a: 'headhands'}, mayor: {a: 'slump'}},
  s225: {mayor: {from: [-0.9, 0], to: [1.3, 0], a: 'slump'}, cop: {from: [0.1, 0], to: [2.3, 0]}},
  s227: {goldman: {a: 'hold', pr: 'envelope'}}, s228: {nina: {a: 'hold'}},
  s229: {davi: {a: 'hold'}}, s230: {davi: {from: [-1.9, 0.6], to: [1.9, 0.6], pr: 'caixa', a: 'hold'}},
  s232: {shopper: {a: 'hold'}, zuleide: {a: 'hold'}, magee: {a: 'hold'}},
  s233: {lucia: {a: 'hold', pr: 'escritura'}}, s234: {lucia: {a: 'hold', pr: 'escritura', tear: true}},
  s235: {nina: {from: [-2.4, 0.25], to: [2.6, 0.25]}, davi: {a: 'slump'}},
  s236: {nina: {a: 'hold', pr: 'desenho'}}, s238: {davi: {a: 'hold', pr: 'desenho'}}, s239: {davi: {a: 'hold', pr: 'desenho'}, bia: {a: 'wave'}},
  s240: {davi: {a: 'idle'}}, s241: {davi: {a: 'proud'}}, s243: {bia: {a: 'think'}}, s245: {davi: {a: 'wave'}, bia: {a: 'wave'}},
};

/** background extras of a take: [look, x, z, walking speed m/s] */
type Bg = [Who, number, number, number];
// each walker keeps its own lane so they never walk through each other
const walkers = (z: number, xs: [Who, number, number][]): Bg[] => xs.map(([w, x, v], i) => [w, x, z - (z < 0 ? 1 : -1) * 0.11 * i, v]);
const BG: Record<string, Bg[]> = {
  s001: walkers(-1.7, [['c1', -4.2, 0.35], ['c3', 3.6, -0.3]]),
  s006: [...walkers(-1.75, [['c1', -6, 0.35], ['c2', -0.8, -0.35], ['c3', 1.5, 0.35], ['c4', 5.6, -0.35], ['c5', 8, 0.35]]), ...walkers(1.7, [['c6', -7, 0.4], ['c7', 6.5, -0.45]])],
  s011: walkers(-1.5, [['c2', -3.5, 0.2], ['c7', 5.5, -0.2]]),
  s021: walkers(-1.6, [['c3', 5.5, -0.35]]),
  s079: walkers(-1.6, [['c2', -2, -0.5], ['c4', 2.5, -0.6], ['c6', 6, -0.5]]),
  s097: [['c4', -2.4, -0.55, 0], ['c3', -3.4, -0.55, 0], ['c5', -4.4, -0.55, 0], ['c8', -5.4, -0.55, 0]],
  s159: [['c1', -2.6, -0.9, 0], ['c3', 2.5, -0.9, 0], ['c5', -0.55, -1.1, 0]],
  s183: [['c1', -6.1, -1.6, 0], ['c2', -5.0, -1.7, 0], ['c3', -3.9, -1.6, 0], ['c4', -2.9, -1.8, 0], ['c5', 2.9, -1.6, 0], ['c6', 3.9, -1.8, 0], ['c7', 5.0, -1.6, 0], ['c8', 6.1, -1.7, 0], ['c1', 6.9, -0.4, 0], ['c6', -7.6, -0.5, 0]],
  s231: [['c1', -3.6, 0, 0], ['c2', -2.7, 0, 0], ['goldman', -1.8, 0, 0], ['c3', -0.9, 0, 0], ['zuleide', 0, 0, 0], ['c4', 0.9, 0, 0], ['rancher', 1.8, 0, 0], ['c6', 2.7, 0, 0], ['anna', 3.6, 0, 0],
    ['c5', -2.2, -1.1, 0], ['c7', -0.4, -1.1, 0], ['c8', 1.4, -1.1, 0], ['magee', 3.1, -1.1, 0]],
  s232: [['c1', -2.3, -0.5, 0], ['c3', -3.3, -0.5, 0], ['c5', 2.3, -0.5, 0]],
  s240: [['c1', -3.4, -1.5, 0], ['c2', -2.3, -1.7, 0], ['c3', 2.3, -1.6, 0], ['c4', 3.4, -1.7, 0], ['zuleide', -4.4, -0.8, 0], ['anna', 4.4, -0.8, 0]],
};

// ---------- resolve: fold each take's shots so positions persist ----------
type Res = {cast: string[]; pos: Record<string, {from: XZ; to: XZ; dur: number}>; take: Shot[]; i: number};
const RES: Record<string, Res> = {};
{
  const byTake = new Map<string, Shot[]>();
  for (const s of SHOTS) { if (!byTake.has(s.take)) byTake.set(s.take, []); byTake.get(s.take)!.push(s); }
  byTake.forEach((list) => {
    const key = list[0].id, cast = CAST[key] ?? {}, cur: Record<string, XZ> = {};
    for (const w in cast) cur[w] = [cast[w][0], cast[w][1]];
    list.forEach((s, i) => {
      const pos: Res['pos'] = {};
      for (const w in cast) {
        const o = SHOT[s.id]?.[w] ?? {}, from: XZ = o.from ?? [o.x ?? cur[w][0], o.z ?? cur[w][1]], to: XZ = o.to ?? from;
        pos[w] = {from, to, dur: o.dur ?? 1}; cur[w] = to;
      }
      RES[s.id] = {cast: Object.keys(cast), pos, take: list, i};
    });
  });
}
const BYID: Record<string, Shot> = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
const lenOf = (id: string) => { const i = SHOTS.findIndex((s) => s.id === id); return (i + 1 < SHOTS.length ? SHOT_START[SHOTS[i + 1].id] : OLD_TOTAL) - SHOT_START[id]; };
const LEN: Record<string, number> = Object.fromEntries(SHOTS.map((s) => [s.id, lenOf(s.id)]));

/** action of a character in a shot */
function actOf(shot: Shot, who: string, base: O): {act: ActName; pr?: PropK; talk: boolean; o: O} {
  const o: O = {...base, ...(SHOT[shot.id]?.[who] ?? {})}, c = shot.chars.find((x) => x[0] === who), talk = !!c?.[2];
  const pr = o.pr ?? undefined;
  return {act: o.a ?? (pr ? 'hold' : talk ? 'talk' : 'idle'), pr, talk, o};
}
const exprOf = (shot: Shot, who: string, lf: number) => {
  const e = shot.chars.find((x) => x[0] === who)?.[1] ?? ['neutral'];
  return (e.length > 1 && lf > LEN[shot.id] * 0.45 ? e[1] : e[0]) as PersonP['expr'];
};

/** clock shown on the square (hours, 24 h): follows the countdown in the narration */
const CLOCKS: [string, number][] = [['s183', 17 + 40 / 60], ['s200', 17 + 49 / 60], ['s207', 17 + 53 / 60], ['s211', 17 + 56 / 60], ['s214', 17 + 58 / 60], ['s223', 18]];
const clockOf = (id: string) => { let h = 16.5; for (const [s, v] of CLOCKS) if (id >= s) h = v; return h; };

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, shot = BYID[s.name], r = RES[s.name], ox = OX(shot.set), key = r.take[0].id, cast = CAST[key] ?? {}, P: PersonP[] = [];
  for (const w of r.cast) {
    const base = cast[w][2] ?? {};
    if (base.since && shot.id < base.since) continue;
    const {act, pr, talk, o} = actOf(shot, w, base), p = r.pos[w], u = Math.min(1, lf / Math.max(1, p.dur * s.len));
    const prev = r.i > 0 ? actOf(r.take[r.i - 1], w, base).act : act;
    const x = p.from[0] + (p.to[0] - p.from[0]) * u, z = p.from[1] + (p.to[1] - p.from[1]) * u;
    const floor = o.floor && Math.abs(x) < 0.9 && z < 0.2 ? o.floor : 0;
    P.push({who: w as Who, p: [ox + x, floor, z], floor, act, expr: exprOf(shot, w, lf), lf, talk, prop: pr, sit: o.sit, kneel: o.kneel, tear: o.tear, apron: o.apron, view: o.view,
      ...(prev !== act && lf < 6 ? {from: {act: prev}, k: lf / 6} : {})});
  }
  const start = SHOT_START[key];
  (BG[key] ?? []).forEach(([who, x, z, v], i) => P.push({who, p: [ox + x + v * (f - start) / 30 % 14, 0, z], act: 'idle', expr: (['happy', 'neutral', 'neutral', 'smug'] as const)[i % 4], bg: true, seed: i * 1.7 + 0.3,
    ...(v ? {act: 'walk' as const} : {}), ...(key === 's183' && shot.id === 's190' ? {expr: 'surprised' as const} : {})}));
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: clockOf(shot.id), nStoryCars: 0, set: shot.set, shot: shot.id, lf, len: s.len};
}
