// Painted canvas textures of the sets (signs, posters, walls, sky). All text in Portuguese. Cached by key.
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
export const box = (g: G, x: number, y: number, w: number, h: number, col: string, lw = 6, r = 0) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = col; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); } };
export const dot = (g: G, x: number, y: number, r: number, col: string, lw = 5) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = col; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); } };
export const line = (g: G, x0: number, y0: number, x1: number, y1: number, col = INK, lw = 6) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); };
export function text(g: G, t: string, x: number, y: number, size: number, col: string, max = 1e4, style = '') {
  g.textAlign = 'center'; g.textBaseline = 'middle'; let s = size; g.font = `${style} 900 ${s}px ${FONT}`;
  while (g.measureText(t).width > max && s > 8) { s -= 2; g.font = `${style} 900 ${s}px ${FONT}`; }
  g.fillStyle = col; g.fillText(t, x, y);
}
/** sign board with 1-2 lines */
export const sign = (lines: string[], bg = '#fbf3e0', fg = '#b2391f', w = 512, h = 128) => paint(`sign:${lines.join('|')}:${bg}:${fg}:${w}x${h}`, w, h, (g) => {
  box(g, 5, 5, w - 10, h - 10, bg, 10, 14);
  const step = (h - 20) / lines.length;
  lines.forEach((t, i) => text(g, t, w / 2, 10 + step * (i + 0.53), step * (lines.length > 1 && i ? 0.55 : 0.68), fg, w - 44));
});
export const stripes = (a: string, b: string) => paint(`stripes:${a}:${b}`, 512, 128, (g, w, h) => { for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * w / 10, 0, w / 10, h); } box(g, 0, h - 14, w, 14, 'rgba(36,23,38,.18)', 0); });
export const sky = (gold: boolean) => paint('sky:' + gold, 2048, 512, (g, w, h) => {
  const v = g.createLinearGradient(0, 0, 0, h);
  (gold ? [[0, '#4a55b0'], [0.55, '#d08aa4'], [0.82, '#f8a868'], [1, '#ffcf90']] : [[0, '#3c7fd6'], [0.6, '#8fc0ee'], [1, '#e4eef6']]).forEach(([p, c]) => v.addColorStop(p as number, c as string));
  g.fillStyle = v; g.fillRect(0, 0, w, h);
  g.fillStyle = gold ? 'rgba(255,214,186,.92)' : 'rgba(255,255,255,.95)';
  for (let i = 0; i < 22; i++) { const x = (i * 397) % w, y = 190 + (i * 83) % 190, r = 18 + (i * 29) % 22; for (const [dx, dy, k] of [[0, 0, 1], [r, -r * 0.35, 1.25], [r * 2.2, 0, 0.9]]) { g.beginPath(); g.arc(x + dx, y + dy, r * k, 0, 7); g.fill(); } }
});
export const cobble = (base = '#b7a48c') => paint('cobble' + base, 512, 512, (g, w) => { g.fillStyle = base; g.fillRect(0, 0, w, w); for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) box(g, x * 64 - (y % 2) * 32 + 3, y * 64 + 3, 58, 58, ['#c9b89e', '#bfae98', '#d2c2a6', '#b9a992'][(x * 3 + y * 5) % 4], 2, 12); });
export const tiles = (a: string, b: string) => paint(`tiles:${a}:${b}`, 256, 256, (g) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) box(g, x * 64, y * 64, 64, 64, (x + y) % 2 ? a : b, 1.5); });
export const planks = (base: string) => paint('planks:' + base, 512, 512, (g, w) => { g.fillStyle = base; g.fillRect(0, 0, w, w); for (let i = 0; i < 8; i++) { line(g, 0, i * 64, w, i * 64, 'rgba(36,23,38,.45)', 4); line(g, (i * 197) % w, i * 64, (i * 197) % w, i * 64 + 64, 'rgba(36,23,38,.45)', 4); line(g, (i * 311) % w, i * 64 + 30, (i * 311) % w + 120, i * 64 + 34, 'rgba(36,23,38,.15)', 3); } });
export const wallpaper = (base: string, stripe: string) => paint(`wp:${base}:${stripe}`, 512, 512, (g, w) => { g.fillStyle = base; g.fillRect(0, 0, w, w); g.fillStyle = stripe; for (let i = 0; i < 8; i++) g.fillRect(i * 64 + 22, 0, 20, w); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) dot(g, i * 64 + 2, j * 64 + (i % 2) * 32 + 16, 4, stripe, 0); });
export const bricks = (base: string) => paint('bricks:' + base, 512, 512, (g, w) => { g.fillStyle = '#e8dcc4'; g.fillRect(0, 0, w, w); for (let y = 0; y < 12; y++) for (let x = -1; x < 6; x++) box(g, x * 100 + (y % 2) * 50 + 3, y * 43 + 3, 94, 37, base, 2, 4); });
export const view = (night: boolean) => paint('view:' + night, 256, 256, (g) => {
  const v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, night ? '#1a2452' : '#6fb0ee'); v.addColorStop(1, night ? '#5a4a8a' : '#e8f2f8'); g.fillStyle = v; g.fillRect(0, 0, 256, 256);
  if (night) { dot(g, 190, 60, 26, '#fff3c0', 0); for (let i = 0; i < 30; i++) dot(g, (i * 97) % 256, (i * 53) % 150, 2, '#fff', 0); } else dot(g, 196, 56, 24, '#ffe070', 0);
  for (const [x, h, c] of [[0, 90, '#d98a6a'], [62, 60, '#6fb0bc'], [128, 104, '#e8b040'], [196, 74, '#c4708a']] as [number, number, string][]) { box(g, x, 256 - h, 62, h, night ? '#3a3462' : c, 4); box(g, x + 18, 256 - h + 18, 22, 26, night ? '#ffd77a' : '#fbf3e0', 3); }
});
/** framed certificate / picture */
export const frame = (kind: 'diploma' | 'paisagem' | 'pai' | 'familia' | 'mapa') => paint('frame:' + kind, 384, 320, (g) => {
  box(g, 5, 5, 374, 310, kind === 'diploma' ? '#3a2a22' : '#b8862a', 10, 8); box(g, 30, 30, 324, 260, '#fbf3e0', 6);
  if (kind === 'diploma') { text(g, 'CARTÓRIO', 192, 70, 38, '#3a2a22', 290); for (let i = 0; i < 5; i++) box(g, 60, 110 + i * 26, 264 - (i % 3) * 50, 9, '#9a91a8', 0, 4); dot(g, 290, 245, 28, '#b2391f'); }
  else if (kind === 'paisagem') { box(g, 34, 34, 316, 160, '#9fd0f0', 0); box(g, 34, 190, 316, 96, '#7cc060', 0); dot(g, 290, 80, 28, '#ffd23a', 3); g.beginPath(); g.moveTo(60, 195); g.lineTo(150, 90); g.lineTo(240, 195); g.closePath(); g.fillStyle = '#6a7ab0'; g.fill(); g.stroke(); }
  else if (kind === 'mapa') { for (let i = 0; i < 6; i++) { line(g, 40, 50 + i * 44, 344, 70 + i * 40, '#c0a878', 5); line(g, 60 + i * 55, 40, 40 + i * 60, 280, '#c0a878', 5); } dot(g, 210, 150, 16, '#d8342a'); }
  else {
    const man = (x: number, y: number, s: number, hair: string, cloth: string) => { box(g, x - 55 * s, y + 40 * s, 110 * s, 90 * s, cloth, 6, 30 * s); dot(g, x, y, 48 * s, '#fdf6ee', 6); g.beginPath(); g.arc(x, y - 6 * s, 50 * s, Math.PI, 0); g.fillStyle = hair; g.fill(); g.stroke(); dot(g, x - 16 * s, y + 4 * s, 5 * s, INK, 0); dot(g, x + 16 * s, y + 4 * s, 5 * s, INK, 0); line(g, x - 14 * s, y + 24 * s, x + 14 * s, y + 24 * s, INK, 5); };
    if (kind === 'pai') { man(192, 140, 1.25, '#4a2a16', '#34466b'); box(g, 162, 166, 60, 14, '#4a2a16', 0, 7); }
    else { man(130, 150, 0.9, '#4a2a16', '#34466b'); man(256, 140, 0.9, '#7a6a62', '#a8506a'); man(192, 210, 0.6, '#4a2a16', '#cc3b2e'); }
  }
});
export const clockFace = (h: number, m: number) => paint(`clock:${h}:${m}`, 256, 256, (g) => { dot(g, 128, 128, 120, '#fbf7ee', 14); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; line(g, 128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92, 128 + Math.cos(a) * 104, 128 + Math.sin(a) * 104, INK, 8); }
  const ha = ((h % 12) + m / 60) / 12 * Math.PI * 2 - Math.PI / 2, ma = m / 60 * Math.PI * 2 - Math.PI / 2; line(g, 128, 128, 128 + Math.cos(ha) * 55, 128 + Math.sin(ha) * 55, INK, 12); line(g, 128, 128, 128 + Math.cos(ma) * 84, 128 + Math.sin(ma) * 84, INK, 7); dot(g, 128, 128, 9, '#b2391f', 0); });
export const chalkboard = (title: string, rows: string[]) => paint('chalk:' + title + rows.join(), 512, 384, (g) => { box(g, 6, 6, 500, 372, '#6a3a1e', 10, 14); box(g, 28, 28, 456, 328, '#2d4036', 5, 8); text(g, title, 256, 78, 52, '#ffe070', 420); rows.forEach((r, i) => text(g, r, 256, 150 + i * 58, 36, '#fbf3e0', 420)); });
export const heart = () => paint('heart', 128, 128, (g) => { g.beginPath(); g.moveTo(64, 112); g.bezierCurveTo(-20, 55, 20, 0, 64, 38); g.bezierCurveTo(108, 0, 148, 55, 64, 112); g.fillStyle = '#e8485a'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); });
export const wisp = () => paint('wisp', 128, 256, (g) => { g.beginPath(); g.moveTo(64, 240); g.bezierCurveTo(10, 180, 118, 130, 64, 80); g.bezierCurveTo(30, 48, 70, 30, 60, 12); g.lineWidth = 15; g.strokeStyle = INK; g.stroke(); g.lineWidth = 8; g.strokeStyle = '#d8b8ff'; g.stroke(); });
