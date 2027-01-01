// 08_tower sets: the shaft (grey levels, side walls, the cell bars and its two cots on level 21, the sealed hatch at the bottom)
// and the props that move with the tray (the tray, its food, the two cables, the note going up).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookToon, lookColor} from '../../engine/look/look';
import {charPts} from '../../engine/camera/camera';
import type {PersonP} from '../../engine/chars/rig';
import {H, NSTORY, SHAFT_X, SHAFT_Z0, SHAFT_Z1, TOP, TRAY_Z, TRAY_W, TRAY_D, CELL_H, trayH} from './places';

type V3 = [number, number, number];
const FONT = '"Archivo Black", Impact, sans-serif';
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const tx = (c: HTMLCanvasElement, rx = 0, ry = 0) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rx) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
const rep = (t: THREE.Texture) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };
const hz = (n: number) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };

// ---------------- geometry builder (one merged mesh per material key; same as 02_elon) ----------------
export const G = {
  box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(1, 1, 1, 20), cyl10: new THREE.CylinderGeometry(1, 1, 1, 10),
  sph: new THREE.SphereGeometry(1, 18, 12), cone: new THREE.ConeGeometry(1, 1, 16), plane: new THREE.PlaneGeometry(1, 1),
  tor: new THREE.TorusGeometry(1, 0.06, 8, 32),
};
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
class Bk {
  B: Record<string, THREE.BufferGeometry[]> = {};
  base = new THREE.Matrix4();
  add(k: string, g: THREE.BufferGeometry, col: string, p: V3, s: V3, r: V3 = [0, 0, 0], uvs?: [number, number]) {
    const c = g.index ? g.toNonIndexed() : g.clone();
    _m.compose(_v.set(...p), _q.setFromEuler(_e.set(r[0], r[1], r[2])), _s.set(...s)); c.applyMatrix4(this.base.clone().multiply(_m));
    const n = c.attributes.position.count, P = c.attributes.position, N = c.attributes.normal, colA = new Float32Array(n * 3); _c.copy(lookColor(col));
    for (let i = 0; i < n; i++) colA.set([_c.r, _c.g, _c.b], i * 3);
    c.setAttribute('color', new THREE.BufferAttribute(colA, 3));
    if (uvs) { const uv = c.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < n; i++) { const nx = Math.abs(N.getX(i)), ny = Math.abs(N.getY(i)), x = P.getX(i), y = P.getY(i), z = P.getZ(i);
        if (ny > 0.7) uv.setXY(i, x / uvs[0], z / uvs[1]); else if (nx > 0.7) uv.setXY(i, z / uvs[0], y / uvs[1]); else uv.setXY(i, x / uvs[0], y / uvs[1]); } }
    (this.B[k] ??= []).push(c);
  }
  box(k: string, col: string, p: V3, s: V3, r?: V3, uvs?: [number, number]) { this.add(k, G.box, col, p, s, r, uvs); }
  tube(k: string, col: string, a: V3, b: V3, r: number, g = G.cyl10) {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    const c = g.index ? g.toNonIndexed() : g.clone(); _m.compose(_v.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, _s.set(r, len, r)); c.applyMatrix4(this.base.clone().multiply(_m));
    const n = c.attributes.position.count, colA = new Float32Array(n * 3); _c.copy(lookColor(col)); for (let i = 0; i < n; i++) colA.set([_c.r, _c.g, _c.b], i * 3);
    c.setAttribute('color', new THREE.BufferAttribute(colA, 3)); (this.B[k] ??= []).push(c);
  }
  merged(k: string) { const l = this.B[k]; if (!l || !l.length) return null; return mergeGeometries(l.map((g) => { if (g.attributes.uv1) g.deleteAttribute('uv1'); return g; }))!; }
  meshes(M: Record<string, THREE.Material>, noShadow: string[] = [], noRecv: string[] = []) {
    const out: THREE.Mesh[] = [];
    for (const k of Object.keys(this.B)) { const g = this.merged(k); if (!g) continue; const m = new THREE.Mesh(g, M[k] ?? M.col);
      m.castShadow = !noShadow.includes(k); m.receiveShadow = !noRecv.includes(k); m.frustumCulled = false; out.push(m); }
    return out;
  }
}
const Prims: React.FC<{o: THREE.Object3D[]}> = ({o}) => <>{o.map((x, i) => <primitive key={i} object={x} />)}</>;

export const Shaft: React.FC<{t: number; bars: boolean; hatch: number}> = ({t, bars, hatch}) => {
  const o = useMemo(() => {
    const b = new Bk(), bb = new Bk();
    const CZ = (SHAFT_Z0 + SHAFT_Z1) / 2, DZ = SHAFT_Z1 - SHAFT_Z0;
    // the hall around the shaft: dark concrete far wall, side walls and the lowest floor
    b.box('hall', '#3c3a37', [0, 60, -14], [120, 130, 0.4]);
    for (const sx of [-1, 1]) b.box('hall', '#34322f', [sx * 60, 60, 8], [0.4, 130, 44]);
    b.box('hall', '#55514b', [0, -0.5, 0], [120, 1, 44]);
    // the shaft: side walls, back wall; every level is a ledge with a dark alcove and one dim lamp
    for (const sx of [-1, 1]) b.box('wall', '#5e5a54', [sx * (SHAFT_X + 0.15), TOP / 2, CZ], [0.3, TOP + 10, DZ + 0.3]);
    b.box('wall', '#67635c', [0, TOP / 2, SHAFT_Z0 - 0.1], [2 * SHAFT_X + 0.6, TOP + 10, 0.2]);
    for (let k = 0; k < NSTORY; k++) {
      const y = k * H;
      b.box('ledge', '#6a655e', [0, y - 0.1, CZ], [2 * SHAFT_X, 0.2, DZ]);
      b.box('niche', '#2a2724', [0, y + 1.5, SHAFT_Z0 + 0.04], [4.2, 2.8, 0.08]);
      b.box('lampB', '#c9a86a', [0, y + 2.85, SHAFT_Z0 + 0.1], [0.5, 0.1, 0.08]);
    }
    // level 21: the two cots of the cell (one for him, one for the cellmate), a grey blanket on each
    b.box('bed', '#5a524a', [-0.9, CELL_H + 0.35, SHAFT_Z0 + 0.9], [1.9, 0.3, 0.8]);
    b.box('bed', '#5a524a', [1.1, CELL_H + 0.35, SHAFT_Z0 + 0.9], [1.9, 0.3, 0.8]);
    b.box('blanket', '#8a8580', [-0.9, CELL_H + 0.55, SHAFT_Z0 + 0.9], [1.7, 0.12, 0.7]);
    b.box('blanket', '#7a7670', [1.1, CELL_H + 0.55, SHAFT_Z0 + 0.9], [1.7, 0.12, 0.7]);
    // the cell's bars across the open front of level 21
    for (let i = 0; i <= 8; i++) bb.box('bar', '#2a2a30', [-3.2 + i * 0.8, CELL_H + 1.5, SHAFT_Z1 - 0.1], [0.08, 3.0, 0.08]);
    bb.box('bar', '#2a2a30', [0, CELL_H + 0.12, SHAFT_Z1 - 0.1], [6.8, 0.1, 0.1]);
    bb.box('bar', '#2a2a30', [0, CELL_H + 2.95, SHAFT_Z1 - 0.1], [6.8, 0.1, 0.1]);
    // the sealed hatch at the bottom of the back wall (a steel door; a light behind it when it opens)
    b.box('steel', '#4a4a4e', [0, 1.5, SHAFT_Z0 + 0.05], [2.4, 3.0, 0.1]);
    b.box('steel', '#2e2e32', [0, 1.5, SHAFT_Z0 + 0.12], [2.0, 2.6, 0.04]);
    const M: Record<string, THREE.Material> = {col: lookToon({vertexColors: true}), lampB: new THREE.MeshBasicMaterial({vertexColors: true})};
    const group = new THREE.Group(); b.meshes(M).forEach((m) => group.add(m));
    const barsG = new THREE.Group(); bb.meshes(M).forEach((m) => barsG.add(m));
    const lightMat = new THREE.MeshBasicMaterial({color: new THREE.Color(0.2, 0.18, 0.1)});
    const light = new THREE.Mesh(G.plane, lightMat); light.scale.set(1.8, 2.3, 1); light.position.set(0, 1.5, SHAFT_Z0 + 0.14);
    return {group, barsG, light, lightMat};
  }, []);
  o.barsG.visible = bars; void t;
  // the light behind the hatch grows as it opens (hatch 0..1)
  o.lightMat.color.setRGB(0.2 + 2.2 * hatch, 0.18 + 1.6 * hatch, 0.1 + 0.9 * hatch);
  return <><primitive object={o.group} /><primitive object={o.barsG} /><primitive object={o.light} /></>;
};

export const Props: React.FC<{f: number; people: PersonP[]; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; props: string[]}> = ({f, people, cam, vel, props}) => {
  const t = f / 30;
  const o = useMemo(() => {
    const tray = new THREE.Group(), deck = new THREE.Mesh(G.box, lookToon({color: '#b9bcc4'}, 0.5));
    deck.scale.set(TRAY_W, 0.28, TRAY_D); tray.add(deck);
    const lip = new THREE.Mesh(G.box, lookToon({color: '#8a8f99'}, 0.5)); lip.scale.set(TRAY_W + 0.1, 0.36, 0.08); lip.position.set(0, 0.02, TRAY_D / 2); tray.add(lip);
    const food = new THREE.Group();
    const apple = (x: number, z: number) => { const a = new THREE.Mesh(G.sph, lookToon({color: '#c8302a'}, 0.4)); a.scale.set(0.11, 0.11, 0.11); a.position.set(x, 0.14, z); return a; };
    for (const [x, z] of [[-0.9, 0.4], [-0.7, 0.2], [-0.5, 0.45], [0.2, 0.4], [0.45, 0.2]] as [number, number][]) food.add(apple(x, z));
    for (const [x, z] of [[-0.2, -0.3], [0.6, -0.35]] as [number, number][]) { const br = new THREE.Mesh(G.box, lookToon({color: '#b07a3a'}, 0.9)); br.scale.set(0.5, 0.16, 0.24); br.position.set(x, 0.16, z); food.add(br); }
    const cake = new THREE.Mesh(G.cyl, lookToon({color: '#f2a6c0'}, 0.7)); cake.scale.set(0.2, 0.18, 0.2); cake.position.set(-1.25, 0.16, -0.2); food.add(cake);
    const cheese = new THREE.Mesh(G.box, lookToon({color: '#f2c94c'}, 0.6)); cheese.scale.set(0.3, 0.12, 0.2); cheese.position.set(1.1, 0.14, -0.3); food.add(cheese);
    const cab = [0, 1].map(() => new THREE.Mesh(G.cyl10, lookToon({color: '#2a2a30'}))); cab.forEach((c) => c.scale.set(0.03, 1, 0.03));
    const note = new THREE.Mesh(G.plane, new THREE.MeshBasicMaterial({color: new THREE.Color(1.2, 1.15, 1.0), side: THREE.DoubleSide})); note.scale.set(0.16, 0.12, 1); note.visible = false;
    return {tray, food, cab, note};
  }, []);
  // the tray and its cables follow the shaft's clock; the cables run from the tray up to the roof of the shaft
  const y = trayH(t), top = TOP + 4, len = Math.max(0.1, top - y);
  o.tray.position.set(0, y, TRAY_Z); o.food.position.set(0, y, TRAY_Z);
  o.cab.forEach((c, i) => { c.position.set(i ? 2.6 : -2.6, (y + top) / 2, TRAY_Z); c.scale.set(0.03, len, 0.03); });
  o.food.visible = props.includes('food');
  const q = (who: string) => { const i = people.findIndex((p) => p.who === who); return i < 0 ? null : charPts(people[i], f, cam, vel[i]); };
  const note = props.find((p) => p.startsWith('note:')), up = props.find((p) => p.startsWith('noteUp:'));
  o.note.visible = !!note || !!up;
  if (note) { const c = q(note.slice(5)); if (c) o.note.position.copy(c.handR).add(new THREE.Vector3(0, 0.02, 0.04)); }
  if (up) { const k = +up.slice(7); o.note.position.set(0, 2 + k * 96, TRAY_Z - 1.2); }
  if (note || up) o.note.lookAt(cam);
  return <><primitive object={o.tray} /><primitive object={o.food} /><primitive object={o.cab[0]} /><primitive object={o.cab[1]} /><primitive object={o.note} /></>;
};
