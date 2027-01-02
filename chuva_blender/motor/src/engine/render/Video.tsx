// The composition (same pipeline as the reference project): toon-lit 3D sets with shadows, cut-out characters, then the post
// chain AO -> bloom -> ink lines -> lens blur (depth of field) -> tone mapping -> colour -> grade -> grain.
// The audio is not played here: the render workflow joins audio/narration.mp3 onto the silent picture.
import '@fontsource/archivo-black/400.css';
import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, delayRender, continueRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {EffectComposer} from '@react-three/postprocessing';
import {BlendFunction, BloomEffect, NoiseEffect, ToneMappingEffect, ToneMappingMode} from 'postprocessing';
import * as THREE from 'three';
import {InkPass, GradeEffect, LensBlur, NOINK} from '../look/ink';
import {AOPass, PREM, ColourEffect} from '../look/premium';
import {ZONES, LOOK_COLOUR, LOOK_BLACK, LOOK_NOISE, LOOK_DOF, LOOK_PREM, type Zone} from '../look/look';
import {TOTAL} from '../core/clock';
import {stage, velocities} from '../core/staging';
import {camAt, applyCam, flashAt, Cam} from '../camera/camera';
import {setCharTint} from '../chars/rig';
import {Character} from '../chars/rig3d';
import {useModels} from '../models/models';
import {CAPS} from '@story/timeline';
import {LOOK, LAMPS, FLASH} from '@story/look';
import {OVERLAY as Overlay} from '@story/overlay';
import {SetBefore, SetAfter} from '@story/set';
import {OX} from '@story/layout';
export {TOTAL};

const Rig: React.FC<{c: Cam; ins: number | null; u: number}> = ({c, ins, u}) => { const {camera} = useThree(), cm = camera as THREE.PerspectiveCamera; applyCam(cm, c);
  // illustrated inserts fill the frame exactly: a head-on camera on the 3.78 x 2.126 card, with a very slow push
  if (ins !== null) { cm.position.set(ins, 1.62, 1.063 / Math.tan(15 * Math.PI / 180) / (1 + 0.022 * u)); cm.up.set(0, 1, 0); cm.lookAt(ins, 1.62, 0); cm.fov = 30; cm.updateProjectionMatrix(); cm.updateMatrixWorld(true); }
  camera.layers.enable(NOINK); return null; };

const Lights: React.FC<{z: Zone; set: string; f: number}> = ({z, set, f}) => {
  const target = useMemo(() => new THREE.Object3D(), []);
  const ox = OX(set as any), sd = new THREE.Vector3(...z.sunOff).normalize(), P = LOOK_PREM.shadow, SH = P.extent;
  target.position.set(ox, 0, -1); target.updateMatrixWorld();
  PREM.premSunDir.value.copy(sd);
  PREM.premCookie.value.set(LOOK_PREM.cookie.strength, LOOK_PREM.cookie.tile, 0.42, 0.62);
  PREM.premMacro.value.x = LOOK_PREM.macro; PREM.premMacro.value.w = LOOK_PREM.macroGround; PREM.premGround.value.x = LOOK_PREM.ground; PREM.premSky.value.set(z.sky);
  PREM.premCaustic.value.set(z.caustic, f * 0.0021, f * 0.0013, 0.42);
  const lamps = LAMPS[set] ?? [];
  return (<>
    <primitive object={target} />
    <ambientLight intensity={z.ambI} color={z.amb} />
    <hemisphereLight args={[z.sky, z.ground, z.hemiI]} />
    <directionalLight position={[ox + sd.x * P.dist, sd.y * P.dist, -1 + sd.z * P.dist]} target={target} intensity={z.sunI} color={z.sun} castShadow shadow-mapSize={[P.mapSize, P.mapSize]}
      shadow-camera-left={-SH} shadow-camera-right={SH} shadow-camera-top={SH} shadow-camera-bottom={-SH} shadow-camera-near={1} shadow-camera-far={P.far} shadow-bias={-0.0005} shadow-normalBias={0.03} shadow-radius={6} />
    <directionalLight position={[ox - 5, 5, -10]} target={target} intensity={z.rimI} color={z.rim} />
    {/* two practical lights (always mounted so materials are not recompiled between sets) */}
    {[0, 1].map((i) => { const l = lamps[i]; return <pointLight key={i} position={l ? [ox + l[0], l[1], l[2]] : [ox, -20, 0]} color={l ? l[3] : '#000000'} intensity={l ? l[4] : 0} distance={9} decay={1.5} />; })}
  </>);
};

// contact shadows + a soft halo behind the cut-out characters
const plane = new THREE.PlaneGeometry(1, 1);
const glowTex = (() => { if (typeof document === 'undefined') return null as any; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,0.45)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const FX: React.FC<{z: Zone; people: {p: number[]; floor?: number}[]; cam: THREE.Vector3}> = ({z, people, cam}) => {
  const mats = useMemo(() => ({
    contact: new THREE.MeshBasicMaterial({color: '#05081a', map: glowTex, transparent: true, opacity: 0.55, depthWrite: false, fog: false}),
    halo: new THREE.MeshBasicMaterial({color: '#ffffff', map: glowTex, transparent: true, opacity: 0.15, depthWrite: false, blending: THREE.AdditiveBlending, fog: false}),
  }), []);
  mats.halo.color.set(z.halo[0]); mats.halo.opacity = z.halo[1];
  return (<>{people.map((p, i) => { const ry = Math.atan2(cam.x - p.p[0], cam.z - p.p[2]); return <group key={i}>
    <mesh geometry={plane} material={mats.contact} layers={NOINK} rotation={[-Math.PI / 2, 0, 0]} position={[p.p[0], 0.03, p.p[2]]} scale={[0.9, 0.5, 1]} renderOrder={1} />
    <mesh geometry={plane} material={mats.halo} layers={NOINK} rotation={[0, ry, 0]} position={[p.p[0] - Math.sin(ry) * 0.14, p.p[1] + 0.85, p.p[2] - Math.cos(ry) * 0.14]} scale={[1.7, 2.3, 1]} renderOrder={-1} />
  </group>; })}</>);
};

const _sv = new THREE.Vector3();
const Post: React.FC<{z: Zone; focus: number; cInf: number; anchor: THREE.Vector3; ins: boolean}> = ({z, focus, cInf, anchor, ins}) => {
  const {camera, scene} = useThree();
  const fx = useMemo(() => {
    const b = new BloomEffect({blendFunction: BlendFunction.ADD, intensity: 0.4, luminanceThreshold: 0.9, luminanceSmoothing: 0.22, mipmapBlur: true, levels: 6, radius: 0.75});
    const g = new GradeEffect(z.grade, 1); g.black = LOOK_BLACK;
    const n = new NoiseEffect({blendFunction: BlendFunction.OVERLAY, premultiply: true}); n.blendMode.opacity.value = LOOK_NOISE;
    const tm = new ToneMappingEffect({mode: ToneMappingMode.NEUTRAL});
    const A = LOOK_PREM.ao, ao = new AOPass(camera as THREE.PerspectiveCamera, {radius: A.radius, strength: A.strength, bias: 0.004, color: A.color, scale: A.scale, gain: A.gain});
    return {ao, ink: new InkPass(scene, camera as THREE.PerspectiveCamera), bloom: b, tone: tm, grade: g, noise: n, lens: new LensBlur({maxCoC: 18, nearScale: 1.1}), cv: new ColourEffect(LOOK_COLOUR)};
  }, [camera, scene]);
  fx.lens.focus = Math.max(0.3, focus); fx.lens.cInf = ins ? 0 : cInf * LOOK_DOF.cInfScale; fx.lens.farDim = 0.08;
  fx.grade.set(z.grade); fx.bloom.intensity = z.bloom;
  fx.ao.enabledAO = !ins;
  { camera.updateMatrixWorld(); _sv.copy(anchor).project(camera); }
  fx.ao.set({subj: new THREE.Vector2(_sv.x * 0.5 + 0.5, _sv.y * 0.5 + 0.5), pool: ins ? [0, 0, 0.5] : [LOOK_PREM.pool.gain, LOOK_PREM.pool.edge, LOOK_PREM.pool.radius], fg: [0, 0.35, 0.85], focus});
  fx.ink.set({...LOOK_PREM.ink, strength: ins ? 0 : 1});
  useEffect(() => () => { fx.ink.dispose(); fx.lens.dispose(); fx.ao.dispose(); }, [fx]);
  return useMemo(() => (
    <EffectComposer multisampling={4} stencilBuffer>
      <primitive object={fx.ao} dispose={null} /><primitive object={fx.bloom} dispose={null} /><primitive object={fx.ink} dispose={null} />
      <primitive object={fx.lens.pre} dispose={null} /><primitive object={fx.lens.main} dispose={null} />
      <primitive object={fx.tone} dispose={null} /><primitive object={fx.cv} dispose={null} /><primitive object={fx.grade} dispose={null} /><primitive object={fx.noise} dispose={null} />
    </EffectComposer>), [fx]);
};

// captions: 1-3 words (digits on money lines), lowercase, white heavy + black outline, centre at 89.5 % height, hard swap
const Caption: React.FC<{f: number; width: number; height: number}> = ({f, width, height}) => {
  const t = f / 30; let ci = -1;
  for (let i = 0; i < CAPS.length; i++) if (CAPS[i][0] <= t) ci = i;
  if (ci < 0) return null;
  const end = CAPS[ci][1] + 0.6, next = CAPS[ci + 1] ? CAPS[ci + 1][0] : 1e9;
  if (t > Math.min(end, next)) return null;
  const txt = CAPS[ci][2].replace(/["\u201d\u201c]/g, '').toLowerCase().replace(/r\$/g, 'R$');
  const k = Math.min(width, height) / 1080;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: height * 0.895, transform: 'translateY(-50%)', textAlign: 'center', whiteSpace: 'nowrap',
      fontFamily: '"Archivo Black", Impact, sans-serif', fontSize: 74 * k, lineHeight: 1.1, color: '#fff', letterSpacing: 0.5 * k,
      WebkitTextStroke: `${11 * k}px #000`, paintOrder: 'stroke fill', textShadow: `0 ${4 * k}px 0 rgba(0,0,0,.5)`}}>{txt}</div>
  );
};

const fontsReady = typeof document !== 'undefined' ? document.fonts.load('400 80px "Archivo Black"').then(() => document.fonts.ready) : Promise.resolve();
export const Video: React.FC = () => {
  const f = useCurrentFrame(), {width, height} = useVideoConfig();
  const [ready, setReady] = useState(false);
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => { fontsReady.then(() => { setReady(true); continueRender(h); }); }, [h]);
  const models = useModels();
  if (!ready || !models) return null;
  return <Inner f={f} width={width} height={height} />;
};
const Inner: React.FC<{f: number; width: number; height: number}> = ({f, width, height}) => {
  const st = stage(f), cc = camAt(f / 30), cam = cc.p, vel = velocities(f, st), fl = flashAt(f / 30), z = LOOK(f), ins = st.set === 'INS';
  setCharTint(new THREE.Color(z.tint));
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <ThreeCanvas width={width} height={height} shadows="percentage" gl={{antialias: false, stencil: true}} camera={{fov: 38, near: 0.05, far: 200}}>
        <color attach="background" args={[z.bot]} />
        <fog attach="fog" args={[z.fog, z.near, z.far]} />
        <Rig c={cc} ins={ins ? OX(st.set as any) : null} u={Math.min(1, st.lf / Math.max(1, st.len - 1))} />
        <Lights z={z} set={st.set} f={f} />
        <SetBefore f={f} st={st} cam={cam} />
        {st.people.map((p, i) => <Character key={i + p.who} c={p} f={f} cam={cam} vel={vel[i]} />)}
        <SetAfter f={f} st={st} cam={cam} />
        <FX z={z} people={st.people} cam={cam} />
        <Post z={z} focus={cc.focus} cInf={cc.cInf} anchor={cc.anchor} ins={ins} />
      </ThreeCanvas>
      <Overlay f={f} width={width} height={height} />
      {fl > 0 && <AbsoluteFill style={{backgroundColor: FLASH[st.set] ?? '#dff8ff', opacity: fl * 0.8}} />}
      <Caption f={f} width={width} height={height} />
    </AbsoluteFill>
  );
};
