// DOM overlays: water vignette, the depth meter (one label per section of the script) and the reading-friendly flash tint.
import React from 'react';
import {SHOTS} from './shots';
import {SHOT_START} from './timeline';
const NF = SHOTS.map((s) => SHOT_START[s.id]);
const at = (f: number) => { let lo = 0, hi = NF.length - 1, i = 0; while (lo <= hi) { const m = (lo + hi) >> 1; if (NF[m] <= f) { i = m; lo = m + 1; } else hi = m - 1; } return i; };
const SECTIONS = SHOTS.map((s, i) => [i, s.fx.section] as const).filter((x) => x[1]);
const MARK: Record<string, number> = {'5 m': 0.04, '50 m': 0.14, '150 m': 0.26, '300 m': 0.38, '500 m': 0.5, '650 m': 0.6, '800 m': 0.72, '1.000 m': 0.85, '1.200 m': 1, '0 m': 0};

export const OVERLAY: React.FC<{f: number; width: number; height: number}> = ({f, width, height}) => {
  const i = at(f), s = SHOTS[i], k = Math.min(width, height) / 1080, vig = s.set === 'INS' ? 0 : 0.14;
  let sec: [number, string] | null = null;
  for (const [j, d] of SECTIONS) if (j <= i) sec = [j as number, d as string];
  const label = s.fx.tag ?? sec?.[1];
  const u = sec ? Math.min(1, (f - NF[sec[0]]) / 12) : 1, e = 1 - (1 - u) * (1 - u);
  const m = MARK[sec?.[1] ?? '0 m'] ?? 0;
  return (<>
    {vig > 0 && <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 52%, rgba(2,6,20,${vig}) 100%)`}} />}
    {label && !s.fx.cta && <div style={{position: 'absolute', left: 40 * k, top: 36 * k, transform: `translateX(${(1 - e) * -70}px)`, opacity: e, display: 'flex', alignItems: 'center', gap: 14 * k,
      background: 'rgba(6,18,38,.78)', border: `${4 * k}px solid #bfeeff`, borderRadius: 16 * k, padding: `${10 * k}px ${22 * k}px ${10 * k}px ${16 * k}px`, fontFamily: '"Archivo Black", Impact, sans-serif'}}>
      <div style={{position: 'relative', width: 14 * k, height: 66 * k, borderRadius: 7 * k, background: 'linear-gradient(#8ff0ff, #1a4a90 55%, #05081a)', border: `${2 * k}px solid #fff`}}>
        <div style={{position: 'absolute', left: -6 * k, width: 24 * k, height: 7 * k, borderRadius: 4 * k, background: '#ffd23a', top: m * 58 * k}} />
      </div>
      <div>
        <div style={{fontSize: 18 * k, color: '#8fd8f0', letterSpacing: 3 * k, lineHeight: 1.2}}>PROFUNDIDADE</div>
        <div style={{fontSize: 40 * k, color: '#fff', lineHeight: 1.15, whiteSpace: 'nowrap'}}>{label}</div>
      </div>
    </div>}
  </>);
};
