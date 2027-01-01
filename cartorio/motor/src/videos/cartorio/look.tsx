// Light story: time of day per take, interiors lit by their lamp, night mood, flashback colour and the on-screen day tag.
import React from 'react';
import type {Tod} from '../../engine/look/look';
import {SHOTS} from './shots';
import {SHOT_START} from './timeline';
import {OX, INTERIORS} from './layout';
export const TOD: [number, Tod][] = SHOTS.filter((s, i) => i === 0 || SHOTS[i - 1].take !== s.take).map((s) => [s.start, s.tod]);
export const INTERIOR = {shots: SHOTS.filter((s) => INTERIORS.includes(s.set)).map((s) => s.id), centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.6, 0.8] as [number, number, number], lampPt: [0, 2.4, 0.4] as [number, number, number], cool: [-3, 2.2, 1] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
const NF = SHOTS.map((s) => SHOT_START[s.id]);
const at = (f: number) => { let lo = 0, hi = NF.length - 1, i = 0; while (lo <= hi) { const m = (lo + hi) >> 1; if (NF[m] <= f) { i = m; lo = m + 1; } else hi = m - 1; } return i; };
/** night mood 0..1. The engine asks for it before lighting each frame, so the interior lamp is moved to the current set here. */
export const MOOD = (f: number) => {
  const s = SHOTS[at(f)], x = OX(s.set);
  INTERIOR.centre = [x, 0]; INTERIOR.pool = [x, 0, 0]; INTERIOR.lamp = [x, 2.6, 0.9]; INTERIOR.lampPt = [x, 2.4, 0.4]; INTERIOR.cool = [x - 3, 2.2, 1.2]; INTERIOR.warm = [x, 2.7, 0];
  return s.fx.night ? 0.35 : 0;
};
export const DOF = 0.7;
export const FILTER = (f: number) => (SHOTS[at(f)].fx.sepia ? {filter: 'sepia(0.45) saturate(0.85) contrast(1.03)'} : {});

const DAYS = SHOTS.map((s, i) => [i, s.fx.day] as const).filter((x) => x[1]);
export const OVERLAY: React.FC<{f: number; width: number; height: number}> = ({f, width, height}) => {
  const i = at(f), s = SHOTS[i], k = Math.min(width, height) / 1080;
  let day = ''; for (const [j, d] of DAYS) if (j <= i) day = d;
  const label = s.fx.tag ?? day;
  if (!label) return null;
  let j = i; while (j > 0 && (SHOTS[j - 1].fx.tag ?? '') === (s.fx.tag ?? '') && !SHOTS[j].fx.day) j--;
  const u = Math.min(1, (f - NF[j]) / 8), e = 1 - (1 - u) * (1 - u);
  return (<div style={{position: 'absolute', left: 48 * k, top: 40 * k, transform: `translateX(${(1 - e) * -60 * k}px) rotate(-2deg)`, opacity: e,
    fontFamily: '"Archivo Black", Impact, sans-serif', background: '#fbf3e0', border: `${5 * k}px solid #241726`, borderRadius: 10 * k, boxShadow: `0 ${7 * k}px 0 rgba(0,0,0,.35)`, overflow: 'hidden', textAlign: 'center', minWidth: 210 * k}}>
    <div style={{background: '#b2391f', height: 16 * k}} />
    <div style={{padding: `${6 * k}px ${22 * k}px ${10 * k}px`, fontSize: 40 * k, color: '#241726', whiteSpace: 'nowrap'}}>{label}</div>
  </div>);
};
