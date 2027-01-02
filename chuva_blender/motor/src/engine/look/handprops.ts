// Small painted props the cast holds (anchor = the hand), plus apron and tear cards. Same ink style as charparts.
import * as THREE from 'three';
import type {PartTex} from '../chars/charparts';
const INK = '#241726';
export type PropK = 'prato' | 'chapeu' | 'caixa' | 'envelope' | 'celular' | 'papel' | 'folheto' | 'pasta' | 'agenda' | 'contrato' | 'escritura' | 'maquete' | 'placa' | 'queijo'
  | 'pao' | 'caneta' | 'canetaT' | 'travesseiro' | 'mic' | 'carimbo' | 'pano' | 'chave' | 'xicara' | 'desenho' | 'bolo' | 'perfume' | 'caderno' | 'bolsa' | 'guardanapo' | 'jaqueta' | 'colar' | 'vassoura' | 'foto' | 'bebe' | 'moeda' | 'bala';
const cache = new Map<string, PartTex>();
type G = CanvasRenderingContext2D;
function mk(key: string, w: number, h: number, ax: number, ay: number, draw: (g: G) => void): PartTex {
  let p = cache.get(key); if (p) return p;
  const ppm = 900, c = document.createElement('canvas'); c.width = Math.ceil(w * ppm); c.height = Math.ceil(h * ppm);
  const g = c.getContext('2d')!; g.scale(ppm, ppm); g.translate(ax, ay); g.lineJoin = g.lineCap = 'round'; draw(g);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  p = {key, tex, w, h, ax, ay}; cache.set(key, p); return p;
}
const ink = (g: G, col: string, lw = 0.011) => { g.fillStyle = col; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); };
const rect = (g: G, x: number, y: number, w: number, h: number, col: string, r = 0.012) => { g.beginPath(); g.roundRect(x, y, w, h, r); ink(g, col); };
const oval = (g: G, x: number, y: number, rx: number, ry: number, col: string) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); ink(g, col); };
const lines = (g: G, x: number, y: number, w: number, n: number, step = 0.028) => { g.fillStyle = '#8a8298'; for (let i = 0; i < n; i++) g.fillRect(x, y + i * step, w * (i % 3 === 2 ? 0.7 : 1), 0.009); };
const sheet = (g: G, col: string, n = 4) => { rect(g, -0.08, -0.19, 0.16, 0.22, col); lines(g, -0.055, -0.15, 0.11, n); };
export function propTex(k: PropK): PartTex {
  return mk('prop:' + k, 0.6, 0.6, 0.3, 0.38, (g) => {
    if (k === 'prato') { oval(g, -0.04, -0.01, 0.15, 0.042, '#f8f4ea'); g.beginPath(); g.moveTo(-0.12, -0.02); g.lineTo(-0.12, -0.1); g.lineTo(0.04, -0.075); g.lineTo(0.04, -0.005); g.closePath(); ink(g, '#e9b64a'); g.beginPath(); g.moveTo(-0.12, -0.1); g.lineTo(-0.04, -0.13); g.lineTo(0.04, -0.075); g.closePath(); ink(g, '#fbf3e0'); oval(g, -0.04, -0.13, 0.018, 0.018, '#d8342a'); }
    else if (k === 'bolo') { rect(g, -0.07, -0.09, 0.14, 0.09, '#e9b64a', 0.02); rect(g, -0.075, -0.11, 0.15, 0.035, '#e07a9a'); }
    else if (k === 'chapeu') { oval(g, -0.04, -0.03, 0.17, 0.05, '#2b2a33'); g.beginPath(); g.moveTo(-0.14, -0.03); g.quadraticCurveTo(-0.14, 0.12, -0.04, 0.12); g.quadraticCurveTo(0.06, 0.12, 0.06, -0.03); g.closePath(); ink(g, '#2b2a33'); oval(g, -0.04, -0.035, 0.1, 0.03, '#4a4652'); rect(g, -0.085, -0.095, 0.09, 0.06, '#e9b64a'); rect(g, -0.09, -0.112, 0.1, 0.03, '#fbf3e0'); }
    else if (k === 'caixa') { rect(g, -0.22, -0.16, 0.28, 0.22, '#c79a5c'); rect(g, -0.11, -0.16, 0.06, 0.22, '#e8d0a0', 0.002); oval(g, -0.16, -0.18, 0.035, 0.035, '#d8342a'); oval(g, -0.02, -0.18, 0.035, 0.035, '#f2992a'); }
    else if (k === 'envelope') { rect(g, -0.12, -0.11, 0.2, 0.13, '#f2e3c0'); g.beginPath(); g.moveTo(-0.12, -0.11); g.lineTo(-0.02, -0.03); g.lineTo(0.08, -0.11); g.lineWidth = 0.009; g.strokeStyle = INK; g.stroke(); }
    else if (k === 'celular') { rect(g, -0.045, -0.13, 0.085, 0.15, '#2a2430', 0.018); rect(g, -0.033, -0.112, 0.061, 0.11, '#7fd0ff', 0.006); }
    else if (k === 'papel') sheet(g, '#fbf7ee');
    else if (k === 'folheto') { sheet(g, '#f2d27a', 3); rect(g, -0.06, -0.08, 0.12, 0.07, '#3f8ad8'); }
    else if (k === 'contrato') { sheet(g, '#fbf7ee', 5); oval(g, 0.04, -0.005, 0.022, 0.022, '#d8342a'); }
    else if (k === 'escritura') { sheet(g, '#f4e4b8', 4); oval(g, 0.035, -0.002, 0.026, 0.026, '#a8243a'); }
    else if (k === 'desenho') { rect(g, -0.13, -0.17, 0.24, 0.18, '#fbf7ee'); g.fillStyle = '#d0532f'; g.fillRect(-0.09, -0.1, 0.07, 0.08); g.fillStyle = '#f2b234'; g.beginPath(); g.arc(0.06, -0.12, 0.025, 0, 7); g.fill(); g.fillStyle = '#3f9a5a'; g.fillRect(-0.12, -0.025, 0.22, 0.018); }
    else if (k === 'pasta') { rect(g, -0.15, -0.12, 0.26, 0.18, '#7a4a2a'); rect(g, -0.06, -0.15, 0.09, 0.04, '#5a3420'); rect(g, -0.05, -0.08, 0.06, 0.035, '#e8c060'); }
    else if (k === 'agenda') { rect(g, -0.09, -0.15, 0.17, 0.2, '#2f6f73'); rect(g, -0.06, -0.12, 0.11, 0.05, '#f4ead6'); }
    else if (k === 'maquete') { rect(g, -0.22, -0.02, 0.36, 0.06, '#8a6a48'); for (const [x, h, c] of [[-0.18, 0.1, '#e8b040'], [-0.08, 0.17, '#c4ccd4'], [0.02, 0.24, '#6fb0bc']] as [number, number, string][]) { rect(g, x, -0.02 - h, 0.08, h, c, 0.004); g.fillStyle = '#fbf3e0'; g.fillRect(x + 0.02, -h + 0.01, 0.04, 0.025); } }
    else if (k === 'placa') { rect(g, -0.27, -0.24, 0.5, 0.24, '#fbf3e0'); g.fillStyle = '#b2391f'; g.font = '900 0.07px "Archivo Black"'; g.textAlign = 'center'; g.fillText('PROJETO', -0.02, -0.14); g.fillStyle = INK; g.font = '900 0.05px "Archivo Black"'; g.fillText('RUA NOVA', -0.02, -0.055); }
    else if (k === 'queijo') { g.beginPath(); g.moveTo(-0.16, 0.02); g.lineTo(0.08, 0.02); g.lineTo(0.08, -0.08); g.lineTo(-0.16, -0.03); g.closePath(); ink(g, '#f2c23a'); for (const [x, y] of [[-0.08, -0.01], [0.02, -0.03], [0.05, 0.0]]) oval(g, x, y, 0.012, 0.012, '#d89a1a'); }
    else if (k === 'pao') { oval(g, -0.02, -0.05, 0.09, 0.055, '#d89a4a'); for (const x of [-0.06, -0.02, 0.02]) { g.beginPath(); g.moveTo(x, -0.08); g.lineTo(x + 0.025, -0.045); g.lineWidth = 0.01; g.strokeStyle = '#8a5a22'; g.stroke(); } }
    else if (k === 'caneta' || k === 'canetaT') { g.rotate(-0.5); rect(g, -0.014, -0.17, 0.028, 0.17, '#3f6fd0', 0.008); if (k === 'canetaT') rect(g, -0.02, -0.2, 0.04, 0.07, '#d8342a', 0.008); else { g.beginPath(); g.moveTo(-0.014, -0.17); g.lineTo(0, -0.215); g.lineTo(0.014, -0.17); g.closePath(); ink(g, '#d8d4d0', 0.007); } }
    else if (k === 'travesseiro') rect(g, -0.2, -0.1, 0.3, 0.2, '#dfe8f6', 0.08);
    else if (k === 'mic') { rect(g, -0.016, -0.09, 0.032, 0.13, '#4a4650', 0.008); oval(g, 0, -0.125, 0.044, 0.05, '#9a96a8'); }
    else if (k === 'carimbo') { rect(g, -0.045, -0.015, 0.09, 0.045, '#a8443a'); rect(g, -0.018, -0.09, 0.036, 0.08, '#8a5a32'); oval(g, 0, -0.1, 0.03, 0.028, '#8a5a32'); }
    else if (k === 'pano') rect(g, -0.08, -0.05, 0.15, 0.12, '#6fd0d8', 0.04);
    else if (k === 'chave') { g.beginPath(); g.arc(0, -0.12, 0.04, 0, 7); g.lineWidth = 0.035; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.018; g.strokeStyle = '#e8c060'; g.stroke(); rect(g, -0.012, -0.09, 0.024, 0.11, '#e8c060', 0.004); rect(g, 0.01, -0.02, 0.035, 0.022, '#e8c060', 0.002); }
    else if (k === 'perfume') { rect(g, -0.04, -0.11, 0.08, 0.11, '#8fd0e8', 0.02); rect(g, -0.015, -0.14, 0.03, 0.035, '#e8c060', 0.005); for (const [x, y, r] of [[-0.09, -0.16, 0.012], [-0.13, -0.19, 0.016], [-0.1, -0.22, 0.01], [-0.17, -0.15, 0.011]]) oval(g, x, y, r, r, '#e8f6ff'); }
    else if (k === 'caderno') { rect(g, -0.11, -0.18, 0.19, 0.23, '#2a62c8'); rect(g, -0.075, -0.14, 0.12, 0.05, '#f4ead6'); for (let i = 0; i < 7; i++) oval(g, -0.11, -0.15 + i * 0.03, 0.012, 0.008, '#d8d4d0'); }
    else if (k === 'bolsa') { g.beginPath(); g.arc(-0.01, 0.02, 0.075, Math.PI, 0); g.lineWidth = 0.022; g.strokeStyle = INK; g.stroke(); rect(g, -0.13, 0.02, 0.24, 0.17, '#a8562f', 0.04); rect(g, -0.13, 0.02, 0.24, 0.055, '#8a4020', 0.02); oval(g, -0.01, 0.08, 0.018, 0.018, '#f2c23a'); }
    else if (k === 'guardanapo') { rect(g, -0.08, -0.14, 0.15, 0.15, '#ffffff', 0.004); g.beginPath(); g.moveTo(-0.055, -0.05); g.bezierCurveTo(-0.02, -0.1, 0.0, -0.02, 0.05, -0.07); g.lineWidth = 0.009; g.strokeStyle = '#2a4a90'; g.stroke(); }
    else if (k === 'jaqueta') { g.beginPath(); g.moveTo(-0.13, -0.06); g.lineTo(0.07, -0.06); g.lineTo(0.15, 0.08); g.lineTo(0.09, 0.11); g.lineTo(0.06, 0.05); g.lineTo(0.07, 0.24); g.lineTo(-0.13, 0.24); g.lineTo(-0.12, 0.05); g.lineTo(-0.15, 0.11); g.lineTo(-0.21, 0.08); g.closePath(); ink(g, '#cc3b2e'); rect(g, -0.055, -0.06, 0.05, 0.09, '#f2b234', 0.004); rect(g, -0.13, 0.2, 0.2, 0.045, '#f2b234', 0.004); }
    else if (k === 'colar') { g.beginPath(); g.ellipse(-0.01, 0.06, 0.085, 0.11, 0.1, 0, 7); g.lineWidth = 0.008; g.strokeStyle = '#5a4a70'; g.stroke(); for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283; oval(g, -0.01 + Math.cos(a) * 0.085, 0.06 + Math.sin(a) * 0.11, 0.022, 0.022, '#eaffff'); } }
    else if (k === 'vassoura') { g.rotate(0.35); rect(g, -0.014, -0.3, 0.028, 0.5, '#a8743f', 0.008); g.beginPath(); g.moveTo(-0.05, 0.18); g.lineTo(0.05, 0.18); g.lineTo(0.09, 0.3); g.lineTo(-0.09, 0.3); g.closePath(); ink(g, '#d8b25a'); }
    else if (k === 'foto') { rect(g, -0.14, -0.19, 0.27, 0.23, '#fbf7ee'); rect(g, -0.12, -0.17, 0.23, 0.16, '#a8d4f8', 0.004); for (const [x, hair, body] of [[-0.065, '#a59a96', '#2f7488'], [0.055, '#9c3f1d', '#e2a72e'], [-0.005, '#1d1512', '#2f8f6a']] as [number, string, string][]) { rect(g, x - 0.028, -0.06, 0.056, 0.05, body, 0.012); oval(g, x, -0.095, 0.036, 0.034, '#fdf9f6'); g.fillStyle = hair; g.beginPath(); g.arc(x, -0.102, 0.035, Math.PI, 0); g.fill(); g.fillStyle = INK; g.fillRect(x - 0.015, -0.095, 0.006, 0.008); g.fillRect(x + 0.009, -0.095, 0.006, 0.008); } }
    else if (k === 'bebe') { g.beginPath(); g.ellipse(-0.06, -0.09, 0.09, 0.15, 0.6, 0, 7); ink(g, '#f6e2b0'); oval(g, -0.11, -0.2, 0.068, 0.064, '#f2d0b4'); g.beginPath(); g.moveTo(-0.14, -0.02); g.quadraticCurveTo(-0.05, -0.1, 0.03, -0.1); g.lineWidth = 0.008; g.strokeStyle = INK; g.stroke(); for (const x of [-0.135, -0.09]) { g.beginPath(); g.arc(x, -0.2, 0.012, 3.4, 6); g.lineWidth = 0.007; g.stroke(); } oval(g, -0.115, -0.175, 0.014, 0.01, '#d8607a'); }
    else if (k === 'moeda') { oval(g, -0.01, -0.07, 0.07, 0.07, '#e8c04a'); oval(g, -0.01, -0.07, 0.05, 0.05, '#d8dce0'); oval(g, -0.01, -0.1, 0.014, 0.014, '#3a2a2c'); }
    else if (k === 'bala') { g.beginPath(); g.moveTo(-0.08, -0.1); g.lineTo(-0.13, -0.14); g.lineTo(-0.13, -0.04); g.closePath(); ink(g, '#e8fff4'); g.beginPath(); g.moveTo(0.05, -0.1); g.lineTo(0.1, -0.14); g.lineTo(0.1, -0.04); g.closePath(); ink(g, '#e8fff4'); oval(g, -0.015, -0.09, 0.07, 0.05, '#3fc88a'); }
    else if (k === 'xicara') { rect(g, -0.06, -0.09, 0.1, 0.09, '#fbf7ee', 0.025); g.beginPath(); g.arc(0.05, -0.05, 0.025, -1.4, 1.4); g.lineWidth = 0.012; g.strokeStyle = INK; g.stroke(); oval(g, -0.01, -0.088, 0.044, 0.012, '#6a3a1e'); }
  });
}
export const apronTex = () => mk('apron', 0.4, 0.75, 0.2, 0.52, (g) => {
  g.beginPath(); g.moveTo(-0.07, -0.35); g.lineTo(0.07, -0.35); g.lineTo(0.08, -0.22); g.lineTo(0.14, -0.21); g.lineTo(0.15, 0.08); g.quadraticCurveTo(0, 0.11, -0.15, 0.08); g.lineTo(-0.14, -0.21); g.lineTo(-0.08, -0.22); g.closePath(); ink(g, '#efe4cc', 0.009);
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 0.065, -0.35); g.lineTo(s * 0.09, -0.49); g.lineWidth = 0.016; g.strokeStyle = '#efe4cc'; g.stroke(); }
  g.beginPath(); g.rect(-0.065, -0.13, 0.13, 0.08); g.lineWidth = 0.006; g.strokeStyle = INK; g.stroke(); });
export const tearTex = () => mk('tear', 0.08, 0.1, 0.04, 0.05, (g) => { g.beginPath(); g.moveTo(0, -0.035); g.bezierCurveTo(0.03, 0.005, 0.022, 0.035, 0, 0.035); g.bezierCurveTo(-0.022, 0.035, -0.03, 0.005, 0, -0.035); ink(g, '#7fc4ff', 0.007); });
