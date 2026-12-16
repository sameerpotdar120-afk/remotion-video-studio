"""Helpers for the dictator character (WW2 Short): the drawing's pixel frame and its toon look.

Shared geometry helpers come from tools/saddam3d/lib.py; this module re-points its pixel frame at the
creator's 1024x1536 drawing and adds the drawing's lighting: flat cel colour, an orange rim from the left and a
cold blue-grey rim from the right (both in camera space, like a painted rim light), and soft ink hatching in the
shade.
"""
import os
import sys

import bpy
import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'saddam3d'))
import lib  # noqa: E402

lib.S = 0.0013          # metres per drawing pixel: he is ~1.9 m tall on the 1490 px drawing
lib.CX = 512.0
lib.GROUND = 1496.0
REF_W, REF_H = 1024, 1536

srgb = lib.srgb


def X(px):
    return (px - lib.CX) * lib.S


def Z(py):
    return (lib.GROUND - py) * lib.S


def P(px, py, y=0.0):
    from mathutils import Vector
    return Vector((X(px), y, Z(py)))


RIM_L = (255, 118, 30)       # the drawing's orange key-rim (left edges)
RIM_R = (118, 132, 168)      # its cold rim (right edges)
KEY = (-0.55, -0.55, 0.62)   # soft key from the upper left front


def _rim(nt, col, n_cam, sign, color, width, strength):
    """Add a rim term: where the camera-space normal points to one side (x * sign > 0) and the surface turns
    away from the camera."""
    N, Lk = nt.nodes, nt.links
    sep = N.new('ShaderNodeSeparateXYZ')
    Lk.new(n_cam, sep.inputs[0])
    side = N.new('ShaderNodeMath')
    side.operation = 'MULTIPLY'
    side.inputs[1].default_value = sign
    Lk.new(sep.outputs['X'], side.inputs[0])
    sr = N.new('ShaderNodeMapRange')               # how much the normal points to that side
    sr.inputs['From Min'].default_value = 0.15
    sr.inputs['From Max'].default_value = 0.55
    Lk.new(side.outputs[0], sr.inputs['Value'])
    gr = N.new('ShaderNodeMapRange')               # grazing: camera-space z near 0
    gr.inputs['From Min'].default_value = width
    gr.inputs['From Max'].default_value = width * 0.55
    Lk.new(sep.outputs['Z'], gr.inputs['Value'])
    m = N.new('ShaderNodeMath')
    m.operation = 'MULTIPLY'
    Lk.new(sr.outputs['Result'], m.inputs[0])
    Lk.new(gr.outputs['Result'], m.inputs[1])
    m2 = N.new('ShaderNodeMath')
    m2.operation = 'MULTIPLY'
    m2.inputs[1].default_value = strength
    m2.use_clamp = True
    Lk.new(m.outputs[0], m2.inputs[0])
    mix = N.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    Lk.new(m2.outputs[0], mix.inputs['Factor'])
    Lk.new(col, mix.inputs[6])
    mix.inputs[7].default_value = srgb(color)
    return mix.outputs[2]


def toon(name, base, shade, dark=None, hi=None, rim_l=0.9, rim_r=0.7, rim_wl=0.42, rim_wr=0.30,
         split=0.42, soft=0.05, ao=0.0, ao_dist=0.04, hatch=0.0, hatch_scale=260.0, flat=False, key=KEY):
    """Cel material (emission). base/shade/dark/hi sRGB 0-255. The light term is a near-hard two-tone split
    (the drawing's cel shade), plus the two coloured rims and optional crease AO and hatching."""
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    N, Lk = nt.nodes, nt.links
    out = N.new('ShaderNodeOutputMaterial')
    em = N.new('ShaderNodeEmission')
    Lk.new(em.outputs[0], out.inputs['Surface'])
    if flat:
        em.inputs['Color'].default_value = srgb(base)
        return mat
    geo = N.new('ShaderNodeNewGeometry')
    dot = N.new('ShaderNodeVectorMath')
    dot.operation = 'DOT_PRODUCT'
    k = np.asarray(key, float)
    dot.inputs[1].default_value = tuple(k / np.linalg.norm(k))
    Lk.new(geo.outputs['Normal'], dot.inputs[0])
    mp = N.new('ShaderNodeMapRange')
    mp.inputs['From Min'].default_value = -1.0
    mp.inputs['From Max'].default_value = 1.0
    Lk.new(dot.outputs['Value'], mp.inputs['Value'])
    lv = mp.outputs['Result']
    if hatch > 0:
        # diagonal ink hatching, only in the shade: a screen-space line field broken up by noise
        tc = N.new('ShaderNodeTexCoord')
        wave = N.new('ShaderNodeTexWave')
        wave.wave_type = 'BANDS'
        wave.bands_direction = 'DIAGONAL'
        wave.inputs['Scale'].default_value = hatch_scale
        wave.inputs['Distortion'].default_value = 1.5
        wave.inputs['Detail'].default_value = 0.0
        Lk.new(tc.outputs['Window'], wave.inputs['Vector'])
        wr = N.new('ShaderNodeMapRange')
        wr.inputs['From Min'].default_value = 0.82
        wr.inputs['From Max'].default_value = 0.95
        Lk.new(wave.outputs['Fac'], wr.inputs['Value'])
        nz = N.new('ShaderNodeTexNoise')
        nz.inputs['Scale'].default_value = 6.0
        Lk.new(tc.outputs['Object'], nz.inputs['Vector'])
        nr = N.new('ShaderNodeMapRange')
        nr.inputs['From Min'].default_value = 0.45
        nr.inputs['From Max'].default_value = 0.6
        Lk.new(nz.outputs['Fac'], nr.inputs['Value'])
        sh = N.new('ShaderNodeMapRange')             # 1 in the shade, 0 in the light
        sh.inputs['From Min'].default_value = split + 0.02
        sh.inputs['From Max'].default_value = split - 0.12
        Lk.new(lv, sh.inputs['Value'])
        m1 = N.new('ShaderNodeMath')
        m1.operation = 'MULTIPLY'
        Lk.new(wr.outputs['Result'], m1.inputs[0])
        Lk.new(nr.outputs['Result'], m1.inputs[1])
        m2 = N.new('ShaderNodeMath')
        m2.operation = 'MULTIPLY'
        Lk.new(m1.outputs[0], m2.inputs[0])
        Lk.new(sh.outputs['Result'], m2.inputs[1])
        m3 = N.new('ShaderNodeMath')
        m3.operation = 'MULTIPLY_ADD'
        m3.inputs[1].default_value = -hatch
        Lk.new(m2.outputs[0], m3.inputs[0])
        Lk.new(lv, m3.inputs[2])
        lv = m3.outputs[0]
    ramp = N.new('ShaderNodeValToRGB')
    cr = ramp.color_ramp
    cr.interpolation = 'LINEAR'
    d = dark if dark is not None else tuple(np.asarray(shade) * 0.75)
    cr.elements[0].position = 0.0
    cr.elements[0].color = srgb(d)
    cr.elements[1].position = 1.0
    cr.elements[1].color = srgb(hi if hi is not None else base)
    e = cr.elements.new(split - soft)
    e.color = srgb(shade)
    e2 = cr.elements.new(split + soft)
    e2.color = srgb(base)
    if hi is not None:
        e3 = cr.elements.new(0.9)
        e3.color = srgb(base)
    e0 = cr.elements.new(0.18)
    e0.color = srgb(shade)
    Lk.new(lv, ramp.inputs['Fac'])
    col = ramp.outputs['Color']
    if ao > 0:
        aon = N.new('ShaderNodeAmbientOcclusion')
        aon.samples = 8
        aon.inputs['Distance'].default_value = ao_dist
        ar = N.new('ShaderNodeMapRange')
        ar.inputs['To Min'].default_value = 1 - ao
        Lk.new(aon.outputs['AO'], ar.inputs['Value'])
        mul = N.new('ShaderNodeMix')
        mul.data_type = 'RGBA'
        mul.blend_type = 'MULTIPLY'
        mul.inputs['Factor'].default_value = 1.0
        Lk.new(col, mul.inputs[6])
        cm = N.new('ShaderNodeCombineColor')
        for c in 'Red', 'Green', 'Blue':
            Lk.new(ar.outputs['Result'], cm.inputs[c])
        Lk.new(cm.outputs['Color'], mul.inputs[7])
        col = mul.outputs[2]
    if rim_l > 0 or rim_r > 0:
        vt = N.new('ShaderNodeVectorTransform')
        vt.vector_type = 'NORMAL'
        vt.convert_from = 'WORLD'
        vt.convert_to = 'CAMERA'
        Lk.new(geo.outputs['Normal'], vt.inputs[0])
        # Blender camera space looks down -Z; flip so +Z faces the camera
        fl = N.new('ShaderNodeVectorMath')
        fl.operation = 'MULTIPLY'
        fl.inputs[1].default_value = (1.0, 1.0, -1.0)
        Lk.new(vt.outputs[0], fl.inputs[0])
        if rim_l > 0:
            col = _rim(nt, col, fl.outputs[0], -1.0, RIM_L, rim_wl, rim_l)
        if rim_r > 0:
            col = _rim(nt, col, fl.outputs[0], 1.0, RIM_R, rim_wr, rim_r)
    Lk.new(col, em.inputs['Color'])
    return mat


def scene_setup(samples=16):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = samples
    sc.cycles.use_denoising = False
    sc.cycles.max_bounces = 16
    sc.cycles.diffuse_bounces = 0
    sc.cycles.glossy_bounces = 0
    sc.cycles.transmission_bounces = 0
    sc.cycles.transparent_max_bounces = 32
    sc.render.film_transparent = True
    sc.render.filter_size = 1.2
    sc.view_settings.view_transform = 'Standard'
    sc.view_settings.look = 'None'
    w = bpy.data.worlds.get('World') or bpy.data.worlds.new('World')
    sc.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.05, 0.05, 0.06, 1)


def front_camera(name='CAM_FRONT'):
    import math
    cam = bpy.data.cameras.new(name)
    cam.type = 'ORTHO'
    cam.ortho_scale = REF_H * lib.S
    ob = bpy.data.objects.new(name, cam)
    ob.location = (X(REF_W / 2), -20.0, Z(REF_H / 2))
    ob.rotation_euler = (math.radians(90), 0, 0)
    cam.clip_end = 100
    lib.link(ob, 'RIG')
    return ob


def render(path, cam='CAM_FRONT', scale=1.0, border=None):
    sc = bpy.context.scene
    sc.camera = bpy.data.objects[cam]
    sc.render.resolution_x = int(REF_W * scale)
    sc.render.resolution_y = int(REF_H * scale)
    sc.render.resolution_percentage = 100
    sc.render.use_border = border is not None
    if border:
        sc.render.use_crop_to_border = False
        (sc.render.border_min_x, sc.render.border_min_y, sc.render.border_max_x,
         sc.render.border_max_y) = border
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)


# ---------------------------------------------------------------- decals with holes (eye rings, ear lines)
def _seg_dist(pts, loops):
    """Distance from each point (N,2) to the nearest edge of any closed loop (px)."""
    pts = np.asarray(pts, float)
    best = np.full(len(pts), 1e9)
    for lp in loops:
        a = np.asarray(lp, float)
        b = np.roll(a, -1, axis=0)
        d = b - a
        L2 = (d ** 2).sum(1) + 1e-12
        for i0 in range(0, len(pts), 4096):
            p = pts[i0:i0 + 4096, None, :]
            t = np.clip(((p - a) * d).sum(2) / L2, 0, 1)
            q = a + t[..., None] * d
            best[i0:i0 + 4096] = np.minimum(best[i0:i0 + 4096], np.sqrt(((p - q) ** 2).sum(2)).min(1))
    return best


def _inside(pts, loop):
    """Even-odd point-in-polygon test, vectorised over points."""
    p = np.asarray(pts, float)
    a = np.asarray(loop, float)
    b = np.roll(a, -1, axis=0)
    res = np.zeros(len(p), bool)
    for (ax, ay), (bx, by) in zip(a, b):
        c = (ay > p[:, 1]) != (by > p[:, 1])
        xi = (bx - ax) * (p[:, 1] - ay) / (by - ay + 1e-12) + ax
        res ^= c & (p[:, 0] < xi)
    return res


def decal(surface, name, shape, height_mm, round_px, base_mm=0.5, step=1.5, proj=None, hscale=None,
          coll='CHAR'):
    """A raised shape lying on `surface`: shape = {'outer': [...], 'holes': [[...]]} in drawing px (or a plain
    outer list). Front sheet lifted up to height_mm along the surface normal with a round edge round_px wide;
    back sheet on the surface. Closed mesh."""
    from mathutils import Vector
    from mathutils.geometry import delaunay_2d_cdt
    if isinstance(shape, dict):
        outer, holes = shape['outer'], shape.get('holes', [])
    else:
        outer, holes = shape, []
    loops = [lib.resample(outer, step)] + [lib.resample(h, step) for h in holes if len(h) >= 3]
    nb = sum(len(lp) for lp in loops)
    allb = np.concatenate([np.asarray(lp, float) for lp in loops])
    x0, y0 = allb.min(0)
    x1, y1 = allb.max(0)
    gx, gy = np.meshgrid(np.arange(x0 + step / 2, x1, step * 0.87), np.arange(y0 + step / 2, y1, step))
    gx[1::2] += step * 0.43
    g = np.c_[gx.ravel(), gy.ravel()]
    if len(g):
        m = _inside(g, loops[0])
        for h in loops[1:]:
            m &= ~_inside(g, h)
        g = g[m]
        if len(g):
            g = g[_seg_dist(g, loops) > step * 0.45]
    pts2 = np.r_[allb, g] if len(g) else allb
    verts = [Vector((float(p[0]), float(p[1]))) for p in pts2]
    faces, k = [], 0
    for lp in loops:
        faces.append(list(range(k, k + len(lp))))
        k += len(lp)
    vout, _, fout, orig_v = delaunay_2d_cdt(verts, [], faces, 2, 1e-7)[:4]
    vv = np.array([(v.x, v.y) for v in vout])
    is_b = np.array([any(o < nb for o in ov) for ov in orig_v])
    dist = np.where(is_b, 0.0, _seg_dist(vv, loops))
    proj = proj or (lambda x, z: surface.front(x, z))
    front, back = [], []
    for i, (px, py) in enumerate(vv):
        loc, nor = proj(X(px), Z(py))
        if loc is None:
            loc, nor = Vector((X(px), 0, Z(py))), Vector((0, -1, 0))
        u = min(1.0, dist[i] / max(round_px, 1e-6))
        h = np.sqrt(max(0.0, 1 - (1 - u) ** 2))
        if hscale is not None:
            h *= hscale(px, py)
        front.append(loc + nor * (base_mm + h * height_mm) * 1e-3)
        back.append(loc + nor * (base_mm if is_b[i] else -1.0) * 1e-3)
    n = len(vv)
    tris = [tuple(f) for f in fout if len(f) == 3]
    fs = [(a, b, c) for a, b, c in tris] + [(c + n, b + n, a + n) for a, b, c in tris]
    ob = lib.mesh_obj(name, front + back, fs, coll=coll)
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(ob.data)
    bm.free()
    ob.data.update()
    return ob


def pillow(name, shape, depth_px, round_px, y0=0.0, front=1.0, back=1.0, step=3.0, coll='CHAR'):
    """A free-standing rounded slab whose outline (seen from the drawing's camera) is the px polygon: front and
    back sheets bulge depth_px*front / depth_px*back from the plane y = y0 with a round edge round_px wide."""
    from mathutils import Vector
    from mathutils.geometry import delaunay_2d_cdt
    outer = shape['outer'] if isinstance(shape, dict) else shape
    loop = lib.resample(outer, step)
    a = np.asarray(loop, float)
    (x0, yy0), (x1, yy1) = a.min(0), a.max(0)
    gx, gy = np.meshgrid(np.arange(x0 + step / 2, x1, step * 0.87), np.arange(yy0 + step / 2, yy1, step))
    gx[1::2] += step * 0.43
    g = np.c_[gx.ravel(), gy.ravel()]
    g = g[_inside(g, loop)]
    g = g[_seg_dist(g, [loop]) > step * 0.45] if len(g) else g
    pts = np.r_[a, g] if len(g) else a
    vout, _, fout, orig = delaunay_2d_cdt([Vector((float(p[0]), float(p[1]))) for p in pts], [],
                                          [list(range(len(loop)))], 2, 1e-7)[:4]
    vv = np.array([(v.x, v.y) for v in vout])
    nb = len(loop)
    isb = np.array([any(o < nb for o in ov) for ov in orig])
    d = np.where(isb, 0.0, _seg_dist(vv, [loop]))
    u = np.clip(d / round_px, 0, 1)
    h = np.sqrt(np.clip(1 - (1 - u) ** 2, 0, 1)) * depth_px * lib.S
    fr = [(X(p[0]), y0 - hh * front, Z(p[1])) for p, hh in zip(vv, h)]
    bk = [(X(p[0]), y0 + hh * back, Z(p[1])) for p, hh in zip(vv, h)]
    n = len(vv)
    tris = [tuple(f) for f in fout if len(f) == 3]
    faces = [(a_, b_, c_) for a_, b_, c_ in tris] + [(c_ + n, b_ + n, a_ + n) for a_, b_, c_ in tris]
    ob = lib.mesh_obj(name, fr + bk, faces, coll=coll)
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(ob.data)
    bm.free()
    return ob
