// The cast with the bodies modelled in Blender (blender/characters.py), posed by the same frame-driven animation library
// as before (computePose) on the same joints. Faces stay the painted expression / lip-sync layers, wrapped onto the head.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {SK, LOOKS, SHAPES, EXPR, PartTex, eyesTex, browsTex, mouthTex, accTex, sweatTex, type Who, type View, type HandK} from './charparts';
import {propTex, tearTex} from '../look/handprops';
import {computePose, mat, type PersonP, type Pose} from './rig';
import {Part3, Model, hasModel} from '../models/models';
import {NOINK} from '../look/ink';

type V3 = [number, number, number];
const INK_W = 0.0095, INK_LIMB = 0.01;
const blobGeo = new THREE.CircleGeometry(1, 28);
const blobMat = new THREE.MeshBasicMaterial({color: '#000', transparent: true, opacity: 0.2, depthWrite: false});
const unit = new THREE.PlaneGeometry(1, 1);

/** depth of the front of the head at (x, y) from the head centre (same surface as the Blender model) */
function headDepth(who: Who, x: number, y: number) {
  const L = LOOKS[who], S = SHAPES[who], k = L.headK ?? 1, rx = SK.RX * k, ry = SK.RY * k, n = S.sq;
  const t = Math.max(-1, Math.min(1, y / (ry * S.h))), X = (x + S.sk * rx * (y / ry)) / (rx * S.w * (1 - S.jaw * t)), Y = y / (ry * S.h);
  const s = Math.min(0.975, Math.pow(Math.pow(Math.abs(X), n) + Math.pow(Math.abs(Y), n), 1 / n));
  return rx * 0.92 * Math.sqrt(1 - s * s);
}
/** a painted face layer bent onto the head: centre (x, y) in head coordinates, features scaled by hk */
const Decal: React.FC<{who: Who; p: PartTex; x?: number; y?: number; lift?: number; hk: number; blue?: boolean}> = ({who, p, x = 0, y = 0, lift = 0.006, hk}) => {
  const cx = (x + p.w / 2 - p.ax) * hk, cy = (y + p.ay - p.h / 2) * hk, w = p.w * hk, h = p.h * hk;
  const key = `${who}|${cx.toFixed(3)}|${cy.toFixed(3)}|${w.toFixed(3)}|${h.toFixed(3)}|${lift}`;
  const g = useMemo(() => {
    const q = new THREE.PlaneGeometry(1, 1, 24, 16), a = q.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < a.count; i++) { const px = cx + a.getX(i) * w, py = cy + a.getY(i) * h; a.setXYZ(i, px, py, headDepth(who, px, py) + lift); }
    return q;
  }, [key]);
  React.useEffect(() => () => g.dispose(), [g]);
  return <mesh geometry={g} material={mat(p)} layers={NOINK} frustumCulled={false} />;
};
const Card: React.FC<{p: PartTex; y?: number; z?: number}> = ({p, y = 0, z = 0}) =>
  <mesh geometry={unit} material={mat(p)} position={[p.w / 2 - p.ax, p.ay - p.h / 2 + y, z]} scale={[p.w, p.h, 1]} layers={NOINK} />;

const DOWN = new THREE.Vector3(0, -1, 0);
/** a limb segment modelled along -y, laid from a to b */
const Seg: React.FC<{model: string; part: string; a: V3; b: V3; len: number}> = ({model, part, a, b, len}) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(DOWN, d.normalize());
  return <group position={a} quaternion={q} scale={[1, l / len, 1]}><Part3 clean model={model} part={part} ink={INK_LIMB} /></group>;
};

export const Character: React.FC<{c: PersonP; f: number; cam: THREE.Vector3; vel?: THREE.Vector3 | null}> = ({c, f, cam, vel}) => {
  const L = LOOKS[c.who], S = L.scale ?? 1, hk = L.headK ?? 1, model = `char_${c.who}`;
  const yaw = Math.atan2(cam.x - c.p[0], cam.z - c.p[2]);
  // view from motion relative to the camera (same rule as the original rig)
  let view: View = c.view && c.view !== 'auto' ? c.view : 'front', dir = c.dir ?? 1;
  const sp = vel ? Math.hypot(vel.x, vel.z) : 0;
  if (vel && sp > 0.0015) {
    const vx = (vel.x * Math.cos(yaw) - vel.z * Math.sin(yaw)) / sp, vz = (vel.x * Math.sin(yaw) + vel.z * Math.cos(yaw)) / sp;
    if (!c.view || c.view === 'auto') view = Math.abs(vx) > 0.6 ? 'side' : vz >= 0 ? 'front' : 'back';
    if (c.dir === undefined) dir = vx >= 0 ? 1 : -1;
  }
  if (view !== 'side' && c.dir === undefined) dir = 1;
  const p: Pose = computePose(c, f, view, dir, cam);
  const side = view === 'side', back = view === 'back', sg = side ? 1 : -1;
  const bodyYaw = side ? Math.PI / 2 : back ? Math.PI : 0;
  const ex = EXPR[p.expr], eyeK = p.blink && ex.e !== 'closed' && ex.e !== 'happy' ? (ex.e === 'wink' ? 'wink' : 'blink') : ex.e;
  const drop = (l: number[]) => SK.T * (1 - l[3]) * Math.cos(l[0]) + SK.S * Math.cos(l[0] + l[1]) + SK.FH;
  const hipY = Math.max(drop(p.lL), drop(p.lR)) + p.y, torsoRot = -p.lean + p.tilt;

  const leg = (l: number[], s: number, x: number, z: number) => (
    <group position={[x, 0, z]} rotation={[0, 0, s * l[0]]}>
      <group scale={[1, 1 - l[3], 1]}><Part3 clean model={model} part="thigh" ink={INK_LIMB} /></group>
      <group position={[0, -SK.T * (1 - l[3]), 0]} rotation={[0, 0, s * l[1]]}>
        <Part3 clean model={model} part="shin" ink={INK_LIMB} />
        <group position={[0, -SK.S, 0]} rotation={[0, 0, -s * (l[0] + l[1]) + s * l[2]]}>
          <Part3 clean model={model} part="foot" ink={INK_W * 0.8} r={[0, side ? Math.PI / 2 : back ? Math.PI : s * 0.28, 0]} s={c.boots ? 1.38 : 1} />
        </group>
      </group>
    </group>);

  // arms: forward kinematics in the picture plane (as before), with the depth chosen so hands pass in front of body and head
  const arm = (a: number[], s: number, x: number, z0: number, st: number, hand: HandK, prop?: string) => {
    const sh: [number, number] = [x, SK.SY * p.tsy + p.sh];
    let ang = s * a[0]; const el: [number, number] = [sh[0] + SK.UA * st * Math.sin(ang), sh[1] - SK.UA * st * Math.cos(ang)];
    ang += s * a[1]; const wr: [number, number] = [el[0] + SK.FA * st * Math.sin(ang), el[1] - SK.FA * st * Math.cos(ang)];
    ang += s * a[2];
    const depth = (q: [number, number]) => {
      if (side) return z0;
      const smooth = (v: number) => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t); };
      const inTorso = smooth((0.23 - Math.abs(q[0])) / 0.08) * smooth((q[1] + 0.02) / 0.1);
      const inHead = smooth(1.5 - Math.hypot(q[0] / 0.27, (q[1] - SK.NECK - SK.HC) / 0.27) ) ;
      return z0 + inTorso * 0.11 + inHead * 0.13;
    };
    const zw = depth(wr), ze = z0 + (depth(el) - z0) * 0.7 + (zw - z0) * 0.25;
    const S3: V3 = [sh[0], sh[1], z0], E3: V3 = [el[0], el[1], ze], W3: V3 = [wr[0], wr[1], zw];
    return (<group>
      <Seg model={model} part="upperArm" a={S3} b={E3} len={SK.UA} />
      <Seg model={model} part="foreArm" a={E3} b={W3} len={SK.FA} />
      <group position={W3} rotation={[0, 0, ang]}>
        <Part3 clean model={model} part={`hand_${hand}`} ink={INK_W} s={[s, 1, 1]} r={[0, side ? s * 1.1 : 0, 0]} />
        {prop && <group rotation={[0, 0, -(torsoRot + ang)]} position={[0, -0.03, 0.05]}>
          {hasModel(`prop_${prop}`) ? <Model model={`prop_${prop}`} ink={0.006} /> : <Card p={propTex(prop as any)} />}
        </group>}
      </group>
    </group>);
  };

  const shx = side ? [-0.02, 0.02] : [-SK.SX, SK.SX], hipx = side ? [-0.012, 0.012] : [-SK.HX, SK.HX];
  const turn = side ? 0 : p.turn;
  const headYaw = side ? 1.2 : back ? Math.PI : turn * 0.46;
  return (
    <group position={c.p} rotation={[0, yaw, 0]}>
    <group position={[0, 0.55 * S, 0]} rotation={[0, 0, c.roll ?? 0]}><group position={[0, -0.55 * S, 0]}>
      {c.floor === undefined && <mesh geometry={blobGeo} material={blobMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]} scale={[0.27 * S, 0.17 * S, 1]} layers={NOINK} />}
      <group scale={[dir * S / Math.sqrt(p.sq), S * p.sq, S]}>
        <group position={[0, hipY, 0]}>
          {leg(p.lL, sg, hipx[0], side ? -0.06 : 0)}
          {leg(p.lR, 1, hipx[1], side ? 0.06 : 0)}
          <group position={[p.x, 0, 0]} rotation={[0, 0, torsoRot]}>
            <group rotation={[0, bodyYaw + (side || back ? 0 : p.turn * 0.18), 0]} scale={[1, p.tsy, 1]}><Part3 clean model={model} part="torso" ink={INK_W} /></group>
            {arm(p.aL, sg, shx[0], side ? -0.16 : back ? -0.02 : 0.045, p.stL, p.hL)}
            {arm(p.aR, 1, shx[1], side ? 0.16 : back ? -0.02 : 0.045, p.stR, p.hR, c.prop)}
            <group position={[0, SK.NECK * p.tsy + p.sh * 0.6 + p.hy, 0.02]} rotation={[0, 0, p.hd]}>
              <group position={[0, SK.HC * hk, 0]} rotation={[back ? 0 : -p.lookY * 1.2, headYaw, 0]}>
                <Part3 clean model={model} part="head" ink={INK_W} />
                <Part3 clean model={model} part="hair" ink={INK_W * 0.8} />
                <Part3 clean model={model} part="hairfx" />
                <Part3 clean model={model} part="hat" ink={INK_W} p={[0, p.hat, 0]} />
                {!back && <group position={[0.03 * turn * hk, p.lookY * hk * 0.5, 0]}>
                  <Decal who={c.who} hk={hk} p={eyesTex(eyeK, p.look * 2.2)} x={p.look * 0.024} y={-0.004} lift={0.006} />
                  <Decal who={c.who} hk={hk} p={browsTex(ex.b)} x={p.look * 0.014} y={0.066 + p.brow} lift={0.0085} />
                  <Decal who={c.who} hk={hk} p={mouthTex(ex.m, p.vis)} x={p.look * 0.016} y={-0.112} lift={0.006} />
                  <Decal who={c.who} hk={hk} p={accTex(c.who, false)} lift={0.0105} />
                  {c.tear && <Decal who={c.who} hk={hk} p={tearTex()} x={0.1} y={-0.045 - (f % 40) * 0.0011} lift={0.012} />}
                </group>}
                {p.sweat > 0.5 && !back && <Card p={sweatTex()} z={0.26} />}
              </group>
            </group>
          </group>
        </group>
      </group>
    </group></group>
    </group>
  );
};
