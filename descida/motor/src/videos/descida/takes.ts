// Camera takes, built from shots.ts: one take = one continuous camera; a shot is a key the camera travels to.
import {K, type Take, type Kick, type Whip, type Flash, type Props, type Size, type Move} from '../../engine/camera/takes_api';
import {SHOTS, type Shot} from './shots';
import {PROPBOX} from './layout';

export const PROPS: Props = PROPBOX;
const subjects = (s: Shot) => s.subject.map((x) => (x.startsWith('set:') ? 'prop:set_' + x.slice(4) : x));
const key = (s: Shot, first: boolean, prev?: Shot) => {
  const c = s.cam, ins = s.set === 'INS', wide = s.subject[0].startsWith('set:') || s.subject[0].startsWith('prop:');
  const move = (c.move ?? (prev && prev.subject.join() === s.subject.join() ? 'dolly' : 'arc')) as Move;
  return K(s.start, subjects(s), c.size as Size, c.az, c.el, c.fov, {push: c.push, ...(first ? {settle: [0.07, 0.4] as [number, number]} : {move, lead: c.lead, dur: c.dur}),
    ...(ins || wide ? {ecu: true} : {}), ...(ins ? {arc: 0} : {})});
};
const byTake = new Map<string, Shot[]>();
for (const s of SHOTS) { if (!byTake.has(s.take)) byTake.set(s.take, []); byTake.get(s.take)!.push(s); }
export const TAKES: Take[] = [...byTake.values()].map((l) => ({name: l[0].id, why: l[0].set, keys: l.map((s, i) => key(s, i === 0, l[i - 1]))}));
export const KICKS: Kick[] = SHOTS.filter((s) => s.fx.kick).map((s) => ({t: s.start + 0.05, a: 2.2, z: 0.045}));
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = SHOTS.filter((s) => s.fx.section && s.start > 0).map((s) => ({t: s.start, a: 0.9}));
