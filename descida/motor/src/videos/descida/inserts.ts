// Insert illustrations (full-frame drawings: memories, photos, the phone, the choice at the end). One canvas per frame state,
// 1600x900. Safe area: content stays inside y 60..700 (captions live below) and out of the top-left depth label.
import * as THREE from 'three';
import {INK, rnd, ink, oval, box, poly, line, text, glow, vgrad, drawMemory, type G} from './art';

const W = 1600, H = 900;
type Who = 'davi' | 'davik' | 'lia' | 'liak' | 'mae' | 'pai' | 'moca' | 'aluno';
/** the same cut-out cast, drawn flat: white ball head, hair, little body, stick limbs. (x, y) = feet, s = height scale */
function person(g: G, x: number, y: number, s: number, who: Who, o: {arms?: number[][]; smile?: boolean; closed?: boolean; mouth?: boolean; wet?: boolean} = {}) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const girl = who === 'lia' || who === 'liak' || who === 'mae' || who === 'moca';
  const dress = {lia: '#8a4fc8', liak: '#8a4fc8', mae: '#e89048', moca: '#c8506a', pai: '#3f7a5a', aluno: '#4f7fb0', davi: '#f2c9a4', davik: '#f2c9a4'}[who];
  const hair = {lia: '#2a1030', liak: '#2a1030', mae: '#6a3a22', moca: '#4a2a16', pai: '#2a1a12', aluno: '#6a3a1e', davi: '#3a2214', davik: '#3a2214'}[who];
  if (who === 'lia' || who === 'liak') {   // long loose hair, one smooth shape behind head and shoulders
    g.beginPath(); g.moveTo(0, -342); g.bezierCurveTo(70, -342, 98, -290, 94, -240); g.bezierCurveTo(90, -190, 120, -160, 106, -104); g.quadraticCurveTo(76, -118, 56, -96); g.quadraticCurveTo(30, -116, 0, -104);
    g.quadraticCurveTo(-30, -116, -56, -96); g.quadraticCurveTo(-76, -118, -106, -104); g.bezierCurveTo(-120, -160, -90, -190, -94, -240); g.bezierCurveTo(-98, -290, -70, -342, 0, -342); g.closePath(); ink(g, hair, 7); }
  for (const sx of [-22, 22]) { line(g, [[sx, -80], [sx * 1.25, -6]], INK, 17); line(g, [[sx, -80], [sx * 1.25, -6]], '#3a2a2c', 9); oval(g, sx * 1.35, -4, 18, 9, who.startsWith('davi') ? '#c8905c' : '#4a2a22', 5); }
  const arms = o.arms ?? [[-70, -95], [70, -95]];
  arms.forEach(([hx, hy], i) => { const sx = i ? 34 : -34; g.beginPath(); g.moveTo(sx, -165); g.quadraticCurveTo((sx + hx) / 2 + (i ? 22 : -22), (hy - 165) / 2 + 10, hx, hy); g.strokeStyle = INK; g.lineWidth = 18; g.stroke(); g.strokeStyle = '#3a2a2c'; g.lineWidth = 10; g.stroke(); });
  if (girl) poly(g, [[-34, -190], [34, -190], [68, -62], [-68, -62]], dress, 7); else box(g, -42, -190, 84, 126, dress, 26, 7);
  if (who.startsWith('davi')) { box(g, -44, -105, 88, 52, '#f2631f', 10, 7); line(g, [[-40, -92], [40, -92]], '#fff6ea', 7); }
  for (const [hx, hy] of arms) oval(g, hx, hy, 14, 14, '#fdf9f6', 5);
  if (who === 'mae' || who === 'moca') oval(g, 0, -262, 88, 88, hair, 6);
  oval(g, 0, -255, 74, 72, '#fdf9f6', 7);
  g.beginPath(); g.moveTo(-76, -262); g.bezierCurveTo(-76, -360, 76, -360, 76, -262); g.quadraticCurveTo(40, -300, 4, -296); g.quadraticCurveTo(-36, -282, -76, -262); ink(g, hair, 7);
  if (who === 'lia' || who === 'liak') oval(g, 50, -306, 17, 8, '#ff7aa8', 4, 0.55);
  if (o.wet) for (const [dx, dy] of [[-82, -230], [82, -216], [-60, -200]]) { g.beginPath(); g.moveTo(dx, dy - 16); g.quadraticCurveTo(dx + 11, dy + 6, dx, dy + 8); g.quadraticCurveTo(dx - 11, dy + 6, dx, dy - 16); ink(g, '#7fc4ff', 4); }
  for (const sx of [-26, 26]) { if (o.closed) { g.beginPath(); g.arc(sx, -248, 10, Math.PI, 0); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); } else oval(g, sx, -250, 7, 10, INK, 0); }
  if (o.mouth) oval(g, 0, -218, 12, 14, '#8a2a3a', 5); else { g.beginPath(); if (o.smile) g.arc(0, -232, 20, 0.35, Math.PI - 0.35); else g.arc(0, -204, 16, Math.PI * 1.25, Math.PI * 1.75); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); }
  g.restore();
}
const water = (g: G, top: string, bot: string) => { g.fillStyle = vgrad(g, H, [[0, top], [1, bot]]); g.fillRect(0, 0, W, H); };
const bubbles = (g: G, t: number, n = 26, seed = 4) => { const r = rnd(seed); for (let i = 0; i < n; i++) { const x = r() * W, y = ((r() * H - t * (1 + r() * 2)) % H + H) % H, s = 4 + r() * 14; g.beginPath(); g.arc(x, y, s, 0, 7); g.strokeStyle = 'rgba(220,250,255,.6)'; g.lineWidth = 3; g.stroke(); } };
const paper = (g: G, col = '#1a2a4a', col2 = '#0c1428') => { const q = g.createRadialGradient(800, 380, 100, 800, 450, 1000); q.addColorStop(0, col); q.addColorStop(1, col2); g.fillStyle = q; g.fillRect(0, 0, W, H); };
const title = (g: G, s: string, y: number, size = 66, col = '#fff', x = 800) => text(g, s, x, y, size, col, size * 0.17);
const pearl = (g: G, x: number, y: number, r: number, k?: Parameters<typeof drawMemory>[1]) => { glow(g, x, y, r * 1.6, 'rgba(190,250,255,.8)', 0.7); oval(g, x, y, r, r, 'rgba(240,255,255,.95)', 6); if (k) drawMemory(g, k, x, y + r * 0.03, r * 1.15); oval(g, x - r * 0.42, y - r * 0.48, r * 0.22, r * 0.14, '#fff', 0, -0.7); };
const porch = (g: G) => { g.fillStyle = vgrad(g, H, [[0, '#17204a'], [1, '#3a3a6a']]); g.fillRect(0, 0, W, H); const r = rnd(3); for (let i = 0; i < 60; i++) oval(g, r() * W, r() * 300, 2.5, 2.5, '#fff', 0);
  box(g, 360, 230, 880, 500, '#d8a878', 6, 10); poly(g, [[300, 245], [800, 60], [1300, 245]], '#8a3a3a', 10); box(g, 300, 700, 1000, 50, '#6a4a3a', 6, 9); };

type Draw = (g: G, t: number, p: number, lf: number) => void;
const INS: Record<string, Draw> = {
  senha: (g, t, p) => { water(g, '#2a7aa8', '#0a2a50'); bubbles(g, t);
    box(g, 615, 95, 370, 610, '#241c38', 54, 10); box(g, 640, 140, 320, 520, vgrad(g, H, [[0, '#6a8ae0'], [1, '#3a3a80']]), 24, 6);
    text(g, '3:47', 800, 215, 82, '#fff', 8); text(g, 'SENHA', 800, 295, 34, '#dfe8ff');
    for (let i = 0; i < 4; i++) oval(g, 725 + i * 50, 350, 16, 16, i < 2 && p < 0.5 ? '#fff' : 'rgba(255,255,255,.12)', 5);
    for (let i = 0; i < 9; i++) { const x = 710 + (i % 3) * 90, y = 430 + Math.floor(i / 3) * 82; oval(g, x, y, 32, 32, 'rgba(255,255,255,.18)', 4); text(g, p > 0.55 ? '?' : String(i + 1), x, y + 3, 34, '#fff'); }
    for (const [x, y, s] of [[470, 260, 110], [1130, 400, 90], [500, 540, 70]]) text(g, '?', x, y + Math.sin(t / 12 + x) * 12, s, '#ffd23a', s * 0.16);
    if (p > 0.4) { const k = Math.min(1, (p - 0.4) / 0.6); pearl(g, 800 + k * 420, 350 - k * 210, 56, 'senha'); } },
  pudim: (g, t, p) => { paper(g, '#5a4a7a', '#181430'); bubbles(g, t, 18);
    oval(g, 800, 590, 420, 90, '#a8703a', 10); oval(g, 800, 560, 250, 52, '#f4f0e8', 8);
    g.globalAlpha = 1 - 0.65 * Math.max(0, p - 0.35) / 0.65; drawMemory(g, 'pudim', 800, 430, 380); g.globalAlpha = 1;
    person(g, 360, 690, 1.25, 'mae', {smile: true, closed: true, arms: [[-75, -110], [120, -150]]});
    title(g, p < 0.4 ? 'DOCE...' : 'POR QUÊ?', 150, 74, '#fff', 880);
    if (p > 0.4) pearl(g, 800 + (p - 0.4) * 750, 420 - (p - 0.4) * 320, 70, 'pudim'); },
  colar: (g, t, p, lf) => { water(g, '#1f5a90', '#0a1c40'); bubbles(g, t, 30, 9);
    const pt = (u: number): [number, number] => [200 + 1200 * u, 190 + 4 * 260 * u * (1 - u)];
    g.beginPath(); g.moveTo(200, 190); g.quadraticCurveTo(800, 710, 1400, 190); g.strokeStyle = '#b8a8e0'; g.lineWidth = 9; g.stroke();
    const mem = ['nome', 'senha', 'pudim', 'mae', 'cachorro', 'casa', 'mao'] as const;
    for (let i = 0; i < 7; i++) { const [x, y] = pt(0.08 + i * 0.14), lit = i === Math.min(6, Math.floor(p * 7)); pearl(g, x, y + Math.sin(lf / 14 + i) * 4, lit ? 98 : 76, mem[i]); }
    person(g, 1420, 760, 0.8, 'lia', {smile: false}); },
  mae_perola: (g, t, p, lf) => { water(g, '#1f5a90', '#0a1c40'); bubbles(g, t, 30, 9); pearl(g, 800, 380, 280, 'mae');
    for (const [x, y] of [[420, 240], [1190, 200], [1240, 520], [380, 540]]) text(g, '♪', x + Math.sin(lf / 10 + y) * 14, y, 100, '#ffd23a', 14);
    if (p > 0.6) { line(g, [[700, 170], [760, 250], [720, 300]], '#4a6a8a', 10); } },
  foto: (g, t, p) => { paper(g, '#2a4a50', '#0e2028'); bubbles(g, t, 14);
    g.save(); g.translate(800, 380); g.rotate(-0.045); box(g, -430, -300, 860, 600, '#fbf6ea', 10, 9);
    g.fillStyle = vgrad(g, H, [[0, '#8fd0f0'], [1, '#dff4ff']]); g.fillRect(-395, -265, 790, 470);
    g.fillStyle = '#3a8ac0'; g.fillRect(-395, 20, 790, 90); g.fillStyle = '#f0d28a'; g.fillRect(-395, 110, 790, 95); oval(g, 230, -160, 58, 58, '#ffd23a', 0);
    g.restore();
    person(g, 760, 575, 1.15, 'moca', {smile: true, arms: [[-80, -110], [95, -250]]});
    title(g, p < 0.5 ? 'QUEM É ELA?' : 'É A SENHORA', 652, 50, '#fff'); },
  sonho: (g, t, p, lf) => { water(g, '#123a6a', '#02060e'); bubbles(g, t, 30, 6);
    for (let i = 0; i < 5; i++) { g.save(); g.globalAlpha = 0.1; poly(g, [[300 + i * 260, 0], [380 + i * 260, 0], [200 + i * 260, 900], [60 + i * 260, 900]], '#bfe8ff', 0); g.restore(); }
    const hand = (x: number, y: number, rot: number, col: string) => { g.save(); g.translate(x, y); g.rotate(rot); line(g, [[0, 420], [0, 60]], INK, 92); line(g, [[0, 420], [0, 60]], col, 74); box(g, -72, -40, 144, 130, col, 50, 8); for (let i = 0; i < 4; i++) box(g, -72 + i * 37, -150 + Math.abs(i - 1.5) * 16, 34, 150, col, 17, 7); g.save(); g.translate(78, 30); g.rotate(0.85); box(g, -18, -76, 38, 112, col, 19, 7); g.restore(); g.restore(); };
    hand(660 + p * 70, 560 - p * 60, 0.75, '#f2c9a4'); hand(1010 - p * 70, 250 + p * 60 + Math.sin(lf / 20) * 8, Math.PI + 0.75, '#fdf3ec'); },
  afogando: (g, t, p, lf) => { water(g, '#3a90c0', '#06162c'); bubbles(g, t, 40, 12);
    g.globalAlpha = 0.5; for (let i = 0; i < 5; i++) poly(g, [[260 + i * 250, 0], [330 + i * 250, 0], [180 + i * 250, 760], [80 + i * 250, 760]], 'rgba(200,240,255,.25)', 0); g.globalAlpha = 1;
    const dy = Math.sin(lf / 22) * 10;
    person(g, 640, 640 + dy, 1.35, 'davik', {mouth: true, arms: [[-115, -260], [118, -175]]});
    person(g, 990, 610 - dy, 1.35, 'liak', {smile: false, arms: [[-141, -153], [105, -130]]});
    glow(g, 800, 405, 90, 'rgba(255,235,170,1)', 0.8); oval(g, 800, 420, 30, 26, '#fdf3ec', 6);
    text(g, '8 ANOS', 640, 690, 46, '#fff', 10); },
  oferta: (g, t, p, lf) => { water(g, '#1a5080', '#030a18'); bubbles(g, t, 24, 13);
    // the sea, listening
    g.beginPath(); g.moveTo(1600, 60); g.bezierCurveTo(1150, 120, 1000, 260, 1180, 420); g.bezierCurveTo(1330, 540, 1120, 640, 900, 700); g.lineTo(1600, 760); g.closePath(); ink(g, '#241a5a', 9);
    oval(g, 1340, 290, 70, 40, '#ffd86a', 8); oval(g, 1330, 290, 18, 36, INK, 0);
    person(g, 330, 690, 1.3, 'liak', {mouth: true, arms: [[-70, -100], [150, -215]]});
    const items: [Parameters<typeof drawMemory>[1], string][] = [['casa', 'A CASA'], ['mae', 'A MÃE'], ['nome', 'O NOME'], ['mao', 'A VIDA']];
    items.forEach(([k, s], i) => { const a = Math.max(0, Math.min(1, p * 4.6 - i)); if (a <= 0) return; const x = 560 + i * 170, y = 250 + (i % 2) * 150 + Math.sin(lf / 13 + i) * 7; g.globalAlpha = a; pearl(g, x, y, 72 * (0.6 + 0.4 * a), k); text(g, s, x, y + 106, 34, '#fff', 8); g.globalAlpha = 1; }); },
  bicicleta: (g, t, p, lf) => { g.fillStyle = vgrad(g, H, [[0, '#ffb070'], [0.7, '#ffe0a8']]); g.fillRect(0, 0, W, H); oval(g, 1240, 230, 90, 90, '#fff3b0', 0); box(g, -20, 610, 1640, 320, '#8aa858', 0, 9); box(g, -20, 640, 1640, 90, '#b8a890', 0, 6);
    const bx = 620 + p * 420;
    for (const cx of [-130, 130]) { g.beginPath(); g.arc(bx + cx, 570, 95, 0, 7); g.lineWidth = 18; g.strokeStyle = INK; g.stroke(); for (let i = 0; i < 6; i++) { const a = i * 1.047 + lf / 6; line(g, [[bx + cx, 570], [bx + cx + Math.cos(a) * 85, 570 + Math.sin(a) * 85]], INK, 4); } }
    person(g, bx - 10, 590, 0.95, 'davik', {smile: true, arms: [[100, -130], [125, -140]]});
    line(g, [[bx - 130, 570], [bx - 40, 470], [bx + 100, 470], [bx + 20, 570], [bx - 130, 570]], '#d8342a', 20); line(g, [[bx + 100, 470], [bx + 130, 570]], '#d8342a', 20); line(g, [[bx + 100, 470], [bx + 88, 420], [bx + 140, 415]], INK, 14); line(g, [[bx - 70, 445], [bx - 10, 445]], INK, 18);
    person(g, 330, 690, 1.15, 'pai', {smile: true, arms: [[-90, -110], [150, -200]]});
    if (p > 0.6) title(g, 'SOZINHO!', 150, 76, '#fff', 900); },
  dias: (g, t, p, lf) => { water(g, '#2a6a90', '#0c2038'); bubbles(g, t, 20);
    title(g, 'A MARÉ DEU 7 DIAS', 160, 66, '#fff', 860);
    for (let i = 0; i < 7; i++) { const x = 160 + i * 190, y = 300; box(g, x, y, 160, 220, i === 6 ? '#ffd23a' : '#fbf6ea', 16, 8); box(g, x, y, 160, 55, '#c0503a', 16, 7); text(g, String(i + 1), x + 80, y + 140, 92, INK);
      if (i < 6 && p * 7 > i) { line(g, [[x + 30, y + 90], [x + 130, y + 195]], '#c0503a', 16); line(g, [[x + 130, y + 90], [x + 30, y + 195]], '#c0503a', 16); } }
    title(g, 'HOJE', 590 + Math.sin(lf / 9) * 6, 56, '#ffd23a', 1380); },
  dez: (g, t, p) => { water(g, '#1a4a70', '#06121f'); bubbles(g, t, 20);
    title(g, '10 ANOS', 190, 130, '#ffd23a', 860);
    for (let i = 0; i < 10; i++) { if (p * 11 < i) continue; const gr = Math.floor(i / 5), k = i % 5, x = 500 + gr * 420 + k * 55; if (k < 4) line(g, [[x, 320], [x - 12, 520]], '#e8f6ff', 22); else line(g, [[500 + gr * 420 - 45, 480], [500 + gr * 420 + 200, 360]], '#e8f6ff', 22); }
    person(g, 220, 690, 1.05, 'lia', {}); },
  turma: (g, t, p) => { g.fillStyle = '#d8e4d0'; g.fillRect(0, 0, W, H); box(g, 420, 90, 760, 300, '#2f5a48', 14, 16); text(g, '2º B', 800, 165, 60, '#f4f0e0'); line(g, [[520, 260], [1080, 260]], '#f4f0e0', 6); line(g, [[560, 320], [960, 320]], '#f4f0e0', 6); box(g, -20, 640, 1640, 300, '#a87a52', 0, 9);
    const desk = (x: number) => { box(g, x - 130, 545, 260, 34, '#c8945a', 10, 8); for (const sx of [-105, 105]) line(g, [[x + sx, 575], [x + sx, 690]], '#5a3a24', 20); };
    person(g, 430, 660, 1.05, 'davi', {arms: [[-70, -130], [80, -130]]}); person(g, 1120, 660, 1.05, 'lia', {wet: true, arms: [[-50, -130], [50, -130]]}); desk(430); desk(1120);
    box(g, 370, 505, 120, 42, '#6a3a9a', 6, 6);
    if (p > 0.3) { title(g, 'SEM CELULAR', 480, 40, '#fff', 800); } if (p > 0.55) title(g, 'SEM CADERNO', 550, 40, '#fff', 800); if (p > 0.75) title(g, 'CABELO MOLHADO', 170, 32, '#7fd8ff', 1320); },
  cafe: (g, t, p, lf) => { g.fillStyle = vgrad(g, H, [[0, '#ffd8a0'], [1, '#e8a878']]); g.fillRect(0, 0, W, H); box(g, 980, 120, 420, 300, '#bfe4ff', 12, 12); line(g, [[1190, 120], [1190, 420]], INK, 10); oval(g, 1100, 210, 46, 46, '#fff3b0', 0); box(g, -20, 560, 1640, 380, '#8a5a3a', 0, 9); box(g, -20, 550, 1640, 40, '#d8b080', 6, 8);
    person(g, 620, 700, 1.5, 'mae', {mouth: lf % 16 < 9, closed: true, arms: [[-80, -110], [150, -180]]});
    box(g, 900, 430, 150, 130, '#c8ced8', 28, 9); line(g, [[1050, 460], [1110, 420]], INK, 24); box(g, 1150, 490, 100, 70, '#fbf7ee', 22, 8);
    for (let i = 0; i < 3; i++) { g.beginPath(); const x = 1175 + i * 28; g.moveTo(x, 480); g.bezierCurveTo(x - 30, 440, x + 30, 420, x + Math.sin(lf / 8 + i) * 16, 370); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 11; g.stroke(); }
    for (let i = 0; i < 5; i++) { const u = (lf / 60 + i / 5) % 1; text(g, i % 2 ? '♪' : '♫', 260 + i * 70 + Math.sin(u * 9) * 24, 420 - u * 300 + (i % 2) * 40, 70 + i * 6, '#c0503a', 10); } },
  varanda: (g, t, p, lf) => { porch(g); box(g, 520, 390, 190, 310, '#6a3a2a', 10, 9); box(g, 900, 350, 240, 190, '#ffe29a', 10, 10); line(g, [[1020, 350], [1020, 540]], INK, 9);
    glow(g, 760, 340, 300, 'rgba(255,230,150,.95)', 0.75 + 0.1 * Math.sin(lf / 14)); oval(g, 760, 340, 30, 36, '#fff3a8', 7); box(g, 745, 292, 30, 22, '#5a5a66', 4, 5);
    person(g, 400, 705, 1.05, 'mae', {arms: [[-70, -100], [110, -200]]}); title(g, 'A LUZ ACESA', 150, 52, '#ffe9a8', 800); },
  garagem: (g, t, p, lf) => { porch(g); box(g, 430, 300, 420, 400, '#6a5a50', 10, 10); for (let y = 340; y < 690; y += 50) line(g, [[440, y], [840, y]], '#4a3a32', 7);
    for (const cx of [820, 1060]) { g.beginPath(); g.arc(cx, 610, 85, 0, 7); g.lineWidth = 17; g.strokeStyle = INK; g.stroke(); oval(g, cx, 610, 10, 10, INK, 0); }
    line(g, [[820, 610], [900, 510], [1030, 510], [950, 610], [820, 610]], '#d8342a', 19); line(g, [[1030, 510], [1060, 610]], '#d8342a', 19); line(g, [[1030, 510], [1015, 460], [1070, 455]], INK, 13);
    person(g, 1240, 705, 1.15, 'pai', {arms: [[-180, -200], [70, -95]]}); title(g, 'A BICICLETA GUARDADA', 140, 48, '#ffe9a8', 800); },
  casa: (g, t, p, lf) => { porch(g); box(g, 690, 370, 220, 330, '#6a3a2a', 10, 10); oval(g, 880, 545, 14, 14, '#e8c060', 5); glow(g, 800, 310, 190, 'rgba(255,230,150,.9)', 0.8); oval(g, 800, 310, 24, 28, '#fff3a8', 6);
    person(g, 520, 705, 1.0, 'mae', {}); person(g, 1090, 705, 1.05, 'pai', {});
    // Paçoca waiting at the door
    g.save(); g.translate(800, 650); oval(g, 0, 20, 58, 48, '#e09a48', 8); drawMemory(g, 'cachorro', 0, -46, 160); oval(g, -30, 64, 22, 14, '#fff0d8', 6); oval(g, 30, 64, 22, 14, '#fff0d8', 6); g.restore();
    title(g, 'TE ESPERANDO', 140, 56, '#ffe9a8', 800); },
  porta: (g, t, p, lf) => { porch(g); box(g, 800, 330, 250, 370, '#6a3a2a', 10, 10); oval(g, 835, 525, 14, 14, '#e8c060', 5);
    const knock = lf % 24 < 12 ? 0 : 18; person(g, 600, 705, 1.2, 'lia', {smile: false, arms: [[-70, -100], [150 + knock, -215]]});
    for (let i = 0; i < 3; i++) line(g, [[840 + i * 5, 430 - i * 40], [895 + i * 10, 415 - i * 52]], '#fff3a8', 9);
    title(g, 'TOC TOC', 165, 78, '#fff', 1180); },
  nome: (g, t, p, lf) => { water(g, '#2a5a90', '#0c1838'); bubbles(g, t, 24, 5); glow(g, 800, 360, 500, 'rgba(255,225,150,.55)');
    box(g, 360, 240, 880, 260, '#fbf6ea', 34, 12); text(g, 'LÍVIA', 800, 380, 200 * (0.9 + 0.1 * Math.min(1, p * 2)), '#6a2a9a');
    for (const [x, y] of [[300, 180], [1300, 220], [1250, 590], [360, 600]]) { const s = 30 + Math.sin(lf / 8 + x) * 9; poly(g, [[x, y - s], [x + s * 0.28, y - s * 0.28], [x + s, y], [x + s * 0.28, y + s * 0.28], [x, y + s], [x - s * 0.28, y + s * 0.28], [x - s, y], [x - s * 0.28, y - s * 0.28]], '#ffd23a', 6); } },
  promessa: (g, t, p, lf) => { water(g, '#24588a', '#0a1430'); bubbles(g, t, 26, 15);
    const a = (i: number) => Math.max(0, Math.min(1, p * 3.3 - i));
    const items: [Parameters<typeof drawMemory>[1], string, number][] = [['cachorro', 'PAÇOCA', 330], ['mae', 'ELA CANTA', 800], ['mao', 'OBRIGADO', 1270]];
    items.forEach(([k, s, x], i) => { const al = a(i); if (al <= 0) return; g.globalAlpha = al; const y = 340 + Math.sin(lf / 16 + i * 2) * 10; pearl(g, x, y, 165, k); text(g, s, x, y + 245, 56, '#fff', 11); g.globalAlpha = 1; });
    title(g, 'LEMBRA POR MIM', 120, 58, '#ffd23a', 880); },
  cta: (g, t, p, lf) => { water(g, '#1a4a80', '#06101f'); bubbles(g, t, 34, 21);
    title(g, 'E VOCÊ?', 105, 88, '#fff', 880);
    const card = (x: number, col: string, col2: string, name: string, up: boolean, pulse: number) => { g.save(); g.translate(x, 410); g.scale(1 + pulse, 1 + pulse); box(g, -310, -225, 620, 470, vgrad(g, H, [[0, col], [1, col2]]), 44, 12);
      const d = up ? -1 : 1; poly(g, [[-40, -25 * d - 80], [40, -25 * d - 80], [40, -80 + 30 * d], [85, -80 + 30 * d], [0, -80 + 120 * d], [-85, -80 + 30 * d], [-40, -80 + 30 * d]], '#fff', 9);
      title(g, name, 120, 124, '#fff', 0); text(g, up ? 'com todas as lembranças' : 'no fundo, pra ela subir', 0, 205, 32, '#fff', 7); g.restore(); };
    const w = Math.sin(lf / 9) * 0.02; card(430, '#ffb23a', '#e0522a', 'SUBIA', true, Math.max(0, w)); card(1170, '#6a5ae0', '#2a1a6a', 'FICAVA', false, Math.max(0, -w));
    title(g, 'COMENTA', 712, 56, '#ffd23a', 800); },
  mao_aberta: (g, t, p, lf) => { g.fillStyle = vgrad(g, H, [[0, '#7a78c0'], [0.35, '#f8a878'], [0.5, '#ffd890']]); g.fillRect(0, 0, W, H); oval(g, 1240, 380, 100, 100, '#fff3b0', 0);
    g.fillStyle = '#3a8ac0'; g.fillRect(0, 430, W, 110); g.fillStyle = '#f0c888'; g.fillRect(0, 540, W, H - 540); for (let i = 0; i < 70; i++) { const r = rnd(i + 2); line(g, [[r() * W, 560 + r() * 320], [r() * W * 0.02 + r() * W, 560 + r() * 320]].map((q, k, a) => k ? [a[0][0] + 26, a[0][1]] : q), '#d8a868', 6); }
    const skin = '#f2c9a4', y = Math.sin(lf / 16) * 6, k = 1 + 0.03 * p;
    g.save(); g.translate(790, 440 + y); g.scale(k, k);
    line(g, [[-60, 620], [-10, 130]], INK, 150); line(g, [[-60, 620], [-10, 130]], skin, 130);
    for (const [a, len, x] of [[-0.42, 210, -95], [-0.13, 250, -35], [0.13, 240, 38], [0.4, 195, 98]]) { g.save(); g.translate(x, -10); g.rotate(a); box(g, -31, -len, 62, len + 40, skin, 31, 10); g.restore(); }
    g.save(); g.translate(-105, 70); g.rotate(-1.15); box(g, -36, -165, 72, 190, skin, 36, 10); g.restore();
    oval(g, 0, 60, 135, 130, skin, 10); oval(g, 4, 58, 116, 112, skin, 0);
    line(g, [[-80, 40], [-10, 70], [85, 30]], 'rgba(150,90,60,.6)', 8); line(g, [[-75, 90], [20, 125]], 'rgba(150,90,60,.6)', 8);
    g.restore(); },
  inscreva: (g, t, p, lf) => { water(g, '#2a6aa0', '#08162c'); bubbles(g, t, 34, 22);
    const s = 1 + 0.035 * Math.sin(lf / 7); g.save(); g.translate(800, 380); g.scale(s, s);
    box(g, -420, -105, 840, 210, '#e0302a', 60, 14); title(g, 'INSCREVA-SE', 5, 88, '#fff', 0); g.restore();
    title(g, 'O PRÓXIMO "E SE..."', 150, 70, '#ffd23a', 860);
    g.save(); g.translate(800, 590); g.rotate(Math.sin(lf / 4) * 0.18 * (p > 0.3 ? 1 : 0)); g.beginPath(); g.moveTo(-70, 45); g.quadraticCurveTo(-45, 30, -45, -20); g.bezierCurveTo(-45, -95, 45, -95, 45, -20); g.quadraticCurveTo(45, 30, 70, 45); g.closePath(); ink(g, '#ffd23a', 10); oval(g, 0, 66, 18, 16, '#ffd23a', 8); g.restore(); },
};
export const INSERT_NAMES = Object.keys(INS);

let canvas: HTMLCanvasElement | null = null, tex: THREE.CanvasTexture | null = null, last = '';
export function insertTex(fx: any, f: number, lf: number): THREE.CanvasTexture {
  if (!canvas) { canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H; tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; }
  const start = f - lf, prog = Math.max(0, Math.min(1, lf / Math.max(20, (fx.upto ?? start + 75) - start))), key = `${fx.ins}:${f}`;
  if (key !== last) { last = key; const g = canvas.getContext('2d')!; g.save(); g.clearRect(0, 0, W, H); g.lineJoin = g.lineCap = 'round'; INS[fx.ins](g, f, prog, lf); g.restore(); tex!.needsUpdate = true; }
  return tex!;
}
