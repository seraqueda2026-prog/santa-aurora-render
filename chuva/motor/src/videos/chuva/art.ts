// Painted canvas textures: floors, walls, signs, money, posters, sky. Flat cartoon with dark ink outlines,
// cached by key (animated pieces are painted once per animation phase). All text in Portuguese. All designs are original.
import * as THREE from 'three';
export const INK = '#241726';
export const FONT = '"Archivo Black", Impact, sans-serif';
export type G = CanvasRenderingContext2D;
const cache = new Map<string, THREE.CanvasTexture>();
export function paint(key: string, w: number, h: number, draw: (g: G, w: number, h: number) => void): THREE.CanvasTexture {
  let t = cache.get(key); if (t) return t;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!; g.lineJoin = g.lineCap = 'round'; draw(g, w, h);
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; cache.set(key, t); return t;
}

// ---------- helpers ----------
export const rnd = (seed: number) => { let s = (seed * 9301 + 49297) % 233280; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; };
export const ink = (g: G, col: string | CanvasGradient, lw = 6) => { g.fillStyle = col; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); } };
export const oval = (g: G, x: number, y: number, rx: number, ry: number, col: string | CanvasGradient, lw = 6, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ink(g, col, lw); };
export const box = (g: G, x: number, y: number, w: number, h: number, col: string | CanvasGradient, r = 10, lw = 6) => { g.beginPath(); g.roundRect(x, y, w, h, r); ink(g, col, lw); };
export const poly = (g: G, pts: number[][], col: string | CanvasGradient, lw = 6) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); ink(g, col, lw); };
export const line = (g: G, pts: number[][], col: string = INK, lw = 6) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); };
export const text = (g: G, s: string, x: number, y: number, size: number, col = '#fff', stroke = 0, align: CanvasTextAlign = 'center') => {
  g.font = `400 ${size}px ${FONT}`; g.textAlign = align; g.textBaseline = 'middle'; if (stroke) { g.lineWidth = stroke; g.strokeStyle = INK; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y);
};
export const glow = (g: G, x: number, y: number, r: number, col: string, a = 1) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col); q.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha = 1; };
export const vgrad = (g: G, h: number, stops: [number, string][]) => { const q = g.createLinearGradient(0, 0, 0, h); for (const [a, c] of stops) q.addColorStop(a, c); return q; };

// ---------- light ----------
export const glowTex = () => paint('glow', 256, 256, (g) => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
export const rayTex = () => paint('ray', 128, 512, (g, w, h) => { g.fillStyle = vgrad(g, h, [[0, 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'destination-in'; const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(0.5, 'rgba(0,0,0,1)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); });

// ---------- money ----------
export const noteTex = (k: number) => paint('note' + k, 256, 128, (g, w, h) => {
  const [a, b] = [['#8fd48a', '#2f7a46'], ['#7fc8e0', '#256a8a'], ['#f2c86a', '#9a6a1a']][k % 3];
  box(g, 4, 4, w - 8, h - 8, a, 8, 7); box(g, 18, 18, w - 36, h - 36, 'rgba(255,255,255,.35)', 6, 3); oval(g, 128, 64, 36, 36, '#f4fff0', 4);
  text(g, 'R$', 128, 66, 36, b); text(g, ['100', '200', '50'][k % 3], 52, 42, 30, b); text(g, ['100', '200', '50'][k % 3], 204, 90, 30, b);
});

// ---------- surfaces ----------
export const planks = (key: string, a: string, b: string) => paint('planks' + key, 1024, 1024, (g, w, h) => { const r = rnd(11); g.fillStyle = a; g.fillRect(0, 0, w, h);
  for (let y = 0, i = 0; y < h; y += 128, i++) { for (let x = -(i % 3) * 170; x < w; x += 512) { g.fillStyle = r() > 0.5 ? b : a; g.fillRect(x, y, 512, 128); line(g, [[x, y], [x, y + 128]], 'rgba(60,30,20,.45)', 5); for (let k = 0; k < 4; k++) line(g, [[x + 30 + r() * 200, y + 20 + k * 28], [x + 250 + r() * 200, y + 22 + k * 28]], 'rgba(90,50,30,.18)', 3); }
    line(g, [[0, y], [w, y]], 'rgba(60,30,20,.5)', 5); } });
export const tiles = (key: string, a: string, b: string, n = 8) => paint('tiles' + key, 1024, 1024, (g, w) => { const s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * s, j * s, s, s); g.strokeStyle = 'rgba(40,30,50,.25)'; g.lineWidth = 4; g.strokeRect(i * s, j * s, s, s); } });
export const wallpaper = (key: string, base: string, stripe: string, kind: 'stripe' | 'dots' | 'plain' = 'stripe') => paint('wall' + key, 512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h);
  if (kind === 'stripe') for (let x = 20; x < w; x += 64) { g.fillStyle = stripe; g.fillRect(x, 0, 20, h); }
  if (kind === 'dots') for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) oval(g, i * 64 + (j % 2) * 32 + 16, j * 64 + 32, 7, 7, stripe, 0); });
export const brick = (key: string, a: string, b: string) => paint('brick' + key, 1024, 512, (g, w, h) => { const r = rnd(5); g.fillStyle = '#d8ccc0'; g.fillRect(0, 0, w, h);
  for (let j = 0; j < 12; j++) for (let i = -1; i < 9; i++) box(g, i * 128 + (j % 2) * 64 + 3, j * 44 + 3, 122, 38, r() > 0.5 ? a : b, 4, 0); });

// ---------- signs, posters, pictures ----------
export const sign = (s: string, bg = '#f6e6c0', fg = '#8a3a22', w = 768, h = 192) => paint('sign' + s + bg, w, h, (g) => { box(g, 7, 7, w - 14, h - 14, bg, 26, 11); box(g, 26, 26, w - 52, h - 52, 'rgba(0,0,0,0)', 16, 4);
  let size = h * 0.52; g.font = `400 ${size}px ${FONT}`; const m = g.measureText(s).width; if (m > w - 90) size *= (w - 90) / m; text(g, s, w / 2, h / 2 + 4, size, fg); });
export const poster = (k: number) => paint('poster' + k, 320, 440, (g, w, h) => {
  const bg = ['#f2b234', '#5a6ad0', '#d8503a', '#2f9a8a'][k % 4]; box(g, 6, 6, w - 12, h - 12, '#fbf6ea', 8, 9); box(g, 26, 26, w - 52, h - 52, bg, 6, 5);
  if (k % 4 === 0) { oval(g, 160, 170, 70, 70, '#fff2c0'); poly(g, [[40, 400], [120, 270], [190, 340], [240, 260], [290, 400]], '#a8562f'); }
  if (k % 4 === 1) { oval(g, 160, 230, 95, 95, '#1a1a24'); oval(g, 160, 230, 35, 35, '#f2b234'); line(g, [[240, 120], [190, 200]], '#fff', 12); }
  if (k % 4 === 2) { box(g, 80, 150, 160, 190, '#fff2c0', 20); oval(g, 160, 150, 85, 45, '#f4d890'); text(g, 'PÃO', 160, 250, 56, '#8a3a22'); }
  if (k % 4 === 3) { for (let i = 0; i < 5; i++) oval(g, 70 + i * 45, 130 + (i % 2) * 60, 24, 24, ['#fff2c0', '#ff9ab0', '#ffd23a', '#9ad8ff', '#c8a8ff'][i]); poly(g, [[60, 390], [160, 250], [260, 390]], '#fbf6ea'); }
});
export const skyTex = (key: string, top: string, bot: string, stars = false) => paint('sky' + key, 1024, 768, (g, w, h) => { g.fillStyle = vgrad(g, h, [[0, top], [1, bot]]); g.fillRect(0, 0, w, h); const r = rnd(9);
  if (stars) for (let i = 0; i < 130; i++) oval(g, r() * w, r() * h * 0.7, 2 + r() * 2, 2 + r() * 2, '#fff', 0);
  else for (let i = 0; i < 7; i++) { const x = r() * w, y = 60 + r() * 300; for (let k = 0; k < 5; k++) oval(g, x + k * 34 - 60, y + Math.sin(k * 2) * 14, 44, 30, 'rgba(255,255,255,.85)', 0); } });
/** city skyline silhouette for windows and distant backdrops (transparent above) */
export const skyline = (key: string, col: string, lit = false) => paint('skyline' + key, 2048, 512, (g, w, h) => { const r = rnd(key.length * 13);
  for (let x = 0; x < w;) { const bw = 80 + r() * 130, bh = 120 + r() * 330; box(g, x, h - bh, bw, bh + 10, col, 4, 5); for (let yy = h - bh + 22; yy < h - 30; yy += 46) for (let xx = x + 16; xx < x + bw - 30; xx += 40) { g.fillStyle = lit && r() > 0.45 ? '#ffe090' : 'rgba(255,255,255,.28)'; g.fillRect(xx, yy, 20, 24); } x += bw + 8; } });
export const seaTex = () => paint('sea', 1024, 1024, (g, w, h) => { g.fillStyle = '#2a7ab8'; g.fillRect(0, 0, w, h); const r = rnd(4); for (let i = 0; i < 420; i++) { const x = r() * w, y = r() * h; line(g, [[x, y], [x + 26, y - 6], [x + 52, y]], r() > 0.5 ? '#7fc8f0' : '#1c5a98', 5); } });
export const clockFace = () => paint('clockface', 256, 256, (g) => { oval(g, 128, 128, 118, 118, '#fbf6ea', 14); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; line(g, [[128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92], [128 + Math.cos(a) * 106, 128 + Math.sin(a) * 106]], INK, 8); } line(g, [[128, 128], [180, 160]], INK, 13); line(g, [[128, 128], [128, 50]], INK, 9); oval(g, 128, 128, 10, 10, '#d8342a', 0); });
export const jarTex = () => paint('jar', 400, 460, (g) => { box(g, 60, 96, 280, 340, 'rgba(225,248,255,.72)', 70, 10);
  const r = rnd(6); for (let i = 0; i < 26; i++) { const x = 110 + (i % 5) * 45 + (r() - 0.5) * 18, y = 400 - Math.floor(i / 5) * 46 + (r() - 0.5) * 14, a = (r() - 0.5) * 1.6; g.save(); g.translate(x, y); g.rotate(a);
    poly(g, [[-22, 0], [-38, -14], [-38, 14]], '#f4fff8', 4); poly(g, [[22, 0], [38, -14], [38, 14]], '#f4fff8', 4); oval(g, 0, 0, 26, 19, i % 4 ? '#3fd89a' : '#f4fff8', 5); line(g, [[-8, -15], [8, 15]], i % 4 ? '#f4fff8' : '#3fd89a', 7); g.restore(); }
  box(g, 84, 46, 232, 66, '#d8503a', 20, 10); oval(g, 200, 34, 30, 22, '#e8c060', 8); line(g, [[92, 150], [92, 360]], 'rgba(255,255,255,.9)', 13); });
