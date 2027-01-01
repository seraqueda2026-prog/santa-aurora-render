// Painted canvas textures: water backdrops, reef, city, creatures, ship, chest, beach. Flat cartoon with dark ink outlines,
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

// ---------- light / particles ----------
export const glowTex = () => paint('glow', 256, 256, (g) => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
export const rayTex = () => paint('ray', 128, 512, (g, w, h) => { g.fillStyle = vgrad(g, h, [[0, 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'destination-in'; const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(0.5, 'rgba(0,0,0,1)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); });
export const bubbleTex = () => paint('bubble', 128, 128, (g) => { g.beginPath(); g.arc(64, 64, 52, 0, 7); g.fillStyle = 'rgba(210,245,255,.22)'; g.fill(); g.lineWidth = 7; g.strokeStyle = 'rgba(235,252,255,.95)'; g.stroke(); oval(g, 44, 42, 13, 9, '#ffffff', 0, -0.7); });
export const moteTex = () => paint('mote', 32, 32, (g) => { glow(g, 16, 16, 15, 'rgba(255,255,255,1)'); });
export const speedTex = () => paint('speed', 512, 64, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.7, 'rgba(255,255,255,.8)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2, 8, 0, 0, 7); g.fill(); });
export const surfaceTex = (ph: number) => paint('surface' + ph, 1024, 256, (g, w, h) => {
  g.fillStyle = vgrad(g, h, [[0, 'rgba(255,255,255,.95)'], [0.55, 'rgba(190,250,255,.65)'], [1, 'rgba(150,240,250,0)']]); g.fillRect(0, 0, w, h);
  const r = rnd(3); g.strokeStyle = 'rgba(255,255,255,.85)';
  for (let i = 0; i < 90; i++) { const x = r() * w, y = 20 + r() * 170, l = 30 + r() * 90; g.lineWidth = 3 + r() * 6; g.beginPath(); for (let k = 0; k <= 8; k++) { const px = x + l * k / 8, py = y + Math.sin(k * 1.2 + ph * 1.57 + i) * 7; k ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); }
});

// ---------- backdrops: gradient + soft distant silhouettes ----------
export type Back = 'reef' | 'open' | 'rocks' | 'city' | 'deep' | 'wreck' | 'hold' | 'cave' | 'abyss';
export const backTex = (key: string, top: string, mid: string, bot: string, kind: Back) => paint('back:' + key, 2048, 1152, (g, w, h) => {
  g.fillStyle = vgrad(g, h, [[0, top], [0.55, mid], [1, bot]]); g.fillRect(0, 0, w, h);
  const r = rnd(key.length * 7 + key.charCodeAt(0));
  const layer = (col: string, base: number, amp: number, step: number) => { g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w + step; x += step) g.lineTo(x, base - r() * amp); g.lineTo(w, h); g.closePath(); g.fillStyle = col; g.fill(); };
  const blob = (x: number, y: number, rx: number, ry: number, col: string) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
  if (kind === 'reef') { layer('rgba(10,80,120,.28)', 760, 150, 90); for (let i = 0; i < 70; i++) blob(r() * w, 760 + r() * 130, 25 + r() * 60, 20 + r() * 80, ['rgba(255,120,150,.2)', 'rgba(255,180,80,.18)', 'rgba(120,220,150,.18)', 'rgba(180,130,255,.2)'][i % 4]); layer('rgba(8,60,100,.35)', 880, 90, 70); }
  if (kind === 'open') { layer('rgba(255,255,255,.06)', 900, 120, 160); for (let i = 0; i < 160; i++) { const x = r() * w, y = 250 + r() * 500; blob(x, y, 9, 3, 'rgba(8,40,80,.22)'); poly(g, [[x - 8, y], [x - 16, y - 5], [x - 16, y + 5]], 'rgba(8,40,80,.22)', 0); } }
  if (kind === 'rocks') { for (const [c, b, a] of [['rgba(6,20,52,.35)', 740, 260], ['rgba(4,14,40,.55)', 880, 200]] as [string, number, number][]) layer(c, b, a, 110); }
  if (kind === 'city' || kind === 'deep' && false) {
    for (const [col, base, hmax, win] of [['rgba(20,70,84,.55)', 760, 330, 'rgba(160,240,220,.16)'], ['rgba(8,40,52,.75)', 860, 260, 'rgba(255,220,140,.2)']] as [string, number, number, string][]) {
      let x = -40; while (x < w) { const bw = 100 + r() * 130, bh = 120 + r() * hmax; g.fillStyle = col; g.fillRect(x, base - bh, bw, bh + 400); if (r() > 0.55) { g.beginPath(); g.moveTo(x - 8, base - bh); g.lineTo(x + bw / 2, base - bh - 70); g.lineTo(x + bw + 8, base - bh); g.fill(); }
        g.fillStyle = win; for (let y = base - bh + 30; y < base - 20; y += 62) for (let xx = x + 18; xx < x + bw - 26; xx += 44) if (r() > 0.4) g.fillRect(xx, y, 20, 30); x += bw + 8 + r() * 30; } }
  }
  if (kind === 'deep') { for (let i = 0; i < 90; i++) glow(g, r() * w, r() * h, 3 + r() * 7, 'rgba(120,220,255,.8)', 0.4 + r() * 0.4); layer('rgba(2,6,18,.6)', 960, 140, 130); }
  if (kind === 'wreck') { g.fillStyle = 'rgba(4,14,26,.6)'; g.beginPath(); g.moveTo(1150, 760); g.lineTo(1900, 700); g.lineTo(1780, 900); g.lineTo(1250, 900); g.closePath(); g.fill(); g.strokeStyle = 'rgba(4,14,26,.6)'; g.lineWidth = 16; for (const x of [1360, 1560, 1740]) { g.beginPath(); g.moveTo(x, 760); g.lineTo(x - 30, 430); g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(x - 90, 500); g.lineTo(x + 50, 480); g.stroke(); g.lineWidth = 16; } layer('rgba(3,10,20,.65)', 930, 120, 120); }
  if (kind === 'cave') { for (let i = 0; i < 30; i++) { const x = i * 75 + r() * 40, l = 80 + r() * 230; g.fillStyle = 'rgba(2,4,10,.75)'; g.beginPath(); g.moveTo(x - 50, 0); g.lineTo(x, l); g.lineTo(x + 50, 0); g.fill(); } layer('rgba(2,4,10,.7)', 950, 170, 100); }
  if (kind === 'abyss') { for (let i = 0; i < 40; i++) glow(g, r() * w, r() * h, 3 + r() * 6, 'rgba(190,150,255,.8)', 0.35); g.strokeStyle = 'rgba(0,0,0,.4)'; for (let i = 0; i < 9; i++) { g.lineWidth = 40 + r() * 70; g.beginPath(); const x = r() * w; g.moveTo(x, h); g.bezierCurveTo(x + 200 - r() * 400, 800, x - 200 + r() * 400, 500, x + 250 - r() * 500, 250 + r() * 300); g.stroke(); } }
});

// ---------- ground ----------
export const sandTex = (key: string, base: string, dark: string, light: string) => paint('sand:' + key, 1024, 1024, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rnd(11);
  g.strokeStyle = light; g.lineWidth = 7; for (let y = 30; y < h; y += 64) { g.beginPath(); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x / 70 + y) * 13); g.stroke(); }
  for (let i = 0; i < 900; i++) { g.fillStyle = i % 2 ? dark : light; g.beginPath(); g.ellipse(r() * w, r() * h, 2 + r() * 7, 2 + r() * 4, 0, 0, 7); g.fill(); }
});
export const cobbleTex = () => paint('cobble', 1024, 1024, (g, w, h) => {
  g.fillStyle = '#1f3a40'; g.fillRect(0, 0, w, h); const r = rnd(5);
  for (let y = 0; y < h; y += 70) for (let x = (y / 70) % 2 ? -45 : 0; x < w; x += 92) box(g, x + 5, y + 5, 82, 60, ['#4d6e70', '#587a78', '#446466', '#628482'][Math.floor(r() * 4)], 20, 4);
  for (let i = 0; i < 90; i++) oval(g, r() * w, r() * h, 10 + r() * 22, 6 + r() * 12, 'rgba(90,150,90,.5)', 0);
});
export const plankTex = () => paint('plank', 1024, 1024, (g, w, h) => {
  const r = rnd(8); for (let y = 0; y < h; y += 110) { g.fillStyle = ['#6a4630', '#5c3c28', '#74503a'][Math.floor(r() * 3)]; g.fillRect(0, y, w, 110); line(g, [[0, y], [w, y]], '#2a1a14', 7);
    for (let i = 0; i < 6; i++) line(g, [[r() * w, y + 20 + r() * 70], [r() * w, y + 20 + r() * 70]], 'rgba(30,16,10,.35)', 3); const x = r() * w; line(g, [[x, y], [x, y + 110]], '#2a1a14', 6); oval(g, x + 22, y + 24, 7, 7, '#c8a870', 3); oval(g, x - 22, y + 82, 7, 7, '#c8a870', 3); }
});

// ---------- reef ----------
export const coralTex = (v: number) => paint('coral' + v, 512, 512, (g) => {
  const cols = ['#ff6f8e', '#ff9f43', '#b978f0', '#ffd23a', '#3fd0b0', '#ff5f5f'], c = cols[v % 6], r = rnd(v + 2);
  if (v % 3 === 0) { // branches
    const br = (x: number, y: number, a: number, l: number, wdt: number) => { const x2 = x + Math.sin(a) * l, y2 = y - Math.cos(a) * l; line(g, [[x, y], [x2, y2]], INK, wdt + 12); line(g, [[x, y], [x2, y2]], c, wdt); if (wdt > 20) { br(x2, y2, a - 0.5 - r() * 0.3, l * 0.72, wdt * 0.72); br(x2, y2, a + 0.5 + r() * 0.3, l * 0.72, wdt * 0.72); } else { oval(g, x2, y2, wdt * 0.7, wdt * 0.7, '#fff2d8', 4); } };
    br(256, 500, 0, 150, 52);
  } else if (v % 3 === 1) { // brain / rounded
    for (const [x, y, rx, ry] of [[256, 400, 190, 130], [130, 440, 100, 80], [390, 430, 100, 90]]) { oval(g, x, y, rx, ry, c, 8); for (let i = 0; i < 9; i++) { g.beginPath(); const px = x - rx * 0.7 + r() * rx * 1.4, py = y - ry * 0.6 + r() * ry * 1.1; g.moveTo(px, py); g.bezierCurveTo(px + 20, py - 30, px + 35, py + 30, px + 60, py); g.lineWidth = 7; g.strokeStyle = 'rgba(36,23,38,.35)'; g.stroke(); } }
  } else { // tube sponges
    for (let i = 0; i < 5; i++) { const x = 90 + i * 82, hh = 150 + r() * 230; box(g, x - 32, 500 - hh, 64, hh, c, 30, 8); oval(g, x, 500 - hh + 6, 30, 14, '#5a1e44', 7); for (let k = 0; k < 4; k++) oval(g, x - 10 + r() * 20, 500 - hh + 40 + k * 40, 6, 6, 'rgba(255,255,255,.5)', 0); }
  }
});
export const anemoneTex = (ph: number, v = 0) => paint(`anem${v}:${ph}`, 384, 384, (g) => {
  const c = ['#ff7ab0', '#8ce0ff', '#ffc24a'][v % 3];
  for (let i = 0; i < 15; i++) { const u = i / 14 - 0.5, sw = Math.sin(ph * Math.PI / 4 + i * 0.6) * 22; g.beginPath(); g.moveTo(192 + u * 90, 320); g.quadraticCurveTo(192 + u * 220, 220, 192 + u * 300 + sw, 90 + Math.abs(u) * 150); g.strokeStyle = INK; g.lineWidth = 30; g.stroke(); g.strokeStyle = c; g.lineWidth = 19; g.stroke(); oval(g, 192 + u * 300 + sw, 90 + Math.abs(u) * 150, 13, 13, '#fff4e0', 5); }
  box(g, 120, 300, 144, 80, '#a8468a', 30, 8);
});
export const weedTex = (col = '#3fae6a') => paint('weed' + col, 192, 768, (g, w, h) => {
  for (const [x0, off, top] of [[60, 0, 40], [130, 2, 190], [96, 4, 300]]) { const pts: number[][] = []; for (let y = h - 10; y >= top; y -= 24) pts.push([x0 + Math.sin(y / 70 + off) * 26, y]);
    line(g, pts, INK, 34); line(g, pts, col, 22); pts.forEach((p, i) => { if (i % 3 === 1) oval(g, p[0] + (i % 2 ? 26 : -26), p[1], 27, 11, col, 5, i % 2 ? -0.6 : 0.6); }); }
});
export const rockTex = (v: number, col: string, top: string) => paint(`rock${v}${col}`, 768, 512, (g, w, h) => {
  const r = rnd(v + 20), pts: number[][] = [[20, h - 8]]; for (let i = 1; i < 10; i++) pts.push([20 + i * 73 + r() * 30, h - 70 - Math.sin(i / 10 * Math.PI) * (220 + r() * 190)]); pts.push([w - 20, h - 8]);
  poly(g, pts, col, 9); g.save(); g.clip(); for (let i = 0; i < 14; i++) oval(g, r() * w, 130 + r() * 360, 30 + r() * 80, 12 + r() * 30, top, 0); g.restore();
  for (let i = 0; i < 6; i++) line(g, [[120 + r() * 500, 260 + r() * 180], [140 + r() * 500, 300 + r() * 180]], 'rgba(20,10,30,.5)', 6);
});
export const fishTex = (col: string, stripe: string, ph: number) => paint(`fish${col}${stripe}${ph}`, 256, 160, (g) => {
  const t = [-16, 0, 16, 0][ph % 4];
  poly(g, [[70, 80], [14, 34 + t], [32, 80], [14, 126 + t]], col, 7);
  oval(g, 138, 80, 82, 48, col, 7); g.save(); g.beginPath(); g.ellipse(138, 80, 80, 46, 0, 0, 7); g.clip(); g.fillStyle = stripe; g.fillRect(112, 0, 22, 160); g.fillRect(150, 0, 12, 160); g.restore();
  g.beginPath(); g.ellipse(138, 80, 82, 48, 0, 0, 7); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  oval(g, 184, 66, 15, 15, '#fff', 5); oval(g, 188, 67, 7, 7, INK, 0); line(g, [[200, 96], [218, 90]], INK, 5);
});

// ---------- creatures ----------
export const turtleTex = (ph: number) => paint('turtle' + ph, 1200, 800, (g) => {
  const a = Math.sin(ph / 8 * Math.PI * 2);
  const flip = (x: number, y: number, rot: number, len: number, wdt: number, c: string) => { g.save(); g.translate(x, y); g.rotate(rot); g.beginPath(); g.moveTo(0, -wdt); g.quadraticCurveTo(len * 0.7, -wdt * 1.1, len, wdt * 0.5); g.quadraticCurveTo(len * 0.55, wdt * 1.2, 0, wdt); g.closePath(); ink(g, c, 10); for (let i = 1; i < 5; i++) oval(g, len * i / 5.3, 8, 17, 13, '#3f8a5a', 4); g.restore(); };
  flip(430, 420, 2.35 - a * 0.35, 250, 55, '#5aa86a'); flip(760, 420, 0.75 + a * 0.35, 250, 55, '#5aa86a');   // far flippers
  oval(g, 210, 520, 100, 42, '#6fc07a', 10, -0.35);                                                               // tail side
  // head (faces left, toward the divers), big calm eye looking at the viewer
  oval(g, 190, 400, 150, 112, '#7fce86', 10, -0.15); for (const [x, y] of [[150, 320], [220, 310], [255, 360]]) oval(g, x, y, 22, 17, '#4f9a62', 5);
  oval(g, 140, 385, 46, 50, '#fff', 9); oval(g, 128, 390, 25, 29, INK, 0); oval(g, 118, 378, 9, 9, '#fff', 0); line(g, [[92, 330], [190, 342]], INK, 12); line(g, [[62, 450], [130, 466], [190, 448]], INK, 9);
  // shell
  g.beginPath(); g.moveTo(310, 470); g.bezierCurveTo(300, 150, 520, 100, 690, 105); g.bezierCurveTo(900, 115, 1050, 260, 1040, 470); g.quadraticCurveTo(680, 560, 310, 470); g.closePath(); ink(g, '#a8713a', 12);
  g.save(); g.clip(); const hex = (x: number, y: number, r: number) => poly(g, Array.from({length: 6}, (_, i) => [x + Math.cos(i * 1.047) * r * 1.15, y + Math.sin(i * 1.047) * r]), '#c89450', 9);
  for (const [x, y, r] of [[670, 270, 150], [430, 300, 100], [900, 300, 100], [530, 150, 85], [815, 150, 85], [500, 460, 95], [690, 480, 95], [880, 460, 95]]) hex(x, y, r);
  g.restore();
  g.beginPath(); g.moveTo(290, 462); g.quadraticCurveTo(680, 550, 1060, 462); g.quadraticCurveTo(700, 640, 290, 462); g.closePath(); ink(g, '#e8c070', 10);
  // the scratched D (same crooked D that Davi writes)
  const D = () => { g.beginPath(); g.moveTo(628, 190); g.lineTo(606, 350); g.moveTo(622, 196); g.bezierCurveTo(770, 178, 790, 330, 604, 346); };
  D(); g.strokeStyle = INK; g.lineWidth = 34; g.stroke(); D(); g.strokeStyle = '#fff6dc'; g.lineWidth = 18; g.stroke(); line(g, [[650, 215], [668, 232]], '#fff6dc', 5); line(g, [[690, 330], [716, 322]], '#fff6dc', 5);
  flip(470, 500, 2.0 + a * 0.5, 320, 68, '#7fce86'); flip(840, 500, 1.05 - a * 0.5, 320, 68, '#7fce86');
});
export const whaleTex = (ph: number) => paint('whale' + ph, 1600, 800, (g) => {
  const a = Math.sin(ph / 8 * Math.PI * 2) * 38;
  poly(g, [[1300, 400], [1440, 360], [1560, 210 + a], [1570, 330 + a], [1500, 390], [1575, 450 + a], [1560, 570 + a], [1430, 450], [1300, 450]], '#3d6f9a', 12);
  g.beginPath(); g.moveTo(80, 420); g.bezierCurveTo(80, 200, 400, 140, 700, 170); g.bezierCurveTo(1000, 200, 1200, 340, 1360, 400); g.bezierCurveTo(1150, 560, 850, 680, 500, 660); g.bezierCurveTo(240, 640, 80, 540, 80, 420); g.closePath(); ink(g, '#4a82ae', 12);
  g.save(); g.clip(); oval(g, 480, 690, 620, 200, '#a8cfe0', 0); for (let i = 0; i < 9; i++) line(g, [[130 + i * 24, 530 + i * 12], [820 + i * 20, 540 + i * 10]], 'rgba(40,80,120,.5)', 7); g.restore();
  line(g, [[85, 450], [260, 500], [470, 490]], INK, 12); oval(g, 390, 400, 30, 34, '#fff', 8); oval(g, 384, 405, 17, 20, INK, 0); line(g, [[340, 350], [440, 356]], INK, 11);
  g.beginPath(); g.moveTo(610, 500); g.quadraticCurveTo(700, 720 + a, 860, 740 + a); g.quadraticCurveTo(800, 600, 770, 500); g.closePath(); ink(g, '#3d6f9a', 11);
  for (const [x, y] of [[300, 250], [340, 232], [600, 200], [900, 260]]) oval(g, x, y, 14, 10, '#8ab8d8', 4);
});
export const ringTex = () => paint('ring', 512, 512, (g) => { g.strokeStyle = 'rgba(210,245,255,.95)'; g.lineWidth = 16; g.beginPath(); g.arc(256, 256, 230, -0.9, 0.9); g.stroke(); g.beginPath(); g.arc(256, 256, 230, Math.PI - 0.9, Math.PI + 0.9); g.stroke(); });
export const octoTex = (ph: number) => paint('octo' + ph, 900, 900, (g) => {
  const t = ph / 8 * Math.PI * 2;
  for (let i = 0; i < 7; i++) { const u = i / 6 - 0.5, sw = Math.sin(t + i) * 38; g.beginPath(); g.moveTo(450 + u * 260, 500); g.bezierCurveTo(450 + u * 500, 640, 450 + u * 420 + sw, 760, 450 + u * 760 - sw, 780 + Math.cos(t + i) * 30 - Math.abs(u) * 140); g.strokeStyle = INK; g.lineWidth = 82 - Math.abs(u) * 30; g.stroke(); g.strokeStyle = '#d0587a'; g.lineWidth = 62 - Math.abs(u) * 30; g.stroke(); }
  g.beginPath(); g.moveTo(230, 540); g.bezierCurveTo(140, 200, 330, 80, 450, 80); g.bezierCurveTo(600, 80, 770, 210, 670, 540); g.quadraticCurveTo(450, 640, 230, 540); ink(g, '#e0688a', 11);
  for (const [x, y, r] of [[330, 180, 26], [390, 140, 16], [580, 200, 30], [620, 290, 16]]) oval(g, x, y, r, r, '#f59ab0', 5);
  for (const x of [355, 545]) { oval(g, x, 380, 62, 72, '#fff', 10); oval(g, x - 20, 392, 30, 36, INK, 0); oval(g, x - 30, 376, 10, 10, '#fff', 0); }
  line(g, [[300, 300], [420, 336]], INK, 18); line(g, [[600, 300], [480, 336]], INK, 18); line(g, [[400, 500], [450, 478], [505, 496]], INK, 11);
});
export const tentacleTex = () => paint('tentacle', 1024, 192, (g) => {
  g.beginPath(); g.moveTo(1020, 40); g.bezierCurveTo(700, 20, 420, 150, 90, 74); g.bezierCurveTo(30, 60, 20, 130, 82, 132); g.bezierCurveTo(420, 196, 700, 90, 1020, 160); g.closePath(); ink(g, '#d0587a', 9);
  for (let i = 0; i < 13; i++) oval(g, 130 + i * 68, 118 + Math.sin(i * 0.55 + 0.5) * 20, 12 + i * 0.9, 9 + i * 0.6, '#ffd0d8', 4);
});
export const dogTex = (ph: number, mode: 'swim' | 'point' | 'sit') => paint(`dog${mode}${ph}`, 800, 640, (g) => {
  const t = ph / 8 * Math.PI * 2, w = Math.sin(t * 2), c = '#e09a48', c2 = '#fff0d8';
  g.beginPath(); g.moveTo(190, 340); g.quadraticCurveTo(80, 300 + w * 40, 90 + w * 30, 180 + w * 30); g.strokeStyle = INK; g.lineWidth = 62; g.stroke(); g.strokeStyle = c; g.lineWidth = 44; g.stroke();   // tail
  const leg = (x: number, a: number) => { g.save(); g.translate(x, 420); g.rotate(a); box(g, -30, -10, 60, 150, c, 30, 9); oval(g, 6, 140, 40, 27, c2, 9); g.restore(); };
  const m = mode === 'sit' ? 0 : 1; leg(250, m * (0.35 + w * 0.3)); leg(440, m * (-0.35 - w * 0.3));
  oval(g, 350, 370, 190, 120, c, 11); oval(g, 380, 420, 120, 62, c2, 0);
  leg(310, m * (0.15 - w * 0.3)); if (mode === 'point') { g.save(); g.translate(500, 420); g.rotate(-1.05); box(g, -28, -10, 56, 170, c, 28, 9); oval(g, 0, 165, 38, 30, c2, 9); g.restore(); } else leg(500, m * (-0.15 + w * 0.3));
  g.save(); g.translate(545, 250); g.rotate(mode === 'point' ? 0.28 : -0.05);
  oval(g, 0, 0, 128, 118, c, 11); g.beginPath(); g.moveTo(-100, -55); g.quadraticCurveTo(-190, -30, -150, 100); g.quadraticCurveTo(-85, 95, -66, -10); g.closePath(); ink(g, '#a8642a', 10);
  g.beginPath(); g.moveTo(20, -105); g.quadraticCurveTo(120, -150, 112, -20); g.quadraticCurveTo(70, -30, 30, -55); g.closePath(); ink(g, '#a8642a', 10);
  oval(g, 72, 44, 92, 62, c2, 10); oval(g, 138, 18, 34, 26, INK, 0); oval(g, 128, 10, 9, 6, '#fff', 0);
  for (const x of [-10, 68]) { oval(g, x, -28, 24, 28, '#fff', 7); oval(g, x + 7, -24, 14, 17, INK, 0); oval(g, x + 3, -30, 5, 5, '#fff', 0); }
  line(g, [[55, 74], [90, 90], [130, 68]], INK, 8); oval(g, 92, 102, 22, 17, '#ff7f8e', 6);
  g.restore();
  g.beginPath(); g.moveTo(450, 320); g.quadraticCurveTo(500, 390, 590, 365); g.strokeStyle = INK; g.lineWidth = 36; g.stroke(); g.strokeStyle = '#d8342a'; g.lineWidth = 22; g.stroke(); oval(g, 528, 400, 27, 27, '#ffd23a', 7); text(g, 'P', 528, 402, 30, INK);
});
export const jellyTex = (col: string, ph: number) => paint(`jelly${col}${ph}`, 384, 576, (g) => {
  const t = ph / 8 * Math.PI * 2, sq = 1 + Math.sin(t) * 0.09;
  glow(g, 192, 190, 190, col, 0.55);
  for (let i = 0; i < 6; i++) { g.beginPath(); const x = 110 + i * 33; g.moveTo(x, 240); g.bezierCurveTo(x + Math.sin(t + i) * 30, 330, x - Math.sin(t + i) * 30, 420, x + Math.sin(t + i * 2) * 25, 500 + (i % 2) * 40); g.strokeStyle = col; g.lineWidth = 11; g.stroke(); }
  g.save(); g.translate(192, 240); g.scale(sq, 2 - sq); g.beginPath(); g.moveTo(-110, 0); g.bezierCurveTo(-110, -150, 110, -150, 110, 0); for (let i = 4; i >= -4; i -= 2) g.quadraticCurveTo(i * 27 + 27, 30, i * 27.5, 0); g.closePath(); ink(g, col, 9); oval(g, -45, -72, 20, 28, 'rgba(255,255,255,.75)', 0, 0.5);
  for (const x of [-32, 32]) { oval(g, x, -36, 11, 14, INK, 0); oval(g, x - 3, -41, 4, 4, '#fff', 0); } g.restore();
});
export const lanternTex = (ph: number) => paint('lantern' + ph, 384, 256, (g) => {
  const t = [-14, 0, 14, 0][ph % 4];
  poly(g, [[90, 140], [30, 95 + t], [48, 140], [30, 186 + t]], '#3f6f9a', 8); oval(g, 180, 140, 100, 70, '#4f88b8', 8); oval(g, 228, 122, 24, 24, '#fff', 6); oval(g, 234, 124, 12, 12, INK, 0);
  g.beginPath(); g.moveTo(190, 72); g.quadraticCurveTo(250, 6, 315, 60 + t); g.strokeStyle = INK; g.lineWidth = 9; g.stroke(); glow(g, 318, 66 + t, 62, 'rgba(255,240,150,1)'); oval(g, 318, 66 + t, 18, 18, '#fff3a8', 5); line(g, [[240, 172], [276, 160]], INK, 7);
});
export const sharkTex = (open: number, ph: number) => paint(`shark${open}:${ph}`, 1600, 800, (g) => {
  const a = Math.sin(ph / 8 * Math.PI * 2) * 45, top = '#5a6c86';
  // faces left
  poly(g, [[1250, 390], [1400, 350], [1560, 130 + a], [1500, 390 + a * 0.5], [1550, 600 + a], [1390, 450], [1250, 440]], top, 12);
  poly(g, [[640, 260], [860, 40], [900, 280]], top, 12); poly(g, [[1080, 330], [1180, 240], [1190, 360]], top, 10);
  const o = open * 70;
  g.beginPath(); g.moveTo(50, 380); g.bezierCurveTo(260, 240, 640, 190, 900, 260); g.bezierCurveTo(1100, 300, 1250, 370, 1330, 400); g.bezierCurveTo(1150, 500, 850, 600, 560, 590 + o * 0.3); g.bezierCurveTo(330, 580 + o * 0.6, 200, 540 + o, 150, 520 + o); g.lineTo(390, 450 + o * 0.15); g.lineTo(50, 380); g.closePath(); ink(g, top, 12);
  g.save(); g.clip(); oval(g, 500, 640, 560, 180, '#c8d4e0', 0); g.restore();
  if (open > 0) { poly(g, [[55, 382], [400, 448 + o * 0.15], [155, 518 + o]], '#6a1228', 10); for (let i = 0; i < 6; i++) { const x = 80 + i * 48, y = 388 + i * 10.5; poly(g, [[x, y], [x + 42, y + 10], [x + 16, y + 42]], '#fff', 5); const x2 = 165 + i * 38, y2 = 514 + o - i * (10 + o * 0.16); poly(g, [[x2, y2], [x2 + 34, y2 - 8 - o * 0.14], [x2 + 8, y2 - 40]], '#fff', 5); } }
  else for (let i = 0; i < 7; i++) poly(g, [[80 + i * 44, 388 + i * 9], [118 + i * 44, 396 + i * 9], [94 + i * 44, 428 + i * 9]], '#fff', 5);
  oval(g, 330, 335, 30, 30, '#fff', 8); oval(g, 322, 340, 15, 18, INK, 0); line(g, [[270, 270], [395, 312]], INK, 16);
  for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(640 + i * 48, 400, 70, 2.5, 3.6); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); }
  g.beginPath(); g.moveTo(680, 480); g.quadraticCurveTo(700, 660 + a * 0.4, 900, 730 + a * 0.4); g.quadraticCurveTo(880, 580, 850, 490); g.closePath(); ink(g, top, 11);
  line(g, [[520, 250], [600, 300], [575, 320]], '#c8d4e0', 8);
});
export const anglerTex = (open: number, ph: number) => paint(`angler${open}:${ph}`, 1600, 1200, (g) => {
  const a = Math.sin(ph / 8 * Math.PI * 2) * 30, c = '#2a2038', o = open * 130;
  // faces left, huge toothy mouth
  poly(g, [[1200, 620], [1540, 420 + a], [1470, 640], [1540, 860 + a], [1200, 700]], c, 14);
  g.beginPath(); g.moveTo(430, 520 - o * 0.4); g.bezierCurveTo(520, 250, 950, 230, 1130, 420); g.bezierCurveTo(1300, 560, 1300, 760, 1130, 880); g.bezierCurveTo(900, 1060, 560, 1050, 360, 900 + o); g.lineTo(760, 720); g.closePath(); ink(g, c, 14);
  poly(g, [[430, 520 - o * 0.4], [760, 720], [360, 900 + o]], '#5a0f28', 12);
  for (let i = 0; i < 6; i++) { const u = i / 6, x = 440 + u * 300, y = 528 - o * 0.4 + u * (192 + o * 0.4); poly(g, [[x, y], [x + 46, y + 30], [x - 6, y + 105]], '#f4f0e0', 6); const x2 = 375 + u * 350, y2 = 892 + o - u * (170 + o); poly(g, [[x2, y2], [x2 + 52, y2 - 30], [x2 + 2, y2 - 110]], '#f4f0e0', 6); }
  oval(g, 760, 450, 66, 66, '#ffe9a0', 12); oval(g, 744, 456, 20, 44, INK, 0); line(g, [[660, 350], [850, 410]], INK, 24);
  for (const [x, y] of [[940, 380], [1050, 520], [1100, 700], [920, 840]]) oval(g, x, y, 28, 20, '#42325a', 6);
  g.beginPath(); g.moveTo(760, 300); g.bezierCurveTo(700, 40, 330, 20, 170, 300); g.strokeStyle = INK; g.lineWidth = 34; g.stroke(); g.strokeStyle = '#4a3862'; g.lineWidth = 16; g.stroke();
});
export const leviathanTex = (eye: number, ph: number) => paint(`levi${eye}:${ph}`, 2048, 1536, (g) => {
  const t = ph / 8 * Math.PI * 2, body = '#1c1650', edge = '#6a5ad0';
  for (let i = 0; i < 8; i++) { const x = 260 + i * 220, sw = Math.sin(t + i * 0.9) * 70; g.beginPath(); g.moveTo(x + 120, 900); g.bezierCurveTo(x - 60 + sw, 1100, x + 180 - sw, 1300, x + sw * 1.4 - 60 + i * 14, 1500); g.strokeStyle = edge; g.lineWidth = 120 - (i % 3) * 20; g.stroke(); g.strokeStyle = body; g.lineWidth = 104 - (i % 3) * 20; g.stroke(); for (let k = 0; k < 4; k++) glow(g, x + 60 + Math.sin(t + i + k) * 40, 1060 + k * 110, 22, 'rgba(160,240,255,1)'); }
  g.beginPath(); g.moveTo(120, 900); g.bezierCurveTo(60, 420, 500, 80, 1080, 90); g.bezierCurveTo(1650, 100, 2010, 500, 1960, 940); g.bezierCurveTo(1500, 1120, 600, 1120, 120, 900); g.closePath(); ink(g, body, 0); g.strokeStyle = edge; g.lineWidth = 18; g.stroke();
  for (let i = 0; i < 9; i++) { const x = 420 + i * 160, y = 170 + Math.abs(i - 4) * 45; poly(g, [[x - 50, y + 40], [x + 20, y - 90 - (i % 2) * 40], [x + 50, y + 40]], '#2c2470', 8); }
  for (let i = 0; i < 46; i++) { const r = rnd(i + 40); glow(g, 300 + r() * 1450, 300 + r() * 650, 12 + r() * 22, i % 2 ? 'rgba(150,220,255,1)' : 'rgba(210,150,255,1)', 0.8); }
  // one enormous eye
  glow(g, 790, 560, 330, 'rgba(255,200,90,.8)', 0.7);
  g.save(); g.beginPath(); g.ellipse(790, 560, 260, 190 * Math.max(0.08, eye), 0, 0, 7); ink(g, '#ffd86a', 22); g.clip(); oval(g, 770, 560, 140, 180, '#ff9a2a', 0); oval(g, 760, 560, 52, 160, INK, 0); oval(g, 710, 500, 40, 30, '#fff', 0); g.restore();
  line(g, [[480, 380], [760, 300], [1080, 390]], edge, 40); line(g, [[560, 830], [900, 900], [1300, 850]], INK, 30);
});

// ---------- city ----------
export const houseTex = (v: number) => paint('house' + v, 768, 1024, (g, w, h) => {
  const walls = ['#6a9a92', '#8a8aa0', '#a08a78', '#6f8aa6'][v % 4], r = rnd(v + 60);
  box(g, 40, 240, w - 80, h - 260, walls, 6, 10);
  if (v % 2) poly(g, [[14, 250], [w / 2, 30], [w - 14, 250]], '#7a4a52', 10); else box(g, 20, 190, w - 40, 70, '#4a5a66', 8, 10);
  for (let row = 0; row < 2; row++) for (let i = 0; i < 2; i++) { const x = 120 + i * 320, y = 310 + row * 240; box(g, x, y, 200, 170, r() > 0.6 ? '#ffe29a' : '#16323c', 10, 10); line(g, [[x + 100, y], [x + 100, y + 170]], INK, 9); line(g, [[x, y + 85], [x + 200, y + 85]], INK, 9); box(g, x - 16, y + 165, 232, 26, '#c8c0a8', 6, 7); }
  if (v === 0) { box(g, 60, 756, w - 120, 90, '#f2e0b8', 12, 9); text(g, 'PADARIA', w / 2, 803, 66, '#8a3a22'); for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(60 + i * 72, 846); g.lineTo(132 + i * 72, 846); g.lineTo(132 + i * 72, 890); g.arc(96 + i * 72, 890, 36, 0, Math.PI); g.closePath(); ink(g, i % 2 ? '#fff4e0' : '#c0503a', 6); }
    box(g, 110, 900, 230, 124, '#16323c', 10, 9); for (const [x, y] of [[170, 990], [240, 975], [290, 995]]) oval(g, x, y, 34, 20, '#d89a4a', 6); box(g, 430, 880, 170, 150, '#7a4a32', 12, 10); }
  else { box(g, 300, 800, 170, 230, '#5a3a32', 14, 10); oval(g, 440, 920, 12, 12, '#e8c060', 5); }
  for (let i = 0; i < 26; i++) oval(g, r() * w, 900 + r() * 120, 14 + r() * 30, 9 + r() * 16, 'rgba(70,140,90,.75)', 0);
  line(g, [[80, 260], [150, 380], [110, 450]], 'rgba(20,20,30,.6)', 6);
});
export const clockTex = (post: boolean) => paint('clock' + post, 384, post ? 1024 : 384, (g) => {
  if (post) { box(g, 170, 280, 44, 720, '#3a565e', 10, 9); box(g, 120, 970, 144, 46, '#2a4248', 10, 9); }
  oval(g, 192, 192, 172, 172, '#c8a85a', 12); oval(g, 192, 192, 140, 140, '#f2ecd8', 10);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; line(g, [[192 + Math.sin(a) * 110, 192 - Math.cos(a) * 110], [192 + Math.sin(a) * 128, 192 - Math.cos(a) * 128]], INK, i % 3 ? 7 : 14); }
  // every clock stopped at 3:47
  const hr = (3 + 47 / 60) / 12 * 6.283, mn = 47 / 60 * 6.283; line(g, [[192, 192], [192 + Math.sin(hr) * 72, 192 - Math.cos(hr) * 72]], INK, 18); line(g, [[192, 192], [192 + Math.sin(mn) * 115, 192 - Math.cos(mn) * 115]], INK, 11); oval(g, 192, 192, 15, 15, '#b2391f', 6);
  line(g, [[250, 90], [226, 150], [262, 176]], 'rgba(40,30,50,.6)', 5);
});
export const lampTex = () => paint('lamp', 256, 1024, (g) => { box(g, 112, 200, 32, 810, '#24404a', 8, 8); box(g, 70, 980, 116, 38, '#1a3038', 8, 8); glow(g, 128, 130, 128, 'rgba(190,255,220,.9)'); box(g, 80, 80, 96, 110, '#d8ffe8', 24, 9); poly(g, [[60, 88], [128, 30], [196, 88]], '#24404a', 9); });
export const benchTex = () => paint('bench', 768, 384, (g) => { for (const y of [60, 130]) box(g, 40, y, 688, 46, '#8a6444', 12, 8); box(g, 20, 220, 728, 54, '#9a7450', 12, 9); for (const x of [90, 640]) { box(g, x, 60, 34, 310, '#33505a', 8, 8); } oval(g, 200, 250, 50, 14, 'rgba(80,150,90,.8)', 0); });
export const fountainTex = () => paint('fountain', 1024, 768, (g) => { oval(g, 512, 620, 470, 110, '#6a8a8c', 12); oval(g, 512, 590, 420, 80, '#2a4a52', 9); box(g, 452, 260, 120, 340, '#7a9a9a', 20, 10); oval(g, 512, 270, 210, 52, '#6a8a8c', 10); oval(g, 512, 250, 170, 34, '#2a4a52', 8); box(g, 482, 110, 60, 140, '#7a9a9a', 18, 9); oval(g, 512, 100, 52, 52, '#86a8a4', 9); for (const x of [380, 660]) oval(g, x, 640, 60, 24, 'rgba(80,150,90,.8)', 0); });

// ---------- wreck ----------
export const shipTex = () => paint('ship', 1800, 1100, (g) => {
  for (const [x, top] of [[520, 40], [1060, 120], [1480, 250]]) { line(g, [[x, 640], [x - 40, top]], INK, 46); line(g, [[x, 640], [x - 40, top]], '#5a3c2a', 28); line(g, [[x - 200, top + 150], [x + 130, top + 100]], INK, 26); line(g, [[x - 200, top + 150], [x + 130, top + 100]], '#5a3c2a', 12);
    poly(g, [[x - 190, top + 160], [x + 115, top + 115], [x + 80, top + 300], [x - 60, top + 250], [x - 90, top + 340], [x - 170, top + 310]], 'rgba(180,200,196,.75)', 8); }
  g.beginPath(); g.moveTo(40, 520); g.quadraticCurveTo(300, 640, 700, 630); g.lineTo(1500, 590); g.lineTo(1740, 440); g.quadraticCurveTo(1760, 800, 1560, 1030); g.lineTo(420, 1060); g.quadraticCurveTo(150, 860, 40, 520); g.closePath(); ink(g, '#6a4632', 14);
  g.save(); g.clip(); for (let y = 660; y < 1080; y += 74) line(g, [[0, y], [1800, y - 20]], '#33200f', 9); const r = rnd(9); for (let i = 0; i < 60; i++) oval(g, r() * 1800, 900 + r() * 190, 30 + r() * 60, 14 + r() * 24, 'rgba(70,140,100,.55)', 0); g.restore();
  line(g, [[40, 520], [300, 625], [700, 612], [1500, 572], [1740, 440]], '#c8a060', 18);
  for (const x of [330, 1420]) { oval(g, x, 850, 62, 62, '#c8a060', 10); oval(g, x, 850, 40, 40, '#0c1c28', 7); }
  poly(g, [[1180, 960], [1290, 880], [1330, 980], [1420, 1000], [1260, 1050]], '#0a1420', 9);
  // her name, painted by hand
  box(g, 540, 700, 700, 190, '#3a2418', 20, 10); g.save(); g.translate(890, 800); g.rotate(-0.025); text(g, 'LÍVIA', 0, 0, 150, '#fff2d0', 16); g.restore(); line(g, [[640, 870], [720, 858]], '#fff2d0', 9); line(g, [[1130, 866], [1190, 880]], '#fff2d0', 9);
});
export const wallTex = () => paint('wall', 2048, 1152, (g, w, h) => {
  g.fillStyle = '#3e2a1e'; g.fillRect(0, 0, w, h); const r = rnd(31);
  for (let x = 0; x < w; x += 128) { g.fillStyle = ['#4a3224', '#42291c', '#52382a'][Math.floor(r() * 3)]; g.fillRect(x, 0, 128, h); line(g, [[x, 0], [x, h]], '#24160e', 8); }
  const write = (x: number, y: number, s: number, rot: number, a: number) => { g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = a; text(g, 'ELE TEM QUE LEMBRAR', 0, 0, s, '#e8dcc0'); g.restore(); g.globalAlpha = 1; };
  for (let i = 0; i < 46; i++) write(r() * w, 60 + r() * (h - 120), 30 + r() * 26, (r() - 0.5) * 0.22, 0.28 + r() * 0.3);
  write(1070, 560, 64, -0.03, 1); write(840, 700, 48, 0.05, 0.92); write(1320, 760, 44, -0.06, 0.88); write(1020, 400, 46, 0.04, 0.85);
  for (let i = 0; i < 14; i++) { const x = 90 + r() * 1860, y = 130 + r() * 880; for (let k = 0; k < 4; k++) line(g, [[x + k * 18, y], [x + k * 18 - 5, y + 56]], 'rgba(232,220,192,.65)', 5); line(g, [[x - 10, y + 42], [x + 66, y + 10]], 'rgba(232,220,192,.65)', 5); }
});
export const mastTex = () => paint('mast', 256, 1280, (g, w, h) => { box(g, 84, 0, 88, h, '#6a4830', 8, 10); for (let y = 100; y < h; y += 220) { box(g, 74, y, 108, 42, '#3a3a40', 8, 8); } for (let y = 40; y < h; y += 90) line(g, [[30, y], [226, y + 30]], '#c8b080', 12); });
export const holdTex = () => paint('holdprops', 1024, 512, (g) => { for (const [x, y, w, h] of [[30, 260, 230, 230], [250, 330, 180, 160]]) { box(g, x, y, w, h, '#8a6038', 10, 10); line(g, [[x, y], [x + w, y + h]], INK, 7); line(g, [[x + w, y], [x, y + h]], INK, 7); }
  g.beginPath(); g.moveTo(640, 490); g.bezierCurveTo(590, 360, 590, 280, 650, 220); g.lineTo(790, 220); g.bezierCurveTo(850, 280, 850, 360, 800, 490); g.closePath(); ink(g, '#7a4a2a', 10); for (const y of [270, 420]) line(g, [[610, y], [830, y]], '#c8a060', 18); });
export const chestTex = (open: number) => paint('chest' + open, 1000, 900, (g) => {
  const wood = '#8a5a30', iron = '#d8b050';
  if (open > 0.5) { glow(g, 500, 430, 430, 'rgba(255,238,170,.95)'); g.beginPath(); g.moveTo(180, 430); g.quadraticCurveTo(200, 90, 500, 80); g.quadraticCurveTo(800, 90, 820, 430); g.closePath(); ink(g, '#5a3a20', 13); g.beginPath(); g.moveTo(230, 420); g.quadraticCurveTo(250, 150, 500, 140); g.quadraticCurveTo(750, 150, 770, 420); g.closePath(); ink(g, '#7a2a3a', 9); box(g, 170, 420, 660, 40, '#2a1a10', 6, 9); glow(g, 500, 420, 300, 'rgba(255,250,210,1)', 0.8); }
  box(g, 170, 450, 660, 330, wood, 26, 13); for (const x of [230, 500, 730]) box(g, x - 25, 450, 50, 330, iron, 4, 9); for (let y = 540; y < 780; y += 90) line(g, [[170, y], [830, y]], 'rgba(36,23,38,.5)', 7);
  if (open <= 0.5) { g.beginPath(); g.moveTo(170, 460); g.quadraticCurveTo(180, 240, 500, 230); g.quadraticCurveTo(820, 240, 830, 460); g.closePath(); ink(g, wood, 13); for (const x of [230, 500, 730]) box(g, x - 25, 250 + (x === 500 ? -18 : 20), 50, 200 + (x === 500 ? 28 : -8), iron, 8, 9); box(g, 160, 440, 680, 44, iron, 8, 10); }
  box(g, 445, 470, 110, 120, iron, 20, 10); oval(g, 500, 515, 20, 20, INK, 0); box(g, 491, 520, 18, 42, INK, 4, 0);
  for (const [x, y] of [[200, 800], [820, 810], [880, 790]]) oval(g, x, y, 34, 18, '#e8c060', 7);
});
export const crownTex = () => paint('pebbles', 1024, 256, (g) => { const r = rnd(77); for (let i = 0; i < 40; i++) oval(g, 30 + r() * 960, 170 + r() * 60, 18 + r() * 30, 12 + r() * 18, ['#5a6070', '#6a6a80', '#484e60'][i % 3], 5); for (let i = 0; i < 7; i++) oval(g, 80 + r() * 860, 200, 16, 10, '#e8c060', 5); });

// ---------- beach ----------
export const beachBackTex = () => paint('beachback', 2048, 1152, (g, w, h) => {
  g.fillStyle = vgrad(g, h, [[0, '#5a7ad0'], [0.3, '#c88ac0'], [0.46, '#f8a878'], [0.55, '#ffd890']]); g.fillRect(0, 0, w, h);
  glow(g, 1150, 590, 300, 'rgba(255,240,180,1)'); oval(g, 1150, 600, 105, 105, '#fff3b0', 0);
  const r = rnd(12); for (let i = 0; i < 14; i++) { const x = r() * w, y = 120 + r() * 320; for (let k = 0; k < 4; k++) oval(g, x + k * 55, y + (k % 2) * 14, 70, 26, 'rgba(255,220,200,.75)', 0); }
  g.fillStyle = vgrad(g, h, [[0, '#2a70a8'], [0.62, '#3a8ac0'], [0.9, '#7fd0d8']]); g.fillRect(0, 610, w, h - 610);
  for (let i = 0; i < 260; i++) { const y = 620 + r() * 470, x = r() * w; line(g, [[x, y], [x + 20 + r() * 60, y]], Math.abs(x - 1150) < 130 ? '#ffe8a0' : 'rgba(220,250,255,.55)', 5); }
  for (const x of [300, 420]) { line(g, [[x, 300], [x + 30, 285], [x + 60, 300]], INK, 7); }
});
export const foamTex = () => paint('foam', 2048, 192, (g, w) => { for (const [y, a] of [[80, 0.95], [130, 0.6]]) { g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 80) g.quadraticCurveTo(x + 40, y - 38, x + 80, y); g.lineTo(w, y + 30); for (let x = w; x >= 0; x -= 80) g.quadraticCurveTo(x - 40, y - 4, x - 80, y + 30); g.closePath(); g.fillStyle = `rgba(255,255,255,${a})`; g.fill(); } });
export const palmTex = () => paint('palm', 768, 1024, (g) => { g.beginPath(); g.moveTo(340, 1010); g.quadraticCurveTo(320, 600, 430, 290); g.strokeStyle = INK; g.lineWidth = 66; g.stroke(); g.strokeStyle = '#8a5a32'; g.lineWidth = 46; g.stroke(); for (let y = 960; y > 340; y -= 60) line(g, [[318 + (960 - y) * 0.12, y], [358 + (960 - y) * 0.13, y - 6]], INK, 6);
  for (const [a, l] of [[-2.9, 310], [-2.2, 330], [-1.4, 250], [-0.5, 320], [0.25, 300]]) { g.save(); g.translate(435, 285); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.5, -95, l, 40); g.quadraticCurveTo(l * 0.5, 25, 0, 0); ink(g, '#3f9a52', 9); g.restore(); } oval(g, 420, 320, 34, 34, '#7a4a22', 8); oval(g, 465, 325, 34, 34, '#7a4a22', 8); });
export const shellTex = () => paint('shell', 512, 256, (g) => { g.beginPath(); g.moveTo(120, 220); g.bezierCurveTo(20, 110, 110, 40, 150, 40); g.bezierCurveTo(200, 40, 280, 110, 180, 220); g.closePath(); ink(g, '#ffc0a8', 8); for (const x of [90, 125, 150, 180, 215]) line(g, [[150, 215], [x, 70]], '#b86a6a', 5); poly(g, Array.from({length: 10}, (_, i) => { const a = i / 10 * 6.283 - 1.57, r = i % 2 ? 34 : 92; return [380 + Math.cos(a) * r, 140 + Math.sin(a) * r * 0.8]; }), '#ff8a4a', 8); });

// ---------- memories: what lives inside a pearl ----------
export type Mem = 'senha' | 'pudim' | 'bike' | 'mae' | 'cachorro' | 'casa' | 'nome' | 'mao';
export function drawMemory(g: G, k: Mem, x: number, y: number, s: number) {
  g.save(); g.translate(x, y); g.scale(s / 100, s / 100);
  if (k === 'senha') { box(g, -34, -62, 68, 124, '#2a2440', 14, 5); box(g, -26, -48, 52, 96, '#8fe0ff', 6, 3); for (let i = 0; i < 4; i++) oval(g, -18 + i * 12, -28, 4.5, 4.5, INK, 0); for (let i = 0; i < 9; i++) oval(g, -14 + (i % 3) * 14, -6 + Math.floor(i / 3) * 16, 4.5, 4.5, '#fff', 2); }
  if (k === 'pudim') { oval(g, 0, 34, 62, 16, '#f4f0e8', 5); g.beginPath(); g.moveTo(-46, 30); g.lineTo(-30, -24); g.quadraticCurveTo(0, -34, 30, -24); g.lineTo(46, 30); g.quadraticCurveTo(0, 44, -46, 30); ink(g, '#f2b84a', 5); g.beginPath(); g.moveTo(-31, -22); g.quadraticCurveTo(0, -40, 31, -22); g.quadraticCurveTo(34, 2, 24, -2); g.quadraticCurveTo(20, -16, 10, -10); g.quadraticCurveTo(4, 12, -4, -10); g.quadraticCurveTo(-24, -18, -28, 2); g.quadraticCurveTo(-36, -6, -31, -22); ink(g, '#8a3a12', 4); }
  if (k === 'bike') { for (const cx of [-34, 34]) { g.beginPath(); g.arc(cx, 20, 26, 0, 7); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); oval(g, cx, 20, 5, 5, INK, 0); } line(g, [[-34, 20], [-8, -14], [24, -14], [4, 22], [-34, 20]], '#d8342a', 8); line(g, [[-8, -14], [4, 22]], '#d8342a', 8); line(g, [[24, -14], [34, 20]], '#d8342a', 8); line(g, [[24, -14], [20, -34], [34, -36]], INK, 6); line(g, [[-18, -22], [0, -22]], INK, 8); }
  if (k === 'mae') { oval(g, 0, -6, 38, 38, '#fdf9f6', 5); g.beginPath(); g.arc(0, -10, 42, Math.PI * 0.95, Math.PI * 2.05); g.quadraticCurveTo(10, -24, -42, -2); ink(g, '#6a3a22', 5); for (const cx of [-14, 14]) { g.beginPath(); g.arc(cx, -2, 6, Math.PI, 0); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); } oval(g, 0, 15, 8, 7, '#8a2a3a', 3); box(g, -34, 34, 68, 30, '#e89048', 10, 5); text(g, '♪', 50, -30, 38, '#fff', 7); }
  if (k === 'cachorro') { oval(g, 0, 4, 40, 36, '#e09a48', 5); oval(g, -38, 4, 13, 28, '#a8642a', 5, 0.35); oval(g, 38, 4, 13, 28, '#a8642a', 5, -0.35); oval(g, 0, 20, 24, 17, '#fff0d8', 4); oval(g, 0, 13, 9, 7, INK, 0); for (const cx of [-14, 14]) oval(g, cx, -8, 5.5, 7, INK, 0); oval(g, 0, 34, 7, 8, '#ff7f8e', 3); }
  if (k === 'casa') { box(g, -38, -8, 76, 56, '#f2d2a0', 4, 5); poly(g, [[-52, -6], [0, -52], [52, -6]], '#c0503a', 5); box(g, -10, 14, 22, 34, '#7a4a32', 4, 4); glow(g, 24, 6, 22, 'rgba(255,240,150,1)'); oval(g, 24, 6, 7, 7, '#fff3a8', 3); }
  if (k === 'nome') { box(g, -54, -26, 108, 52, '#fbf6ea', 8, 5); text(g, 'DAVI', 0, 2, 34, '#1f3a8a'); }
  if (k === 'mao') { g.beginPath(); g.roundRect(-22, -10, 44, 52, 16); ink(g, '#fdf9f6', 5); for (let i = 0; i < 4; i++) box(g, -24 + i * 12.5, -46 + Math.abs(i - 1.5) * 5, 11, 44, '#fdf9f6', 6, 4); g.save(); g.translate(24, 12); g.rotate(0.8); box(g, -6, -22, 13, 34, '#fdf9f6', 7, 4); g.restore(); }
  g.restore();
}
export const pearlTex = (k: Mem | '') => paint('pearl:' + k, 256, 256, (g) => {
  glow(g, 128, 128, 126, 'rgba(190,250,255,.9)', 0.8); oval(g, 128, 128, 84, 84, 'rgba(240,255,255,.93)', 7);
  if (k) drawMemory(g, k, 128, 130, 100); oval(g, 96, 88, 22, 14, '#ffffff', 0, -0.7);
});
export const claspTex = () => paint('clasp', 256, 192, (g) => {
  glow(g, 128, 96, 96, 'rgba(255,235,170,.85)', 0.75);
  // two hands holding each other: his (warm) from the left, hers from the right, fingers wrapped
  box(g, 58, 68, 82, 58, '#f6d2ae', 26, 7); box(g, 112, 66, 84, 60, '#fdf3ec', 26, 7);
  for (let i = 0; i < 3; i++) box(g, 100 + i * 2, 72 + i * 17, 42, 16, '#fdf3ec', 8, 5);
  box(g, 106, 58, 34, 20, '#f6d2ae', 10, 5);
});
export const PLANE = new THREE.PlaneGeometry(1, 1);
