"""Helpers for building cartoon characters in Blender from code.

Coordinates: the creator's reference drawing is measured in its own pixels (px, py). `P(px, py)` maps them to world
metres: X to the right, Z up, the character faces -Y (the front orthographic camera looks along +Y).
"""
import math

import bmesh
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import delaunay_2d_cdt

S = 0.002          # metres per reference pixel
CX = 178.0         # reference x of the body's centre line
GROUND = 973.0     # reference y of the ground line


def P(px, py, y=0.0):
    return Vector(((px - CX) * S, y, (GROUND - py) * S))


def X(px):
    return (px - CX) * S


def Z(py):
    return (GROUND - py) * S


# ---------------------------------------------------------------- scene / objects
def clear_scene():
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    for coll in (bpy.data.meshes, bpy.data.materials, bpy.data.metaballs, bpy.data.curves, bpy.data.cameras,
                 bpy.data.lights, bpy.data.armatures, bpy.data.actions, bpy.data.node_groups):
        for b in list(coll):
            coll.remove(b)


def link(obj, coll_name='CHAR'):
    coll = bpy.data.collections.get(coll_name)
    if coll is None:
        coll = bpy.data.collections.new(coll_name)
        bpy.context.scene.collection.children.link(coll)
    coll.objects.link(obj)
    return obj


def mesh_obj(name, verts, faces, smooth=True, coll='CHAR'):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], [tuple(f) for f in faces])
    me.validate()
    me.update()
    if smooth:
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    ob = bpy.data.objects.new(name, me)
    return link(ob, coll)


def set_smooth(ob, val=True):
    ob.data.polygons.foreach_set('use_smooth', [val] * len(ob.data.polygons))


def apply_mods(ob):
    dg = bpy.context.evaluated_depsgraph_get()
    ev = ob.evaluated_get(dg)
    me = bpy.data.meshes.new_from_object(ev)
    old = ob.data
    ob.modifiers.clear()
    ob.data = me
    me.name = ob.name
    if old.users == 0:
        bpy.data.meshes.remove(old)
    return ob


def join(objs, name):
    """Join mesh objects into the first one (data-level, no operators)."""
    bm = bmesh.new()
    for o in objs:
        me = o.data.copy()
        me.transform(o.matrix_world)
        bm.from_mesh(me)
        bpy.data.meshes.remove(me)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for o in objs:
        bpy.data.objects.remove(o, do_unlink=True)
    ob = bpy.data.objects.new(name, me)
    return link(ob)


def remesh_smooth(ob, voxel=0.003, smooth_iter=8, smooth_factor=0.5):
    m = ob.modifiers.new('remesh', 'REMESH')
    m.mode = 'VOXEL'
    m.voxel_size = voxel
    m.adaptivity = 0.0
    apply_mods(ob)
    if smooth_iter:
        s = ob.modifiers.new('smooth', 'SMOOTH')
        s.iterations = smooth_iter
        s.factor = smooth_factor
        apply_mods(ob)
    set_smooth(ob)
    return ob


def metaball_mesh(name, elems, resolution=0.004, threshold=0.6):
    """elems: list of dicts {type, co, radius, size(x,y,z) for ellipsoid, rot(quat), stiffness}."""
    mb = bpy.data.metaballs.new(name + '_mb')
    mb.resolution = resolution
    mb.render_resolution = resolution
    mb.threshold = threshold
    for e in elems:
        el = mb.elements.new(type=e.get('type', 'BALL'))
        el.co = e['co']
        el.radius = e['radius']
        el.stiffness = e.get('stiffness', 2.0)
        if 'size' in e:
            el.size_x, el.size_y, el.size_z = e['size']
        if 'rot' in e:
            el.rotation = e['rot']
        if e.get('negative'):
            el.use_negative = True
    ob = bpy.data.objects.new(name + '_mbo', mb)
    link(ob)
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    bpy.data.objects.remove(ob, do_unlink=True)
    bpy.data.metaballs.remove(mb)
    me.name = name
    out = bpy.data.objects.new(name, me)
    link(out)
    set_smooth(out)
    return out


def loft(name, rings_z, half_w, depth_f, depth_b, seg=64, expo=2.2, cx=None, top_cap=True, bot_cap=True):
    """Closed lofted solid along Z. half_w/depth_f/depth_b: arrays (metres) per ring; cx: x centre per ring."""
    n = len(rings_z)
    cx = np.zeros(n) if cx is None else np.asarray(cx)
    verts, faces = [], []
    for i in range(n):
        for j in range(seg):
            t = 2 * math.pi * j / seg
            c, s = math.cos(t), math.sin(t)
            xx = half_w[i] * math.copysign(abs(c) ** (2 / expo), c)
            dd = depth_f[i] if s < 0 else depth_b[i]
            yy = dd * math.copysign(abs(s) ** (2 / expo), s)
            verts.append((cx[i] + xx, yy, rings_z[i]))
    for i in range(n - 1):
        for j in range(seg):
            a, b = i * seg + j, i * seg + (j + 1) % seg
            faces.append((a, b, b + seg, a + seg))
    if bot_cap:
        verts.append((cx[0], 0, rings_z[0]))
        c0 = len(verts) - 1
        for j in range(seg):
            faces.append((c0, (j + 1) % seg, j))
    if top_cap:
        verts.append((cx[-1], 0, rings_z[-1]))
        c1 = len(verts) - 1
        base = (n - 1) * seg
        for j in range(seg):
            faces.append((c1, base + j, base + (j + 1) % seg))
    ob = mesh_obj(name, verts, faces)
    _fix_normals(ob)
    return ob


# ---------------------------------------------------------------- projection onto surfaces
class Surface:
    """Ray-cast target made of one or more objects (evaluated, world space)."""

    def __init__(self, objs):
        dg = bpy.context.evaluated_depsgraph_get()
        bm = bmesh.new()
        for o in objs:
            me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
            me.transform(o.matrix_world)
            bm.from_mesh(me)
            bpy.data.meshes.remove(me)
        bm.normal_update()
        self.bvh = BVHTree.FromBMesh(bm)
        bm.free()

    def front(self, x, z, ydir=1.0):
        """Hit from the front (-Y side) looking along +Y; returns (point, normal) or (None, None)."""
        o = Vector((x, -5.0 * ydir, z))
        loc, nor, _, _ = self.bvh.ray_cast(o, Vector((0, ydir, 0)), 50.0)
        return loc, nor

    def toward(self, origin, direction):
        loc, nor, _, _ = self.bvh.ray_cast(Vector(origin), Vector(direction).normalized(), 50.0)
        return loc, nor


def chain(*surfs):
    """Projection that tries each surface in turn (front rays)."""
    def f(x, z):
        for sf in surfs:
            loc, nor = sf.front(x, z)
            if loc is not None:
                return loc, nor
        return None, None
    return f


def point_in_poly(x, y, poly):
    inside = False
    n = len(poly)
    j = n - 1
    for i in range(n):
        xi, yi = poly[i]
        xj, yj = poly[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi + 1e-12) + xi:
            inside = not inside
        j = i
    return inside


def dist_to_poly(x, y, poly):
    best = 1e9
    n = len(poly)
    for i in range(n):
        ax, ay = poly[i]
        bx, by = poly[(i + 1) % n]
        dx, dy = bx - ax, by - ay
        L2 = dx * dx + dy * dy + 1e-12
        t = max(0.0, min(1.0, ((x - ax) * dx + (y - ay) * dy) / L2))
        px, py = ax + t * dx, ay + t * dy
        d = math.hypot(x - px, y - py)
        if d < best:
            best = d
    return best


def resample(poly, step, closed=True):
    out = []
    n = len(poly)
    rng = n if closed else n - 1
    for i in range(rng):
        a, b = np.array(poly[i], float), np.array(poly[(i + 1) % n], float)
        L = np.linalg.norm(b - a)
        k = max(1, int(math.ceil(L / step)))
        for t in range(k):
            out.append(tuple(a + (b - a) * t / k))
    if not closed:
        out.append(tuple(map(float, poly[-1])))
    return out


def tri_poly(poly, step=2.0):
    """CDT of a px polygon with interior grid. Returns verts2d (list), tris, boundary flag list."""
    bnd = resample(poly, step)
    nb = len(bnd)
    xs = [p[0] for p in bnd]
    ys = [p[1] for p in bnd]
    inner = []
    x = min(xs) + step * 0.5
    while x < max(xs):
        y = min(ys) + step * 0.5
        while y < max(ys):
            if point_in_poly(x, y, bnd) and dist_to_poly(x, y, bnd) > step * 0.45:
                inner.append((x, y))
            y += step
        x += step * 0.866
        # stagger rows lightly for nicer triangles
    verts = [Vector((p[0], p[1])) for p in bnd + inner]
    edges = [(i, (i + 1) % nb) for i in range(nb)]
    res = delaunay_2d_cdt(verts, edges, [], 1, 1e-6)
    vout, _, fout, orig_v = res[0], res[1], res[2], res[3]
    vv = [(v.x, v.y) for v in vout]
    is_b = [False] * len(vv)
    for i, ov in enumerate(orig_v):
        if any(o < nb for o in ov):
            is_b[i] = True
    tris = [tuple(f) for f in fout]
    return vv, tris, is_b, bnd


def inflate_on(surface, name, poly, height_mm, round_px, base_mm=0.5, step=2.0, profile='round', back_mm=None,
               coll='CHAR', proj=None, hscale=None):
    """A pillow shape: polygon (px) projected onto `surface`, front sheet raised by up to height_mm along the
    surface normal with a rounded edge `round_px` wide, back sheet sitting on the surface. Closed mesh."""
    vv, tris, is_b, bnd = tri_poly(poly, step)
    proj = proj or (lambda x, z: surface.front(x, z))
    n = len(vv)
    front, back = [], []
    ok = [True] * n
    for i, (px, py) in enumerate(vv):
        loc, nor = proj(X(px), Z(py))
        if loc is None:
            ok[i] = False
            loc, nor = Vector((X(px), 0, Z(py))), Vector((0, -1, 0))
        d = 0.0 if is_b[i] else dist_to_poly(px, py, bnd)
        u = min(1.0, d / max(round_px, 1e-6))
        if profile == 'round':
            h = math.sqrt(max(0.0, 1 - (1 - u) ** 2))
        else:
            h = u
        b0 = base_mm * 1e-3
        bk = (back_mm if back_mm is not None else -1.0) * 1e-3
        if hscale is not None:
            h *= hscale(px, py)
        front.append(loc + nor * (b0 + h * height_mm * 1e-3))
        back.append(loc + nor * (bk if not is_b[i] else b0))
    verts = front + back
    faces = [(a, b, c) for a, b, c in tris] + [(c + n, b + n, a + n) for a, b, c in tris]
    ob = mesh_obj(name, verts, faces, coll=coll)
    # merge the boundary duplicates so the shell is closed
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bm.to_mesh(ob.data)
    bm.free()
    _fix_normals(ob)
    return ob


def _fix_normals(ob):
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(ob.data)
    bm.free()
    ob.data.update()


def stroke_on(surface, name, pts, width_px, off_mm=1.0, taper=(0.3, 0.3), step=1.5, coll='CHAR', proj=None,
              thick_mm=0.6, widths=None):
    """A thin ribbon (slightly thick) following a px polyline on the surface. taper: fraction of length tapered at
    each end. widths: optional per-point width multipliers."""
    pts = resample(pts, step, closed=False)
    proj = proj or (lambda x, z: surface.front(x, z))
    n = len(pts)
    L = [0.0]
    for i in range(1, n):
        L.append(L[-1] + math.dist(pts[i], pts[i - 1]))
    tot = max(L[-1], 1e-6)
    verts = []
    for i, (px, py) in enumerate(pts):
        a = pts[max(i - 1, 0)]
        b = pts[min(i + 1, n - 1)]
        tx, ty = b[0] - a[0], b[1] - a[1]
        tl = math.hypot(tx, ty) + 1e-9
        nx, ny = -ty / tl, tx / tl
        f = L[i] / tot
        w = 1.0
        if taper[0] > 0 and f < taper[0]:
            w = math.sin(0.5 * math.pi * f / taper[0])
        if taper[1] > 0 and f > 1 - taper[1]:
            w = min(w, math.sin(0.5 * math.pi * (1 - f) / taper[1]))
        w = max(w, 0.08) * width_px * 0.5
        for sgn in (-1, 1):
            qx, qy = px + sgn * nx * w, py + sgn * ny * w
            loc, nor = proj(X(qx), Z(qy))
            if loc is None:
                loc, nor = Vector((X(qx), 0, Z(qy))), Vector((0, -1, 0))
            verts.append(loc + nor * off_mm * 1e-3)
            verts.append(loc + nor * (off_mm - thick_mm) * 1e-3)
    faces = []
    for i in range(n - 1):
        a = i * 4
        b = a + 4
        faces.append((a, a + 2, b + 2, b))          # top
        faces.append((a + 1, b + 1, b + 3, a + 3))  # bottom
    ob = mesh_obj(name, verts, faces, coll=coll)
    _fix_normals(ob)
    return ob


# ---------------------------------------------------------------- materials
def srgb(c):
    c = np.asarray(c, float) / 255.0
    return tuple(np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)) + (1.0,)


LIGHT = Vector((-0.45, -0.75, 0.55)).normalized()


def toon(name, base, shade, dark=None, hi=None, rim=0.35, ao=0.6, ao_dist=0.04, soft=0.25, hi_pos=0.82,
         hi_width=0.06, light=None, flat=False):
    """Emission toon material: fake key light from the upper left front, soft painterly ramp, darker edges,
    ambient occlusion in the creases. Colours in sRGB 0-255."""
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    N = nt.nodes
    Lk = nt.links
    out = N.new('ShaderNodeOutputMaterial')
    em = N.new('ShaderNodeEmission')
    em.inputs['Strength'].default_value = 1.0
    Lk.new(em.outputs[0], out.inputs['Surface'])
    if flat:
        em.inputs['Color'].default_value = srgb(base)
        return mat
    geo = N.new('ShaderNodeNewGeometry')
    dot = N.new('ShaderNodeVectorMath')
    dot.operation = 'DOT_PRODUCT'
    lv = light or LIGHT
    dot.inputs[1].default_value = tuple(lv)
    Lk.new(geo.outputs['Normal'], dot.inputs[0])
    # map [-1,1] -> [0,1]
    mp = N.new('ShaderNodeMapRange')
    mp.inputs['From Min'].default_value = -0.35
    mp.inputs['From Max'].default_value = 1.0
    Lk.new(dot.outputs['Value'], mp.inputs['Value'])
    ramp = N.new('ShaderNodeValToRGB')
    cr = ramp.color_ramp
    cr.interpolation = 'EASE'
    d = dark if dark is not None else tuple(np.asarray(shade) * 0.7)
    cr.elements[0].position = 0.0
    cr.elements[0].color = srgb(d)
    cr.elements[1].position = 1.0
    cr.elements[1].color = srgb(hi if hi is not None else base)
    e = cr.elements.new(0.35)
    e.color = srgb(shade)
    e2 = cr.elements.new(0.35 + soft)
    e2.color = srgb(base)
    if hi is not None:
        cr.elements[-1].position = 1.0
        e3 = cr.elements.new(hi_pos)
        e3.color = srgb(base)
    Lk.new(mp.outputs['Result'], ramp.inputs['Fac'])
    col = ramp.outputs['Color']
    # edge darkening
    if rim > 0:
        lw = N.new('ShaderNodeLayerWeight')
        lw.inputs['Blend'].default_value = 0.35
        rr = N.new('ShaderNodeValToRGB')
        rr.color_ramp.elements[0].position = 0.45
        rr.color_ramp.elements[0].color = (1, 1, 1, 1)
        rr.color_ramp.elements[1].position = 1.0
        g = 1 - rim
        rr.color_ramp.elements[1].color = (g, g, g, 1)
        Lk.new(lw.outputs['Facing'], rr.inputs['Fac'])
        mul = N.new('ShaderNodeMix')
        mul.data_type = 'RGBA'
        mul.blend_type = 'MULTIPLY'
        mul.inputs['Factor'].default_value = 1.0
        Lk.new(col, mul.inputs[6])
        Lk.new(rr.outputs['Color'], mul.inputs[7])
        col = mul.outputs[2]
    if ao > 0:
        aon = N.new('ShaderNodeAmbientOcclusion')
        aon.samples = 8
        aon.inputs['Distance'].default_value = ao_dist
        ar = N.new('ShaderNodeMapRange')
        ar.inputs['To Min'].default_value = 1 - ao
        ar.inputs['To Max'].default_value = 1.0
        Lk.new(aon.outputs['AO'], ar.inputs['Value'])
        mul2 = N.new('ShaderNodeMix')
        mul2.data_type = 'RGBA'
        mul2.blend_type = 'MULTIPLY'
        mul2.inputs['Factor'].default_value = 1.0
        Lk.new(col, mul2.inputs[6])
        cm = N.new('ShaderNodeCombineColor')
        for k in 'Red', 'Green', 'Blue':
            Lk.new(ar.outputs['Result'], cm.inputs[k])
        Lk.new(cm.outputs['Color'], mul2.inputs[7])
        col = mul2.outputs[2]
    Lk.new(col, em.inputs['Color'])
    return mat


def outline_mat(name='OUTLINE', color=(18, 12, 10)):
    """Black where the hull faces away from the camera (seen behind the object's silhouette), clear elsewhere."""
    mat = bpy.data.materials.get(name)
    if mat:
        return mat
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    em = nt.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = srgb(color)
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    mix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(geo.outputs['Backfacing'], mix.inputs['Fac'])
    nt.links.new(tr.outputs[0], mix.inputs[1])
    nt.links.new(em.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs['Surface'])
    return mat


def set_mat(ob, mat):
    ob.data.materials.clear()
    ob.data.materials.append(mat)


OUTLINES = {}


def add_outline(ob, thick_mm=3.0, color=None):
    """Inverted-hull outline as its own object: the same mesh pushed out along its normals, drawn only where it
    faces away from the camera. Kept separate so the toon shading's AO doesn't see it."""
    om = outline_mat() if color is None else outline_mat('OUTLINE_%d_%d_%d' % color, color)
    ol = bpy.data.objects.new(ob.name + '_ol', ob.data)
    link(ol, 'CHAR')
    ol.parent = ob
    for slot in ol.material_slots:
        slot.link = 'OBJECT'
        slot.material = om
    if not ol.material_slots:
        ob.data.materials.append(None)
        ol.material_slots[0].link = 'OBJECT'
        ol.material_slots[0].material = om
    d = ol.modifiers.new('push', 'DISPLACE')
    d.direction = 'NORMAL'
    d.mid_level = 0.0
    d.strength = thick_mm * 1e-3
    for k in ('visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_volume_scatter',
              'visible_shadow'):
        setattr(ol, k, False)
    OUTLINES[ob.name] = ol
    return ol


# ---------------------------------------------------------------- combed locks (geometry) and strand streaks (shader)
def _frame(axis):
    a = Vector(axis).normalized()
    t = Vector((1, 0, 0)) if abs(a.x) < 0.9 else Vector((0, 1, 0))
    u = a.cross(t).normalized()
    v = a.cross(u).normalized()
    return a, u, v


def ridge_displace(ob, center, axis, n_locks=14, amp=0.006, wob_amp=0.35, wob_freq=3.0, phase=0.0, sharp=0.5,
                   weight=None):
    """Push vertices along their normals to form combed locks fanning out from `center` around `axis`: rounded
    lock tops, sharp grooves between them, each lock wiggling in an S as it runs away from the centre."""
    me = ob.data
    n = len(me.vertices)
    co = np.empty(n * 3)
    me.vertices.foreach_get('co', co)
    co = co.reshape(-1, 3)
    me.calc_normals() if hasattr(me, 'calc_normals') else None
    nor = np.empty(n * 3)
    me.vertices.foreach_get('normal', nor)
    nor = nor.reshape(-1, 3)
    mw = np.array(ob.matrix_world)
    wco = co @ mw[:3, :3].T + mw[:3, 3]
    a, u, v = (np.array(t) for t in _frame(axis))
    rel = wco - np.array(center)
    az = np.arctan2(rel @ v, rel @ u)
    pol = np.arctan2(np.linalg.norm(rel - np.outer(rel @ a, a), axis=1), rel @ a)
    wob = wob_amp * np.sin(wob_freq * pol * 2 + phase)
    s = np.abs(np.sin(0.5 * n_locks * az + wob))
    d = amp * (s ** sharp - 0.6)
    if weight is not None:
        d *= weight(wco)
    co = co + nor * d[:, None]
    me.vertices.foreach_set('co', co.ravel())
    me.update()


def add_streaks(mat, center, axis, count=90, strength=0.35, wiggle=0.6, noise_scale=18.0):
    """Fine strands in the toon ramp: the ramp's light value is shifted by a stripe pattern running away from
    `center` (meridians around `axis`), with a little noise so the strands wander."""
    nt = mat.node_tree
    N = nt.nodes
    Lk = nt.links
    mp = next(n for n in N if n.bl_idname == 'ShaderNodeMapRange' and n.inputs['From Min'].default_value < 0)
    ramp_in = mp.outputs['Result'].links[0].to_socket
    tc = N.new('ShaderNodeTexCoord')
    sep = N.new('ShaderNodeVectorMath')
    sep.operation = 'SUBTRACT'
    sep.inputs[1].default_value = tuple(center)
    # object-space position, so the strands stay put when the object moves (objects are built at identity)
    Lk.new(tc.outputs['Object'], sep.inputs[0])
    a, uu, vv = _frame(axis)
    du = N.new('ShaderNodeVectorMath')
    du.operation = 'DOT_PRODUCT'
    du.inputs[1].default_value = tuple(uu)
    dv = N.new('ShaderNodeVectorMath')
    dv.operation = 'DOT_PRODUCT'
    dv.inputs[1].default_value = tuple(vv)
    Lk.new(sep.outputs[0], du.inputs[0])
    Lk.new(sep.outputs[0], dv.inputs[0])
    at = N.new('ShaderNodeMath')
    at.operation = 'ARCTAN2'
    Lk.new(dv.outputs['Value'], at.inputs[0])
    Lk.new(du.outputs['Value'], at.inputs[1])
    noi = N.new('ShaderNodeTexNoise')
    noi.inputs['Scale'].default_value = noise_scale
    noi.inputs['Detail'].default_value = 2.0
    Lk.new(tc.outputs['Object'], noi.inputs['Vector'])
    mul = N.new('ShaderNodeMath')
    mul.operation = 'MULTIPLY'
    mul.inputs[1].default_value = float(count)
    Lk.new(at.outputs['Value'], mul.inputs[0])
    nm = N.new('ShaderNodeMath')
    nm.operation = 'MULTIPLY_ADD'
    nm.inputs[1].default_value = wiggle * 6.2832
    Lk.new(noi.outputs['Fac'], nm.inputs[0])
    Lk.new(mul.outputs['Value'], nm.inputs[2])
    mul = nm
    sn = N.new('ShaderNodeMath')
    sn.operation = 'SINE'
    Lk.new(mul.outputs['Value'], sn.inputs[0])
    sc = N.new('ShaderNodeMath')
    sc.operation = 'MULTIPLY_ADD'
    sc.inputs[1].default_value = strength * 0.5
    Lk.new(sn.outputs['Value'], sc.inputs[0])
    Lk.new(mp.outputs['Result'], sc.inputs[2])
    Lk.new(sc.outputs['Value'], ramp_in)
    return mat


def chaikin(poly, it=2):
    p = [tuple(map(float, q)) for q in poly]
    for _ in range(it):
        out = []
        for i in range(len(p)):
            a, b = np.array(p[i]), np.array(p[(i + 1) % len(p)])
            out.append(tuple(0.75 * a + 0.25 * b))
            out.append(tuple(0.25 * a + 0.75 * b))
        p = out
    return p


def ink_loop(surface, name, poly, width_px, mat, off_mm=1.2, proj=None):
    """Closed ink outline along a px polygon lying on a surface (decals have no silhouette for the hull)."""
    pts = list(poly) + [poly[0], poly[1]]
    ob = stroke_on(surface, name, pts, width_px, off_mm=off_mm, taper=(0.0, 0.0), thick_mm=0.5, proj=proj)
    set_mat(ob, mat)
    return ob


def ell(co, hx, hy, hz, rot=None, stiffness=2.0):
    """Metaball ellipsoid sized by its visible half extents (metres) when isolated (threshold 0.6, stiffness 2)."""
    m = max(hx, hy, hz)
    d = dict(type='ELLIPSOID', co=co, radius=m / 0.575, size=(hx / m, hy / m, hz / m), stiffness=stiffness)
    if rot is not None:
        d['rot'] = rot
    return d
