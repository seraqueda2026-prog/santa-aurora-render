"""Models the furniture, vehicles, facades, food and props of the sets. One GLB per asset (object "body"), at the exact
size and local origin of the piece it replaces in the engine (kit.tsx / set.tsx), so staging and framing do not move.
The slot "main" (and "trim") can be recoloured by the engine; occlusion is baked into the vertex colours.

    python props.py [name filter]
"""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
from mathutils import Vector

ASSETS = {}
WOOD, DARKWOOD, CREAM, STEEL, INKY = '#a8703a', '#6a4428', '#fbf6ea', '#c8ccd4', '#2a2830'


def asset(name, floor=0.0, dist=0.35, sub=0.11):
    def deco(fn):
        ASSETS[name] = (fn, floor, dist, sub)
        return fn
    return deco


def build(name):
    fn, floor, dist, sub = ASSETS[name]
    reset()
    o = join(fn())
    o.name = o.data.name = 'body'
    if sub:
        subdivide(o, sub)
    bake_ao([o], dist=dist, floor=floor, lift=0.42, gamma=0.9)
    export(os.path.join(OUT, f'prop_{name}.glb'), [o])


def f2(x):
    return f'{x:.2f}'


# ---------------------------------------------------------------- living room / bedroom
def sofa(w):
    def fn():
        o = [box((0, 0.24, 0), (w, 0.24, 0.75), 'main', '#3f7a8a', bevel=0.05),
             box((0, 0.66, -0.3), (w, 0.6, 0.2), 'main', '#3f7a8a', bevel=0.09, seg=4)]
        for k in (-1, 1):
            x = k * (w / 2 + 0.06)
            o.append(box((x, 0.38, 0), (0.18, 0.5, 0.8), 'main', '#3f7a8a', bevel=0.06))
            o.append(cyl((x, 0.66, 0), 0.23, 0.8, 'main', '#3f7a8a', r=(math.pi / 2, 0, 0), bevel=0.06))
            o.append(cyl((x, 0.66, 0.405), 0.15, 0.012, 'trim', '#f2b234', r=(math.pi / 2, 0, 0), bevel=0.004))
            for z in (-0.3, 0.3):
                o.append(cyl((k * w * 0.46, 0.06, z), 0.07, 0.12, 'leg', DARKWOOD, d2=0.1))
        for k in (-1, 0, 1):
            x = k * w / 3.2
            o.append(box((x, 0.43, 0.06), (w / 3.28, 0.15, 0.62), 'main', '#3f7a8a', bevel=0.065, seg=4))
            o.append(box((x, 0.7, -0.17), (w / 3.4, 0.4, 0.13), 'main', '#3f7a8a', r=(-0.12, 0, 0), bevel=0.062, seg=4))
            o.append(tube([(x - w / 7, 0.505, 0.365), (x + w / 7, 0.505, 0.365)], 0.007, 'piping', '#e8dcc8', seg=8, steps=2))
        o.append(box((-w * 0.3, 0.66, -0.06), (0.36, 0.32, 0.12), 'cushion', '#f2b234', r=(-0.1, 0, 0.25), bevel=0.058, seg=4))
        o.append(box((w * 0.33, 0.64, -0.08), (0.3, 0.3, 0.11), 'cushion2', '#d8603a', r=(-0.12, 0, -0.2), bevel=0.052, seg=4))
        return o
    ASSETS[f'sofa_{f2(w)}'] = (fn, 0.0, 0.35, 0.11)


def table(w, d, hh, cloth):
    def fn():
        o = [box((0, hh, 0), (w, 0.07, d), 'main', WOOD, bevel=0.022)]
        for a in (-1, 1):
            for b in (-1, 1):
                x, z = a * (w / 2 - 0.08), b * (d / 2 - 0.08)
                o.append(lathe([(0.022, 0), (0.032, 0.02), (0.024, 0.08), (0.036, hh * 0.45), (0.028, hh * 0.62), (0.038, hh * 0.8), (0.038, hh - 0.02)], 'leg', DARKWOOD, p=(x, 0, z), seg=16))
        o.append(box((0, hh - 0.08, d / 2 - 0.09), (w - 0.18, 0.08, 0.025), 'main', WOOD, bevel=0.006))
        o.append(box((0, hh - 0.08, -d / 2 + 0.09), (w - 0.18, 0.08, 0.025), 'main', WOOD, bevel=0.006))
        if cloth:
            o.append(box((0, hh + 0.043, 0), (w + 0.05, 0.022, d + 0.05), 'cloth', '#f2b234', bevel=0.01))
            # hanging skirt with folds
            bm = bmesh.new()
            n = 72
            top, bot = [], []
            for i in range(n + 1):
                x = -(w + 0.05) / 2 + (w + 0.05) * i / n
                fold = 0.016 * math.sin(i / n * w * 26)
                top.append(bm.verts.new(V(x, hh + 0.04, d / 2 + 0.028)))
                bot.append(bm.verts.new(V(x, hh - 0.22 + 0.014 * math.sin(i / n * w * 26 + 1.5), d / 2 + 0.035 + fold)))
            for i in range(n):
                bm.faces.new((bot[i], bot[i + 1], top[i + 1], top[i]))
            s = obj_from_bm(bm, 'cloth', '#f2b234')
            apply_mod(s, 'SOLIDIFY', thickness=0.01, offset=0)
            o.append(s)
        return o
    ASSETS[f'table_{f2(w)}x{f2(d)}x{f2(hh)}{"_cloth" if cloth else ""}'] = (fn, 0.0, 0.3, 0.1)


@asset('chair')
def chair():
    o = [box((0, 0.4, 0), (0.44, 0.06, 0.42), 'main', '#c8603a', bevel=0.022),
         box((0, 0.445, 0.01), (0.38, 0.045, 0.36), 'main', '#c8603a', bevel=0.022),
         box((0, 0.78, -0.19), (0.44, 0.16, 0.045), 'main', '#c8603a', r=(-0.08, 0, 0), bevel=0.022)]
    for x in (-0.19, 0.19):
        o.append(tube([(x, 0.0, -0.17), (x, 0.4, -0.18), (x * 1.02, 0.84, -0.21)], 0.025, 'leg', DARKWOOD, seg=12))
        o.append(tube([(x * 1.06, 0.0, 0.19), (x * 0.94, 0.39, 0.16)], 0.02, 'leg', DARKWOOD, seg=12, r1=0.027))
        o.append(tube([(x, 0.16, -0.17), (x, 0.16, 0.18)], 0.012, 'leg', DARKWOOD, seg=8, steps=2))
    for x in (-0.07, 0.07):
        o.append(tube([(x, 0.43, -0.18), (x, 0.72, -0.2)], 0.014, 'leg', DARKWOOD, seg=8, steps=2))
    return o


def leaf(base, direction, length, width, color, droop=0.35):
    """a pointed, folded leaf"""
    b, d = Vector(base), Vector(direction).normalized()
    side = d.cross(Vector((0, 1, 0))).normalized()
    up = side.cross(d).normalized()
    bm = bmesh.new()
    rows = []
    n = 8
    for i in range(n + 1):
        t = i / n
        c = b + d * (length * t) - Vector((0, 1, 0)) * (droop * length * t * t)
        w = width * math.sin(math.pi * min(0.98, t * 0.9 + 0.05)) ** 0.8
        rows.append([bm.verts.new(V(*(c + side * w * k + up * abs(k) * w * 0.45))) for k in (-1, -0.5, 0, 0.5, 1)])
    for r0, r1 in zip(rows, rows[1:]):
        for i in range(4):
            bm.faces.new((r0[i], r0[i + 1], r1[i + 1], r1[i]))
    o = obj_from_bm(bm, 'leaf', color)
    apply_mod(o, 'SOLIDIFY', thickness=0.008, offset=0)
    return o


@asset('plant', sub=0)
def plant():
    o = [lathe([(0.1, 0), (0.115, 0.012), (0.15, 0.3), (0.152, 0.31)], 'main', '#c86a3a', seg=32),
         lathe([(0.17, 0.3), (0.178, 0.34), (0.175, 0.38), (0.15, 0.385), (0.14, 0.36)], 'main', '#c86a3a', seg=32, cap=False),
         cyl((0, 0.355, 0), 0.28, 0.02, 'soil', '#4a3226', bevel=0.004)]
    rnd = random.Random(4)
    for i in range(26):
        a = i * 2.39996
        lift = 0.35 + 1.6 * (i / 26)
        base = (math.cos(a) * 0.04, 0.38 + 0.22 * (i / 26), math.sin(a) * 0.04)
        d = (math.cos(a), lift, math.sin(a))
        o.append(leaf(base, d, 0.25 + 0.1 * rnd.random(), 0.06 + 0.018 * rnd.random(), ['#3f9a54', '#6ab85a', '#2f8448'][i % 3], droop=0.55 - 0.3 * (i / 26)))
    return o


@asset('floorlamp')
def floorlamp():
    return [lathe([(0.18, 0), (0.18, 0.025), (0.12, 0.04), (0.04, 0.07), (0.022, 0.1)], 'metal', '#5a4a50'),
            cyl((0, 0.76, 0), 0.036, 1.42, 'metal', '#5a4a50'), sphere((0, 0.9, 0), 0.07, 'metal', '#c8a24a'),
            lathe([(0.25, 1.39), (0.235, 1.43), (0.155, 1.72)], 'lit', '#f2d27a', cap=False, seg=40),
            torus((0, 1.4, 0), 0.246, 0.013, 'metal', '#c8a24a', rot=(math.pi / 2, 0, 0)),
            torus((0, 1.715, 0), 0.157, 0.011, 'metal', '#c8a24a', rot=(math.pi / 2, 0, 0))]


def shelf(w, n, seed):
    def h(i):
        v = math.sin(i * 127.1 + 311.7) * 43758.5453
        return v - math.floor(v)

    def fn():
        c = '#8a5a32'
        o = [box((0, n * 0.21, -0.13), (w, n * 0.42 + 0.06, 0.03), 'back', '#5a3a24', bevel=0.006)]
        for k in (-1, 1):
            o.append(box((k * w / 2, n * 0.21, 0), (0.05, n * 0.42 + 0.1, 0.32), 'main', c, bevel=0.016))
        for i in range(n + 1):
            o.append(box((0, i * 0.42, 0), (w, 0.045, 0.3), 'main', c, bevel=0.012))
        cols = ['#d8503a', '#3f8ad8', '#f2b234', '#3f9a5a', '#a862c8', '#f4ead6']
        for j in range(n):
            x, i = -w / 2 + 0.1, 0
            while x < w / 2 - 0.14:
                bw, bh = 0.05 + h(seed + j * 17 + i) * 0.07, 0.2 + h(seed + i + j) * 0.12
                col = cols[(i + j * 2 + seed) % 6]
                tilt = -0.18 if (i * 3 + j + seed) % 7 == 0 else 0
                y = j * 0.42 + bh / 2 + 0.025
                o.append(box((x + bw / 2, y, 0.005), (bw * 0.86, bh, 0.2), 'book', col, r=(0, 0, tilt), bevel=0.012))
                for yy in (y + bh * 0.3, y - bh * 0.3):
                    o.append(box((x + bw / 2, yy, 0.106), (bw * 0.7, 0.012, 0.006), 'band', '#f4ead6' if col != '#f4ead6' else '#d8503a', r=(0, 0, tilt), bevel=0.002))
                x += bw + 0.006
                i += 1
        return o
    ASSETS[f'shelf_{f2(w)}_{n}_{seed}'] = (fn, None, 0.25, 0.14)


@asset('bed')
def bed():
    wood, cover = '#8a5a32', '#d8503a'
    o = [box((0, 0.2, 0), (1.7, 0.22, 1.16), 'wood', wood, bevel=0.035),
         box((0, 0.41, 0), (1.62, 0.2, 1.08), 'sheet', CREAM, bevel=0.08, seg=4),
         box((0.29, 0.5, 0), (1.06, 0.13, 1.16), 'main', cover, bevel=0.062, seg=4),
         box((0.29, 0.4, 0.575), (1.06, 0.26, 0.05), 'main', cover, bevel=0.024),
         box((-0.22, 0.56, 0), (0.14, 0.07, 1.17), 'sheet', CREAM, bevel=0.032),
         sphere((-0.57, 0.575, -0.02), (0.42, 0.17, 0.76), 'pillow', '#dfe8ff', r=(0, 0.1, 0.06))]
    for k in range(3):
        o.append(tube([(-0.12 + k * 0.34, 0.568, -0.56), (-0.06 + k * 0.34, 0.575, 0), (-0.14 + k * 0.34, 0.567, 0.57)], 0.009, 'stitch', '#f2b234', seg=8))
    for x, hh in ((-0.9, 1.08), (0.88, 0.68)):
        for z in (-0.57, 0.57):
            o.append(cyl((x, hh / 2, z), 0.11, hh, 'wood', wood))
            o.append(sphere((x, hh + 0.035, z), 0.12, 'wood', wood))
        o.append(box((x, hh - 0.14, 0), (0.07, 0.2, 1.1), 'wood', wood, bevel=0.03))
        for z in (-0.33, -0.11, 0.11, 0.33):
            o.append(cyl((x, (hh - 0.2) / 2 + 0.12, z), 0.05, hh - 0.44, 'wood', wood))
    return o


def fridge_body():
    o = [box((0, 0.955, 0), (0.92, 1.89, 0.64), 'main', '#e8f0f2', bevel=0.09, seg=5),
         box((0, 1.61, 0.315), (0.88, 0.54, 0.04), 'main', '#e8f0f2', bevel=0.019),
         box((0, 0.66, 0.315), (0.88, 1.26, 0.04), 'main', '#e8f0f2', bevel=0.019)]
    for y, h_ in ((1.58, 0.34), (0.95, 0.5)):
        o.append(tube([(-0.36, y + h_ / 2, 0.335), (-0.36, y + h_ / 2 - 0.04, 0.38), (-0.36, y - h_ / 2 + 0.04, 0.38), (-0.36, y - h_ / 2, 0.335)], 0.018, 'handle', '#a8b4bc', seg=10))
    o.append(sphere((0.07, 1.22, 0.352), (0.07, 0.07, 0.03), 'magnet', '#d8342a'))
    for x, y, c in ((0.28, 1.66, '#f2b234'), (-0.1, 1.7, '#3f8ad8'), (0.3, 0.52, '#3f9a5a')):
        o.append(box((x, y, 0.338), (0.1, 0.1, 0.022), 'magnet', c, bevel=0.01))
    for x in (-0.36, 0.36):
        o.append(cyl((x, 0.012, 0.22), 0.07, 0.024, 'foot', INKY))
    return o


ASSETS['fridge'] = (fridge_body, 0.0, 0.35, 0.13)


def counter(w):
    def fn():
        o = [box((0, 0.37, 0), (w, 0.62, 0.54), 'main', '#5a8ab0', bevel=0.015),
             box((0, 0.035, -0.02), (w - 0.06, 0.07, 0.5), 'foot', '#3a3040', bevel=0.006),
             box((0, 0.712, 0.02), (w + 0.09, 0.07, 0.65), 'top', '#e8dcc8', bevel=0.03)]
        n = max(1, round(w / 0.55))
        for i in range(n):
            x, dw = -w / 2 + (i + 0.5) * w / n, w / n - 0.06
            o.append(box((x, 0.33, 0.278), (dw, 0.5, 0.03), 'main', '#5a8ab0', bevel=0.012))
            o.append(box((x, 0.31, 0.294), (dw - 0.11, 0.36, 0.014), 'main', '#5a8ab0', bevel=0.007))
            o.append(tube([(x - 0.07, 0.53, 0.3), (x - 0.06, 0.53, 0.33), (x + 0.06, 0.53, 0.33), (x + 0.07, 0.53, 0.3)], 0.012, 'handle', '#f4ead6', seg=8))
        return o
    ASSETS[f'counter_{f2(w)}'] = (fn, 0.0, 0.3, 0.13)


def crate(w, h_, d):
    def fn():
        o = [box((0, h_ / 2, 0), (w, h_, d), 'main', '#c79a5c', bevel=0.022),
             box((0, h_ + 0.004, 0), (0.1, 0.012, d + 0.004), 'tape', '#e8d0a0', bevel=0.004),
             box((0, h_ / 2, d / 2 + 0.003), (0.1, h_ - 0.02, 0.008), 'tape', '#e8d0a0', bevel=0.002)]
        for k in (-1, 1):
            o.append(box((k * w * 0.26, h_ + 0.002, 0), (w * 0.46, 0.01, d * 0.96), 'main', '#c79a5c', bevel=0.004))
        return o
    ASSETS[f'crate_{f2(w)}x{f2(h_)}x{f2(d)}'] = (fn, 0.0, 0.25, 0.12)


@asset('cake', sub=0, dist=0.1)
def cake():
    o = [lathe([(0.06, 0), (0.05, 0.012), (0.22, 0.018), (0.225, 0.032), (0.2, 0.034)], 'plate', '#dfe4f0'),
         cyl((0, 0.095, 0), 0.34, 0.125, 'sponge', '#f4d890', bevel=0.022),
         cyl((0, 0.095, 0), 0.346, 0.022, 'jam', '#c8384a', bevel=0.008),
         cyl((0, 0.163, 0), 0.36, 0.035, 'main', '#e07a9a', bevel=0.016)]
    for i in range(18):
        a = i / 18 * math.tau
        o.append(tube([(math.sin(a) * 0.172, 0.16, math.cos(a) * 0.172), (math.sin(a) * 0.178, 0.13 - 0.012 * (i % 3), math.cos(a) * 0.178)], 0.014, 'main', '#e07a9a', seg=8, r1=0.011, steps=2))
    for i in range(7):
        a = i * 0.9
        o.append(sphere((math.cos(a) * 0.13, 0.2, math.sin(a) * 0.13), 0.048, 'cherry', '#d8342a'))
        o.append(tube([(math.cos(a) * 0.13, 0.22, math.sin(a) * 0.13), (math.cos(a) * 0.15, 0.25, math.sin(a) * 0.13)], 0.004, 'stem', '#3f7a3a', seg=6, steps=2))
    for i in range(5):
        a = i * 1.26 + 0.4
        x, z = math.cos(a) * 0.06, math.sin(a) * 0.06
        o.append(cyl((x, 0.225, z), 0.018, 0.09, 'candle', ['#6ac0ff', '#f2b234', '#a862c8'][i % 3]))
        o.append(sphere((x, 0.292, z), (0.018, 0.034, 0.018), 'lit', '#ffd040'))
    return o


@asset('stool')
def stool():
    o = [cyl((0, 0.42, 0), 0.36, 0.07, 'main', WOOD, bevel=0.028)]
    for a in (0.6, 2.2, 3.8, 5.4):
        o.append(tube([(math.cos(a) * 0.15, 0.0, math.sin(a) * 0.15), (math.cos(a) * 0.1, 0.4, math.sin(a) * 0.1)], 0.02, 'leg', '#5a3a24', seg=10))
    o.append(torus((0, 0.15, 0), 0.128, 0.009, 'leg', '#5a3a24', rot=(math.pi / 2, 0, 0)))
    return o


# ---------------------------------------------------------------- vehicles
def wheel_objs(x, y, z, r, spokes=5):
    s = 1 if z >= 0 else -1
    o = [torus((x, y, z), r - 0.068, 0.068, 'tyre', '#24222c', seg=36, seg2=14, scale=(1, 1, 1.2)),
         cyl((x, y, z + s * 0.025), (r - 0.1) * 2, 0.08, 'rim', '#8a94a0', r=(math.pi / 2, 0, 0)),
         torus((x, y, z + s * 0.072), r - 0.105, 0.016, 'hub', '#dfe4ea', seg=32),
         cyl((x, y, z + s * 0.085), r * 0.34, 0.04, 'hub', '#dfe4ea', r=(math.pi / 2, 0, 0))]
    for i in range(spokes):
        a = i / spokes * math.tau + 0.3
        o.append(tube([(x, y, z + s * 0.072), (x + math.cos(a) * (r - 0.11), y + math.sin(a) * (r - 0.11), z + s * 0.07)], 0.018, 'hub', '#dfe4ea', seg=8, r1=0.012, steps=2))
    return o


ASSETS['wheel_0.16'] = (lambda: wheel_objs(0, 0, 0, 0.16), None, 0.1, 0)


def profile_body(outline, depth, slot, color, round_=0.14):
    """a car shell: side profile extruded to `depth`, with generously rounded edges"""
    return prism(outline, depth, slot, color, bevel=round_)


def smooth_profile(pts, steps=7):
    P = [Vector((x, y, 0)) for x, y in pts]
    out = []
    n = len(P)
    for i in range(n):
        p0, p1, p2, p3 = P[i - 1], P[i], P[(i + 1) % n], P[(i + 2) % n]
        for k in range(steps):
            t = k / steps
            q = 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3)
            out.append((q.x, q.y))
    return out


def car(kind):
    def fn():
        paint = '#e0302a'
        glass = '#9ad8f8'
        o = []
        if kind == 'sport':
            body = [(-1.17, 0.3), (-1.18, 0.56), (-0.95, 0.62), (-0.45, 0.62), (0.45, 0.6), (1.05, 0.5), (1.45, 0.38), (1.47, 0.27), (1.25, 0.2), (0.2, 0.2), (-0.9, 0.2)]
            o.append(profile_body(smooth_profile(body), 1.0, 'main', paint, 0.12))
            cab = [(-0.75, 0.57), (-0.52, 0.8), (-0.1, 0.86), (0.22, 0.8), (0.62, 0.57), (0.1, 0.55)]
            o.append(profile_body(smooth_profile(cab, 6), 0.8, 'main', paint, 0.11))
            for z in (-0.405, 0.405):
                o.append(prism([(-0.6, 0.62), (-0.46, 0.76), (-0.14, 0.8), (-0.13, 0.62)], 0.012, 'glass', glass, p=(0, 0, z), bevel=0.003))
                o.append(prism([(-0.07, 0.62), (-0.08, 0.8), (0.18, 0.76), (0.45, 0.62)], 0.012, 'glass', glass, p=(0, 0, z), bevel=0.003))
            o.append(box((0.42, 0.7, 0), (0.46, 0.045, 0.7), 'glass', glass, r=(0, 0, -0.53), bevel=0.018))
            o.append(box((-1.12, 0.76, 0), (0.22, 0.05, 1.06), 'spoiler', '#24222c', bevel=0.022))
            for z in (-0.4, 0.4):
                o.append(box((-1.09, 0.67, z), (0.08, 0.17, 0.06), 'spoiler', '#24222c', bevel=0.012))
            for z in (-0.52, 0.52):
                o.append(box((0.03, 0.235, z * 0.965), (1.0, 0.07, 0.05), 'trim2', '#24222c', bevel=0.02))
                o.append(box((-0.05, 0.47, z * 0.998), (1.5, 0.03, 0.008), 'stripe', CREAM, bevel=0.003))
                o.append(box((0.22, 0.52, z * 0.99), (0.13, 0.03, 0.022), 'hub', '#dfe4ea', bevel=0.01))
                o.append(sphere((0.52, 0.65, z * 0.92), (0.1, 0.075, 0.16), 'main', paint))
            lx, ly, tx = 1.38, 0.41, -1.18
        else:
            body = [(-1.14, 0.3), (-1.16, 0.52), (-0.95, 0.68), (-0.55, 0.65), (0.4, 0.66), (0.86, 0.72), (1.12, 0.58), (1.16, 0.3), (0.5, 0.24), (-0.5, 0.24)]
            o.append(profile_body(smooth_profile(body), 0.94, 'main', paint, 0.17))
            cab = [(-0.68, 0.62), (-0.56, 1.0), (-0.16, 1.14), (0.24, 1.02), (0.44, 0.64), (-0.1, 0.58)]
            o.append(profile_body(smooth_profile(cab, 6), 0.84, 'main', paint, 0.15))
            for z in (-0.428, 0.428):
                o.append(prism([(-0.54, 0.74), (-0.46, 0.95), (-0.18, 1.04), (-0.17, 0.74)], 0.012, 'glass', '#bfe4f8', p=(0, 0, z), bevel=0.003))
                o.append(prism([(-0.1, 0.74), (-0.11, 1.04), (0.17, 0.95), (0.3, 0.74)], 0.012, 'glass', '#bfe4f8', p=(0, 0, z), bevel=0.003))
            for x in (-0.74, 0.8):
                for z in (-0.46, 0.46):
                    o.append(torus((x, 0.27, z), 0.315, 0.055, 'main', paint, seg=36, seg2=10, scale=(1, 1, 1.3)))
            o.append(box((0, 0.27, 0), (2.3, 0.07, 0.98), 'hub', '#dfe4ea', bevel=0.03))
            for x in (-1.17, 1.18):
                o.append(box((x, 0.33, 0), (0.09, 0.09, 0.96), 'hub', '#dfe4ea', bevel=0.04))
            for i in range(4):
                o.append(box((1.15, 0.42 + i * 0.045, 0), (0.02, 0.018, 0.4), 'hub', '#dfe4ea', bevel=0.007))
            lx, ly, tx = 1.1, 0.53, -1.13
        for z in (-0.33, 0.33):
            o.append(sphere((lx, ly, z), (0.12, 0.13, 0.17), 'lit', '#fff2b0'))
            o.append(torus((lx + 0.012, ly, z), 0.076, 0.012, 'hub', '#dfe4ea', rot=(0, math.pi / 2, 0), seg=24, seg2=8))
            o.append(box((tx, 0.47, z), (0.05, 0.09, 0.18), 'tail', '#d8342a', bevel=0.018))
        for x in (-0.74, 0.8):
            for z in (-0.47, 0.47):
                o.append(cyl((x, 0.27, z * 0.9), 0.6, 0.2, 'arch', '#1c1a22', r=(math.pi / 2, 0, 0)))
                o += wheel_objs(x, 0.26, z * 1.06, 0.26)
        return o
    ASSETS[f'car_{kind}'] = (fn, 0.0, 0.3, 0.13)


@asset('bicycle', sub=0.08, dist=0.15)
def bicycle():
    c = '#2a62c8'
    o = []
    for x in (-0.52, 0.52):
        o.append(torus((x, 0.32, 0), 0.292, 0.03, 'tyre', '#2a2830', seg=48, seg2=12))
        o.append(torus((x, 0.32, 0), 0.258, 0.012, 'metal', STEEL, seg=48, seg2=8))
        for i in range(12):
            a = i / 12 * math.tau
            o.append(tube([(x, 0.32, 0.02 * (-1) ** i), (x + math.cos(a) * 0.256, 0.32 + math.sin(a) * 0.256, 0)], 0.0045, 'metal', STEEL, seg=6, cap=False, steps=2))
        o.append(cyl((x, 0.32, 0), 0.07, 0.09, 'metal', STEEL, r=(math.pi / 2, 0, 0)))
        o.append(torus((x, 0.32, 0), 0.34, 0.017, 'main', c, seg=48, seg2=8) if False else tube([(x + math.cos(a) * 0.345, 0.32 + math.sin(a) * 0.345, 0) for a in (0.5, 1.0, 1.57, 2.15, 2.65)], 0.018, 'main', c, seg=10))

    def bar(a, b, slot='main', col=c, t=0.022):
        o.append(tube([(a[0], a[1], 0), (b[0], b[1], 0)], t, slot, col, seg=12, steps=3))
    bar((-0.52, 0.32), (-0.12, 0.34)); bar((-0.12, 0.34), (-0.26, 0.74)); bar((-0.52, 0.32), (-0.24, 0.68)); bar((-0.12, 0.34), (0.36, 0.68))
    bar((-0.24, 0.7), (0.36, 0.7)); bar((0.52, 0.32), (0.34, 0.82)); bar((0.34, 0.82), (0.26, 0.9), 'metal', STEEL, 0.016)
    o.append(tube([(0.26, 0.9, -0.14), (0.27, 0.9, 0), (0.26, 0.9, 0.14)], 0.014, 'metal', STEEL, seg=10))
    for z in (-0.14, 0.14):
        o.append(tube([(0.26, 0.9, z), (0.2, 0.88, z * 1.15)], 0.022, 'grip', '#2a2830', seg=10, steps=2))
    o.append(sphere((-0.27, 0.775, 0), (0.25, 0.065, 0.11), 'seat', '#5a3a24'))
    o.append(torus((-0.12, 0.34, 0.05), 0.085, 0.012, 'metal', STEEL, seg=28, seg2=8))
    o.append(tube([(-0.12, 0.34, 0.07), (-0.06, 0.23, 0.09)], 0.012, 'metal', STEEL, seg=8, steps=2))
    o.append(box((-0.06, 0.225, 0.11), (0.1, 0.028, 0.06), 'grip', '#2a2830', bevel=0.01))
    # basket with slats
    for y in (0.6, 0.68, 0.76):
        k = 0.86 + (y - 0.6)
        pts = [(0.54 - 0.11 * k, y, 0.02 - 0.11 * k), (0.54 + 0.11 * k, y, 0.02 - 0.11 * k), (0.54 + 0.11 * k, y, 0.02 + 0.11 * k), (0.54 - 0.11 * k, y, 0.02 + 0.11 * k)]
        for i in range(4):
            o.append(tube([pts[i], pts[(i + 1) % 4]], 0.013, 'basket', '#a8703a', seg=8, steps=2))
    for i in range(5):
        x = 0.45 + i * 0.045
        o.append(tube([(x, 0.6, 0.12), (x * 1.05 - 0.027, 0.76, 0.15)], 0.009, 'basket', '#c89058', seg=8, steps=2))
    o.append(box((0.54, 0.595, 0.02), (0.18, 0.02, 0.18), 'basket', '#a8703a', bevel=0.006))
    return o


def moto():
    c = '#d8342a'
    o = []
    for x in (-0.48, 0.48):
        o += wheel_objs(x, 0.23, 0, 0.23, 6)
    shell_ = [(-0.62, 0.46), (-0.58, 0.62), (-0.18, 0.62), (0.0, 0.5), (0.2, 0.7), (0.34, 0.68), (0.36, 0.5), (0.18, 0.32), (-0.24, 0.34)]
    o.append(profile_body(smooth_profile(shell_, 6), 0.24, 'main', c, 0.085))
    o.append(box((-0.27, 0.66, 0), (0.48, 0.08, 0.19), 'seat', '#2a2830', bevel=0.038))
    o.append(box((-0.07, 0.34, 0), (0.28, 0.2, 0.17), 'engine', '#8a94a0', bevel=0.04))
    for i in range(3):
        o.append(box((-0.07, 0.3 + i * 0.05, 0), (0.3, 0.016, 0.19), 'metal', '#dfe4ea', bevel=0.006))
    for z in (-0.09, 0.09):
        o.append(tube([(0.48, 0.23, z), (0.33, 0.66, z * 0.7), (0.29, 0.8, z * 0.4)], 0.022, 'metal', '#dfe4ea', seg=10))
    o.append(tube([(-0.62, 0.27, 0.13), (-0.25, 0.23, 0.13), (0.06, 0.3, 0.12)], 0.035, 'metal', '#dfe4ea', seg=12))
    o.append(tube([(0.29, 0.82, -0.2), (0.3, 0.8, 0), (0.29, 0.82, 0.2)], 0.015, 'metal', '#dfe4ea', seg=10))
    for z in (-0.2, 0.2):
        o.append(tube([(0.29, 0.82, z), (0.24, 0.82, z * 1.2)], 0.025, 'grip', '#2a2830', seg=10, steps=2))
    o.append(sphere((0.42, 0.7, 0), (0.15, 0.16, 0.15), 'main', c))
    o.append(sphere((0.475, 0.7, 0), (0.07, 0.11, 0.11), 'lit', '#fff2b0'))
    o.append(box((-0.62, 0.52, 0), (0.06, 0.07, 0.12), 'tail', '#c8201a', bevel=0.02))
    o.append(box((-0.55, 0.64, 0), (0.22, 0.05, 0.2), 'metal', '#dfe4ea', bevel=0.02))
    for x_ in o:   # same footprint as the piece it replaces
        xform(x_, s=(1.2, 1.25, 1.2))
    return o


ASSETS['moto'] = (moto, 0.0, 0.2, 0.09)


# ---------------------------------------------------------------- street and facades
def block(w, hh, d, lit_):
    def h(i):
        v = math.sin(i * 127.1 + 311.7) * 43758.5453
        return v - math.floor(v)

    def fn():
        trim = '#f4ead6'
        o = [box((0, hh / 2, 0), (w, hh, d), 'main', '#d8785a', bevel=0.035),
             box((0, hh + 0.05, 0), (w + 0.14, 0.09, d + 0.14), 'trim', trim, bevel=0.03),
             box((0, hh + 0.12, 0), (w + 0.06, 0.07, d + 0.06), 'trim', trim, bevel=0.024),
             box((0, 0.11, d / 2 + 0.012), (w + 0.04, 0.22, 0.05), 'base', '#8a7a78', bevel=0.016)]
        for k in (-1, 1):
            o.append(box((k * (w / 2 - 0.045), hh / 2, d / 2 + 0.012), (0.1, hh, 0.04), 'trim', trim, bevel=0.018))
        for i in range(int((w - 0.2) / 0.16)):
            o.append(box((-w / 2 + 0.18 + i * 0.16, hh - 0.04, d / 2 + 0.03), (0.07, 0.09, 0.07), 'trim', trim, bevel=0.016))
        n = int(w / 0.55)
        for j in range(int((hh - 0.7) / 0.62)):
            for i in range(n):
                x, y = -w / 2 + (i + 0.5) * w / n, 1.05 + j * 0.62
                on = lit_ and h(i * 7 + j * 13 + w) > 0.55
                z = d / 2
                o.append(box((x, y, z + 0.004), (0.29, 0.34, 0.016), 'lit' if on else 'glass', '#ffd880' if on else '#3a5a80', bevel=0.004))
                for dx, dy, sx, sy in ((0, 0.185, 0.37, 0.045), (-0.165, 0, 0.04, 0.36), (0.165, 0, 0.04, 0.36), (0, 0, 0.018, 0.34), (0, 0.02, 0.3, 0.016)):
                    o.append(box((x + dx, y + dy, z + 0.022), (sx, sy, 0.04), 'trim', trim, bevel=0.01))
                o.append(box((x, y - 0.2, z + 0.05), (0.42, 0.05, 0.11), 'trim', trim, bevel=0.018))
                if (i + j * 2 + int(w * 10)) % 5 == 0:
                    o.append(box((x, y - 0.14, z + 0.08), (0.34, 0.075, 0.08), 'planter', '#a8503a', bevel=0.018))
                    for k in range(5):
                        o.append(sphere((x - 0.13 + k * 0.065, y - 0.09 + 0.012 * (k % 2), z + 0.09), 0.065, 'flower', '#4f9a4a' if k % 2 == 0 else '#e07a9a', u=12, v=8))
        return o
    ASSETS[f'block_{f2(w)}x{f2(hh)}x{f2(d)}{"_lit" if lit_ else ""}'] = (fn, 0.0, 0.3, 0.22)


@asset('tree', dist=0.5, sub=0.14)
def tree():
    o = [tube([(0, 0, 0), (0.02, 0.5, 0), (-0.01, 1.05, 0)], 0.1, 'trunk', '#7a5234', seg=14, r1=0.06),
         tube([(0, 0.75, 0), (-0.22, 1.05, 0.03)], 0.045, 'trunk', '#7a5234', seg=10, r1=0.025),
         tube([(0, 0.82, 0), (0.24, 1.1, -0.02)], 0.042, 'trunk', '#7a5234', seg=10, r1=0.022)]
    rnd = random.Random(9)
    for x, y, z, k, col in ((0, 1.35, 0, 0.9, '#4f9a4a'), (-0.36, 1.12, 0.1, 0.62, '#6ab04a'), (0.37, 1.15, -0.05, 0.66, '#4f9a4a'), (0.05, 1.75, 0, 0.62, '#6ab04a')):
        masses = [sphere((x, y, z), (k * 0.86, k * 0.74, k * 0.86), 'main' if col == '#4f9a4a' else 'leaf2', col)]
        for i in range(22):
            yy = 1 - 2 * (i + 0.5) / 22
            a = i * 2.399963
            r = math.sqrt(1 - yy * yy)
            s = k * (0.3 + 0.1 * rnd.random())
            masses.append(sphere((x + math.sin(a) * r * k * 0.4, y + yy * k * 0.34, z + math.cos(a) * r * k * 0.4), (s, s * 0.9, s), 'leaf2', col, u=12, v=9))
        o.append(melt(masses, voxel=0.028, smooth=2, keep=0.4))
    return o


@asset('streetlamp', sub=0.15)
def streetlamp():
    iron = '#3a3a4a'
    return [lathe([(0.15, 0), (0.14, 0.05), (0.08, 0.09), (0.07, 0.3), (0.045, 0.36), (0.038, 2.4), (0.06, 2.46), (0.035, 2.52)], 'metal', iron, seg=20),
            torus((0, 0.36, 0), 0.05, 0.016, 'metal', iron, rot=(math.pi / 2, 0, 0)),
            lathe([(0.06, 2.5), (0.12, 2.62), (0.14, 2.76), (0.1, 2.8)], 'lit', '#f4f0e0', seg=8, smooth=False),
            lathe([(0.19, 2.79), (0.17, 2.83), (0.05, 2.92), (0.015, 2.95)], 'metal', iron, seg=16), sphere((0, 2.97, 0), 0.05, 'metal', iron)] + \
        [tube([(math.sin(a) * 0.065, 2.5, math.cos(a) * 0.065), (math.sin(a) * 0.145, 2.77, math.cos(a) * 0.145)], 0.008, 'metal', iron, seg=6, steps=2) for a in (i / 8 * math.tau + 0.39 for i in range(8))]


@asset('bench')
def bench():
    wood, iron = '#b8743a', '#3a3a4a'
    o = []
    for i in range(3):
        o.append(box((0, 0.41, -0.13 + i * 0.14), (1.5, 0.05, 0.12), 'main', wood, bevel=0.022))
    for i in range(2):
        o.append(box((0, 0.62 + i * 0.17, -0.25 - i * 0.015), (1.5, 0.13, 0.04), 'main', wood, r=(-0.1, 0, 0), bevel=0.019))
    for x in (-0.66, 0.66):
        o.append(tube([(x, 0.0, -0.18), (x, 0.38, -0.2), (x, 0.88, -0.31)], 0.032, 'metal', iron, seg=10))
        o.append(tube([(x, 0.0, 0.2), (x, 0.2, 0.13), (x, 0.37, 0.17)], 0.03, 'metal', iron, seg=10))
        o.append(tube([(x, 0.37, -0.2), (x, 0.375, 0.18)], 0.028, 'metal', iron, seg=10, steps=2))
        o.append(tube([(x, 0.62, -0.25), (x, 0.6, 0.02), (x, 0.55, 0.16), (x, 0.4, 0.15)], 0.024, 'metal', iron, seg=10))
    return o


# ---------------------------------------------------------------- shop and purchase props
def bread():
    o = [sphere((0, 0, 0), (0.17, 0.105, 0.115), 'crust', '#d89040')]
    for x in (-0.035, 0.012, 0.058):
        o.append(tube([(x - 0.018, 0.045, -0.035), (x, 0.055, 0.005), (x + 0.018, 0.043, 0.04)], 0.0085, 'crumb', '#f8d890', seg=8, r1=0.006))
    return o


ASSETS['bread'] = (bread, None, 0.05, 0)


def oven():
    brick = ['#b8523a', '#a8462f', '#c26044']
    o = [box((0, 0.35, 0), (1.5, 0.7, 0.8), 'wall', '#8a4a38', bevel=0.03),
         box((0, 0.73, 0.02), (1.62, 0.09, 0.9), 'stone', '#d8ccc0', bevel=0.035)]
    for j in range(7):
        for i in range(8):
            x = -0.66 + i * 0.19 + (0.095 if j % 2 else 0)
            if x > 0.72:
                continue
            o.append(box((x, 0.06 + j * 0.095, 0.405), (0.17, 0.08, 0.04), 'brick', brick[(i * 2 + j) % 3], bevel=0.018))
    dome = [(-0.72, 0.77), (-0.72, 1.1)] + [(-0.72 * math.cos(a), 1.1 + 0.62 * math.sin(a)) for a in (k / 14 * math.pi for k in range(1, 14))] + [(0.72, 1.1), (0.72, 0.77)]
    o.append(prism(dome, 0.6, 'wall', '#8a4a38', p=(0, 0, -0.06), bevel=0.04))
    for ring, (rx, ry, n) in enumerate(((0.44, 0.42, 13), (0.64, 0.57, 19))):
        for i in range(n):
            a = (i + 0.5) / n * math.pi
            o.append(box((-math.cos(a) * rx, 0.97 + math.sin(a) * ry, 0.25), (0.15, 0.085, 0.07), 'brick', brick[(i + ring) % 3], r=(0, 0, -a + math.pi / 2), bevel=0.016))
    mouth = [(-0.36, 0.8)] + [(-0.36 * math.cos(a), 0.98 + 0.33 * math.sin(a)) for a in (k / 16 * math.pi for k in range(17))] + [(0.36, 0.8)]
    o.append(prism(mouth, 0.03, 'dark', '#2a1410', p=(0, 0, 0.245), bevel=0.004))
    for i, (x, h_) in enumerate(((-0.2, 0.2), (-0.07, 0.3), (0.06, 0.24), (0.19, 0.17))):
        o.append(lathe([(0.055, 0), (0.075, h_ * 0.3), (0.035, h_ * 0.7), (0.002, h_)], 'lit', '#ff7a20', p=(x, 0.81, 0.27), sz=0.3))
        o.append(lathe([(0.03, 0), (0.04, h_ * 0.25), (0.002, h_ * 0.6)], 'lit', '#ffd040', p=(x, 0.81, 0.29), sz=0.3))
    for x in (-0.18, 0.12):
        o.append(tube([(x - 0.14, 0.82, 0.3), (x + 0.16, 0.84, 0.29)], 0.028, 'log', '#5a3420', seg=10))
    o.append(box((0.0, 1.98, -0.1), (0.3, 0.6, 0.3), 'brick', brick[1], bevel=0.03))
    return o


ASSETS['oven'] = (oven, 0.0, 0.3, 0.15)


@asset('register', floor=None, sub=0.05, dist=0.12)
def register():
    o = [box((0, 0.06, 0), (0.46, 0.12, 0.34), 'main', '#c8503a', bevel=0.028),
         box((0, 0.17, -0.02), (0.4, 0.1, 0.28), 'main', '#c8503a', r=(0.18, 0, 0), bevel=0.04),
         box((0, 0.3, -0.1), (0.28, 0.13, 0.07), 'main', '#c8503a', bevel=0.022),
         box((0, 0.305, -0.062), (0.22, 0.075, 0.012), 'lit', '#c8ffd8', bevel=0.004),
         torus((0, 0.366, -0.1), 0.06, 0.012, 'brass', '#e8c060', seg=20, seg2=8, scale=(1.8, 0.5, 1))]
    for j in range(3):
        for i in range(5):
            o.append(cyl((-0.12 + i * 0.06, 0.232 - j * 0.019, -0.04 + j * 0.062), 0.038, 0.022, 'key', CREAM if (i + j) % 4 else '#f2b234', r=(0.18, 0, 0), bevel=0.007))
    o.append(box((0, 0.045, 0.172), (0.36, 0.06, 0.012), 'brass', '#e8c060', bevel=0.005))
    o.append(sphere((0, 0.045, 0.184), 0.03, 'dark', INKY))
    return o


@asset('sneaker', floor=None, sub=0, dist=0.05)
def sneaker():
    o = [box((0, 0.022, 0), (0.29, 0.044, 0.13), 'sole', CREAM, bevel=0.021),
         sphere((0.06, 0.07, 0), (0.17, 0.09, 0.122), 'main', '#e0302a'),
         box((-0.06, 0.085, 0), (0.16, 0.085, 0.118), 'main', '#e0302a', bevel=0.038),
         torus((-0.075, 0.128, 0), 0.043, 0.014, 'sole', CREAM, rot=(math.pi / 2, 0, 0), seg=20, seg2=8),
         tube([(-0.09, 0.075, 0.062), (0.02, 0.055, 0.064), (0.09, 0.08, 0.055)], 0.008, 'sole', CREAM, seg=8)]
    for x in (0.01, 0.045, 0.08):
        o.append(tube([(x, 0.112 - (x - 0.01) * 0.35, -0.03), (x, 0.112 - (x - 0.01) * 0.35, 0.03)], 0.006, 'lace', '#ffffff', seg=6, steps=2))
    return o


def gem(p=(0, 0, 0), s=1.0, color='#ff4a6a'):
    o = lathe([(0.002, -0.07), (0.055, 0), (0.036, 0.028), (0.002, 0.03)], 'main', color, seg=8, smooth=False)
    return xform(o, p, s=(s, s, s))


ASSETS['jewel'] = (lambda: [gem()], None, 0.03, 0)


@asset('crown', floor=None, sub=0, dist=0.05)
def crown():
    gold = '#f2c040'
    o = [lathe([(0.105, 0), (0.115, 0.018), (0.108, 0.06), (0.112, 0.07)], 'gold', gold, seg=40, cap=False)]
    apply_mod(o[0], 'SOLIDIFY', thickness=0.012, offset=0)
    for i in range(8):
        a = i / 8 * math.tau
        x, z = math.sin(a) * 0.105, math.cos(a) * 0.105
        o.append(lathe([(0.025, 0), (0.012, 0.045), (0.004, 0.075)], 'gold', gold, p=(x, 0.06, z), seg=12))
        o.append(sphere((x, 0.142, z), 0.026, 'gold', gold))
        o.append(sphere((math.sin(a + 0.39) * 0.115, 0.032, math.cos(a + 0.39) * 0.115), 0.028, 'gem', ['#ff3a5a', '#30d880', '#6ac0ff'][i % 3]))
    o.append(torus((0, 0.005, 0), 0.108, 0.01, 'gold', gold, rot=(math.pi / 2, 0, 0)))
    o.append(sphere((0, 0.04, 0), (0.18, 0.12, 0.18), 'velvet', '#a8203a'))
    return o


@asset('watch', floor=None, sub=0, dist=0.06)
def watch():
    o = [lathe([(0.07, 0), (0.05, 0.025), (0.04, 0.06)], 'stand', '#3a2430', seg=24),
         cyl((0, 0.1, 0), 0.1, 0.1, 'stand', '#e8dcc8', r=(0, 0, math.pi / 2), bevel=0.03),
         torus((0, 0.1, 0), 0.054, 0.016, 'strap', '#2a2430', rot=(0, math.pi / 2, 0), seg=28, seg2=8),
         cyl((0, 0.105, 0.062), 0.1, 0.03, 'gold', '#f2c040', r=(math.pi / 2, 0, 0), bevel=0.01),
         cyl((0, 0.105, 0.08), 0.076, 0.008, 'dial', CREAM, r=(math.pi / 2, 0, 0), bevel=0.002),
         tube([(0, 0.105, 0.086), (0, 0.135, 0.086)], 0.004, 'dark', INKY, seg=6, steps=2),
         tube([(0, 0.105, 0.086), (0.022, 0.096, 0.086)], 0.004, 'dark', INKY, seg=6, steps=2),
         cyl((0.056, 0.105, 0.062), 0.016, 0.018, 'gold', '#f2c040', r=(0, 0, math.pi / 2), bevel=0.004)]
    return o


@asset('balloon', floor=None, sub=0, dist=0.1)
def balloon():
    return [lathe([(0.012, -0.215), (0.07, -0.19), (0.14, -0.11), (0.17, 0.02), (0.155, 0.12), (0.1, 0.19), (0.002, 0.212)], 'main', '#d8503a'),
            lathe([(0.035, -0.245), (0.012, -0.215)], 'main', '#d8503a', seg=12)]


for _w in (1.75, 1.9):
    sofa(_w)
for _w, _d, _h, _c in ((1.25, .6, .62, False), (.6, .45, .52, False), (.9, .7, .62, True), (1.4, .7, .62, False), (1.0, .7, .62, True), (1.5, .55, .62, True), (1.1, .6, .62, True)):
    table(_w, _d, _h, _c)
for _a in ((1.0, 4, 3), (1.0, 2, 7), (0.8, 3, 11), (1.1, 4, 21)):
    shelf(*_a)
for _w in (2.6, 1.5):
    counter(_w)
for _a in ((.6, .5, .5), (.4, .34, .4), (.5, .36, .4), (.7, .62, .5), (.66, .55, .5)):
    crate(*_a)
car('sport')
car('classic')
for _a in ((3.4, 4.6, 1.2, False), (2.2, 2.8, 1, False), (2.4, 3.3, 1, False), (3.2, 2.9, 1, False), (3.2, 3.1, 1, False), (3.0, 2.9, 1, True),
           (2.4, 2.5, 1, True), (2.4, 3.2, 1, True), (2.3, 2.4, 1, True), (2.3, 2.9, 1, True), (2.3, 2.5, 1, True), (2.3, 3.0, 1, True)):
    block(*_a)

# ---------------------------------------------------------------- the money heap
def note(p, r, color, bend, twist):
    """one curled banknote with a lighter middle"""
    parts = []
    for w, h_, lift, slot, col in ((0.26, 0.13, 0.0, 'note', color), (0.12, 0.085, 0.0022, 'ink', '#f4f8e8')):
        bm = bmesh.new()
        grid = []
        for j in range(4):
            y = (j / 3 - 0.5) * h_
            grid.append([bm.verts.new(V((i / 8 - 0.5) * w, y, bend * math.cos((i / 8 - 0.5) * w / 0.26 * math.pi) + twist * (i / 8 - 0.5) * w / 0.26 * y * 8 + lift)) for i in range(9)])
        for a, b in zip(grid, grid[1:]):
            for i in range(8):
                bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
        o = obj_from_bm(bm, slot, col)
        parts.append(xform(o, p, r))
    return parts


def heap():
    rnd = random.Random(12)
    cols = ['#6fc078', '#8fd08a', '#5aa8a0', '#e8b060', '#a8d878', '#d88a60']
    o = []
    for i in range(170):
        a, d = rnd.random() * math.tau, rnd.random() ** 0.62
        x, z = math.cos(a) * d * 0.62, math.sin(a) * d * 0.46
        y = max(0.012, 0.34 * (1 - d * d) * (0.55 + 0.45 * rnd.random()))
        o += note((x, y, z), (-math.pi / 2 + (rnd.random() - 0.5) * 0.45, rnd.random() * math.tau, (rnd.random() - 0.5) * 0.35), cols[i % len(cols)], (rnd.random() - 0.3) * 0.028, (rnd.random() - 0.5) * 0.02)
    for x, y, z, ry in ((-0.22, 0.25, 0.2, 0.3), (0.25, 0.22, 0.16, -0.5), (0.04, 0.38, 0.02, 0.1), (0.47, 0.07, 0.25, 0.7), (-0.5, 0.07, 0.18, -0.2)):   # strapped bundles
        o.append(box((x, y, z), (0.27, 0.085, 0.14), 'note', '#6fc078', r=(0.08, ry, 0.05), bevel=0.012))
        o.append(box((x, y, z), (0.075, 0.092, 0.147), 'band', '#f6e2a0', r=(0.08, ry, 0.05), bevel=0.008))
    return o


ASSETS['heap'] = (heap, 0.0, 0.18, 0)

if __name__ == '__main__':
    for n in ASSETS:
        if len(sys.argv) < 2 or any(a in n for a in sys.argv[1:]):
            build(n)
            print('built', n, flush=True)
