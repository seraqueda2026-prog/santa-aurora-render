"""Shared helpers of the Blender asset scripts (run with the `bpy` module, headless).

All geometry is written in ENGINE coordinates (x right, y up, z toward the camera, metres); `V` maps them to Blender's
Z-up world and the glTF exporter maps them back. Every material is a named "slot" with a flat colour: the engine rebuilds
it as a toon material (so the look stays the same) and multiplies it by the ambient occlusion baked here into the
vertex colours. Slots whose name starts with "lit" are drawn unlit.
"""
import math, os
import bpy, bmesh
from mathutils import Vector, Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'motor', 'assets', 'models')


def V(x, y, z):
    return Vector((x, -z, y))


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = 24
    sc.world = bpy.data.worlds.new('w')


_mats = {}


def srgb2lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def mat(slot, color):
    """one Blender material per (slot, colour); its name is "slot|#rrggbb" """
    name = f'{slot}|{color}'
    m = bpy.data.materials.get(name)
    if not m:
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        rgb = [srgb2lin(int(color[i:i + 2], 16) / 255) for i in (1, 3, 5)]
        b = m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = (*rgb, 1)
        b.inputs['Roughness'].default_value = 0.8
        m.diffuse_color = (*rgb, 1)
    return m


# ---------------------------------------------------------------- primitives (each returns a new object)
def obj_from_bm(bm, slot, color, smooth=True, name='p'):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    me.materials.append(mat(slot, color))
    if smooth:
        me.shade_smooth()
    return o


def xform(o, p=(0, 0, 0), r=(0, 0, 0), s=(1, 1, 1)):
    """apply scale, then rotation (engine XYZ euler, radians), then position to the mesh data"""
    R = (Matrix.Rotation(r[0], 4, V(1, 0, 0)) @ Matrix.Rotation(r[1], 4, V(0, 1, 0)) @ Matrix.Rotation(r[2], 4, V(0, 0, 1)))
    S = Matrix.Diagonal((s[0], s[2], s[1], 1))
    o.data.transform(Matrix.Translation(V(*p)) @ R @ S)
    return o


def box(p, s, slot, color, r=(0, 0, 0), bevel=0.018, seg=3):
    """rounded box: size s (x, y, z)"""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=(s[0], s[2], s[1]), verts=bm.verts)
    b = min(bevel, 0.45 * min(s))
    if b > 0.001:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=b, segments=seg, profile=0.5, affect='EDGES', clamp_overlap=True)
    return xform(obj_from_bm(bm, slot, color), p, r)


def sphere(p, s, slot, color, r=(0, 0, 0), u=24, v=16):
    """ellipsoid of diameters s"""
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=u, v_segments=v, radius=0.5)
    s = (s, s, s) if isinstance(s, (int, float)) else s
    return xform(obj_from_bm(bm, slot, color), p, r, s)


def lathe(profile, slot, color, p=(0, 0, 0), r=(0, 0, 0), seg=32, sx=1, sz=1, cap=True, smooth=True):
    """revolve [(radius, height), ...] (bottom to top) around the y axis; sx / sz squash the cross section"""
    bm = bmesh.new()
    rings = []
    for rad, h in profile:
        rings.append([bm.verts.new(V(math.sin(a) * rad * sx, h, math.cos(a) * rad * sz)) for a in (i / seg * math.tau for i in range(seg))])
    for a, b in zip(rings, rings[1:]):
        for i in range(seg):
            j = (i + 1) % seg
            bm.faces.new((a[i], a[j], b[j], b[i]))
    if cap:
        bm.faces.new(list(reversed(rings[0])))
        bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = obj_from_bm(bm, slot, color, smooth)
    if smooth:
        o.data.set_sharp_from_angle(angle=math.radians(50))
    return xform(o, p, r)


def cyl(p, d, h, slot, color, r=(0, 0, 0), bevel=0.012, seg=28, d2=None):
    """cylinder of diameter d (d2 at the top) and height h with rounded rims, centred on p"""
    a, b = d / 2, (d if d2 is None else d2) / 2
    c = min(bevel, h * 0.4, a * 0.6, max(b, 0.004) * 0.6)
    k = math.cos(math.pi / 4)
    prof = [(a - c, -h / 2), (a - c + c * k, -h / 2 + c - c * k), (a, -h / 2 + c), (b, h / 2 - c), (b - c + c * k, h / 2 - c + c * k), (b - c, h / 2)]
    return lathe([(max(0.0015, x), y) for x, y in prof], slot, color, p, r, seg)


def tube(points, radius, slot, color, seg=10, cap=True, r1=None, steps=6):
    """smooth tube through engine points (Catmull-Rom), radius tapering to r1, round ends"""
    pts = [Vector(q) for q in points]
    path = []
    ext = [pts[0] * 2 - pts[1]] + pts + [pts[-1] * 2 - pts[-2]]
    for i in range(1, len(ext) - 2):
        p0, p1, p2, p3 = ext[i - 1:i + 3]
        for k in range(steps):
            t = k / steps
            path.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    path.append(pts[-1])
    n = len(path)
    r1 = radius if r1 is None else r1
    bm = bmesh.new()
    rings = []
    up = Vector((0, 0, 1))
    for i, c in enumerate(path):
        d = (path[min(i + 1, n - 1)] - path[max(i - 1, 0)]).normalized()
        a = d.cross(up if abs(d.dot(up)) < 0.9 else Vector((1, 0, 0))).normalized()
        up = a.cross(d).normalized()
        rad = radius + (r1 - radius) * i / (n - 1)
        rings.append([bm.verts.new(V(*(c + (a * math.cos(t) + up * math.sin(t)) * rad))) for t in (j / seg * math.tau for j in range(seg))])
    for a, b in zip(rings, rings[1:]):
        for i in range(seg):
            j = (i + 1) % seg
            bm.faces.new((a[i], a[j], b[j], b[i]))
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = obj_from_bm(bm, slot, color)
    out = [o]
    if cap:
        out.append(sphere(tuple(path[0]), radius * 2, slot, color, u=seg + 2, v=8))
        out.append(sphere(tuple(path[-1]), r1 * 2, slot, color, u=seg + 2, v=8))
    return join(out)


def torus(p, R, r, slot, color, rot=(0, 0, 0), seg=40, seg2=10, scale=(1, 1, 1)):
    """ring in the x-y plane (facing the camera)"""
    bm = bmesh.new()
    rings = []
    for i in range(seg):
        a = i / seg * math.tau
        rings.append([bm.verts.new(V((R + r * math.cos(t)) * math.cos(a), (R + r * math.cos(t)) * math.sin(a), r * math.sin(t))) for t in (j / seg2 * math.tau for j in range(seg2))])
    for i in range(seg):
        a, b = rings[i], rings[(i + 1) % seg]
        for j in range(seg2):
            k = (j + 1) % seg2
            bm.faces.new((a[j], b[j], b[k], a[k]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return xform(obj_from_bm(bm, slot, color), p, rot, scale)


def prism(outline, depth, slot, color, p=(0, 0, 0), r=(0, 0, 0), bevel=0.012):
    """extrude a 2D outline [(x, y)] along z (centred)"""
    bm = bmesh.new()
    vs = [bm.verts.new(V(x, y, -depth / 2)) for x, y in outline]
    f = bm.faces.new(vs)
    res = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, verts=[v for v in res['geom'] if isinstance(v, bmesh.types.BMVert)], vec=V(0, 0, depth))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if bevel > 0:
        es = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > math.radians(40)]
        bmesh.ops.bevel(bm, geom=es, offset=bevel, segments=2, profile=0.5, affect='EDGES', clamp_overlap=True)
    o = obj_from_bm(bm, slot, color)
    o.data.set_sharp_from_angle(angle=math.radians(50))
    return xform(o, p, r)


def join(objs):
    objs = [o for o in objs if o]
    if len(objs) == 1:
        return objs[0]
    for o in bpy.context.selected_objects:
        o.select_set(False)
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    return objs[0]


def subdivide(o, max_len):
    """split long edges so that the baked occlusion has vertices to live on"""
    bm = bmesh.new()
    bm.from_mesh(o.data)
    for _ in range(6):
        es = [e for e in bm.edges if e.calc_length() > max_len]
        if not es:
            break
        bmesh.ops.subdivide_edges(bm, edges=es, cuts=1, use_grid_fill=True)
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4])
    bm.to_mesh(o.data)
    bm.free()


def apply_mod(o, kind, **kw):
    m = o.modifiers.new(kind, kind)
    for k, v in kw.items():
        setattr(m, k, v)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.modifier_apply(modifier=m.name)


def melt(objs, voxel=0.009, smooth=4, keep=0.5):
    """fuse overlapping pieces into one soft mass (voxel remesh + smoothing + decimation); keeps the first material"""
    o = join(objs)
    m0 = o.data.materials[0]
    apply_mod(o, 'REMESH', mode='VOXEL', voxel_size=voxel, adaptivity=0.0)
    if smooth:
        apply_mod(o, 'SMOOTH', factor=0.6, iterations=smooth)
    apply_mod(o, 'DECIMATE', ratio=keep)
    o.data.materials.clear()
    o.data.materials.append(m0)
    for p in o.data.polygons:
        p.material_index = 0
    o.data.shade_smooth()
    return o


def ribbon(pts, widths, thick, slot, color, axis=(0, 0), steps=6, seg=14):
    """a flat lock of hair: elliptical cross-section, thin along the direction away from the vertical head axis"""
    P = [Vector(q) for q in pts]
    ext = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]
    path, W = [], []
    for i in range(1, len(ext) - 2):
        p0, p1, p2, p3 = ext[i - 1:i + 3]
        for k in range(steps):
            t = k / steps
            path.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
            W.append(widths[i - 1] + (widths[i] - widths[i - 1]) * t)
    path.append(P[-1])
    W.append(widths[-1])
    bm = bmesh.new()
    rings = []
    n = len(path)
    for i, c in enumerate(path):
        d = (path[min(i + 1, n - 1)] - path[max(i - 1, 0)]).normalized()
        out = Vector((c.x - axis[0], 0, c.z - axis[1]))
        out = (out - d * out.dot(d)).normalized()
        a = d.cross(out).normalized()
        w, th = max(W[i], 0.004), max(min(thick, W[i] * 0.7), 0.004)
        rings.append([bm.verts.new(V(*(c + a * math.cos(t) * w + out * math.sin(t) * th))) for t in (j / seg * math.tau for j in range(seg))])
    for a, b in zip(rings, rings[1:]):
        for i in range(seg):
            j = (i + 1) % seg
            bm.faces.new((a[i], a[j], b[j], b[i]))
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return obj_from_bm(bm, slot, color)


# ---------------------------------------------------------------- ambient occlusion -> vertex colours, export
def bake_ao(objs, dist=0.35, floor=None, gamma=0.75, lift=0.3):
    """Cycles AO bake into the colour attribute "ao" of every object (all objects of the asset occlude each other).
    The stored value is lift + (1 - lift) * ao^gamma: shading that stays clean under the toon ramp."""
    sc = bpy.context.scene
    sc.world.light_settings.distance = dist
    tmp = None
    if floor is not None:
        bm = bmesh.new()
        bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=6)
        tmp = obj_from_bm(bm, 'floor', '#ffffff', False)
        tmp.data.transform(Matrix.Translation(V(0, floor, 0)))
    for o in objs:
        me = o.data
        a = me.color_attributes.get('ao') or me.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT')
        me.color_attributes.active_color = a
        for x in bpy.context.selected_objects:
            x.select_set(False)
        o.select_set(True)
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
        a = me.color_attributes['ao']
        for d in a.data:
            v = lift + (1 - lift) * max(0.0, min(1.0, d.color[0])) ** gamma
            d.color = (v, v, v, 1)
    if tmp:
        bpy.data.objects.remove(tmp)


def export(path, objs):
    for x in bpy.context.scene.objects:
        x.select_set(False)
    for o in objs:
        o.select_set(True)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=True, export_normals=True,
                              export_texcoords=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False,
                              export_materials='EXPORT', export_cameras=False, export_lights=False, export_animations=False)
