// DOM overlays: a soft vignette and the persistent counter (money left + hours), updated exactly on the "Restam ..." lines.
import React from 'react';
import {SHOTS} from './shots';
import {SHOT_START} from './timeline';
import {HUD} from './hud';
import {money} from './inserts';
const NF = SHOTS.map((s) => SHOT_START[s.id]);
const at = (f: number) => { let lo = 0, hi = NF.length - 1, i = 0; while (lo <= hi) { const m = (lo + hi) >> 1; if (NF[m] <= f) { i = m; lo = m + 1; } else hi = m - 1; } return i; };
const NOHUD = ['contador', 'escolha', 'inscreva', 'regra', 'apaga', 'perde'];

export const OVERLAY: React.FC<{f: number; width: number; height: number}> = ({f, width, height}) => {
  const s = SHOTS[at(f)], k = Math.min(width, height) / 1080, t = f / 30, vig = s.set === 'INS' ? 0 : 0.16;
  // money and time change at their own moment (the money sentence, then the hours sentence)
  let m: number | null = null, prevM = 0, tm = 0, h: number | null = null, unit = 'HORAS', th = 0;
  for (const e of HUD) { if (e.t > t) break; if (e.money !== undefined) { prevM = m ?? e.money; m = e.money; tm = e.t; } if (e.time !== undefined) { h = e.time; unit = e.unit!; th = e.t; } }
  const show = m !== null && !s.fx.nohud && !NOHUD.includes(s.fx.ins);
  const u = Math.max(0, Math.min(1, (t - tm) / 0.7)), v = m === null ? 0 : prevM + (m - prevM) * (1 - Math.pow(1 - u, 3));
  const pm = 1 + 0.1 * Math.max(0, Math.sin(Math.min(1, (t - tm) / 0.5) * Math.PI)), ph = 1 + 0.14 * Math.max(0, Math.sin(Math.min(1, (t - th) / 0.5) * Math.PI));
  return (<>
    {vig > 0 && <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 54%, rgba(10,4,24,${vig}) 100%)`}} />}
    {show && <div style={{position: 'absolute', left: 30 * k, top: 26 * k, transform: `scale(${pm})`, transformOrigin: 'top left', background: 'rgba(20,12,48,.86)', border: `${5 * k}px solid #ffd84a`, borderRadius: 22 * k,
      padding: `${8 * k}px ${24 * k}px ${12 * k}px`, fontFamily: '"Archivo Black", Impact, sans-serif', whiteSpace: 'nowrap'}}>
      <div style={{fontSize: 48 * k, color: '#ffd84a', lineHeight: 1.15, fontVariantNumeric: 'tabular-nums'}}>{money(v)}</div>
      {h !== null && <div style={{display: 'flex', alignItems: 'center', gap: 9 * k, transform: `scale(${ph})`, transformOrigin: 'left center'}}>
        <div style={{width: 28 * k, height: 28 * k, borderRadius: '50%', border: `${4 * k}px solid #7af0ff`, position: 'relative'}}><div style={{position: 'absolute', left: 12.5 * k, top: 4 * k, width: 3.5 * k, height: 12 * k, background: '#7af0ff'}} /><div style={{position: 'absolute', left: 12.5 * k, top: 13 * k, width: 10 * k, height: 3.5 * k, background: '#7af0ff'}} /></div>
        <div style={{fontSize: 36 * k, color: '#7af0ff', lineHeight: 1.2}}>{h} {unit}</div>
      </div>}
    </div>}
  </>);
};
