"""Build a cast character (WW2 Short) in Blender from segment.py's data, matched to the creator's drawing.

blender -b --factory-startup -P tools/cast3d/build.py -- --dir <seg_out_dir> --blend x.blend [--front x.png]
        [--samples 8] [--scale 1]

The same method as tools/hitler3d (approved on the dictator): real geometry in the drawing's camera frame, cel
materials sampled from the drawing (base, shade, dark, hi; the orange and cold rim lights are drawn by the shader),
the drawing's lines and painted patches as thin decals lying on each part, inverted-hull outlines. Kinds:
  head     the skull lofted through the head's rows (the part a hat hides completed by an ellipse), a nose bulb
  loft     elliptical rows (torso, a trouser leg)          band     a loft grown out a few mm (a belt)
  inflate  sphere-swept inflation of the outline (boots, bags, beards, capes, side caps)
  hat      the fitted hat/helmet of hats.py, a shell with a dark inside
  ref      measured only (a drawn hand: the real one is hand.py's five-finger hand)
Stick limbs are tubes along the config's centre lines; hands come from tools/saddam3d/hand.py.
"""
import json
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, '..', 'hitler3d'))
import hlib  # noqa: E402
from hlib import P, X, Z, lib  # noqa: E402
import hats  # noqa: E402

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []


def arg(name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default


D = arg('--dir')
PARTS = json.load(open(os.path.join(D, 'parts.json')))
MAPS = np.load(os.path.join(D, 'maps.npz'))
S = lib.S
OBJ = {}
KEY = tuple(PARTS.get('key', hlib.KEY))


def toon_for(name, pal, hatch=0.0, **kw):
    return hlib.toon(name, tuple(pal['base']), tuple(pal['shade']), tuple(pal['dark']), tuple(pal['hi']),
                     split=kw.get('split', 0.42), rim_l=kw.get('rim_l', 0.6), rim_wl=kw.get('rim_wl', 0.25),
                     rim_r=kw.get('rim_r', 0.35), rim_wr=kw.get('rim_wr', 0.18), hatch=hatch,
                     hatch_scale=kw.get('hatch_scale', 170.0), ao=kw.get('ao', 0.0), key=KEY)


INK = None


def ink_mat():
    global INK
    INK = INK or hlib.toon('ink', (14, 9, 8), (14, 9, 8), flat=True)
    return INK


def rim_line_mat(warm, cold):
    """The drawings' rim lines: a thin warm line just outside the black outline on the side facing the warm
    light (left) and a cold one on the right. A second, wider hull drawn only where it faces away from the camera
    and its outward normal points to a side (Cycles flips a backface's normal toward the viewer, so an outward -x
    reads as +x here)."""
    name = 'RIMLINE_%d_%d_%d_%d_%d_%d' % (tuple(warm) + tuple(cold))
    mat = bpy.data.materials.get(name)
    if mat:
        return mat
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(geo.outputs['Normal'], sep.inputs[0])

    def side(sign, lo, hi):
        r = nt.nodes.new('ShaderNodeMapRange')
        r.inputs['From Min'].default_value = sign * lo
        r.inputs['From Max'].default_value = sign * hi
        nt.links.new(sep.outputs['X'], r.inputs['Value'])
        return r.outputs[0]
    w, c = side(1, *RIM_SIDE), side(-1, *RIM_SIDE_COLD)
    add = nt.nodes.new('ShaderNodeMath')
    add.operation = 'ADD'
    add.use_clamp = True
    nt.links.new(w, add.inputs[0])
    nt.links.new(c, add.inputs[1])
    mul = nt.nodes.new('ShaderNodeMath')
    mul.operation = 'MULTIPLY'
    nt.links.new(add.outputs[0], mul.inputs[0])
    nt.links.new(geo.outputs['Backfacing'], mul.inputs[1])
    col = nt.nodes.new('ShaderNodeMix')
    col.data_type = 'RGBA'
    col.inputs['A'].default_value = lib.srgb(tuple(cold))
    col.inputs['B'].default_value = lib.srgb(tuple(warm))
    st = nt.nodes.new('ShaderNodeMath')
    st.operation = 'GREATER_THAN'
    st.inputs[1].default_value = 0.0
    nt.links.new(sep.outputs['X'], st.inputs[0])
    nt.links.new(st.outputs[0], col.inputs['Factor'])
    em = nt.nodes.new('ShaderNodeEmission')
    nt.links.new(col.outputs['Result'], em.inputs['Color'])
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    mix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(mul.outputs[0], mix.inputs['Fac'])
    nt.links.new(tr.outputs[0], mix.inputs[1])
    nt.links.new(em.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs['Surface'])
    return mat


RIM_SIDE = (0.2, 0.5)
RIM_SIDE_COLD = (0.35, 0.6)
RIM_COL = tuple(PARTS.get('rim_col', (247, 155, 76)))
RIM_COLD = tuple(PARTS.get('rim_cold', (125, 140, 190)))


def outline(ob, mm, rim=True):
    """Black inverted-hull outline plus the warm rim line outside it."""
    lib.add_outline(ob, mm)
    if PARTS.get('rim_mm', 4.0) <= 0 or not rim:
        return
    rl = bpy.data.objects.new(ob.name + '_rl', ob.data)
    lib.link(rl, 'CHAR')
    rl.parent = ob
    m = rim_line_mat(RIM_COL, RIM_COLD)
    if not rl.material_slots:
        ob.data.materials.append(None)
    for slot in rl.material_slots:
        slot.link = 'OBJECT'
        slot.material = m
    d = rl.modifiers.new('push', 'DISPLACE')
    d.direction = 'NORMAL'
    d.mid_level = 0.0
    d.strength = (mm + PARTS.get('rim_mm', 4.0)) * 1e-3
    for k in ('visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_volume_scatter',
              'visible_shadow'):
        setattr(rl, k, False)


# ------------------------------------------------------------------ shapes
def smooth_rows(rows, sigma=2.5):
    rows = np.array(rows, float)
    if len(rows) < 5:
        return rows
    k = np.exp(-0.5 * (np.arange(-6, 7) / sigma) ** 2)
    k /= k.sum()
    for c in (1, 2):
        pad = np.r_[np.full(6, rows[0, c]), rows[:, c], np.full(6, rows[-1, c])]
        rows[:, c] = np.convolve(pad, k, mode='valid')
    return rows


def smooth1d(a, sigma):
    """Gaussian smoothing of a 1D profile, ends held."""
    a = np.asarray(a, float)
    r = int(3 * sigma) + 1
    if len(a) < 3 or sigma <= 0:
        return a
    k = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2)
    k /= k.sum()
    return np.convolve(np.r_[np.full(r, a[0]), a, np.full(r, a[-1])], k, mode='valid')


def loft_rows(name, rows, depth=(0.62, 0.66), expo=2.2, grow=0.0, round_ends=True, y0=0.0):
    rows = smooth_rows(rows)
    ys, xl, xr = rows[:, 0], rows[:, 1], rows[:, 2]
    hw = (xr - xl) / 2
    cx = (xl + xr) / 2
    if round_ends:
        ys = np.r_[ys[0] - 4, ys[0] - 1.5, ys, ys[-1] + 1.5, ys[-1] + 4]
        hw = np.r_[hw[0] * 0.45, hw[0] * 0.85, hw, hw[-1] * 0.85, hw[-1] * 0.45]
        cx = np.r_[cx[0], cx[0], cx, cx[-1], cx[-1]]
    w = hw * S + grow
    wd = smooth1d(hw * S, 4.0)          # depth from a smoother width: pocket flaps and folds don't ridge the back
    ob = lib.loft(name, [Z(y) for y in ys], w, wd * depth[0] + grow, wd * depth[1] + grow, seg=72, expo=expo,
                  cx=[X(c) for c in cx])
    if y0:
        ob.location.y = y0
        bpy.context.view_layer.update()
        ob.data.transform(ob.matrix_world)
        ob.location.y = 0
    return ob


def inflate(name, shape, hmap, depth=1.0, front=1.0, back=1.0, y0=0.0, step=3.0):
    """A closed slab whose outline is the shape and whose thickness is the inflation map (sphere-swept local
    radius of the part's own outline) times depth, front and back."""
    from mathutils.geometry import delaunay_2d_cdt
    outer = shape['outer']
    loops = [lib.resample(outer, step)] + [lib.resample(h, step) for h in shape.get('holes', []) if len(h) >= 3]
    allb = np.concatenate([np.asarray(l, float) for l in loops])
    (x0, yy0), (x1, yy1) = allb.min(0), allb.max(0)
    gx, gy = np.meshgrid(np.arange(x0 + step / 2, x1, step * 0.87), np.arange(yy0 + step / 2, yy1, step))
    gx[1::2] += step * 0.43
    g = np.c_[gx.ravel(), gy.ravel()]
    m = hlib._inside(g, loops[0])
    for h in loops[1:]:
        m &= ~hlib._inside(g, h)
    g = g[m]
    g = g[hlib._seg_dist(g, loops) > step * 0.45] if len(g) else g
    pts = np.r_[allb, g] if len(g) else allb
    faces, k = [], 0
    for l in loops:
        faces.append(list(range(k, k + len(l))))
        k += len(l)
    vout, _, fout, orig = delaunay_2d_cdt([Vector((float(p[0]), float(p[1]))) for p in pts], [], faces, 2,
                                          1e-7)[:4]
    vv = np.array([(v.x, v.y) for v in vout])
    nb = len(allb)
    isb = np.array([any(o < nb for o in ov) for ov in orig])
    H, W = hmap.shape
    xi = np.clip(np.round(vv[:, 0]).astype(int), 0, W - 1)
    yi = np.clip(np.round(vv[:, 1]).astype(int), 0, H - 1)
    h = np.where(isb, 0.0, hmap[yi, xi]) * depth * S
    h = np.maximum(h, 0.0)
    fr = [(X(p[0]), y0 - hh * front, Z(p[1])) for p, hh in zip(vv, h)]
    bk = [(X(p[0]), y0 + hh * back, Z(p[1])) for p, hh in zip(vv, h)]
    n = len(vv)
    tris = [tuple(f) for f in fout if len(f) == 3]
    fs = [(a, b, c) for a, b, c in tris] + [(c + n, b + n, a + n) for a, b, c in tris]
    ob = lib.mesh_obj(name, fr + bk, fs)
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(ob.data)
    bm.free()
    return ob


def warp(a, field, step):
    """Move px points a[..., (x, _, z)] in the picture plane by a displacement grid from segment.warp_field."""
    if field is None:
        return a
    a = a.copy()
    gx = np.clip(a[..., 0] / step, 0, field.shape[2] - 1.001)
    gy = np.clip(a[..., 2] / step, 0, field.shape[1] - 1.001)
    x0, y0 = gx.astype(int), gy.astype(int)
    fx, fy = gx - x0, gy - y0
    for c, k in ((0, 0), (1, 2)):
        f = field[c]
        v = (f[y0, x0] * (1 - fx) * (1 - fy) + f[y0, x0 + 1] * fx * (1 - fy) + f[y0 + 1, x0] * (1 - fx) * fy
             + f[y0 + 1, x0 + 1] * fx * fy)
        a[..., k] += v
    return a


def hat_obj(name, hp, yaw, thick_px=7.0, field=None, step=4):
    """The fitted hat as a mesh (px -> metres), with a top cap, solidified to thick_px: outside = slot 0,
    inside = slot 1 (dark)."""
    crown, brim, _ = hats.mesh(hp, yaw, 40, 96)
    crown = warp(crown, field, step)
    brim = None if brim is None else warp(brim, field, step)

    def to_m(a):
        return np.stack([(a[..., 0] - lib.CX) * S, a[..., 1] * S, (lib.GROUND - a[..., 2]) * S], -1)
    verts, faces = [], []

    def grid(g, start_cap=False):
        base = len(verts)
        nr, ns = g.shape[:2]
        verts.extend([tuple(v) for v in to_m(g).reshape(-1, 3)])
        for f in hats.quads(g):
            faces.append(tuple(base + i for i in f))
        if start_cap:
            verts.append(tuple(to_m(g[0]).mean(0)))
            c = len(verts) - 1
            for j in range(ns):
                faces.append((c, base + (j + 1) % ns, base + j))
        return base
    grid(crown, start_cap=True)
    if brim is not None:
        grid(brim)
    ob = lib.mesh_obj(name, verts, faces)
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-4)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(ob.data)
    bm.free()
    # outward normals: the crown's normals must point away from its axis
    sol = ob.modifiers.new('solid', 'SOLIDIFY')
    sol.thickness = thick_px * S
    sol.offset = -1.0
    sol.material_offset = 1
    sol.use_rim = True
    sub = ob.modifiers.new('sub', 'SUBSURF')
    sub.levels = 1
    lib.apply_mods(ob)
    lib.set_smooth(ob)
    return ob


def tube(name, pts, r, material, res=0.003):
    el = []
    for a, b in zip(pts[:-1], pts[1:]):
        a, b = P(a[0], a[1], a[2]), P(b[0], b[1], b[2])
        ax = b - a
        el.append(dict(type='CAPSULE', co=(a + b) / 2, radius=r / 0.575, size=(ax.length / 2, 0, 0),
                       rot=Vector((1, 0, 0)).rotation_difference(ax.normalized()), stiffness=2.0))
    ob = lib.metaball_mesh(name, el, resolution=res)
    lib.set_mat(ob, material)
    OBJ[name] = ob
    return ob


# ------------------------------------------------------------------ parts
def build_head(e):
    c = e['cfg']
    face = PARTS.get('face', {})
    rows = smooth_rows(e['rows'], 2.0)
    ys, xl, xr = rows[:, 0], rows[:, 1], rows[:, 2]
    ys = np.r_[ys[0] - 5, ys[0] - 2, ys, ys[-1] + 3]
    hw = np.r_[(xr[0] - xl[0]) * 0.18, (xr[0] - xl[0]) * 0.38, (xr - xl) / 2, (xr[-1] - xl[-1]) * 0.25]
    cx = np.r_[(xl[0] + xr[0]) / 2, (xl[0] + xr[0]) / 2, (xl + xr) / 2, (xl[-1] + xr[-1]) / 2]
    W = hw * S
    # depth follows a much smoother width than the outline: hair tufts and the ear notch in the drawn outline
    # would otherwise stack into ridges across the back of the skull and a ragged side view
    Wd = smooth1d(W, c.get('depth_sigma', 6.0))
    head = lib.loft(e['name'] + '_base', [Z(y) for y in ys], W, Wd * c.get('df', 0.93), Wd * c.get('db', 1.0),
                    seg=96, expo=2.05, cx=[X(v) for v in cx])
    ob = lib.join([head], e['name'])
    if face.get('nose'):
        # the nose is its own piece in its own colour, so the head's outline and rim lines don't ring it; the
        # drawing's lines round it come from the ink decals
        s0 = lib.Surface([ob])
        nz = np.array(face['nose'], float)
        top = nz[:, 1].min()
        ht = np.ptp(nz[:, 1])

        def nose_h(px, py):
            return 0.45 + 0.55 * min(1.0, max(0.0, (py - top) / (ht * 0.5)))
        nose = hlib.decal(s0, 'nose', face['nose'], height_mm=face.get('nose_mm', 30.0),
                          round_px=min(ht, np.ptp(nz[:, 0])) * 0.45, base_mm=-4.0, step=3.0, hscale=nose_h)
        lib.remesh_smooth(nose, voxel=0.0025, smooth_iter=6, smooth_factor=0.5)
        pal = face.get('nose_pal') or e['pal']
        lib.set_mat(nose, toon_for('nose', pal, 0.0, split=0.47, rim_l=0.0, rim_r=0.0))
        OBJ['nose'] = nose
    lib.remesh_smooth(ob, voxel=0.004, smooth_iter=10, smooth_factor=0.5)
    return ob


def drape(ob, e, host):
    """Lay an inflated part (a beard) on its host's front surface: each vertex moves back by the host's front
    depth at its picture position, so the slab's mid-plane follows the face and its front bulges out of it.
    Where the host doesn't reach (a beard hanging below the jaw) the nearest depth carries on, smoothed."""
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    import bmesh
    dg = bpy.context.evaluated_depsgraph_get()
    bm = bmesh.new()
    me = bpy.data.meshes.new_from_object(host.evaluated_get(dg))
    me.transform(host.matrix_world)
    bm.from_mesh(me)
    bpy.data.meshes.remove(me)
    bvh = BVHTree.FromBMesh(bm)
    bm.free()
    x, y, w, h = e['bbox']
    st = 6
    gxs = np.arange(x - 3 * st, x + w + 3 * st, st)
    gys = np.arange(y - 3 * st, y + h + 3 * st, st)
    dep = np.full((len(gys), len(gxs)), np.nan)
    for j, py in enumerate(gys):
        for i, px in enumerate(gxs):
            loc, _, _, _ = bvh.ray_cast(Vector((X(px), -10.0, Z(py))), Vector((0, 1, 0)), 20.0)
            if loc is not None:
                dep[j, i] = loc.y
    if np.isnan(dep).all():
        print('  drape: host not under', e['name'])
        return
    # fill the misses outward from the hits (mean of known neighbours, ring by ring), then soften
    filled = dep.copy()
    for _ in range(max(filled.shape)):
        miss = np.isnan(filled)
        if not miss.any():
            break
        pad = np.pad(filled, 1, constant_values=np.nan)
        nb = np.stack([pad[1 + dy:pad.shape[0] - 1 + dy, 1 + dx:pad.shape[1] - 1 + dx]
                       for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dy or dx])
        cnt = (~np.isnan(nb)).sum(0)
        mean = np.nansum(nb, 0) / np.maximum(cnt, 1)
        grow = miss & (cnt > 0)
        filled[grow] = mean[grow]
    for _ in range(3):
        pad = np.pad(filled, 1, mode='edge')
        filled = sum(pad[1 + dy:pad.shape[0] - 1 + dy, 1 + dx:pad.shape[1] - 1 + dx]
                     for dy in (-1, 0, 1) for dx in (-1, 0, 1)) / 9.0
    inv = ob.matrix_world.inverted()
    lift = e['cfg'].get('lift_mm', 0.0) * 1e-3
    for v in ob.data.vertices:
        wv = ob.matrix_world @ v.co
        px = (wv.x - X(0)) / (X(1) - X(0))
        py = (wv.z - Z(0)) / (Z(1) - Z(0))
        fi = np.clip((px - gxs[0]) / st, 0, len(gxs) - 1.001)
        fj = np.clip((py - gys[0]) / st, 0, len(gys) - 1.001)
        i0, j0 = int(fi), int(fj)
        a, b = fi - i0, fj - j0
        d = (filled[j0, i0] * (1 - a) * (1 - b) + filled[j0, i0 + 1] * a * (1 - b) + filled[j0 + 1, i0] * (1 - a) * b
             + filled[j0 + 1, i0 + 1] * a * b)
        wv.y += float(d) - lift
        v.co = inv @ wv
    ob.data.update()
    print('  drape: %s on %s' % (e['name'], host.name))


def back_hair(ob, e):
    """Hair round the back of the skull the drawing can't show: faces behind the head's mid-plane and above the
    hairline ('back_hair': the nape's picture y, or true for the bottom of the ear) take the colour of the darkest
    big patch painted on the head (its hair)."""
    c = e['cfg']
    def area(o):
        o = np.asarray(o, float)
        return 0.5 * abs(np.dot(o[:, 0], np.roll(o[:, 1], 1)) - np.dot(o[:, 1], np.roll(o[:, 0], 1)))
    # the hair: the biggest patch the colour split found that is darker than the skin (an ink-black patch
    # such as a hat's shadow is not hair)
    if c.get('hair_from'):
        # hair drawn as part of another part (a white beard that runs up round the ears): use its colours
        src = next(q for q in PARTS['parts'] if q['name'] == c['hair_from'])
        hair = dict(pal=src['pal'])
    else:
        hair = None
    base = sum(e['pal']['base'])
    big = [p for p in e['paint'] if p.get('recolour', 0) > 1500 and 60 < sum(p['col']) < base * 0.7]
    if not big:
        big = [p for p in e['paint'] if area(p['outer']) > 1500 and 60 < sum(p['col']) < base * 0.7]
    if not big:
        big = [p for p in e['paint'] if area(p['outer']) > 1500] if c.get('hair_at') else []
    if hair is None and not big:
        print('  back_hair: no hair patch on', e['name'])
        return
    if hair is None:
        hair = max(big, key=lambda p: p.get('recolour', 0) or area(p['outer']))
    if c.get('hair_at') and not c.get('hair_from'):
        # a picture point on the hair (white or grey hair is lighter than skin, so the darkness rule can't find it)
        hx, hy = c['hair_at']

        def contains(o):
            o = np.asarray(o, float)
            x0, y0, x1, y1 = o[:, 0], o[:, 1], np.roll(o[:, 0], -1), np.roll(o[:, 1], -1)
            cr = ((y0 > hy) != (y1 > hy)) & (hx < x0 + (hy - y0) * (x1 - x0) / np.where(y1 == y0, 1e-9, y1 - y0))
            return bool(cr.sum() % 2)
        inside = [p for p in e['paint'] if contains(p['outer'])]
        if inside:
            hair = min(inside, key=lambda p: area(p['outer']))
        else:
            print('  back_hair: no paint at', c['hair_at'])
    nape = c['back_hair']
    ear = next((q for q in PARTS['parts'] if q['name'].startswith('ear')), None)
    if nape is True:
        nape = (ear['bbox'][1] + ear['bbox'][3]) if ear else e['bbox'][1] + e['bbox'][3] * 0.6
    side = ear['bbox'][1] + ear['bbox'][3] * 0.3 if ear else nape - 0.1 * e['bbox'][3]
    zc, zs = Z(nape), Z(side)
    # the hairline is lowest at the back of the neck and rises over the ears; it wraps further forward on the
    # side the face is turned away from (the drawing shows that side's hair)
    t0, tk = c.get('back_hair_t', 0.05), c.get('back_hair_tk', 0.3) * (1 if PARTS.get('face', {}).get('yaw', 0) >= 0 else -1)
    ob.data.materials.append(toon_for(e['name'] + '_hair', hair['pal'], c.get('hair_hatch', 0.6), split=0.40))
    slot = len(ob.data.materials) - 1
    n = 0
    for f in ob.data.polygons:
        nx = f.normal.x / max(math.hypot(f.normal.x, f.normal.y), 1e-6)
        if f.normal.y > t0 + tk * nx and f.center.z > zc + (zs - zc) * abs(nx) ** 1.5:
            f.material_index = slot
            n += 1
    print('  back_hair: %d faces, nape y %d' % (n, nape))


def fit_under(ob, hats_, centre, margin_px=8.0):
    """Pull the skull in under its hat: each vertex whose ray from the head's centre meets the hat's inner wall
    before (or just after) it is moved inside that wall. Rays through the face pass under the brim and leave
    it alone, so only the hidden skull changes and a turn never shows the head poking through the hat."""
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    import bmesh
    dg = bpy.context.evaluated_depsgraph_get()
    bm = bmesh.new()
    for h in hats_:
        me = bpy.data.meshes.new_from_object(h.evaluated_get(dg))
        me.transform(h.matrix_world)
        bm.from_mesh(me)
        bpy.data.meshes.remove(me)
    bvh = BVHTree.FromBMesh(bm)
    bm.free()
    c = Vector(centre)
    m = margin_px * S
    moved = 0
    idx = []
    for v in ob.data.vertices:
        w = ob.matrix_world @ v.co
        d = w - c
        L = d.length
        if L < 1e-6:
            continue
        loc, _, _, dist = bvh.ray_cast(c, d / L, L + m)
        if loc is not None and dist - m < L:
            v.co = ob.matrix_world.inverted() @ (c + d / L * max(dist - m, 0.2 * L))
            moved += 1
            idx.append(v.index)
    ob.data.update()
    print('fit_under %s: %d vertices pulled in' % (ob.name, moved))
    if idx:
        # the pulled-in band meets the untouched skull in a crease: smooth it and a few rings round it
        sel = set(idx)
        nbr = {}
        for ed in ob.data.edges:
            a, b = ed.vertices
            nbr.setdefault(a, []).append(b)
            nbr.setdefault(b, []).append(a)
        for _ in range(4):
            sel |= {n for i in list(sel) for n in nbr.get(i, [])}
        vg = ob.vertex_groups.new(name='under_fit')
        vg.add(list(sel), 1.0, 'REPLACE')
        sm = ob.modifiers.new('under_smooth', 'SMOOTH')
        sm.factor, sm.iterations, sm.vertex_group = 0.6, 10, 'under_fit'
        lib.apply_mods(ob)


def build_part(e):
    k, c, name = e['kind'], e['cfg'], e['name']
    hatch = c.get('hatch', 0.0)
    ob = None
    if k == 'head':
        ob = build_head(e)
        hs = [OBJ[n] for n in c.get('under', []) if n in OBJ]
        if hs and e.get('proxy'):
            pr = e['proxy']
            fit_under(ob, hs, (X(pr[0]), 0.0, Z(pr[1])))
        lib.set_mat(ob, toon_for(name, e['pal'], hatch, split=0.40, ao=0.2))
        if c.get('back_hair'):
            back_hair(ob, e)
        outline(ob, c.get('outline_mm', 16.0), c.get('rim', True))
    elif k in ('loft', 'band'):
        if not e['rows']:
            return None
        grow = c.get('grow_mm', 0.0) * 1e-3
        dp = c.get('depth', e.get('host_depth', [0.62, 0.66]))
        ob = loft_rows(name, e['rows'], depth=dp, expo=c.get('expo', 2.2), grow=grow, y0=c.get('y0', 0.0))
        sub = ob.modifiers.new('sub', 'SUBSURF')
        sub.levels = 1
        lib.apply_mods(ob)
        lib.set_smooth(ob)
        lib.set_mat(ob, toon_for(name, e['pal'], hatch))
        outline(ob, c.get('outline_mm', 14.0 if k == 'loft' else 6.0), c.get('rim', True))
    elif k == 'inflate':
        objs = []
        for i, sh in enumerate(e['shape']):
            objs.append(inflate('%s_%d' % (name, i), sh, MAPS[name], depth=c.get('depth', 1.0),
                                front=c.get('front', 1.0), back=c.get('back', 1.0), y0=c.get('y0', 0.0)))
        ob = lib.join(objs, name) if len(objs) > 1 else objs[0]
        ob.name = name
        if c.get('ear'):
            # an ear is a flap on the side of the head, not a plate facing the camera: shear it back from the edge
            # it joins the head by (distance from that edge) x tan(angle). The front view is unchanged; a turn
            # shows the ear lying along the side of the skull instead of as a disc
            hd = next((q for q in PARTS['parts'] if q['kind'] == 'head'), None)
            hx = (hd['bbox'][0] + hd['bbox'][2] / 2) if hd else 512
            x, y, w, h = e['bbox']
            left = x + w / 2 < hx
            piv = X(x + w) if left else X(x)
            t = math.tan(math.radians(c.get('ear_deg', 50.0)))
            for v in ob.data.vertices:
                d = (piv - v.co.x) if left else (v.co.x - piv)
                v.co.y += max(d, 0.0) * t
        if c.get('on') and c['on'] in OBJ:
            drape(ob, e, OBJ[c['on']])
        lib.remesh_smooth(ob, voxel=c.get('voxel', 0.004), smooth_iter=6)
        lib.set_mat(ob, toon_for(name, e['pal'], hatch))
        outline(ob, c.get('outline_mm', 14.0), c.get('rim', True))
    elif k == 'hat':
        h = e['hat']
        ob = hat_obj(name, h['params'], h['yaw'], c.get('thick_px', 7.0),
                     MAPS['warp_' + name] if ('warp_' + name) in MAPS.files else None, h.get('warp_step', 4))
        ob.data.materials.clear()
        ob.data.materials.append(toon_for(name, e['pal'], hatch))
        pin = e['pal']
        dk = [int(v * 0.45) for v in pin['dark']]
        ob.data.materials.append(hlib.toon(name + '_in', tuple(dk), tuple(int(v * 0.8) for v in dk), flat=False,
                                           rim_l=0.3, rim_r=0.2, key=KEY))
        outline(ob, c.get('outline_mm', 14.0), c.get('rim', True))
    if ob is not None:
        OBJ[name] = ob
    return ob


def details(e):
    """The part's painted patches and lines, lying on its own surface."""
    ob = OBJ.get(e['name'])
    if ob is None:
        return
    surf = lib.Surface([ob])
    c = e['cfg']
    for i, sh in enumerate(e['paint']):
        a = np.array(sh['outer'])
        small = np.ptp(a[:, 0]) < 34 and np.ptp(a[:, 1]) < 34
        pd = hlib.decal(surf, '%s_paint_%d' % (e['name'], i), sh, height_mm=3.5 if small else 1.0,
                        round_px=5.0 if small else 2.0, base_mm=0.5, step=1.5)
        pal = sh['pal']
        if sh.get('flat'):
            lib.set_mat(pd, hlib.toon('%s_paint_%d' % (e['name'], i), tuple(pal['base']), tuple(pal['base']),
                                      flat=True))
        else:
            lib.set_mat(pd, toon_for('%s_paint_%d' % (e['name'], i), pal, 0.0, split=0.38, rim_l=0.5, rim_r=0.4))
        OBJ[pd.name] = pd
    ps = [OBJ[k] for k in OBJ if k.startswith(e['name'] + '_paint_')]
    if e['kind'] == 'head' and 'nose' in OBJ:
        ps.append(OBJ['nose'])
    proj = lib.chain(lib.Surface(ps), surf) if ps else None
    for i, sh in enumerate(e.get('lines', [])):
        # coloured strokes (blush hatching): flat colour, laid on the paint like ink
        d = hlib.decal(surf, '%s_line_%d' % (e['name'], i), sh, height_mm=0.5, round_px=0.6, base_mm=1.4, step=1.0,
                       proj=proj)
        col = tuple(sh['col'])
        lib.set_mat(d, hlib.toon('%s_line' % e['name'], col, col, flat=True))
    for i, sh in enumerate(e['ink']):
        d = hlib.decal(surf, '%s_ink_%d' % (e['name'], i), sh, height_mm=c.get('ink_mm', 0.6), round_px=0.8,
                       base_mm=0.7, step=1.2, proj=proj)
        lib.set_mat(d, ink_mat())


def seams():
    """Ink between parts, on whichever surface is in front at each point."""
    objs = [o for k, o in OBJ.items() if not k.endswith('_ol') and '_ink_' not in k and o.type == 'MESH']
    if not PARTS.get('seam') or not objs:
        return
    surf = lib.Surface(objs)
    for i, sh in enumerate(PARTS['seam']):
        o = np.asarray(sh['outer'], float)
        hit = [surf.front(X(q[0]), Z(q[1]))[0] is not None for q in o[::max(1, len(o) // 24)]]
        if np.mean(hit) < 0.9:          # a line drawn where the 3D surface doesn't reach: leave it out
            continue
        d = hlib.decal(surf, 'seam_ink_%d' % i, sh, height_mm=1.2, round_px=0.8, base_mm=1.0, step=1.2)
        lib.set_mat(d, ink_mat())


def build_sticks():
    for s in PARTS['sticks']:
        tube(s['name'], s['pts'], s['r_px'] * S * 0.95, ink_mat())


def build_hands(skin_pal):
    import copy
    sys.path.insert(0, os.path.join(HERE, '..', 'saddam3d'))
    import hand

    class Frame(hand.Frame):
        def __init__(self, wrist, tip, nvec):
            self.o = Vector(wrist)
            self.D = (Vector(tip) - self.o).normalized()
            n = Vector(nvec)
            self.N = (n - self.D * n.dot(self.D)).normalized()
            f = self.D.cross(self.N)
            self.F = -f if f.z < 0 else f
    hand.Frame = Frame
    hand.S = S
    rest = copy.deepcopy(hand.FINGERS)
    mat = toon_for('hand_skin', skin_pal, 0.0, split=0.40)
    for hd in PARTS['hands']:
        hand.U = S * hd.get('scale', 1.3)
        fan = hd.get('fan', 1.0)
        for fg, r in zip(hand.FINGERS, rest):
            fg['curl'] = tuple(c + d for c, d in zip(r['curl'], hd.get('curl', (0, 0, 0))))
            fg['spread'] = r['spread'] * fan
        # tip is mirrored to the hand's own side by hand.build_hand via F; normal vector in world axes
        nv = Vector(hd['normal'])
        nv = Vector((nv.x, nv.y, nv.z))
        ob = hand.build_hand(hd['side'], P(*hd['wrist']), P(*hd['tip']), mat, nv)
        OBJ[ob.name] = ob
        ol = lib.OUTLINES.get(ob.name)
        if ol:
            ol.modifiers['push'].strength = hd.get('outline_mm', 7.0) * 1e-3
    hand.FINGERS[:] = rest


def build_ground():
    m = hlib.toon('ground', (40, 32, 46), (40, 32, 46), flat=True)
    verts = [(X(512), 0.0, 0.0)]
    n = 72
    for i in range(n):
        t = 2 * math.pi * i / n
        verts.append((X(512) + math.cos(t) * 370 * S, math.sin(t) * 0.30, 0.0))
    faces = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)]
    g = lib.mesh_obj('ground_shadow', verts, faces, smooth=False)
    lib.set_mat(g, m)


def project_drawing(path, strength=1.0, lo=0.25, hi=0.65):
    """Paint the drawing itself onto the surfaces that face the camera, inside each part's own mask: the
    drawing's hatching, soft shading and fine strokes, which palettes and ink decals can't carry. The weight
    fades with the rest pose's facing (lo..hi of -normal.y), so a turned figure shows the drawing on its front and
    the toon palette round its sides and back. --drawing is read from the scratch folder; nothing is copied."""
    img = bpy.data.images.load(os.path.abspath(path), check_existing=True)
    W, H = img.size
    done = set()
    for e in PARTS['parts']:
        key = 'mask_' + e['name']
        if e['kind'] == 'ref' or key not in MAPS.files:
            continue
        mask = MAPS[key].astype(bool)
        obs = [o for k, o in OBJ.items() if (k == e['name'] or k.startswith(e['name'] + '_paint_'))
               and o.type == 'MESH']
        for ob in obs:
            me = ob.data
            mw = ob.matrix_world
            n3 = mw.to_3x3()
            co = np.array([tuple(mw @ v.co) for v in me.vertices])
            nm = np.array([tuple((n3 @ v.normal).normalized()) for v in me.vertices])
            px = co[:, 0] / lib.S + lib.CX
            py = lib.GROUND - co[:, 2] / lib.S
            ix = np.clip(np.round(px).astype(int), 0, mask.shape[1] - 1)
            iy = np.clip(np.round(py).astype(int), 0, mask.shape[0] - 1)
            inside = mask[iy, ix] & (px >= 0) & (px < mask.shape[1]) & (py >= 0) & (py < mask.shape[0])
            f = np.clip((-nm[:, 1] - lo) / (hi - lo), 0, 1)
            w = (f * f * (3 - 2 * f)) * inside * strength
            pb = e['cfg'].get('proj_back', 0.0)
            if pb:
                # a pattern that runs all the way round (striped trousers, a striped hat): the back takes the front's
                # picture through the body (never for faces or fronts with buttons and lapels)
                g = np.clip((nm[:, 1] - lo) / (hi - lo), 0, 1)
                w = np.maximum(w, (g * g * (3 - 2 * g)) * inside * strength * pb)
            for nm_ in ('projuv', 'projw'):
                if nm_ in me.attributes:
                    me.attributes.remove(me.attributes[nm_])
            a = me.attributes.new('projuv', 'FLOAT_VECTOR', 'POINT')
            a.data.foreach_set('vector', np.stack([px / W, 1 - py / H, np.zeros_like(px)], 1).ravel())
            b = me.attributes.new('projw', 'FLOAT', 'POINT')
            b.data.foreach_set('value', w.astype(float))
            for slot in ob.material_slots:
                mat = slot.material
                if mat is None or mat.name in done or not mat.use_nodes:
                    continue
                done.add(mat.name)
                nt = mat.node_tree
                em = next((n for n in nt.nodes if n.type == 'EMISSION'), None)
                if em is None or not em.inputs['Color'].is_linked:
                    continue
                src = em.inputs['Color'].links[0].from_socket
                au = nt.nodes.new('ShaderNodeAttribute')
                au.attribute_name = 'projuv'
                aw = nt.nodes.new('ShaderNodeAttribute')
                aw.attribute_name = 'projw'
                tx = nt.nodes.new('ShaderNodeTexImage')
                tx.image = img
                tx.extension = 'EXTEND'
                nt.links.new(au.outputs['Vector'], tx.inputs['Vector'])
                mx = nt.nodes.new('ShaderNodeMix')
                mx.data_type = 'RGBA'
                nt.links.new(aw.outputs['Fac'], mx.inputs['Factor'])
                nt.links.new(src, mx.inputs[6])
                nt.links.new(tx.outputs['Color'], mx.inputs[7])
                nt.links.new(mx.outputs[2], em.inputs['Color'])
    print('projected the drawing on %d materials' % len(done))


def main():
    lib.clear_scene()
    hlib.scene_setup(int(arg('--samples', 12)))
    hlib.front_camera()
    later = [e for e in PARTS['parts'] if e['kind'] == 'inflate' and e['cfg'].get('on')]
    for e in [e for e in PARTS['parts'] if e not in later] + later:      # draped parts after their hosts
        if e['kind'] != 'ref':
            build_part(e)
    for e in PARTS['parts']:
        if e['kind'] != 'ref':
            details(e)
    seams()
    build_sticks()
    skin = next((e['pal'] for e in PARTS['parts'] if e['name'].startswith('hand')),
                next(e['pal'] for e in PARTS['parts'] if e['kind'] == 'head'))
    if PARTS.get('hands'):
        build_hands(skin)
    build_ground()
    if arg('--drawing'):
        project_drawing(arg('--drawing'), float(PARTS.get('proj', 1.0)))
    blend = arg('--blend')
    if blend:
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(blend))
    fr = arg('--front')
    if fr:
        hlib.render(os.path.abspath(fr), scale=float(arg('--scale', 1.0)))


main()
