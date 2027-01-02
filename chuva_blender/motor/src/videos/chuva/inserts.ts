// Insert illustrations (full-frame drawings: the counter, memories, the polaroid, the notebook, the phone, the end cards)
// and the polaroid / floating-counter textures used inside the 3D sets. 1600x900 canvas per frame state.
// Safe area: content stays inside y 40..720 (captions live below) and out of the top-left counter (x < 400, y < 200).
import * as THREE from 'three';
import {INK, rnd, ink, oval, box, poly, line, text, glow, vgrad, paint, type G} from './art';

const W = 1600, H = 900;
export const money = (v: number) => 'R$ ' + Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const cl = (x: number) => Math.max(0, Math.min(1, x));

// ---------- the cast, drawn flat: white ball head, hair, little body, stick limbs. (x, y) = feet, s = height scale ----------
type Who = 'dv' | 'lv' | 'cida' | 'cidaj' | 'dk' | 'pai' | 'pad' | 'cidav';
type PO = {arms?: number[][]; smile?: boolean; closed?: boolean; mouth?: boolean; sad?: boolean; grad?: boolean; legs?: boolean; ghost?: number};
const BODY: Record<Who, string> = {dv: '#2f8f6a', lv: '#e2a72e', cida: '#2f7488', cidaj: '#2f7488', cidav: '#2f7488', dk: '#d8503a', pai: '#4a5a9a', pad: '#8fc4e8'};
const HAIR: Record<Who, string> = {dv: '#1d1512', lv: '#9c3f1d', cida: '#a59a96', cidav: '#a59a96', cidaj: '#2a1a14', dk: '#1d1512', pai: '#3a2418', pad: '#c8c0b8'};
function head(g: G, who: Who, o: PO) {
  const hair = HAIR[who];
  if (who === 'lv') { g.beginPath(); g.moveTo(0, -342); g.bezierCurveTo(70, -342, 98, -290, 94, -240); g.bezierCurveTo(90, -190, 122, -155, 104, -98); g.quadraticCurveTo(76, -112, 56, -96); g.lineTo(-56, -96); g.quadraticCurveTo(-76, -112, -104, -98); g.bezierCurveTo(-122, -155, -90, -190, -94, -240); g.bezierCurveTo(-98, -290, -70, -342, 0, -342); g.closePath(); ink(g, hair, 7); }
  if (who === 'cidaj') oval(g, 0, -252, 92, 90, hair, 7);
  if (who === 'cida' || who === 'cidav') oval(g, 0, -338, 30, 28, hair, 6);
  oval(g, 0, -255, 74, 72, '#fdf9f6', 7);
  if (who === 'dv' || who === 'dk') { for (const [x, y, r] of [[-68, -272, 20], [-56, -306, 24], [-22, -326, 27], [20, -328, 27], [56, -308, 24], [68, -272, 20]]) oval(g, x, y, r, r, hair, 5); oval(g, 0, -310, 55, 24, hair, 0); }
  else if (who === 'pad') { g.beginPath(); g.moveTo(-76, -288); g.quadraticCurveTo(-30, -390, 60, -350); g.quadraticCurveTo(110, -330, 116, -270); g.quadraticCurveTo(76, -320, 76, -290); g.closePath(); ink(g, '#c8506a', 7); oval(g, 116, -264, 17, 17, '#fbf6ea', 5); }
  else { g.beginPath(); g.moveTo(-76, -262); g.bezierCurveTo(-76, -360, 76, -360, 76, -262); g.quadraticCurveTo(40, -300, 4, -296); g.quadraticCurveTo(-36, -282, -76, -262); ink(g, hair, 7); }
  if (who === 'lv') oval(g, 50, -306, 17, 8, '#ff7aa8', 4, 0.55);
  if (o.grad) { box(g, -50, -358, 100, 40, '#241c38', 8, 6); poly(g, [[-110, -362], [0, -400], [110, -362], [0, -330]], '#241c38', 6); line(g, [[70, -362], [90, -290]], '#f2c23a', 9); oval(g, 90, -284, 10, 16, '#f2c23a', 4); }
  for (const sx of [-26, 26]) { if (o.closed) { g.beginPath(); g.arc(sx, -248, 10, Math.PI, 0); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); } else oval(g, sx, -250, 7, 10, INK, 0); }
  if (who === 'cida' || who === 'cidav') for (const sx of [-26, 26]) { g.beginPath(); g.arc(sx, -250, 20, 0, 7); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); }
  if (who === 'pad' || who === 'pai') { g.beginPath(); g.moveTo(0, -232); g.quadraticCurveTo(-26, -240, -34, -216); g.quadraticCurveTo(-14, -222, 0, -218); g.quadraticCurveTo(14, -222, 34, -216); g.quadraticCurveTo(26, -240, 0, -232); ink(g, hair, 4); }
  if (o.mouth) oval(g, 0, -214, 12, 14, '#8a2a3a', 5); else { g.beginPath(); if (o.sad) g.arc(0, -198, 18, Math.PI * 1.25, Math.PI * 1.75); else g.arc(0, -232, o.smile ? 22 : 14, 0.35, Math.PI - 0.35); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); }
}
export function person(g: G, x: number, y: number, s: number, who: Who, o: PO = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); if (o.ghost !== undefined) g.globalAlpha *= o.ghost;
  const skirt = who === 'cida' || who === 'cidaj' || who === 'cidav';
  if (o.legs !== false) for (const sx of [-22, 22]) { line(g, [[sx, -80], [sx * 1.25, -6]], INK, 17); line(g, [[sx, -80], [sx * 1.25, -6]], '#3a2a2c', 9); oval(g, sx * 1.35, -4, 18, 9, who === 'dv' ? '#2a6fc8' : '#4a2a22', 5); }
  const arms = o.arms ?? [[-70, -95], [70, -95]];
  arms.forEach(([hx, hy], i) => { const sx = i ? 34 : -34; g.beginPath(); g.moveTo(sx, -165); g.quadraticCurveTo((sx + hx) / 2 + (i ? 22 : -22), (hy - 165) / 2 + 10, hx, hy); g.strokeStyle = INK; g.lineWidth = 18; g.stroke(); g.strokeStyle = '#3a2a2c'; g.lineWidth = 10; g.stroke(); });
  if (skirt) poly(g, [[-34, -190], [34, -190], [70, -60], [-70, -60]], o.grad ? '#241c38' : BODY[who], 7); else box(g, -44, -190, 88, 128, o.grad ? '#241c38' : BODY[who], 26, 7);
  if (who === 'dv' && !o.grad) box(g, -14, -188, 28, 80, '#f6d25a', 6, 4);
  if (who === 'lv') box(g, -12, -188, 24, 70, '#fbf6ea', 6, 4);
  for (const [hx, hy] of arms) oval(g, hx, hy, 14, 14, '#fdf9f6', 5);
  head(g, who, o); g.restore();
}
/** a baby in a yellow swaddle */
const baby = (g: G, x: number, y: number, s: number) => { g.save(); g.translate(x, y); g.scale(s, s); oval(g, 10, 20, 70, 42, '#f6e2b0', 7, 0.35); oval(g, -40, -8, 38, 36, '#fdf9f6', 6); for (const sx of [-52, -28]) { g.beginPath(); g.arc(sx, -8, 7, 0.2, 2.9); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); } oval(g, -40, 10, 7, 6, '#d8607a', 3); g.restore(); };
const coin = (g: G, x: number, y: number, r: number, hole = true) => { oval(g, x, y, r, r, '#e8c04a', r * 0.07); oval(g, x, y, r * 0.72, r * 0.72, '#d8dce4', r * 0.04); text(g, '1', x - r * 0.08, y + r * 0.08, r * 0.72, '#6a7080'); text(g, 'REAL', x, y + r * 0.48, r * 0.2, '#6a7080');
  if (hole) oval(g, x, y - r * 0.48, r * 0.13, r * 0.13, '#3a2a3a', r * 0.05); };

// ---------- the polaroid ----------
export type PState = 'ok' | 'formatura' | 'fading' | 'almost' | 'filling' | 'white' | 'hug' | 'color';
/** the photo inside the white frame, drawn in a 400x380 box at the origin. amt 0..1 = progress of the state */
function photo(g: G, state: PState, amt: number, f: number) {
  g.save(); g.beginPath(); g.rect(0, 0, 400, 380); g.clip();
  g.fillStyle = vgrad(g, 380, [[0, '#8ac8f8'], [0.65, '#ffe8c0'], [1, '#c89a6a']]); g.fillRect(0, 0, 400, 380);
  if (state === 'formatura') { person(g, 145, 420, 0.95, 'cida', {smile: true, closed: true, arms: [[-60, -100], [90, -150]]}); person(g, 270, 420, 1.0, 'dv', {smile: true, grad: true}); box(g, 40, 30, 320, 44, '#fbf6ea', 10, 5); text(g, 'FORMATURA', 200, 54, 34, '#8a3a22'); g.restore(); return; }
  const davi = state === 'fading' ? 1 - 0.55 * amt : state === 'almost' ? 0.3 - 0.18 * amt : 1;
  if (state === 'hug') {
    g.fillStyle = '#fff'; g.fillRect(0, 0, 400, 380); g.globalAlpha = cl(amt * 1.6); glow(g, 200, 230, 240, 'rgba(255,214,120,.9)');
    person(g, 112, 430, 1.0, 'cida', {smile: true, closed: true, arms: [[-66, -100], [96, -165]]}); person(g, 292, 430, 1.0, 'lv', {smile: true, closed: true, arms: [[-96, -165], [66, -100]]}); person(g, 202, 440, 1.05, 'dv', {smile: true, arms: [[-100, -150], [100, -150]]});
    g.globalAlpha = 1; g.restore(); return;
  }
  person(g, 100, 430, 0.93, 'cida', {smile: true, arms: [[-60, -100], [90, -140]]}); person(g, 302, 430, 0.93, 'lv', {smile: true, arms: [[-90, -140], [60, -100]]});
  person(g, 201, 440, 1.0, 'dv', {smile: true, ghost: davi, arms: [[-90, -130], [90, -130]]});
  if (state === 'fading' || state === 'almost') { const a = state === 'almost' ? 0.72 + 0.18 * amt : 0.15 + 0.45 * amt; glow(g, 201, 190, 125, 'rgba(255,255,255,1)', a); glow(g, 201, 195, 80, 'rgba(255,255,255,1)', a); }
  if (state === 'filling') {   // colour comes back as the memories move in: little bubbles of life
    const r = rnd(5); for (let i = 0; i < 12; i++) { const k = cl(amt * 14 - i), x = 30 + r() * 340, y = 30 + r() * 110; if (k <= 0) continue; g.globalAlpha = k; oval(g, x, y + Math.sin(f / 13 + i) * 5, 24, 24, ['#ffd23a', '#ff8ab0', '#7ad8ff', '#9aff9a'][i % 4], 4); glow(g, x, y, 46, 'rgba(255,255,220,.8)', k * 0.6); g.globalAlpha = 1; }
    glow(g, 200, 300, 260, 'rgba(255,190,90,1)', 0.35 * amt); }
  if (state === 'white') { g.fillStyle = `rgba(255,255,255,${0.62 + 0.3 * amt})`; g.fillRect(0, 0, 400, 380); }
  if (state === 'color') glow(g, 200, 190, 300, 'rgba(255,220,120,1)', 0.25 + 0.1 * Math.sin(f / 6));
  g.restore();
}
/** a whole polaroid (frame + photo + caption strip), centred at (x, y), height h */
function polaroid(g: G, x: number, y: number, h: number, state: PState, amt: number, f: number, rot = -0.04, cap = '') {
  g.save(); g.translate(x, y); g.rotate(rot); const s = h / 500; g.scale(s, s); g.translate(-225, -250);
  g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 34; g.shadowOffsetY = 16; box(g, 0, 0, 450, 500, '#fbf7ee', 10, 8); g.shadowColor = 'transparent';
  g.save(); g.translate(25, 25); photo(g, state, amt, f); g.restore(); g.lineWidth = 5; g.strokeStyle = INK; g.strokeRect(25, 25, 400, 380);
  if (cap) text(g, cap, 225, 452, 38, '#3a2a5a'); g.restore();
}
const pcache = new Map<string, THREE.CanvasTexture>();
export function polaroidTex(state: PState) {
  let t = pcache.get(state); if (!t) { t = paint('pola' + state, 450, 500, (g) => { g.translate(225, 250); polaroid(g, 0, 0, 492, state, 0.6, 0, 0); }); pcache.set(state, t); } return t;
}
export const counterTex = (v: number, h: number) => paint('counter' + v + '.' + h, 768, 300, (g, w, hh) => {
  box(g, 10, 10, w - 20, hh - 20, 'rgba(16,10,44,.94)', 44, 12); box(g, 30, 30, w - 60, hh - 60, 'rgba(0,0,0,0)', 30, 6);
  text(g, money(v), w / 2, 122, 64, '#ffd84a'); text(g, h + ' HORAS', w / 2, 226, 60, '#7af0ff'); });

// ---------- full-frame helpers ----------
const back = (g: G, top: string, bot: string) => { g.fillStyle = vgrad(g, H, [[0, top], [1, bot]]); g.fillRect(0, 0, W, H); };
const rays = (g: G, x: number, y: number, t: number, col = 'rgba(255,255,255,.07)') => { g.fillStyle = col; for (let i = 0; i < 12; i++) { const a = i * 0.5236 + t / 150; g.beginPath(); g.moveTo(x, y); g.arc(x, y, 1500, a, a + 0.22); g.closePath(); g.fill(); } };
const title = (g: G, s: string, y: number, size = 66, col = '#fff', x = 800) => text(g, s, x, y, size, col, size * 0.17);
const note = (g: G, x: number, y: number, s: number, rot: number) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); box(g, -80, -40, 160, 80, '#8fd48a', 8, 6); oval(g, 0, 0, 24, 24, '#f4fff0', 4); text(g, 'R$', 0, 2, 26, '#2f7a46'); g.restore(); };
const rain = (g: G, t: number, n: number, seed = 3, x0 = 0, x1 = W) => { const r = rnd(seed); for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), y0 = r() * H, sp = 2 + r() * 3.5, ro = r() * 6; note(g, x + Math.sin(t / 17 + i) * 16, (y0 + t * sp) % (H + 100) - 50, 0.4 + r() * 0.4, ro + t / 40 * (i % 2 ? 1 : -1)); } };
const wood = (g: G) => { back(g, '#a8683c', '#7a4628'); const r = rnd(8); for (let y = 0; y < H; y += 112) { line(g, [[0, y], [W, y]], 'rgba(50,25,12,.5)', 6); for (let i = 0; i < 12; i++) { const x = r() * W; line(g, [[x, y + 20 + r() * 70], [x + 90 + r() * 260, y + 22 + r() * 70]], 'rgba(60,30,14,.22)', 4); } } };
/** a memory: warm vignette card; when it is being forgotten, white holes eat it and crumbs drift away */
function memory(g: G, t: number, p: number, top: string, bot: string, body: () => void, label: string, erase: boolean) {
  back(g, '#2a1a4a', '#120a28'); rays(g, 800, 380, t, 'rgba(255,255,255,.04)');
  g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 40; box(g, 330, 64, 940, 656, '#fbf6ea', 36, 10); g.restore();
  g.save(); g.beginPath(); g.roundRect(356, 90, 888, 604, 22); g.clip(); g.fillStyle = vgrad(g, H, [[0, top], [1, bot]]); g.fillRect(356, 90, 888, 604); body();
  const e = erase ? cl((p - 0.45) / 0.55) : 0;
  if (e > 0) { g.fillStyle = `rgba(245,240,255,${0.42 * e})`; g.fillRect(356, 90, 888, 604); const r = rnd(label.length * 3 + 1); for (let i = 0; i < 46; i++) { const x = 380 + r() * 840, y = 110 + r() * 560, k = cl(e * 2.2 - r() * 1.2); if (k > 0) oval(g, x, y, k * (18 + r() * 44), k * (16 + r() * 36), '#fbf8ff', 0, r() * 3); } }
  g.restore(); g.lineWidth = 7; g.strokeStyle = INK; g.beginPath(); g.roundRect(356, 90, 888, 604, 22); g.stroke();
  if (e > 0) { const r = rnd(9); for (let i = 0; i < 26; i++) { const x = 400 + r() * 800, y = 140 + r() * 440, k = cl(e * 1.6 - r() * 0.6); if (k <= 0) continue; g.globalAlpha = 1 - k * 0.7; box(g, x + (x - 800) * k * 0.9, y - 190 * k * r() - 40 * k, 20, 15, '#fbf6ea', 4, 4); g.globalAlpha = 1; } }
  box(g, 520, 40, 560, 86, erase && e > 0.15 ? '#c8304a' : '#f2b234', 24, 8); text(g, erase && e > 0.15 ? 'APAGANDO...' : label, 800, 86, 44, '#fff', 9);
}
const notebook = (g: G, x: number, y: number, w: number, h: number) => { g.save(); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 30; box(g, x - 30, y - 24, w + 60, h + 48, '#2a62c8', 26, 10); g.restore();
  box(g, x, y, w / 2, h, '#fbf7ea', 8, 5); box(g, x + w / 2, y, w / 2, h, '#f6f1e0', 8, 5);
  for (let yy = y + 92; yy < y + h - 20; yy += 72) for (const xx of [x + 26, x + w / 2 + 26]) line(g, [[xx, yy], [xx + w / 2 - 52, yy]], 'rgba(90,140,220,.45)', 3);
  for (let i = 0; i < 9; i++) { const yy = y + 40 + i * (h - 80) / 8; line(g, [[x + w / 2 - 20, yy], [x + w / 2 + 20, yy]], '#8a90a0', 9); } };
/** crooked child handwriting */
const child = (g: G, s: string, x: number, y: number, size = 40, col = '#2a3a8a') => { let xx = x; g.save(); g.font = `700 ${size}px "Comic Sans MS", "Comic Neue", cursive`; g.textBaseline = 'middle'; g.textAlign = 'left';
  [...s].forEach((c, i) => { g.save(); g.translate(xx, y + Math.sin(i * 2.7) * 4); g.rotate(Math.sin(i * 1.9) * 0.09); g.lineWidth = 2.4; g.strokeStyle = col; g.fillStyle = col; g.strokeText(c, 0, 0); g.fillText(c, 0, 0); g.restore(); xx += g.measureText(c).width + 1.5; }); g.restore(); };
const hand = (g: G, x: number, y: number, s: number, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); const skin = '#c98e68';
  line(g, [[0, 330], [0, 80]], INK, 130); line(g, [[0, 330], [0, 80]], '#2f8f6a', 112); oval(g, 0, 40, 95, 85, skin, 9); for (let i = 0; i < 4; i++) { g.save(); g.translate(-66 + i * 44, -10); g.rotate((i - 1.5) * 0.1); box(g, -22, -105, 44, 125, skin, 22, 8); g.restore(); } g.save(); g.translate(-80, 60); g.rotate(-1.0); box(g, -24, -110, 48, 130, skin, 24, 8); g.restore(); g.restore(); };

type Draw = (g: G, t: number, p: number, lf: number, fx: any) => void;
const INS: Record<string, Draw> = {
  /** the big counter: rolls from the previous value to the new one */
  contador: (g, t, p, lf, fx) => {
    back(g, '#221250', '#0a0620'); rays(g, 800, 380, t); rain(g, t, 30, 11);
    const k = cl((lf - 4) / 20), e = 1 - Math.pow(1 - k, 3), v = fx.prev + (fx.val - fx.prev) * e, pop = 1 + 0.06 * Math.max(0, Math.sin(cl((lf - 22) / 12) * Math.PI));
    g.save(); g.translate(800, 270); g.scale(pop, pop); box(g, -640, -170, 1280, 340, '#150c38', 60, 16); box(g, -612, -142, 1224, 284, 'rgba(0,0,0,0)', 44, 5);
    title(g, fx.val === 1 ? 'RESTA' : 'RESTAM', -96, 60, '#c8b8ff', 0); text(g, money(v), 0, 40, 122, '#ffd84a', 16); g.restore();
    const kh = cl((lf - fx.hat) / 12); g.save(); g.translate(800, 590); g.scale(0.6 + 0.4 * Math.min(1, kh * 1.3), 0.6 + 0.4 * Math.min(1, kh * 1.3)); g.globalAlpha = cl(kh * 3);
    box(g, -420, -100, 840, 200, '#0e2a48', 50, 13); oval(g, -305, 0, 58, 58, '#fbf6ea', 10); const a = t / 9; line(g, [[-305, 0], [-305 + Math.sin(a) * 40, -Math.cos(a) * 40]], '#d8342a', 10); line(g, [[-305, 0], [-280, 12]], INK, 12);
    text(g, `${fx.h} ${fx.unit}`, 78, 6, fx.unit.length > 5 ? 68 : 90, '#7af0ff', 11); g.restore(); },
  regra: (g, t, p) => { back(g, '#3a1a5a', '#140a28'); rays(g, 800, 360, t);
    title(g, 'GASTE TUDO', 130, 100, '#ffd84a', 850);
    const card = (x: number, k: number, label: string, icon: () => void) => { if (k <= 0) return; g.save(); g.translate(x, 430); g.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k); box(g, -230, -190, 460, 400, '#fbf6ea', 44, 12); icon(); g.beginPath(); g.arc(0, -40, 115, 0, 7); g.lineWidth = 24; g.strokeStyle = '#d8342a'; g.stroke(); line(g, [[-80, -120], [80, 40]], '#d8342a', 24); text(g, label, 0, 145, 54, '#2a1a4a'); g.restore(); };
    card(480, cl(p * 2.4 - 0.5), 'SEM DOAR', () => { box(g, -55, -70, 110, 90, '#e07a9a', 10); line(g, [[0, -70], [0, 20]], '#ffd23a', 16); oval(g, -22, -82, 22, 14, '#ffd23a', 6); oval(g, 22, -82, 22, 14, '#ffd23a', 6); });
    card(1120, cl(p * 2.4 - 1.2), 'SEM DESTRUIR', () => { box(g, -65, -40, 130, 60, '#8a6a4a', 8); g.save(); g.rotate(-0.6); box(g, -16, -110, 32, 130, '#c89058', 8); box(g, -52, -130, 104, 48, '#6a6a7a', 8); g.restore(); }); },
  apaga: (g, t, p) => { back(g, '#2a1a4a', '#100820'); rays(g, 800, 380, t);
    title(g, 'CADA COMPRA', 90, 74, '#ffd84a', 880); title(g, 'APAGA UMA LEMBRANÇA', 185, 64, '#fff', 880);
    box(g, 230, 340, 300, 190, '#c89058', 14, 9); box(g, 230, 300, 300, 50, '#d8a868', 10, 9); text(g, 'R$', 380, 440, 100, '#2a6a3a', 14);
    const k = cl(p * 1.3); poly(g, [[610, 395], [780, 395], [780, 355], [880, 440], [780, 525], [780, 485], [610, 485]], '#fbf6ea', 10);
    g.globalAlpha = 1 - 0.75 * k; polaroid(g, 1180, 480, 420, 'ok', 0, t, 0.06); g.globalAlpha = 1; const r = rnd(4); for (let i = 0; i < 24; i++) { const kk = cl(k * 1.6 - r() * 0.6); if (kk > 0) oval(g, 1030 + r() * 300 + kk * 120, 340 + r() * 280 - kk * 200, 12 * (1 - kk * 0.6), 12 * (1 - kk * 0.6), '#fbf8ff', 4); } },
  perde: (g, t, p) => { back(g, '#4a1428', '#180810'); rays(g, 800, 380, t);
    title(g, 'SOBROU 1 REAL?', 100, 80, '#ffd84a', 880); coin(g, 430, 420 + Math.sin(t / 10) * 8, 165, false);
    g.save(); g.translate(1100, 450); box(g, -210, -90, 420, 270, '#f2d27a', 10, 10); poly(g, [[-260, -90], [0, -260], [260, -90]], '#c8503a', 10); box(g, -45, 40, 90, 140, '#8a4a2a', 8, 8); box(g, -165, -30, 90, 80, '#9ad8ff', 6, 7); box(g, 75, -30, 90, 80, '#9ad8ff', 6, 7);
    const k = cl((p - 0.35) * 2.2); if (k > 0) { g.globalAlpha = k; line(g, [[-200, -200], [200, 170]], '#ff3a4a', 46); line(g, [[200, -200], [-200, 170]], '#ff3a4a', 46); g.globalAlpha = 1; } g.restore();
    if (p > 0.35) title(g, 'PERDE TUDO', 690, 72, '#fff', 800); },
  chaveiro: (g, t, p) => { wood(g); const s = Math.sin(t / 14) * 0.05;
    g.save(); g.translate(880, 140); g.rotate(s); g.beginPath(); g.arc(0, 0, 66, 0, 7); g.lineWidth = 34; g.strokeStyle = INK; g.stroke(); g.lineWidth = 18; g.strokeStyle = '#c8ccd8'; g.stroke();
    for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(0, 88 + i * 30, i % 2 ? 9 : 20, 24, 0, 0, 7); g.lineWidth = 16; g.strokeStyle = INK; g.stroke(); g.lineWidth = 8; g.strokeStyle = '#dfe4ee'; g.stroke(); }
    coin(g, 0, 345, 165); g.restore(); hand(g, 520, 560, 1.15, 0.9); glow(g, 880, 480, 260, 'rgba(255,230,140,.8)', 0.25 + 0.2 * p); },
  polaroid: (g, t, p, lf, fx) => {
    if (fx.where === 'geladeira') { back(g, '#eef4f6', '#c8d4da'); box(g, 1230, 60, 44, 560, '#a8b4bc', 20, 8); for (const [x, y, c] of [[420, 320, '#3f8ad8'], [1120, 640, '#f2b234'], [1390, 300, '#3f9a5a']] as [number, number, string][]) box(g, x, y, 78, 78, c, 16, 7); }
    else { wood(g); }
    const st = fx.state as PState, h = 600 + 40 * p;
    polaroid(g, 800, 385, h, st, st === 'ok' || st === 'formatura' ? 0 : p, t, -0.045, st === 'ok' ? 'EU, MÃE E LÍVIA' : st === 'formatura' ? 'MEU FILHO' : '');
    if (fx.where === 'geladeira') oval(g, 800, 385 - h / 2, 30, 30, '#d8342a', 8);
    if (fx.finger) { const k = cl(p * 2); g.save(); g.translate(1180 - 170 * k, 760 - 190 * k); g.rotate(-0.85); box(g, -36, -170, 72, 230, '#f0c6a0', 36, 9); box(g, -62, 40, 124, 300, '#e2a72e', 30, 9); g.restore(); glow(g, 960, 520, 170, 'rgba(255,240,170,.9)', k * (0.5 + 0.2 * Math.sin(t / 5))); }
    if (fx.coin) { const k = cl(p * 1.8); coin(g, 1190 - 230 * k, 600 - 120 * k, 88); glow(g, 960, 480, 190, 'rgba(255,230,140,1)', 0.55 * cl((p - 0.4) * 2)); for (let i = 1; i < 4; i++) { const r = cl((p - 0.45) * 2) * i * 90; if (r > 0) { g.beginPath(); g.arc(960, 480, r, 0, 7); g.lineWidth = 8; g.strokeStyle = `rgba(255,240,180,${0.8 - i * 0.22})`; g.stroke(); } } } },
  caderno: (g, t, p, lf, fx) => { wood(g); notebook(g, 250, 100, 1100, 580);
    if (fx.page === 'lista') { child(g, 'O que já destruí:', 285, 150, 44, '#8a2a3a');
      const L = ['apelido Moedinha', 'aula de bicicleta', 'dia em que conheci', '  Lívia Santos', 'nossa promessa'];
      L.forEach((s, i) => { const k = cl(p * 5.4 - i); if (k > 0) { child(g, s.slice(0, Math.ceil(s.length * k)), 300, 226 + i * 72, 40); } });
      child(g, 'R$ 549.500.000', 850, 226, 44, '#2a6a3a'); child(g, '16 horas...', 850, 298, 40); }
    else if (fx.page === 'capa') { box(g, 250, 100, 1100, 580, '#2a62c8', 14, 8); box(g, 520, 210, 560, 150, '#fbf6ea', 16, 8); child(g, 'TROCO DA PADARIA', 565, 287, 44); child(g, 'do Davi, 7 anos', 620, 430, 44, '#fbf6ea'); coin(g, 800, 560, 66, false); }
    else { child(g, 'PREÇOS', 300, 150, 48, '#8a2a3a');
      [['pão francês', '0,50'], ['leite', '4,00'], ['sonho', '3,50'], ['café', '2,00'], ['bala de menta', '1,00']].forEach(([a, b], i) => { child(g, a, 300, 226 + i * 72, 40); child(g, b, 650, 226 + i * 72, 40, '#2a6a3a'); });
      child(g, 'forno antigo', 850, 160, 48, '#8a2a3a');
      g.save(); g.translate(1075, 400); box(g, -150, -80, 300, 190, '#c8603a', 80, 8); oval(g, 0, 20, 70, 60, '#3a1a10', 7); poly(g, [[-30, 55], [0, -5], [30, 55]], '#ff9a2a', 6); g.restore();
      if (fx.page === 'forno') { const k = cl(p * 1.6); child(g, 'R$ 49.999', 900, 590, 72, '#2a6a3a'); g.beginPath(); g.ellipse(1080, 590, 230, 66, -0.04, 0, 6.283 * k); g.lineWidth = 12; g.strokeStyle = '#d8342a'; g.stroke(); }
      else child(g, '(o padeiro quer vender)', 855, 590, 34); } },
  celular: (g, t, p) => { back(g, '#3a2a6a', '#140c30'); rays(g, 800, 380, t); rain(g, t, 26, 5);
    box(g, 545, 36, 510, 690, '#241c38', 70, 12); box(g, 575, 76, 450, 610, vgrad(g, H, [[0, '#f4f8ff'], [1, '#c8d8ff']]), 30, 7); box(g, 715, 52, 170, 14, '#141024', 7, 3);
    text(g, 'CARRO ESPORTIVO', 800, 140, 40, '#2a1a4a');
    g.save(); g.translate(800, 300); poly(g, [[-190, 40], [-170, -10], [-70, -20], [-20, -70], [80, -68], [130, -14], [195, 0], [200, 42]], '#e0302a', 9); poly(g, [[-42, -22], [-8, -56], [68, -54], [96, -18]], '#9ad8f8', 6); for (const x of [-110, 120]) { oval(g, x, 44, 40, 40, '#24222c', 8); oval(g, x, 44, 16, 16, '#dfe4ea', 5); } g.restore();
    text(g, 'R$ 500.000', 800, 440, 66, '#2a7a4a');
    const done = p > 0.5; box(g, 620, 525, 360, 100, done ? '#2fae6a' : '#3a6ae0', 50, 9); text(g, done ? 'COMPRADO ✓' : 'COMPRAR', 800, 578, 46, '#fff', 7);
    if (p > 0.25 && p < 0.62) { g.save(); g.translate(920, 620); g.rotate(-0.5); box(g, -30, -30, 60, 190, '#c98e68', 30, 8); g.restore(); } },
  apelido: (g, t, p, lf, fx) => memory(g, t, p, '#ffd8a0', '#d89a7a', () => {
    person(g, 640, 720, 1.5, 'cidaj', {smile: true, closed: true, arms: [[-75, -110], [120, -150]]}); person(g, 900, 720, 1.05, 'dk', {smile: true, arms: [[-60, -120], [60, -200]]}); coin(g, 975, 475, 52);
    const a = 1 - cl((p - 0.3) * 4); g.globalAlpha = a; title(g, '“MOEDINHA”', 215, 92, '#ffd84a', 800); g.globalAlpha = 1; }, 'O APELIDO', true),
  bicicleta: (g, t, p, lf) => memory(g, t, p, '#9ad0ff', '#d8f0c8', () => {
    g.fillStyle = '#7ab85a'; g.fillRect(356, 560, 888, 140); g.fillStyle = '#d8c8a8'; g.fillRect(356, 590, 888, 60);
    const x = 720 + p * 120;
    for (const wx of [x - 95, x + 95]) { g.beginPath(); g.arc(wx, 570, 62, 0, 7); g.lineWidth = 20; g.strokeStyle = INK; g.stroke(); g.lineWidth = 7; g.strokeStyle = '#c8ccd8'; g.stroke(); const a = lf / 6; line(g, [[wx, 570], [wx + Math.cos(a) * 55, 570 + Math.sin(a) * 55]], '#c8ccd8', 5); }
    person(g, x - 10, 560, 0.85, 'dk', {mouth: true, legs: false, arms: [[60, -120], [90, -110]]});
    for (const [a, b] of [[[x - 95, 570], [x - 20, 480]], [[x - 20, 480], [x + 70, 480]], [[x + 70, 480], [x + 95, 570]], [[x - 20, 480], [x + 5, 570]], [[x - 95, 570], [x + 5, 570]], [[x + 5, 570], [x + 70, 480]], [[x + 70, 480], [x + 60, 440]]]) { line(g, [a, b], INK, 22); line(g, [a, b], '#2a62c8', 13); }
    person(g, 500 + p * 120, 672, 0.98, 'cidaj', {mouth: true, arms: [[-80, -150], [120, -140]]}); oval(g, 405 + p * 40, 665, 34, 12, '#3a8ad8', 6, 0.3); }, 'A BICICLETA', true),
  conheceram: (g, t, p) => memory(g, t, p, '#f2c890', '#d89a6a', () => {
    box(g, 356, 520, 888, 180, '#a8603a', 0, 8); box(g, 356, 505, 888, 34, '#f4e4c0', 0, 7); for (let i = 0; i < 8; i++) oval(g, 420 + i * 108, 240, 46, 26, '#d89a4a', 7);
    line(g, [[356, 272], [1244, 272]], INK, 12); person(g, 620, 660, 1.35, 'dv', {smile: true, arms: [[-60, -100], [130, -135]]}); person(g, 990, 660, 1.35, 'lv', {smile: true, arms: [[-130, -135], [60, -100]]}); coin(g, 806, 470, 34, false);
    const y = 340 + Math.sin(t / 11) * 8; g.beginPath(); g.moveTo(806, y + 34); g.bezierCurveTo(730, y - 20, 770, y - 80, 806, y - 34); g.bezierCurveTo(842, y - 80, 882, y - 20, 806, y + 34); ink(g, '#ff5a7a', 8); }, 'O DIA EM QUE...', true),
  promessa: (g, t, p) => memory(g, t, p, '#4a4a9a', '#d87a7a', () => {
    const r = rnd(3); for (let i = 0; i < 40; i++) oval(g, 370 + r() * 860, 110 + r() * 260, 3, 3, '#fff', 0); oval(g, 1120, 220, 55, 55, '#fff2c0', 0);
    person(g, 640, 700, 1.4, 'dv', {smile: true, closed: true, arms: [[-60, -100], [116, -150]]}); person(g, 970, 700, 1.4, 'lv', {smile: true, closed: true, arms: [[-116, -150], [60, -100]]});
    glow(g, 805, 490, 90, 'rgba(255,240,170,1)', 0.7 + 0.3 * Math.sin(t / 7)); }, 'A PROMESSA', true),
  formatura: (g, t, p) => memory(g, t, p, '#b8d8ff', '#e8c8a8', () => {
    person(g, 660, 690, 1.4, 'cida', {smile: true, closed: true, arms: [[-70, -110], [130, -160]]}); person(g, 950, 690, 1.45, 'dv', {smile: true, grad: true, arms: [[-100, -150], [90, -190]]}); g.save(); g.translate(1060, 415); g.rotate(-0.5); box(g, -55, -17, 110, 34, '#fbf6ea', 12, 6); box(g, -8, -19, 16, 38, '#d8342a', 3, 4); g.restore(); }, 'A FORMATURA', true),
  onibus: (g, t, p, lf) => memory(g, t, p, '#8ac8f8', '#f2d8a0', () => {
    g.fillStyle = '#b8946a'; g.fillRect(356, 520, 888, 180); g.fillStyle = '#5a5866'; g.fillRect(356, 545, 888, 90);
    box(g, 400, 270, 420, 250, '#f2b234', 40, 10); for (let i = 0; i < 4; i++) box(g, 430 + i * 95, 300, 75, 80, '#bfe4ff', 10, 7); box(g, 400, 420, 420, 30, '#d8503a', 0, 6); oval(g, 480, 525, 48, 48, '#24222c', 9); oval(g, 740, 520, 48, 48, '#24222c', 9);
    for (let i = 0; i < 4; i++) { const k = ((lf / 40 + i / 4) % 1); g.globalAlpha = 1 - k; oval(g, 390 - k * 20, 300 - k * 150, 30 + k * 45, 28 + k * 40, '#dfe0e8', 5); g.globalAlpha = 1; }
    person(g, 940, 690, 1.1, 'dv', {smile: true, arms: [[-50, -90], [60, -165]]}); person(g, 1110, 690, 1.1, 'lv', {smile: true, arms: [[-60, -165], [50, -90]]});
    for (const x of [1006, 1044]) poly(g, [[x - 30, 512], [x + 30, 512], [x, 470]], '#e8b05a', 6); }, 'A PRIMEIRA VIAGEM', true),
  cancao: (g, t, p, lf) => memory(g, t, p, '#3a3a7a', '#a86a8a', () => {
    oval(g, 1120, 210, 55, 55, '#fff2c0', 0); person(g, 760, 700, 1.6, 'cidaj', {closed: true, mouth: true, arms: [[-20, -110], [40, -125]]}); baby(g, 760, 520, 1.25);
    for (let i = 0; i < 6; i++) { const k = (lf / 70 + i / 6) % 1, x = 900 + i * 40 + Math.sin(k * 6 + i) * 30, y = 470 - k * 280; g.globalAlpha = 1 - k; oval(g, x, y, 17, 13, '#ffd84a', 5, -0.4); line(g, [[x + 15, y - 2], [x + 15, y - 60], [x + 36, y - 44]], '#ffd84a', 8); g.globalAlpha = 1; } }, 'A CANÇÃO DE NINAR', true),
  retrato: (g, t, p) => { wood(g); g.save(); g.translate(800, 385); g.rotate(-0.03); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 30; box(g, -300, -340, 600, 680, '#c8a24a', 24, 12); g.shadowColor = 'transparent'; box(g, -250, -290, 500, 580, vgrad(g, H, [[0, '#a8d0ff'], [1, '#ffe0b0']]), 8, 8);
    g.save(); g.beginPath(); g.rect(-250, -290, 500, 580); g.clip(); person(g, 0, 420, 2.05, 'dk', {smile: true, arms: [[-60, -100], [60, -100]]}); g.restore(); box(g, -130, 228, 260, 58, '#fbf6ea', 12, 6); text(g, '5 ANOS', 0, 258, 38, '#3a2a5a'); g.restore(); },
  vozjovem: (g, t, p, lf) => { back(g, '#3a2a5a', '#100a22'); rays(g, 800, 380, t, 'rgba(255,220,150,.06)');
    coin(g, 800, 385, 150); for (let i = 0; i < 5; i++) { const r = 190 + ((lf * 4 + i * 110) % 550); g.beginPath(); g.arc(800, 385, r, 0, 7); g.lineWidth = 10; g.strokeStyle = `rgba(255,220,130,${Math.max(0, 0.8 - (r - 190) / 600)})`; g.stroke(); }
    for (let i = 0; i < 46; i++) { const x = 180 + i * 28, h = 12 + Math.abs(Math.sin(i * 1.7 + lf / 3)) * 90 * (1 - Math.abs(i - 23) / 30); if (Math.abs(x - 800) > 190) box(g, x, 385 - h / 2, 14, h, '#ffd84a', 7, 3); } },
  pai: (g, t, p, lf) => memory(g, t, p, '#f2c078', '#a86a5a', () => {
    person(g, 680, 700, 1.4, 'cidaj', {smile: true, arms: [[-30, -105], [40, -120]]}); baby(g, 680, 545, 1.05);
    const a = 1 - cl((p - 0.3) * 1.5); person(g, 950, 700, 1.5, 'pai', {smile: true, ghost: Math.max(0.08, a), arms: [[-140, -150], [70, -100]]}); }, 'O PAI DE DAVI', true),
  fura: (g, t, p, lf) => { wood(g); coin(g, 800, 480, 210, p > 0.55); const y = 140 + 160 * cl(p * 1.8) - 120 * cl((p - 0.7) * 3); box(g, 778, y - 190, 44, 190, '#c8ccd8', 10, 8); poly(g, [[778, y], [822, y], [800, y + 44]], '#8a94a0', 8); box(g, 750, y - 300, 100, 120, '#8a4a2a', 20, 9);
    if (p > 0.35 && p < 0.75) for (let i = 0; i < 10; i++) { const a = i * 0.63 + lf / 3; line(g, [[800 + Math.cos(a) * 30, 380 + Math.sin(a) * 20], [800 + Math.cos(a) * (70 + (i % 3) * 30), 380 + Math.sin(a) * (50 + (i % 3) * 20)]], '#ffe090', 7); }
    title(g, 'PARA NÃO ESQUECER', 100, 58, '#fff', 880); },
  dentro: (g, t, p, lf) => { back(g, '#1a2a5a', '#0a0c24'); rays(g, 800, 380, t); polaroid(g, 800, 390, 600, 'filling', p, t, -0.03, '');
    const k = cl(p * 1.4); g.globalAlpha = k; for (const [s, x, y, c] of [['MOEDINHA', 300, 300, '#ffd84a'], ['BICICLETA', 1300, 240, '#7ae0ff'], ['PROMESSA', 310, 560, '#ff8ab0'], ['ÔNIBUS', 1290, 520, '#9aff9a']] as [string, number, number, string][]) title(g, s, y + Math.sin(t / 14 + x) * 10, 52, c, x); g.globalAlpha = 1; },
  bala: (g, t, p, lf, fx) => { back(g, '#1a7a6a', '#0a3038'); rays(g, 800, 380, t);
    const s = (0.8 + 0.2 * cl(p * 2)) * (1 + 0.02 * Math.sin(t / 7)); g.save(); g.translate(800, 360); g.rotate(-0.12); g.scale(s, s);
    poly(g, [[-190, 0], [-350, -110], [-310, 0], [-350, 110]], '#e8fff4', 10); poly(g, [[190, 0], [350, -110], [310, 0], [350, 110]], '#e8fff4', 10); oval(g, 0, 0, 220, 150, '#3fd89a', 12); g.save(); g.beginPath(); g.ellipse(0, 0, 214, 144, 0, 0, 7); g.clip(); for (let x = -300; x < 300; x += 90) { line(g, [[x, -180], [x + 130, 180]], '#f4fff8', 30); } g.restore(); oval(g, 0, 0, 220, 150, 'rgba(0,0,0,0)', 12); oval(g, -80, -70, 54, 26, 'rgba(255,255,255,.75)', 0, -0.4); g.restore();
    title(g, 'MENTA', 100, 74, '#fff', 880); box(g, 610, 575, 380, 130, '#fbf6ea', 30, 10); text(g, 'R$ 1', 800, 645, 92, '#2a6a3a'); },
  explode: (g, t, p, lf) => { back(g, '#ffb03a', '#e0407a'); rays(g, 800, 385, t * 3, 'rgba(255,255,255,.22)');
    const R = cl(p * 3.2), items: [string, string, number, number][] = [['APELIDO', '#6a3ad8', 300, 310], ['BICICLETA', '#2a72d8', 300, 520], ['FORMATURA', '#2a9a6a', 340, 690], ['CANÇÃO', '#d8303a', 1300, 200], ['VIAGEM', '#c86a1a', 1310, 420], ['PROMESSA', '#c82a8a', 1270, 640]];
    polaroid(g, 800, 390, 520 + 80 * R, 'color', 1, t, Math.sin(t / 20) * 0.02, '');
    items.forEach(([s, c, x, y], i) => { const k = cl(p * 6.5 - i * 0.75); if (k <= 0) return; const px = 800 + (x - 800) * k, py = 390 + (y - 390) * k; box(g, px - 165, py - 46, 330, 92, c, 30, 9); text(g, s, px, py + 3, 44, '#fff', 8); });
    const r = rnd(12); for (let i = 0; i < 90; i++) { const a = r() * 6.283, d = (200 + r() * 800) * cl(p * 1.8), x = 800 + Math.cos(a) * d, y = 390 + Math.sin(a) * d * 0.7 + p * 60; box(g, x, y, 16, 10, ['#fff', '#ffd23a', '#5ad8ff', '#8aff9a'][i % 4], 3, 3); } },
  escolha: (g, t, p, lf) => { back(g, '#2a1a5a', '#0c0824'); rays(g, 800, 380, t); rain(g, t, 16, 17);
    title(g, 'E VOCÊ?', 100, 90, '#fff', 880);
    const card = (x: number, col: string, a: string, b: string, k: number) => { g.save(); g.translate(x, 400); g.scale(1 + k, 1 + k); box(g, -320, -220, 640, 450, col, 46, 13); title(g, a, -120, 70, '#fff', 0); text(g, b, 0, 165, 42, '#fff', 8); g.restore(); };
    const w = Math.sin(lf / 9) * 0.02; card(440, '#2fae6a', 'GASTAR TUDO', 'e perder as lembranças', Math.max(0, w)); card(1160, '#c8543a', 'GUARDAR R$ 1', 'e perder a casa', Math.max(0, -w));
    coin(g, 1160, 415, 88, false); note(g, 380, 420, 1.4, -0.2); note(g, 500, 450, 1.4, 0.15); note(g, 440, 400, 1.4, 0.05); title(g, 'COMENTA', 685, 54, '#ffd84a', 800); },
  inscreva: (g, t, p, lf) => { back(g, '#3a1a5a', '#0e0824'); rays(g, 800, 380, t); rain(g, t, 22, 23);
    const s = 1 + 0.035 * Math.sin(lf / 7); g.save(); g.translate(800, 385); g.scale(s, s); box(g, -420, -105, 840, 210, '#e0302a', 60, 14); title(g, 'INSCREVA-SE', 5, 88, '#fff', 0); g.restore();
    title(g, 'QUAL LEMBRANÇA', 100, 64, '#fff', 880); title(g, 'VOCÊ JAMAIS VENDERIA?', 185, 58, '#ffd84a', 880);
    g.save(); g.translate(800, 590); g.rotate(Math.sin(lf / 4) * 0.18); g.beginPath(); g.moveTo(-56, 36); g.quadraticCurveTo(-36, 24, -36, -16); g.bezierCurveTo(-36, -76, 36, -76, 36, -16); g.quadraticCurveTo(36, 24, 56, 36); g.closePath(); ink(g, '#ffd23a', 9); oval(g, 0, 53, 15, 13, '#ffd23a', 7); g.restore(); },
};
export const INSERT_NAMES = Object.keys(INS);

let canvas: HTMLCanvasElement | null = null, tex: THREE.CanvasTexture | null = null, last = '';
export function insertTex(fx: any, f: number, lf: number): THREE.CanvasTexture {
  if (!canvas) { canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H; tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; }
  const start = f - lf, prog = Math.max(0, Math.min(1, lf / Math.max(20, (fx.upto ?? start + 75) - start))), key = `${fx.ins}:${f}`;
  if (key !== last) { last = key; const g = canvas.getContext('2d')!; g.save(); g.clearRect(0, 0, W, H); g.lineJoin = g.lineCap = 'round'; INS[fx.ins](g, f, prog, lf, fx); g.restore(); tex!.needsUpdate = true; }
  return tex!;
}
