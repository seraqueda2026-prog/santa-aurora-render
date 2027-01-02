"""Models the cast in Blender: rounded head, sculpted hair and hats, dressed torso, tapered limbs, hands with fingers
and shoes. One GLB per character; every object is one rig part, named after it, with its origin on the joint the engine
rotates it around (same proportions as the original rig, so framing and acting are unchanged).

    python characters.py [who ...]
"""
import json, math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
from mathutils import Vector

DATA = json.load(open(os.path.join(HERE, 'cast.json')))
SK, FACE = DATA['SK'], DATA['FACE']
INKISH = '#3a2a2c'
HEAD_DEPTH = 0.92   # front-to-back radius of the head relative to rx


class Head:
    """the head surface: a super-ellipsoid with the character's head shape (same outline as the painted head)"""
    def __init__(self, who):
        c = DATA['cast'][who]
        S, L = c['shape'], c['look']
        k = L.get('headK', 1)
        self.rx, self.ry = SK['RX'] * k, SK['RY'] * k
        self.rz = self.rx * HEAD_DEPTH
        self.S = S

    def half_w(self, y):
        t = max(-1.0, min(1.0, y / (self.ry * self.S['h'])))
        return self.rx * self.S['w'] * (1 - self.S['jaw'] * t)

    def shear(self, y):
        return -self.S['sk'] * self.rx * (y / self.ry)

    def point(self, d, grow=1.0):
        """surface point along the unit direction d"""
        n = self.S['sq']
        xy = math.hypot(d[0], d[1])
        k = 1.0
        if xy > 1e-6:
            cx, cy = d[0] / xy, d[1] / xy
            k = (abs(cx) ** n + abs(cy) ** n) ** (-1 / n)
        y = d[1] * k * self.ry * self.S['h']
        x = d[0] * k * self.half_w(y) + self.shear(y)
        return Vector((x * grow, y * grow, d[2] * self.rz * grow))


def dir_of(i, j, nu, nv):
    th, ph = i / nu * math.tau, -math.pi / 2 + j / nv * math.pi
    return (math.sin(th) * math.cos(ph), math.sin(ph), math.cos(th) * math.cos(ph))


def shell(hd, grow, keep, slot, color, nu=72, nv=48, thick=0.014):
    """a cap of hair: the head surface inflated by `grow`, only where keep(x, y, z) (normalised coordinates) is true"""
    bm = bmesh.new()
    V3 = {}
    def vert(i, j):
        key = (i % nu, j)
        if key not in V3:
            V3[key] = bm.verts.new(V(*hd.point(dir_of(i, j, nu, nv), grow)))
        return V3[key]
    for j in range(nv):
        for i in range(nu):
            d = dir_of(i + 0.5, j + 0.5, nu, nv)
            if keep(*d):
                q = [vert(i, j), vert(i + 1, j), vert(i + 1, j + 1), vert(i, j + 1)]
                uq = []
                for v in q:
                    if all((v.co - w.co).length > 1e-6 for w in uq):
                        uq.append(v)
                if len(uq) >= 3 and not bm.faces.get(uq):
                    bm.faces.new(uq)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = obj_from_bm(bm, slot, color)
    m = o.modifiers.new('s', 'SOLIDIFY')
    m.thickness, m.offset = thick, 0
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.modifier_apply(modifier='s')
    o.data.shade_smooth()
    return o


def smooth_thr(az, knots):
    """height (unit direction y) of the hairline at azimuth az (0 = face, pi = nape), smooth through the knots [(az/pi, y)]"""
    t = abs(az) / math.pi
    for (a, ya), (b, yb) in zip(knots, knots[1:]):
        if t <= b:
            k = (t - a) / (b - a)
            return ya + (yb - ya) * k * k * (3 - 2 * k)
    return knots[-1][1]


def hairdir(az, y):
    r = math.sqrt(max(0, 1 - y * y))
    return Vector((math.sin(az) * r, y, math.cos(az) * r))


def cap(hd, grow, thr, slot, color, thick=0.014, na=96, ne=26):
    """a cap of hair whose lower edge follows thr(azimuth) exactly: a clean hairline, no stair steps"""
    bm = bmesh.new()
    rings = []
    for j in range(ne):
        rings.append([])
        for i in range(na):
            az = -math.pi + i / na * math.tau
            e0 = math.asin(max(-0.99, min(0.99, thr(az))))
            e = e0 + (math.pi / 2 - e0) * j / ne
            g = 1 + (grow - 1) * min(1, 0.35 + j / 4)        # thins out toward the edge
            rings[j].append(bm.verts.new(V(*hd.point(hairdir(az, math.sin(e)), g))))
    top = bm.verts.new(V(*hd.point((0, 1, 0), grow)))
    for a, b in zip(rings, rings[1:]):
        for i in range(na):
            k = (i + 1) % na
            bm.faces.new((a[i], a[k], b[k], b[i]))
    for i in range(na):
        bm.faces.new((rings[-1][i], rings[-1][(i + 1) % na], top))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = obj_from_bm(bm, slot, color)
    apply_mod(o, 'SOLIDIFY', thickness=thick, offset=0)
    o.data.shade_smooth()
    return o


def strand(pts, r0, r1, slot, color):
    return tube(pts, r0, slot, color, seg=10, r1=r1, steps=5)


def lock_on(hd, dirs, r0, r1, slot, color, grow=1.08):
    return strand([tuple(hd.point(Vector(d).normalized(), grow)) for d in dirs], r0, r1, slot, color)


def hairline(front_y, side_y=-0.1, back_y=-0.55):
    """keep() of a cap: bare face below `front_y(x)`, sideburns to side_y, nape to back_y (unit directions)"""
    def keep(x, y, z):
        if z > 0.25 and abs(x) < 0.86:
            return y > front_y(x)
        if z > -0.15:
            return y > side_y
        return y > back_y
    return keep


def hair(who, L, hd):
    st, col = L['hairStyle'], L['hair']
    rx, ry = hd.rx, hd.ry
    out = []
    rnd = random.Random(sum(map(ord, who)))
    if st == 'curly':
        # one hairline for both sides: high forehead, round temples, clean over the ears, low nape
        line = lambda az: smooth_thr(az, [(0, 0.66), (0.2, 0.62), (0.34, 0.42), (0.48, 0.2), (0.62, 0.12), (0.72, -0.25), (1.0, -0.45)])
        masses = [cap(hd, 1.07, line, 'hair', col, thick=0.035)]
        for i in range(36):                  # an even row of small curls all along the hairline frames the face
            az = -math.pi + i / 36 * math.tau
            p = hd.point(hairdir(az, line(az) + 0.04), 1.09)
            s = rx * 0.235
            masses.append(sphere(tuple(p), (s, s, s), 'hair', col, u=14, v=10))
        n = 150
        for i in range(n):   # soft curls spread evenly over the crown, sides and back, mirrored left / right
            y = 1 - 1.55 * i / n
            a = i * 2.399963
            r = math.sqrt(max(0, 1 - y * y))
            d = (abs(math.sin(a)) * r, y, math.cos(a) * r)
            if y < line(math.atan2(d[0], d[2])) + 0.14:
                continue
            for sx in (-1, 1):
                p = hd.point(Vector((d[0] * sx, d[1], d[2])).normalized(), 1.14 + 0.08 * max(0, y))
                s = rx * (0.35 + 0.08 * rnd.random())
                masses.append(sphere(tuple(p), (s, s, s), 'hair', col, u=14, v=10))
        out.append(melt(masses, voxel=0.0085, smooth=3, keep=0.35))
        for az, y in ((-0.5, 0.82), (0.35, 0.9), (0.95, 0.72), (-1.25, 0.6), (1.5, 0.52), (2.6, 0.5), (-2.4, 0.66)):   # small crescents of shine on the curls
            o = ribbon([tuple(hd.point(hairdir(az + da, y + dy), 1.35)) for da, dy in ((-0.14, -0.035), (0, 0.02), (0.14, -0.02))], [0.001, 0.007, 0.001], 0.004, 'shine', '#4a3648')
            o['fx'] = True
            out.append(o)
    elif st == 'long':
        # loose long hair (never braids): soft cap with a side parting, a swept fringe, uneven locks falling over the
        # shoulders with pointed ends, and fine unoutlined lines that follow the flow
        line = lambda az: smooth_thr(az, [(0, 0.7), (0.2, 0.62), (0.34, 0.36), (0.5, -0.05), (0.7, -0.5), (1.0, -0.75)])
        masses = [cap(hd, 1.065, line, 'hair', col, thick=0.026)]
        rz = hd.rz
        def sheet(pts, widths, th):
            masses.append(ribbon(pts, widths, th, 'hair', col, seg=20))
        # the back: one continuous, softly waving sheet with a gently scalloped end
        bm = bmesh.new()
        nu, nv = 72, 40
        grid = []
        for j in range(nv + 1):
            t = j / nv
            row = []
            for i in range(nu + 1):
                u = i / nu
                a = math.pi * (0.48 + 1.04 * u)
                flare = 1.0 + 0.14 * math.sin(min(1, t * 1.5) * math.pi / 2) + 0.035 * math.sin(t * 8.5) * t - 0.1 * max(0, (t - 0.8) / 0.2) ** 2
                end = ry * (2.15 - 0.2 * math.sin(u * math.pi * 5) ** 2)        # soft points along the hem
                y = ry * 0.4 - t * (ry * 0.4 + end)
                row.append(bm.verts.new(V(math.sin(a) * rx * 0.99 * flare, y, math.cos(a) * rz * (1.0 - 0.32 * t) - 0.03 * t)))
            grid.append(row)
        for r0, r1 in zip(grid, grid[1:]):
            for i in range(nu):
                bm.faces.new((r0[i], r0[i + 1], r1[i + 1], r1[i]))
        cur = obj_from_bm(bm, 'hair', col)
        apply_mod(cur, 'SOLIDIFY', thickness=0.034, offset=0)
        masses.append(cur)
        flow = []
        for s_ in (-1, 1):           # one broad, flat lock on each side, in front of the ear, ending on the chest
            pts = [(s_ * rx * 0.7, ry * 0.72, rz * 0.32), (s_ * rx * 1.0, ry * 0.2, rz * 0.26), (s_ * rx * 1.05, -ry * 0.45, rz * 0.2),
                   (s_ * rx * 1.0, -ry * 1.05, rz * 0.26), (s_ * rx * 1.1, -ry * 1.6, rz * 0.2), (s_ * rx * 0.98, -ry * (2.05 if s_ > 0 else 1.9), rz * 0.16)]
            sheet(pts, [0.04, 0.062, 0.064, 0.058, 0.048, 0.008], 0.022)
            flow.append(pts)
        out.append(melt(masses, voxel=0.0065, smooth=10, keep=0.22))
        def line_(pts, w_, colr, slot='shine'):
            o = ribbon(pts, w_, 0.0035, slot, colr)
            o['fx'] = True
            out.append(o)
        for pts in flow:             # a soft line of light down each front lock
            line_([(p[0] * 1.06, p[1], p[2] + 0.03) for p in pts[1:-1]], [0.001, 0.006, 0.006, 0.001], '#c9561f')
        # side-swept fringe from the parting, across part of the forehead
        part = (-0.3, 0.93, 0.22)
        for k, (mid, end, w_) in enumerate(((((0.12, 0.86, 0.5)), (0.86, 0.22, 0.46), 0.05), ((0.06, 0.78, 0.62), (0.66, 0.5, 0.58), 0.032), ((-0.62, 0.72, 0.36), (-0.9, 0.16, 0.38), 0.036))):
            pts = [tuple(hd.point(Vector(d).normalized(), 1.085)) for d in (part, mid, end)]
            out.append(ribbon(pts, [0.016, w_, 0.004], 0.016, 'hair', col))
        for a_, b_, c_ in (((-0.28, 0.93, 0.3), (0.2, 0.86, 0.5), (0.72, 0.46, 0.52)), ((-0.34, 0.92, 0.28), (-0.72, 0.68, 0.32), (-0.92, 0.28, 0.32))):
            line_([tuple(hd.point(Vector(d).normalized(), 1.17)) for d in (a_, b_, c_)], [0.001, 0.007, 0.001], '#d8662e')
        c = hd.point(Vector((0.62, 0.68, 0.46)).normalized(), 1.18)
        out.append(box(tuple(c), (0.09, 0.032, 0.032), 'clip', '#ff7aa8', r=(0, 0.7, -0.55), bevel=0.014))
        out.append(sphere((c[0] + 0.034, c[1] - 0.024, c[2] + 0.01), 0.03, 'clip', '#ffe9b0'))
    elif st == 'bun':
        # full grey hair: a thick cap over the ears, a centre parting with a swept mass on each side, a plump bun
        line = lambda az: smooth_thr(az, [(0, 0.72), (0.1, 0.63), (0.22, 0.46), (0.34, 0.2), (0.45, -0.07), (0.56, -0.14), (0.72, -0.38), (1.0, -0.62)])
        col = '#9c93a4'      # a cool grey: it still reads grey, not tan, under the warm room lights
        masses = [cap(hd, 1.07, line, 'hair', col, thick=0.026)]
        for s_ in (-1, 1):
            dirs = ((s_ * 0.1, 0.84, 0.53), (s_ * 0.55, 0.64, 0.56), (s_ * 0.86, 0.3, 0.43), (s_ * 0.97, -0.02, 0.24), (s_ * 0.96, -0.2, 0.0))
            masses.append(ribbon([tuple(hd.point(Vector(d).normalized(), 1.075)) for d in dirs], [0.016, 0.066, 0.072, 0.046, 0.01], 0.028, 'hair', col))
        out.append(melt(masses, voxel=0.007, smooth=6, keep=0.25))
        def line_(dirs, w_, colr, grow):
            o = ribbon([tuple(hd.point(Vector(d).normalized(), grow)) for d in dirs], w_, 0.0045, 'groove', colr)
            o['fx'] = True
            out.append(o)
        line_(((0, 0.75, 0.66), (0, 0.9, 0.44), (0, 0.99, 0.14), (0, 0.98, -0.12)), [0.003, 0.009, 0.009, 0.005], '#43384a', 1.135)   # parting
        for s_ in (-1, 1):       # two strands on each side, following the hair back to the bun
            line_(((s_ * 0.14, 0.93, 0.34), (s_ * 0.6, 0.76, 0.22), (s_ * 0.88, 0.46, 0.05), (s_ * 0.94, 0.22, -0.24)), [0.001, 0.0055, 0.0055, 0.001], '#675d70', 1.14)
        for s_ in (-1, 1):       # the drawn hairline: two dark arcs falling from the parting to the temples
            line_([tuple(hairdir(s_ * a_ * math.pi, line(a_ * math.pi) + 0.012)) for a_ in (0.0, 0.07, 0.15, 0.23, 0.31, 0.38)], [0.004, 0.0075, 0.0075, 0.0065, 0.005, 0.001], '#43384a', 1.09)
        top = Vector((0, ry * 1.23, -hd.rz * 0.16))
        out.append(sphere(tuple(top), (rx * 0.7, ry * 0.5, rx * 0.62), 'hair', col))
        out.append(torus((top[0], top[1] - ry * 0.13, top[2]), rx * 0.25, 0.018, 'hair', col, rot=(1.5, 0, 0)))
        o = ribbon([(-rx * 0.24, ry * 1.25, hd.rz * 0.15), (0, ry * 1.38, hd.rz * 0.15), (rx * 0.22, ry * 1.28, hd.rz * 0.14)], [0.001, 0.005, 0.001], 0.004, 'groove', '#766c78')
        o['fx'] = True
        out.append(o)
    elif st in ('wave', 'bob'):
        line = lambda az: smooth_thr(az, [(0, 0.6 if st == 'wave' else 0.5), (0.2, 0.56 if st == 'wave' else 0.48), (0.34, 0.3), (0.46, -0.1), (0.62, -0.42), (1.0, -0.55)])
        masses = [cap(hd, 1.07, line, 'hair', col, thick=0.03)]
        if st == 'wave':     # soft shoulder-short waves round the back and sides
            for k in range(20):
                a = math.pi * (0.42 + 1.16 * k / 19)
                p = (math.sin(a) * rx * 1.02, -ry * (0.4 + 0.18 * (k % 2)), math.cos(a) * hd.rz * 0.98)
                masses.append(sphere(p, (rx * 0.4, rx * 0.36, rx * 0.34), 'hair', col, u=14, v=10))
            for s_ in (-1, 1):
                masses.append(ribbon([(s_ * rx * 0.75, ry * 0.65, hd.rz * 0.35), (s_ * rx * 1.04, ry * 0.05, hd.rz * 0.25), (s_ * rx * 1.0, -ry * 0.5, hd.rz * 0.2)], [0.04, 0.06, 0.045], 0.026, 'hair', col))
                masses.append(ribbon([(s_ * rx * 0.98, -ry * 0.12, hd.rz * 0.18), (s_ * rx * 1.14, -ry * 0.55, hd.rz * 0.16), (s_ * rx * 1.45, -ry * 0.6, hd.rz * 0.12)], [0.055, 0.05, 0.006], 0.03, 'hair', col))
        else:                # a sleek bob: one smooth sheet to the chin, turned in at the ends
            bm = bmesh.new()
            grid = []
            for j_ in range(25):
                t = j_ / 24
                row = []
                for i_ in range(65):
                    a = math.pi * (0.36 + 1.28 * i_ / 64)
                    fl = 1.02 + 0.1 * math.sin(t * math.pi * 0.75) - 0.14 * max(0, t - 0.72) / 0.28
                    row.append(bm.verts.new(V(math.sin(a) * rx * fl, ry * (0.45 - 1.25 * t), math.cos(a) * hd.rz * fl)))
                grid.append(row)
            for r0, r1 in zip(grid, grid[1:]):
                for i_ in range(64):
                    bm.faces.new((r0[i_], r0[i_ + 1], r1[i_ + 1], r1[i_]))
            cur = obj_from_bm(bm, 'hair', col)
            apply_mod(cur, 'SOLIDIFY', thickness=0.04, offset=0)
            masses.append(cur)
        out.append(melt(masses, voxel=0.007, smooth=7, keep=0.25))
        tips = ((-0.3, 0.93, 0.25), (0.2, 0.83, 0.52), (0.62, 0.58, 0.55), (0.86, 0.24, 0.42))
        out.append(ribbon([tuple(hd.point(Vector(d).normalized(), 1.09)) for d in tips], [0.014, 0.045, 0.034, 0.004], 0.016, 'hair', col))
    elif st == 'kid':
        out.append(cap(hd, 1.055, lambda az: smooth_thr(az, [(0, 0.62), (0.34, 0.4), (0.48, 0.1), (0.62, 0.08), (0.74, -0.3), (1.0, -0.5)]), 'hair', col))
        for k in range(7):
            out.append(lock_on(hd, [(-0.5 + k * 0.17, 0.85, 0.3), (-0.4 + k * 0.17, 0.68, 0.72)], 0.03, 0.006, 'hair', col, 1.06))
    else:   # part / slick: short cut with a side parting and a swept tuft
        out.append(cap(hd, 1.05, lambda az: smooth_thr(az, [(0, 0.64), (0.2, 0.62), (0.34, 0.45), (0.46, 0.12), (0.6, 0.1), (0.72, -0.28), (1.0, -0.5)]), 'hair', col))
        for k in range(6):
            out.append(lock_on(hd, [(-0.42, 0.88 - 0.015 * k, 0.5 - 0.17 * k), (0.15, 0.98 - 0.02 * k, 0.4 - 0.18 * k), (0.72, 0.62, 0.3 - 0.17 * k)], 0.028, 0.012, 'hair', col, 1.065))
        for k in range(3):
            out.append(lock_on(hd, [(-0.45, 0.86, 0.45), (-0.75, 0.7 - k * 0.08, 0.35 - k * 0.25), (-0.9, 0.35 - k * 0.1, 0.15 - k * 0.3)], 0.024, 0.01, 'hair', col, 1.06))
    return out


def hat(who, L, hd):
    kind = L.get('hat')
    if not kind:
        return None
    col, band = L['hatCol'], L.get('hatBand') or '#241726'
    if kind != 'gorro':    # a top-lit crown reads lighter than the flat drawn cap: start deeper
        col = '#' + ''.join(f'{int(int(col[i:i + 2], 16) * 0.65):02x}' for i in (1, 3, 5))
    rx, ry = hd.rx, hd.ry
    out = []
    if kind == 'gorro':   # night cap: a soft cone flopping to one side, with a pompom
        out.append(torus((0, ry * 0.6, 0), rx * 0.92, 0.036, 'band', band, rot=(math.pi / 2, 0, 0), scale=(1, 1, 0.95)))
        out.append(lathe([(rx * 0.94, 0), (rx * 0.82, 0.08), (rx * 0.44, 0.165)], 'hat', col, p=(0, ry * 0.6, 0), sz=0.92))
        out.append(strand([(0, ry * 1.12, 0), (rx * 0.35, ry * 1.45, -0.02), (rx * 0.88, ry * 1.38, -0.02), (rx * 1.16, ry * 0.9, 0)], 0.085, 0.022, 'hat', col))
        out.append(sphere((rx * 1.19, ry * 0.76, 0), 0.085, 'band', band))
    else:                 # cap with a visor
        out.append(lathe([(rx * 0.9, 0), (rx * 0.88, 0.05), (rx * 0.66, 0.11), (rx * 0.3, 0.14), (0.005, 0.15)], 'hat', col, p=(0, ry * 0.68, -0.012), sz=0.94))
        out.append(torus((0, ry * 0.69, -0.012), rx * 0.88, 0.018, 'band', band if L.get('hatBand') else col, rot=(math.pi / 2, 0, 0)))
        out.append(box((0, ry * 0.7, hd.rz * 0.93), (rx * 1.15, 0.026, 0.13), 'hat', col, r=(0.2, 0, 0), bevel=0.012))
        out.append(sphere((0, ry * 0.68 + 0.152, -0.012), 0.035, 'band', col))
    o = join(out)
    if kind != 'gorro':
        xform(o, (0, -ry * 0.1, 0), (0, 0, 0), (1.1, 1.08, 1.08))
    return o


def head(who, L, hd):
    gold = []
    if L.get('fem'):   # earrings
        gold = [sphere((s * hd.half_w(-0.05) * 1.0, -0.062, -0.005), 0.034, 'gold', '#f2c23a', u=14, v=10) for s in (-1, 1)]
    nu, nv = 64, 40
    bm = bmesh.new()
    rings = [[bm.verts.new(V(*hd.point(dir_of(i, j, nu, nv)))) for i in range(nu)] for j in range(1, nv)]
    bot, top = bm.verts.new(V(*hd.point((0, -1, 0)))), bm.verts.new(V(*hd.point((0, 1, 0))))
    for a, b in zip(rings, rings[1:]):
        for i in range(nu):
            j = (i + 1) % nu
            bm.faces.new((a[i], a[j], b[j], b[i]))
    for i in range(nu):
        j = (i + 1) % nu
        bm.faces.new((bot, rings[0][j], rings[0][i]))
        bm.faces.new((top, rings[-1][i], rings[-1][j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    out = [obj_from_bm(bm, 'face', FACE)]
    for s in (-1, 1):   # ears
        y = -0.01
        x = s * hd.half_w(y) * 0.985
        out.append(sphere((x, y, -0.02), (0.052, 0.075, 0.05), 'face', FACE))
    return join(out + gold)


# ---------------------------------------------------------------- torso
class Torso:
    """the painted body silhouette turned into a solid: same half width at every height, elliptical in depth"""
    def __init__(self, who):
        c = DATA['cast'][who]
        self.S = c['sack']
        self.top, self.bot = SK['TOP'] - 0.06, -SK['BOT']
        self.dress = c['look']['outfit'] == 'dress'

    def half_w(self, y):
        S, h = self.S, self.top - self.bot
        u = max(0.0, min(1.0, (self.top - y) / h))
        if u < S['my']:
            w = S['t'] + (S['m'] - S['t']) * math.sin(u / S['my'] * math.pi / 2)
        else:
            w = S['m'] + (S['b'] - S['m']) * (1 - math.cos((u - S['my']) / (1 - S['my']) * math.pi / 2))
        rs, rb = min(S['us'] * h, w), min(S['ub'] * h, w)
        if u < S['us']:
            w -= rs * (1 - math.sqrt(max(0, 1 - (1 - u / S['us']) ** 2)))
        if u > 1 - S['ub']:
            w -= rb * (1 - math.sqrt(max(0, 1 - ((u - 1 + S['ub']) / S['ub']) ** 2)))
        return max(0.012, w)

    def half_d(self, y):
        u = max(0.0, min(1.0, (self.top - y) / (self.top - self.bot)))
        return self.half_w(y) * (0.72 - (0.08 if self.dress else 0) * u)

    def surf(self, x, y, lift=0.0, back=False):
        w = self.half_w(y)
        z = self.half_d(y) * math.sqrt(max(0, 1 - min(1, abs(x) / w) ** 2.2))
        return (x, y, -(z + lift) if back else z + lift)


def patch(tr, rows, slot, color, lift=0.006, thick=0.008, nx=12, back=False):
    """a piece of cloth lying on the torso: rows = [(y, xl, xr)] from top to bottom"""
    bm = bmesh.new()
    fine = []
    for (y0, a0, b0), (y1, a1, b1) in zip(rows, rows[1:]):
        n = max(1, int(abs(y0 - y1) / 0.02))
        for k in range(n):
            t = k / n
            fine.append((y0 + (y1 - y0) * t, a0 + (a1 - a0) * t, b0 + (b1 - b0) * t))
    fine.append(rows[-1])
    grid = []
    for y, xl, xr in fine:
        w = tr.half_w(y) * 0.985
        xl, xr = max(-w, xl), min(w, xr)
        grid.append([bm.verts.new(V(*tr.surf(xl + (xr - xl) * i / nx, y, lift, back))) for i in range(nx + 1)])
    for a, b in zip(grid, grid[1:]):
        for i in range(nx):
            bm.faces.new((a[i], b[i], b[i + 1], a[i + 1]) if not back else (a[i], a[i + 1], b[i + 1], b[i]))
    o = obj_from_bm(bm, slot, color)
    m = o.modifiers.new('s', 'SOLIDIFY')
    m.thickness, m.offset, m.use_even_offset = thick, 0, True
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.modifier_apply(modifier='s')
    return o


def seam(tr, pts, slot, color, r=0.006, lift=0.01, back=False):
    path = []
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = max(2, int(math.hypot(x1 - x0, y1 - y0) / 0.03))
        path += [tr.surf(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, lift, back) for k in range(n)]
    path.append(tr.surf(pts[-1][0], pts[-1][1], lift, back))
    return tube(path, r, slot, color, seg=8, steps=2)


def button(tr, x, y, color, r=0.016):
    p = tr.surf(x, y, 0.012)
    return sphere(p, (r * 2, r * 2, r), 'button', color, u=12, v=8)


def band(tr, y, h, slot, color, grow=1.035, seg=48):
    prof = []
    for k in range(5):
        yy = y - h / 2 + h * k / 4
        prof.append((tr.half_w(yy) * grow, yy))
    o = bmesh.new()
    rings = [[o.verts.new(V(math.sin(a) * w, yy, math.cos(a) * tr.half_d(yy) * grow)) for a in (i / seg * math.tau for i in range(seg))] for w, yy in prof]
    for a, b in zip(rings, rings[1:]):
        for i in range(seg):
            j = (i + 1) % seg
            o.faces.new((a[i], a[j], b[j], b[i]))
    ob = obj_from_bm(o, slot, color)
    m = ob.modifiers.new('s', 'SOLIDIFY')
    m.thickness, m.offset = 0.012, 0
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.modifier_apply(modifier='s')
    return ob


def body_shell(tr, colorer, seg=72, rows=44):
    """the torso itself; colorer(x, y, z) -> (slot, colour) picks the cloth of every face"""
    bm = bmesh.new()
    ys = [tr.bot + (tr.top - tr.bot) * (0.5 - 0.5 * math.cos(math.pi * k / rows)) for k in range(rows + 1)]
    rings = []
    for y in ys:
        w, d = tr.half_w(y), tr.half_d(y)
        ring = []
        for i in range(seg):
            a = i / seg * math.tau
            s, c = math.sin(a), math.cos(a)
            ring.append(bm.verts.new(V(math.copysign(abs(s) ** 0.9, s) * w, y, math.copysign(abs(c) ** 0.9, c) * d)))
        rings.append(ring)
    slots = []
    def face(vs):
        f = bm.faces.new(vs)
        c = f.calc_center_median()
        key = colorer(c.x, c.z, -c.y)
        if key not in slots:
            slots.append(key)
        f.material_index = slots.index(key)
    for a, b in zip(rings, rings[1:]):
        for i in range(seg):
            j = (i + 1) % seg
            face((a[i], a[j], b[j], b[i]))
    face(list(reversed(rings[0])))
    face(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('torso')
    for k in slots:
        me.materials.append(mat(*k))
    bm.to_mesh(me)
    bm.free()
    me.shade_smooth()
    o = bpy.data.objects.new('torso', me)
    bpy.context.scene.collection.objects.link(o)
    return o


def torso(who, L):
    tr = Torso(who)
    of, main, second, accent = L['outfit'], L['main'], L['second'], L['accent']
    pants = L.get('pants') or main
    T, B = tr.top, tr.bot
    waist = 0.07
    out = []
    MAIN, SEC, ACC, PANTS = ('cloth', main), ('cloth2', second), ('accent', accent), ('pants', pants)

    def colorer(x, y, z):
        if of in ('jacket', 'suit', 'vest', 'plaid') and y < waist - 0.02:
            return PANTS
        if of == 'vest':
            return SEC if (z > 0 and abs(x) < 0.015 + (y - 0.12) * 0.36) or y > T - 0.07 else MAIN
        if of == 'overalls':
            return ('cloth', L['main']) if y > 0.3 else ('cloth2', second)
        if of == 'pijama':
            a = math.atan2(x, z)
            return SEC if int((a + math.pi) / math.tau * 24) % 2 else MAIN
        return MAIN

    out.append(body_shell(tr, colorer))
    if of in ('jacket', 'plaid'):   # open zip jacket over a shirt: shirt, edges, collar, pockets, ribbed hem
        v = [(T - 0.02, -0.07, 0.07), (0.28, -0.046, 0.046), (waist, -0.034, 0.034)]
        out.append(patch(tr, v, 'cloth2', second, lift=0.008))
        for s in (-1, 1):
            out.append(seam(tr, [(s * 0.072, T - 0.02), (s * 0.048, 0.28), (s * 0.036, waist)], 'trim', main, r=0.012, lift=0.014))
            out.append(patch(tr, [(T + 0.005, s * 0.09 - 0.05, s * 0.09 + 0.05), (T - 0.07, s * 0.105 - 0.03, s * 0.105 + 0.03), (T - 0.11, s * 0.09 - 0.004, s * 0.09 + 0.004)], 'collar', main, lift=0.022, thick=0.012, nx=6))
            x = s * tr.half_w(0.17) * 0.62
            out.append(seam(tr, [(x - s * 0.02, 0.22), (x + s * 0.035, 0.13)], 'seam', '#1c2a24', r=0.006, lift=0.012))
            out.append(patch(tr, [(0.33, s * 0.1 - 0.03, s * 0.1 + 0.03), (0.295, s * 0.1 - 0.03, s * 0.1 + 0.03)], 'accent', accent, lift=0.01, nx=4))
        out.append(band(tr, waist, 0.05, 'accent', accent))
        out.append(sphere(tr.surf(0.05, 0.25, 0.018), 0.022, 'metal', '#dfe4ea', u=10, v=8))
    elif of == 'suit':              # shirt V, lapels, tie, buttons, pocket square
        out.append(patch(tr, [(T - 0.02, -0.075, 0.075), (0.3, -0.03, 0.03), (0.23, -0.004, 0.004)], 'cloth2', second, lift=0.008))
        out.append(patch(tr, [(T - 0.04, -0.018, 0.018), (T - 0.08, -0.012, 0.012), (0.3, -0.027, 0.027), (0.255, -0.003, 0.003)], 'accent', accent, lift=0.018, nx=4))
        for s in (-1, 1):
            out.append(patch(tr, [(T - 0.01, s * 0.085 - 0.022, s * 0.085 + 0.022), (0.35, s * 0.08 - 0.036, s * 0.08 + 0.036), (0.23, s * 0.008 - 0.006, s * 0.008 + 0.006)], 'lapel', main, lift=0.02, thick=0.012, nx=5))
        for y in (0.19, 0.12):
            out.append(button(tr, 0.01, y, '#1a1620'))
        out.append(patch(tr, [(0.34, 0.07, 0.12), (0.315, 0.07, 0.12)], 'cloth2', second, lift=0.014, nx=4))
        out.append(band(tr, waist - 0.01, 0.028, 'belt', '#2a1d1a'))
    elif of == 'vest':
        for s in (-1, 1):
            out.append(seam(tr, [(s * 0.1, T - 0.03), (s * 0.016, 0.13), (s * 0.016, waist)], 'trim', accent, r=0.008, lift=0.012))
            out.append(patch(tr, [(T + 0.005, s * 0.06 - 0.045, s * 0.06 + 0.045), (T - 0.07, s * 0.075 - 0.004, s * 0.075 + 0.004)], 'collar', second, lift=0.022, thick=0.012, nx=6))
        for y in (0.22, 0.16, 0.1):
            out.append(button(tr, 0.022, y, accent, 0.012))
        out.append(band(tr, waist - 0.02, 0.035, 'belt', '#2a1d1a'))
    elif of == 'dress':             # round collar, button row, belt with buckle, ruffled hem, pockets, polka dots
        out.append(band(tr, 0.14, 0.045, 'belt', accent))
        out.append(box(tr.surf(0, 0.14, 0.022), (0.055, 0.05, 0.016), 'buckle', '#e8c04a', bevel=0.008))
        for y in (0.34, 0.27, 0.2):
            out.append(button(tr, 0, y, second, 0.014))
        for s in (-1, 1):
            out.append(patch(tr, [(T + 0.005, s * 0.07 - 0.06, s * 0.07 + 0.06), (T - 0.045, s * 0.08 - 0.052, s * 0.08 + 0.052), (T - 0.085, s * 0.08 - 0.012, s * 0.08 + 0.012)], 'collar', second, lift=0.018, thick=0.012, nx=6))
        for i in range(40):         # pleats at the hem
            a = i / 40 * math.tau
            y0, y1 = B + 0.11, B + 0.004
            out.append(tube([(math.sin(a) * tr.half_w(y0), y0, math.cos(a) * tr.half_d(y0)), (math.sin(a) * tr.half_w(y1) * 1.02, y1, math.cos(a) * tr.half_d(y1) * 1.02)], 0.006, 'cloth', main, seg=6, r1=0.014, steps=2))
        if L.get('dots'):
            for j, y in enumerate([0.41, 0.35, 0.285, 0.225, 0.08, 0.02, -0.035]):
                for i in range(9):
                    a = (i + (j % 2) * 0.5) / 9 * math.tau
                    x, z = math.sin(a) * tr.half_w(y), math.cos(a) * tr.half_d(y)
                    if abs(x) < 0.045 and z > 0 and y > 0.16:
                        continue
                    out.append(sphere((x, y, z), (0.022, 0.022, 0.022), 'dots', L['dots'], u=8, v=6))
    elif of == 'overalls':
        out.append(patch(tr, [(0.33, -0.085, 0.085), (0.16, -0.11, 0.11)], 'cloth2', second, lift=0.012))
        out.append(patch(tr, [(0.27, -0.05, 0.05), (0.2, -0.05, 0.05)], 'pocket', second, lift=0.024))
        for s in (-1, 1):
            out.append(seam(tr, [(s * 0.07, 0.33), (s * 0.115, T - 0.02)], 'cloth2', second, r=0.016, lift=0.012))
            out.append(button(tr, s * 0.07, 0.32, accent, 0.017))
        out.append(band(tr, 0.09, 0.03, 'belt', '#3a2620'))
    elif of == 'pijama':
        for y in (0.36, 0.28, 0.2, 0.12):
            out.append(button(tr, 0, y, accent, 0.017))
        for s in (-1, 1):
            out.append(patch(tr, [(T + 0.005, s * 0.07 - 0.055, s * 0.07 + 0.055), (T - 0.08, s * 0.085 - 0.01, s * 0.085 + 0.01)], 'collar', second, lift=0.018, thick=0.012, nx=6))
        out.append(seam(tr, [(0.05, 0.3), (0.12, 0.3), (0.12, 0.24), (0.05, 0.24), (0.05, 0.3)], 'trim', accent, r=0.005, lift=0.012))
        out.append(band(tr, waist, 0.022, 'accent', accent))
    if L.get('apron'):
        out.append(patch(tr, [(0.13, -0.09, 0.09), (B + 0.02, -0.12, 0.12)], 'apron', '#fbf6ea', lift=0.024))
        out.append(band(tr, 0.13, 0.025, 'apron', '#fbf6ea', grow=1.06))
    return join(out)


# ---------------------------------------------------------------- limbs, hands, shoes (built hanging along -y from the joint)
def limbs(who, L):
    of = L['outfit']
    sleeve = L.get('sleeve')
    dress = of == 'dress'
    skin = L['skin']
    parts = {}
    UA, FA, T, S = SK['UA'], SK['FA'], SK['T'], SK['S']

    def seg_(length, r0, r1, slot, color):
        return tube([(0, 0, 0), (0, -length / 2, 0), (0, -length, 0)], r0, slot, color, seg=16, r1=r1, steps=3)

    # arms
    long = who.startswith('cida')
    if sleeve or long or of in ('suit', 'overalls', 'vest', 'plaid'):
        sc = sleeve or (L['second'] if of in ('overalls', 'vest') else L['main'])
        cc = L['second'] if long else L['accent'] if of == 'jacket' else '#f4f0e6'
        parts['upperArm'] = seg_(UA, 0.044, 0.036, 'sleeve', sc)
        cuff = [seg_(FA * 0.82, 0.037, 0.031, 'sleeve', sc), seg_(FA, 0.018, 0.017, 'skin', skin),
                torus((0, -FA * 0.82, 0), 0.027, 0.011, 'cuff', cc, rot=(math.pi / 2, 0, 0), seg=24, seg2=8)]
        parts['foreArm'] = join(cuff)
    else:
        up = [seg_(UA, 0.027, 0.022, 'skin', skin), tube([(0, 0.01, 0), (0, -UA * 0.55, 0)], 0.042, 'sleeve', L['main'], seg=16, r1=0.038, steps=3),
              torus((0, -UA * 0.55, 0), 0.034, 0.009, 'cuff', L['second'], rot=(math.pi / 2, 0, 0), seg=24, seg2=8)]
        parts['upperArm'] = join(up)
        parts['foreArm'] = seg_(FA, 0.022, 0.018, 'skin', skin)
    # legs
    pc = L.get('pants') or (skin if dress else L['main'])
    if of == 'overalls':
        pc = L['second']
    if L.get('shorts'):
        pc = skin
    r0, r1 = (0.028, 0.022) if dress else (0.05, 0.038)
    parts['thigh'] = seg_(T, r0, (r0 + r1) / 2, 'skin' if dress else 'pants', skin if dress else pc)
    shin = [seg_(S, (r0 + r1) / 2, r1, 'skin' if dress else 'pants', skin if dress else pc)]
    if not dress:
        shin.append(torus((0, -S + 0.012, 0), r1 * 0.92, 0.012, 'cuff', pc, rot=(math.pi / 2, 0, 0), seg=24, seg2=8))
    parts['shin'] = join(shin)
    # shoes (toe toward +z; the ankle is the origin, the sole 35 mm below)
    shoe = L.get('shoe') or '#2a1d1a'
    sh = [sphere((0, -0.004, 0.022), (0.096, 0.07, 0.152), 'shoe', shoe), box((0, -0.028, 0.024), (0.098, 0.018, 0.158), 'sole', '#f4ead6' if shoe != '#f4ead6' else '#b2512a', bevel=0.009),
          torus((0, 0.012, -0.006), 0.026, 0.01, 'shoe', shoe, rot=(math.pi / 2, 0, 0), seg=20, seg2=8)]
    if not dress:
        for z in (0.04, 0.062):
            sh.append(tube([(-0.022, 0.024 - (z - 0.04) * 0.25, z), (0.022, 0.024 - (z - 0.04) * 0.25, z)], 0.005, 'lace', '#fbf6ea', seg=6, steps=2))
    parts['foot'] = join(sh)
    # hands: palm + thumb + four fingers (x = across the palm, thumb on -x, mirrored by the rig for the left hand)
    big = 1.25 if L.get('bigArms') else 1.0

    def finger(x, y0, pts, r=0.011):
        return tube([(x * big, y0 * big, 0)] + [(a * big, b * big, c * big) for a, b, c in pts], r * big, 'skin', skin, seg=8, r1=r * 0.85 * big, steps=3)

    def palm():
        return [sphere((0, -0.034 * big, 0), (0.074 * big, 0.072 * big, 0.05 * big), 'skin', skin)]
    xs = [-0.024, -0.008, 0.008, 0.024]
    fist = palm() + [finger(x, -0.05, [(x, -0.072, 0.016), (x, -0.052, 0.03)], 0.0115) for x in xs]
    fist.append(finger(-0.03, -0.024, [(-0.032, -0.046, 0.026), (-0.012, -0.056, 0.036)], 0.012))
    parts['hand_fist'] = join(fist)
    op = palm() + [finger(x, -0.05, [(x * 1.35, -0.078, 0.004), (x * 1.65, -0.1 - (0.008 if abs(x) < 0.01 else 0), 0.008)]) for x in xs]
    op.append(finger(-0.028, -0.02, [(-0.05, -0.036, 0.01), (-0.064, -0.058, 0.014)], 0.012))
    parts['hand_open'] = join(op)
    pt = palm() + [finger(-0.016, -0.05, [(-0.016, -0.09, 0.006), (-0.016, -0.126, 0.008)], 0.012)]
    pt += [finger(x, -0.05, [(x, -0.068, 0.016), (x, -0.048, 0.028)], 0.0115) for x in xs[1:]]
    pt.append(finger(-0.03, -0.024, [(-0.03, -0.048, 0.024), (-0.004, -0.056, 0.032)], 0.012))
    parts['hand_point'] = join(pt)
    th = palm() + [finger(x, -0.05, [(x, -0.07, 0.016), (x, -0.05, 0.03)], 0.0115) for x in xs]
    th.append(finger(-0.032, -0.03, [(-0.056, -0.022, 0.012), (-0.066, 0.012, 0.012)], 0.013))
    parts['hand_thumb'] = join(th)
    return parts


def build(who):
    reset()
    L = DATA['cast'][who]['look']
    hd = Head(who)
    locks = hair(who, L, hd)
    mass, fx = [o for o in locks if not o.get('fx')], [o for o in locks if o.get('fx')]
    parts = {'head': head(who, L, hd), 'hair': join(mass), 'torso': torso(who, L)}
    if fx:
        parts['hairfx'] = join(fx)
    h = hat(who, L, hd)
    if h:
        parts['hat'] = h
    parts.update(limbs(who, L))
    for name, o in parts.items():
        o.name = o.data.name = name
    # occlusion: every part on its own (the rig moves them), the head with its hair and hat around it
    for name, o in parts.items():
        subdivide(o, 0.035 if name in ('torso', 'head') else 0.06)
    group = [parts[k] for k in ('head', 'hair', 'hairfx', 'hat') if k in parts]
    for name, o in parts.items():
        for other in parts.values():
            other.hide_render = other is not o and not (o in group and other in group)
        bake_ao([o], dist=0.09, lift=0.72 if name in ('head',) else 0.5)
    for o in parts.values():
        o.hide_render = False
    export(os.path.join(OUT, f'char_{who}.glb'), list(parts.values()))
    print('built', who, sum(len(o.data.vertices) for o in parts.values()), 'verts', flush=True)


if __name__ == '__main__':
    for w in (sys.argv[1:] or list(DATA['cast'])):
        build(w)
