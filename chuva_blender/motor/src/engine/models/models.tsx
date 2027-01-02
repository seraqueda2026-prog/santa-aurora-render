// The models made with Blender (../blender/*.py): loads every GLB of assets/models/manifest.json before the first frame
// and draws them with the toon materials of the look. Each Blender material is a "slot|#colour"; the colour can be
// overridden per slot, and the occlusion baked in Blender arrives as vertex colours.
import React, {useEffect, useState} from 'react';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {staticFile, delayRender, continueRender} from 'remotion';
import {lookToon} from '../look/look';
import {NOINK} from '../look/ink';

export type Prim = {g: THREE.BufferGeometry; slot: string; color: string};
const LIB = new Map<string, Map<string, Prim[]>>();

async function loadAll() {
  const names: string[] = await (await fetch(staticFile('models/manifest.json'))).json(), loader = new GLTFLoader();
  await Promise.all(names.map(async (name) => {
    const buf = await (await fetch(staticFile(`models/${name}.glb`))).arrayBuffer();
    const gltf = await loader.parseAsync(buf, '');
    const parts = new Map<string, Prim[]>();
    for (const node of gltf.scene.children) {
      const prims: Prim[] = [];
      node.updateMatrixWorld(true);
      node.traverse((o) => {
        const m = o as THREE.Mesh; if (!m.isMesh) return;
        const [slot, color] = (m.material as THREE.Material).name.split('|');
        prims.push({g: m.geometry, slot, color: color.slice(0, 7)});
      });
      parts.set((node.userData.name as string) || node.name, prims);
    }
    LIB.set(name, parts);
  }));
}
let loading: Promise<void> | null = null;
const load = () => (loading ??= loadAll());
export function useModels() {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender('models', {timeoutInMilliseconds: 240000}));
  useEffect(() => { load().then(() => setOk(true)); }, []);
  // release the frame only after React has mounted the models
  useEffect(() => { if (ok) requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))); }, [ok, h]);
  return ok;
}
export const hasModel = (name: string) => LIB.has(name);
export const partsOf = (name: string) => { const m = LIB.get(name); if (!m) throw new Error('model missing: ' + name); return m; };

const FACE_WHITE = new THREE.Color('#fbf7f7');
const mats = new Map<string, THREE.Material>();
export function slotMat(slot: string, color: string, gloss = 0, chr = false): THREE.Material {
  const k = `${slot.startsWith('lit') ? 'lit' : slot === 'face' || slot === 'hair' || slot === 'shine' || slot === 'groove' || slot === 'skin' ? slot : 't'}|${color}|${gloss}|${chr}`;
  let m = mats.get(k);
  if (!m) {
    if (slot.startsWith('lit')) m = new THREE.MeshBasicMaterial({color, vertexColors: false});
    else if (slot === 'face') { // heads stay near white in every light, with a soft modelled shadow side
      const t = lookToon({color, vertexColors: true}); t.color.copy(FACE_WHITE).multiplyScalar(0.46); t.emissive.copy(FACE_WHITE).multiplyScalar(0.5); t.toneMapped = false; m = t;
    } else {
      const t = lookToon({color, vertexColors: true, side: THREE.DoubleSide}, gloss);
      if (slot === 'hair' || slot === 'shine' || slot === 'groove') t.color.set(color).multiplyScalar(slot === 'shine' ? 1.05 : 0.8); // as deep as in the drawn version
      if (slot === 'skin') t.color.set(color).offsetHSL(0, -0.08, -0.03);
      // characters keep their drawn colours in warm and blue rooms alike: mostly self-lit, with a soft modelled shading
      if (chr) { t.emissive.copy(t.color).multiplyScalar(0.58); t.color.multiplyScalar(0.3); t.toneMapped = false; }
      m = t;
    }
    mats.set(k, m);
  }
  return m;
}
const inkMats = new Map<number, THREE.Material>();
/** inverted-hull outline: the back faces, pushed out along the normal by w metres */
export function hullMat(w: number): THREE.Material {
  let m = inkMats.get(w);
  if (!m) {
    const b = new THREE.MeshBasicMaterial({color: '#241726', side: THREE.BackSide});
    b.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader; sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n  transformed += normalize(normal) * ${w.toFixed(4)};`); };
    b.customProgramCacheKey = () => 'hull' + w.toFixed(4);
    inkMats.set(w, b); m = b;
  }
  return m;
}

type V = [number, number, number];
type PartProps = {model: string; part: string; c?: Record<string, string>; ink?: number; cast?: boolean; receive?: boolean; gloss?: number; p?: V; r?: V; s?: V | number; /** no ink-pass lines (characters: outline hull only) */ clean?: boolean};
/** one named object of a model */
export const Part3: React.FC<PartProps> = ({model, part, c, ink = 0, cast = true, receive = false, gloss = 0, p, r, s, clean}) => {
  const prims = partsOf(model).get(part);
  if (!prims) return null;
  const chr = model.startsWith('char_');
  return (<group position={p} rotation={r} scale={s}>
    {prims.map((q, i) => <React.Fragment key={i}>
      <mesh geometry={q.g} material={slotMat(q.slot, c?.[q.slot] ?? q.color, gloss, chr)} castShadow={cast && !q.slot.startsWith('lit')} receiveShadow={receive} layers={clean ? NOINK : 0} />
      {ink > 0 && <mesh geometry={q.g} material={hullMat(ink)} layers={NOINK} />}
    </React.Fragment>)}
  </group>);
};
/** a whole model */
export const Model: React.FC<Omit<PartProps, 'part'>> = ({model, p, r, s, ...rest}) => (<group position={p} rotation={r} scale={s}>
  {Array.from(partsOf(model).keys()).map((part) => <Part3 key={part} model={model} part={part} {...rest} />)}
</group>);
