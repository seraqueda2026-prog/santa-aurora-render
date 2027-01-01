// Camera takes, built from shots.ts (shotlist). FIX holds the framing corrections made after running the gates and looking at stills.
import {K, type Take, type Kick, type Whip, type Flash, type Props, type Setup, type Size, type Move} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
import {SHOTS, type Shot} from './shots';
import {INSERTS, insertBox} from './props';

export const PROPS: Props = Object.fromEntries(Object.keys(INSERTS).map((k) => [k, insertBox(k)]));

type Fix = Partial<Setup> & {az?: number; el?: number; size?: Size; sub?: string[]};
/** MERCADO_N uses the MERCADO inserts, except the open freezer door */
const insertName = (n: string, set: string) => {
  if (n === 'set') return 'set_' + set;
  for (const k of [`${n}_${set}`, `${n}_${set.replace('_N', '')}`]) if (INSERTS[k]) return k;
  throw new Error(`no insert ${n} in ${set}`);
};
const FIX: Record<string, Fix> = {
  s006: {push: 0.84}, s021: {push: 0.86}, s183: {push: 0.84}, s241: {push: 0.84},
  s113: {size: 'MCU', sub: ['davi', 'grandma']},
  s134: {az: -18},
  s114: {az: 30},
};
const subjects = (s: Shot, sub: string[]) => sub.map((x) => (x.startsWith('prop:') ? 'prop:' + insertName(x.slice(5), s.set) : x.startsWith('set:') ? 'prop:set_' + x.slice(4) : x));
const key = (s: Shot, first: boolean) => {
  const c = s.cam, row = s.set === 'PRACA', fx = {...(row ? {az: Math.max(-14, Math.min(14, c.az))} : {}), ...(FIX[s.id] ?? {})}, {sub, size, az, el, ...rest} = fx, ins = s.subject.some((x) => x.startsWith('prop:'));
  return K(R[s.id], subjects(s, sub ?? s.subject), size ?? (c.size as Size), az ?? c.az, el ?? c.el, c.fov, {push: c.push, ...(c.settle ? {settle: c.settle} : {}),
    ...(first ? {} : {move: (c.move ?? 'arc') as Move, lead: c.lead ?? 0.15, dur: c.dur ?? 0.8}), ...(ins ? {ecu: true} : {}), ...rest});
};
const byTake = new Map<string, Shot[]>();
for (const s of SHOTS) { if (!byTake.has(s.take)) byTake.set(s.take, []); byTake.get(s.take)!.push(s); }
export const TAKES: Take[] = [...byTake.values()].map((l) => ({name: l[0].id, why: l[0].set, keys: l.map((s, i) => key(s, i === 0))}));
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
