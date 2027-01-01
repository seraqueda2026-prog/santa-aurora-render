// Painted canvas textures of the story (signs, insert cards, walls, sky). All text in Portuguese. Cached by key.
import * as THREE from 'three';
export const INK = '#241726';
const FONT = '"Archivo Black", Impact, sans-serif';
const HAND = '"Comic Sans MS", "Comic Neue", "Archivo Black", cursive';
type G = CanvasRenderingContext2D;
const cache = new Map<string, THREE.CanvasTexture>();
export function paint(key: string, w: number, h: number, draw: (g: G, w: number, h: number) => void): THREE.CanvasTexture {
  let t = cache.get(key); if (t) return t;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!; g.lineJoin = g.lineCap = 'round'; draw(g, w, h);
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; cache.set(key, t); return t;
}
const box = (g: G, x: number, y: number, w: number, h: number, col: string, lw = 6, r = 0) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = col; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); } };
const dot = (g: G, x: number, y: number, r: number, col: string, lw = 5) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = col; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); } };
const line = (g: G, x0: number, y0: number, x1: number, y1: number, col = INK, lw = 6) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); };
export function text(g: G, t: string, x: number, y: number, size: number, col: string, max = 1e4, font = FONT) {
  g.textAlign = 'center'; g.textBaseline = 'middle'; let s = size; g.font = `900 ${s}px ${font}`;
  while (g.measureText(t).width > max && s > 8) { s -= 2; g.font = `900 ${s}px ${font}`; }
  g.fillStyle = col; g.fillText(t, x, y);
}
/** sign board: 4 px per mm is plenty; lines of text */
export const sign = (lines: string[], bg = '#fbf3e0', fg = '#b2391f', w = 512, h = 128) => paint(`sign:${lines.join('|')}:${bg}:${fg}:${w}x${h}`, w, h, (g) => {
  box(g, 5, 5, w - 10, h - 10, bg, 10, 14);
  const step = (h - 20) / lines.length;
  lines.forEach((t, i) => text(g, t, w / 2, 10 + step * (i + 0.53), step * (lines.length > 1 && i ? 0.55 : 0.72), fg, w - 44));
});
export const stripes = (a: string, b: string) => paint(`stripes:${a}:${b}`, 512, 128, (g, w, h) => { for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * w / 10, 0, w / 10, h); } box(g, 0, h - 14, w, 14, 'rgba(36,23,38,.18)', 0); });
export const sky = (gold: boolean) => paint('sky:' + gold, 2048, 512, (g, w, h) => {
  const v = g.createLinearGradient(0, 0, 0, h);
  (gold ? [[0, '#4a55b0'], [0.55, '#d08aa4'], [0.82, '#f8a868'], [1, '#ffcf90']] : [[0, '#3c7fd6'], [0.6, '#8fc0ee'], [1, '#e4eef6']]).forEach(([p, c]) => v.addColorStop(p as number, c as string));
  g.fillStyle = v; g.fillRect(0, 0, w, h);
  g.fillStyle = gold ? 'rgba(255,214,186,.92)' : 'rgba(255,255,255,.95)';
  for (let i = 0; i < 22; i++) { const x = (i * 397) % w, y = 190 + (i * 83) % 190, r = 18 + (i * 29) % 22; for (const [dx, dy, k] of [[0, 0, 1], [r, -r * 0.35, 1.25], [r * 2.2, 0, 0.9]]) { g.beginPath(); g.arc(x + dx, y + dy, r * k, 0, 7); g.fill(); } }
});
export const cobble = () => paint('cobble', 512, 512, (g, w) => { g.fillStyle = '#b7a48c'; g.fillRect(0, 0, w, w); for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) box(g, x * 64 - (y % 2) * 32 + 3, y * 64 + 3, 58, 58, ['#c9b89e', '#bfae98', '#d2c2a6', '#b9a992'][(x * 3 + y * 5) % 4], 2, 12); });
export const tiles = (a: string, b: string) => paint(`tiles:${a}:${b}`, 256, 256, (g) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) box(g, x * 64, y * 64, 64, 64, (x + y) % 2 ? a : b, 1.5); });
export const planks = (base: string) => paint('planks:' + base, 512, 512, (g, w) => { g.fillStyle = base; g.fillRect(0, 0, w, w); for (let i = 0; i < 8; i++) { line(g, 0, i * 64, w, i * 64, 'rgba(36,23,38,.45)', 4); line(g, (i * 197) % w, i * 64, (i * 197) % w, i * 64 + 64, 'rgba(36,23,38,.45)', 4); line(g, (i * 311) % w, i * 64 + 30, (i * 311) % w + 120, i * 64 + 34, 'rgba(36,23,38,.15)', 3); } });
export const wallpaper = (base: string, stripe: string) => paint(`wp:${base}:${stripe}`, 512, 512, (g, w) => { g.fillStyle = base; g.fillRect(0, 0, w, w); g.fillStyle = stripe; for (let i = 0; i < 8; i++) g.fillRect(i * 64 + 22, 0, 20, w); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) dot(g, i * 64 + 2, j * 64 + (i % 2) * 32 + 16, 4, stripe, 0); });
export const view = (night: boolean) => paint('view:' + night, 256, 256, (g) => {
  const v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, night ? '#1a2452' : '#6fb0ee'); v.addColorStop(1, night ? '#5a4a8a' : '#e8f2f8'); g.fillStyle = v; g.fillRect(0, 0, 256, 256);
  if (night) { dot(g, 190, 60, 26, '#fff3c0', 0); for (let i = 0; i < 30; i++) dot(g, (i * 97) % 256, (i * 53) % 150, 2, '#fff', 0); } else dot(g, 196, 56, 24, '#ffe070', 0);
  for (const [x, h, c] of [[0, 90, '#d98a6a'], [62, 60, '#6fb0bc'], [128, 104, '#e8b040'], [196, 74, '#c4708a']] as [number, number, string][]) { box(g, x, 256 - h, 62, h, night ? '#3a3462' : c, 4); box(g, x + 18, 256 - h + 18, 22, 26, night ? '#ffd77a' : '#fbf3e0', 3); }
});

// ---------- insert cards ----------
const paper = (g: G, w: number, h: number, col = '#fbf7ee') => box(g, 8, 8, w - 16, h - 16, col, 12, 16);
const ruled = (g: G, x: number, y: number, w: number, n: number, step: number) => { for (let i = 0; i < n; i++) box(g, x, y + i * step, w * (i % 3 === 2 ? 0.65 : 1), 12, '#9a91a8', 0, 6); };
export const card = (name: string): [THREE.CanvasTexture, boolean] => {
  const n = name.replace(/_(CASA|PREF|QUARTO|ESCOLA|MERCADO_N|MERCADO|SALA_CELESTE|GABINETE|PRACA)$/, '');
  const C = (w: number, h: number, draw: (g: G, w: number, h: number) => void) => paint('card:' + name, w, h, draw);
  if (n === 'riscos') return [C(512, 576, (g) => { box(g, 0, 0, 512, 576, '#e8d6b4', 0);
    for (const [nm, x, ys, c] of [['DAVI', 130, [500, 410, 330, 240, 150, 90], '#2a5f9a'], ['BIA', 370, [500, 430, 370, 300], '#b2391f']] as [string, number, number[], string][]) {
      line(g, x - 70, 540, x - 70, 60, INK, 5); ys.forEach((y, i) => { line(g, x - 82, y, x + 30, y - 4, c, 9); text(g, `${3 + i * 2} anos`, x + 78, y - 6, 28, INK, 90, HAND); }); text(g, nm, x, 38, 52, c); } }), false];
  if (n === 'frase') return [C(1024, 240, (g, w) => { box(g, 6, 6, w - 12, 228, '#f4e6c4', 10, 20); text(g, 'Homem de bem fala o que é.', w / 2, 122, 78, '#5a2a1a', w - 220, HAND); }), false];
  if (n === 'escritura') return [C(512, 640, (g) => { paper(g, 512, 640, '#f6e8c0'); text(g, 'ESCRITURA', 256, 90, 72, INK, 450); ruled(g, 60, 170, 390, 5, 44); text(g, 'Proprietária:', 256, 420, 40, '#5a4a3a'); text(g, name.includes('CASA') ? 'Lúcia Nogueira' : 'Lúcia', 256, 490, 62, '#2a4a80', 420, HAND); line(g, 70, 560, 440, 560); dot(g, 420, 150, 34, '#a8243a'); }), false];
  if (n === 'desenho_parede') return [C(640, 480, (g) => { paper(g, 640, 480); box(g, 60, 60, 520, 360, '#f2d89a', 8); for (const [x, ys, c] of [[190, [370, 300, 230, 160], '#2a5f9a'], [440, [370, 320, 270], '#d0532f']] as [number, number[], string][]) ys.forEach((y) => line(g, x - 50, y, x + 50, y, c, 12)); text(g, 'DAVI', 190, 105, 44, '#2a5f9a'); text(g, 'BIA', 440, 105, 44, '#d0532f'); text(g, '♥', 318, 250, 90, '#d8342a'); }), false];
  if (n === 'cartaz') return [C(512, 640, (g) => { paper(g, 512, 640); box(g, 8, 8, 496, 140, '#b2391f', 10, 16); text(g, 'PRAZO', 256, 80, 84, '#fff'); text(g, 'SEXTA-FEIRA', 256, 225, 60, INK, 440); text(g, '18h', 256, 380, 200, '#b2391f'); text(g, 'Assinaturas na praça', 256, 540, 40, INK, 440); }), false];
  if (n === 'celular_tela') return [C(384, 672, (g) => { box(g, 6, 6, 372, 660, '#2a2430', 12, 56); box(g, 32, 60, 320, 552, '#e8f4fc', 0, 24); text(g, 'GRAVANDO', 192, 140, 46, '#d8342a', 280); dot(g, 192, 230, 34, '#d8342a'); for (let i = 0; i < 13; i++) { const h = 30 + ((i * 73) % 130); box(g, 52 + i * 22, 380 - h / 2, 13, h, '#3f8ad8', 0, 6); } text(g, '0:07', 192, 540, 60, INK); }), true];
  if (n === 'bilhete') return [C(640, 448, (g) => { paper(g, 640, 448); ['A lua é uma bola', 'que não é', 'de queijo.'].forEach((t, i) => text(g, t, 320, 120 + i * 105, 72, '#2a4a80', 560, HAND)); }), false];
  if (n === 'bilhete2') return [C(640, 448, (g) => { paper(g, 640, 448); ['A lua é', 'de queijo'].forEach((t, i) => text(g, t, 320, 110 + i * 100, 78, '#2a4a80', 560, HAND)); line(g, 100, 130, 540, 230, '#d8342a', 14); line(g, 100, 230, 540, 130, '#d8342a', 14); dot(g, 320, 350, 60, '#f2c23a'); dot(g, 298, 334, 11, '#d89a1a', 0); dot(g, 345, 372, 14, '#d89a1a', 0); }), false];
  if (n === 'forminha') return [C(448, 384, (g) => { g.beginPath(); for (let i = 0; i <= 28; i++) { const a = (i / 28) * Math.PI * 2, r = i % 2 ? 165 : 190; const x = 224 + Math.cos(a) * r, y = 192 + Math.sin(a) * r * 0.8; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.fillStyle = '#b8743a'; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); dot(g, 224, 192, 80, '#e8c89a'); for (let i = 0; i < 9; i++) dot(g, 180 + (i * 37) % 95, 160 + (i * 23) % 70, 8, '#4a2418', 0); }), true];
  if (n === 'desenho') return [C(640, 512, (g) => { paper(g, 640, 512); box(g, 32, 320, 576, 160, '#7cc060', 0); dot(g, 520, 110, 55, '#ffd23a'); for (const [x, c] of [[70, '#e8603a'], [250, '#3f8ad8'], [430, '#e07a9a']] as [number, string][]) { box(g, x, 230, 130, 140, c); g.beginPath(); g.moveTo(x - 12, 230); g.lineTo(x + 65, 155); g.lineTo(x + 142, 230); g.closePath(); g.fillStyle = '#a8443a'; g.fill(); g.stroke(); box(g, x + 45, 300, 40, 70, '#fbf3e0'); } for (let i = 0; i < 7; i++) dot(g, 80 + i * 80, 430, 20, ['#d8342a', '#f2b234', '#8a4ad0'][i % 3]); }), false];
  if (n === 'preco') return [C(512, 640, (g) => { paper(g, 512, 640, '#f2d27a'); text(g, 'CURSO DE', 256, 90, 58, INK, 440); text(g, 'DESENHO', 256, 165, 76, '#2a5f9a', 440); box(g, 60, 230, 392, 190, '#fbf7ee'); text(g, 'Matrícula', 256, 270, 40, INK); text(g, 'R$ 900', 256, 360, 110, '#b2391f', 360); dot(g, 200, 510, 45, '#d8342a'); dot(g, 300, 530, 38, '#3f8ad8'); }), false];
  if (n === 'placa_queijo') return [C(768, 512, (g) => { box(g, 10, 10, 748, 492, '#6a3a1e', 14, 20); box(g, 44, 44, 680, 424, '#2d4036', 8, 10); text(g, 'QUEIJO DA', 384, 160, 86, '#fbf3e0', 600, HAND); text(g, 'OUTRA SEGUNDA', 384, 280, 86, '#ffe070', 620, HAND); text(g, 'R$ 18', 384, 400, 60, '#fbf3e0', 500, HAND); }), false];
  if (n === 'retrato') return [C(448, 560, (g) => { box(g, 6, 6, 436, 548, '#b8862a', 12, 12); box(g, 46, 46, 356, 468, '#cfc0a0', 8); box(g, 110, 360, 228, 154, '#3a3a4a', 7, 60); dot(g, 224, 230, 105, '#f4ead6', 8); g.beginPath(); g.arc(224, 215, 108, Math.PI, 0); g.fillStyle = '#5a4030'; g.fill(); dot(g, 190, 235, 10, INK, 0); dot(g, 260, 235, 10, INK, 0); box(g, 170, 268, 110, 22, '#5a4030', 0, 11); line(g, 200, 305, 250, 305); text(g, 'JORGE', 224, 490, 40, '#fbf3e0'); }), false];
  if (n === 'estragado') return [C(768, 480, (g) => { g.beginPath(); g.ellipse(384, 390, 360, 70, 0, 0, 7); g.fillStyle = '#9ab050'; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); for (const [x, y, r, c] of [[240, 300, 95, '#f2e3a0'], [420, 320, 75, '#c8786a'], [560, 340, 62, '#8a9a4a']] as [number, number, number, string][]) { dot(g, x, y, r, c, 8); dot(g, x - r * 0.4, y - r * 0.2, r * 0.16, '#5a7a2a', 0); } for (const x of [210, 390, 560]) { g.beginPath(); g.moveTo(x, 190); g.bezierCurveTo(x - 60, 140, x + 60, 90, x, 30); g.lineWidth = 14; g.strokeStyle = 'rgba(150,190,80,.85)'; g.stroke(); } }), true];
  if (n === 'envelope') return [C(640, 448, (g) => { box(g, 20, 120, 600, 300, '#f2e3c0', 12, 14); line(g, 20, 130, 320, 300); line(g, 620, 130, 320, 300); text(g, 'PAGAMENTO  NINA', 320, 370, 40, INK, 500); box(g, 170, 20, 300, 150, '#b2391f', 10, 16); text(g, '−900', 320, 98, 96, '#fff'); }), true];
  if (n === 'pasta') return [C(640, 448, (g) => { box(g, 40, 40, 200, 80, '#7a4a2a', 10, 14); box(g, 20, 90, 600, 340, '#8a5a32', 12, 20); box(g, 140, 200, 360, 110, '#fbf3e0', 8, 8); text(g, 'RUA DAS ACÁCIAS', 320, 256, 42, INK, 320); }), true];
  if (n === 'planta') return [C(1024, 672, (g) => { box(g, 8, 8, 1008, 656, '#2f5a8a', 14, 16); text(g, 'PLANTA DA NOVA AVENIDA', 512, 66, 50, '#fff', 900); box(g, 40, 300, 944, 96, '#8fb0d0', 5);
    for (let i = 0; i < 24; i++) { const x = 60 + (i % 12) * 77, y = i < 12 ? 150 : 450; box(g, x, y, 62, 100, '#e8f0fa', 5); text(g, String(i < 12 ? 2 * i + 1 : 2 * i - 22), x + 31, y + 74, 28, INK); if (i < 12) { line(g, x - 2, y - 4, x + 64, y + 104, '#e8342a', 11); line(g, x + 64, y - 4, x - 2, y + 104, '#e8342a', 11); } }
    text(g, 'DERRUBAR: 12 CASAS ÍMPARES', 512, 610, 48, '#ffe070', 900); }), false];
  if (n === 'caneta') return [C(640, 512, (g) => { g.save(); g.translate(300, 300); g.rotate(-0.55); box(g, -220, -40, 330, 80, '#3f6fd0', 10, 30); box(g, 90, -50, 160, 100, '#d8342a', 10, 24); box(g, 110, -66, 110, 22, '#d8342a', 7, 8); g.restore(); for (let i = 0; i < 6; i++) { const a = -1.9 + i * 0.4; line(g, 450 + Math.cos(a) * 50, 150 + Math.sin(a) * 50, 450 + Math.cos(a) * 115, 150 + Math.sin(a) * 115, '#ffd23a', 14); } text(g, 'CLIQUE!', 250, 80, 84, '#fff'); g.strokeStyle = INK; g.lineWidth = 4; g.strokeText('CLIQUE!', 250, 80); }), true];
  if (n === 'lista') return [C(512, 640, (g) => { paper(g, 512, 640); text(g, 'ABAIXO-ASSINADO', 256, 70, 46, INK, 440); text(g, 'Venda das casas', 256, 130, 34, '#5a4a3a'); for (let i = 0; i < 9; i++) { text(g, `${i + 1}.`, 66, 200 + i * 46, 30, INK); line(g, 96, 214 + i * 46, 450, 214 + i * 46, '#9a91a8', 4); } }), false];
  throw new Error('no card art for ' + name);
};
