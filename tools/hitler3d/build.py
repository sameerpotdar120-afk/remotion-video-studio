"""Build the dictator character (WW2 Short) in Blender from code, matched to the creator's GPT drawing.

blender -b --factory-startup -P tools/hitler3d/build.py -- --parts parts.json --blend out.blend [--front f.png]
        [--only head]

Shapes come from parts.json (seg.py, the drawing's pixels) and are mapped with hlib.P. The drawing is a
three-quarter view (head turned ~30 degrees to the viewer's right, chin up); the model is built in that pose,
in the drawing's camera frame, so its front render lines up with the drawing pixel for pixel. Face lines,
eyes and the moustache are pieces of geometry lying on the head, so they turn with it in 3D.
"""
import json
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Euler, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hlib  # noqa: E402
from hlib import P, X, Z, lib  # noqa: E402

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []


def arg(name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default


PARTS = json.load(open(arg('--parts')))
S = lib.S
OBJ = {}
HAND_SCALE = 1.3              # cartoon hands: a fist about a fifth of the head
NOSE = [(530, 246), (518, 258), (510, 272), (511, 290), (520, 306), (538, 318), (560, 321), (590, 317),
        (620, 315), (645, 309), (660, 296), (666, 276), (663, 260), (655, 252), (640, 248), (610, 242),
        (580, 240), (552, 241)]
FACE_DIR = Vector((math.sin(math.radians(30)), -math.cos(math.radians(30)), 0.22)).normalized()

# ------------------------------------------------------------------ palette (sRGB, sampled from the drawing)
SKIN = dict(base=(252, 165, 112), shade=(222, 122, 84), dark=(196, 100, 72), hi=(255, 182, 130))
MAT = {}


def mat(key):
    if key in MAT:
        return MAT[key]
    T = hlib.toon
    m = {
        'skin': lambda: T('skin', SKIN['base'], SKIN['shade'], SKIN['dark'], SKIN['hi'], split=0.40, soft=0.05,
                          rim_l=0.95, rim_r=0.8, ao=0.25, ao_dist=0.05),
        'ear': lambda: T('ear', SKIN['base'], SKIN['shade'], SKIN['dark'], None, split=0.30, rim_l=1.0,
                         rim_wl=0.75, rim_r=0.0, ao=0.45, ao_dist=0.03),
        'hair': lambda: T('hair', (20, 15, 16), (9, 7, 8), (4, 3, 4), (44, 40, 48), split=0.45, rim_l=0.75,
                          rim_wl=0.22, rim_r=0.6, rim_wr=0.2),
        'hair_hi': lambda: T('hair_hi', (88, 86, 104), (60, 58, 70), None, None, flat=True),
        'eye': lambda: T('eye', (251, 222, 190), (236, 196, 166), None, None, split=0.25, rim_l=0, rim_r=0),
        'ink': lambda: T('ink', (14, 9, 8), (14, 9, 8), flat=True),
        'must': lambda: T('must', (36, 27, 30), (18, 13, 14), (8, 6, 7), (74, 64, 70), split=0.45, rim_l=0.4,
                          rim_r=0.3),
        'shade': lambda: T('shade', (220, 120, 84), (220, 120, 84), flat=True),
        'tunic': lambda: T('tunic', (122, 79, 55), (92, 58, 42), (70, 44, 33), (136, 90, 64), split=0.42,
                           rim_l=1.0, rim_wl=0.62, rim_r=0.8, rim_wr=0.40, hatch=0.55, hatch_scale=180.0),
        'belt': lambda: T('belt', (34, 21, 17), (22, 14, 11), None, (58, 40, 34), split=0.4, rim_l=0.5,
                          rim_r=0.5),
        'breech': lambda: T('breech', (48, 33, 29), (36, 25, 22), (26, 18, 16), (60, 44, 40), split=0.42,
                            rim_l=1.0, rim_wl=0.55, rim_r=0.7, rim_wr=0.38, hatch=0.5, hatch_scale=160.0),
        'boot': lambda: T('boot', (12, 9, 10), (6, 5, 6), None, (60, 60, 74), split=0.45, rim_l=1.0,
                          rim_wl=0.5, rim_r=0.8, rim_wr=0.35),
        'limb': lambda: T('limb', (8, 5, 5), (8, 5, 5), flat=True),
    }[key]()
    MAT[key] = m
    return m


def ink_decal(surf, name, poly, proj=None, h=0.6):
    ob = hlib.decal(surf, name, poly, height_mm=h, round_px=0.8, base_mm=0.6, step=1.2, proj=proj)
    lib.set_mat(ob, mat('ink'))
    OBJ[name] = ob
    return ob


# ------------------------------------------------------------------ head
def build_head():
    rows = np.array(PARTS['head_rows'], float)
    # smooth the measured edges (integer pixels, 3 px apart) so the loft has no ring-to-ring ridges
    k = np.exp(-0.5 * (np.arange(-6, 7) / 2.5) ** 2)
    k /= k.sum()
    for c in (1, 2):
        pad = np.r_[np.full(6, rows[0, c]), rows[:, c], np.full(6, rows[-1, c])]
        rows[:, c] = np.convolve(pad, k, mode='valid')
    ys, xl, xr = rows[:, 0], rows[:, 1], rows[:, 2]
    # close both ends with rounded rings
    ys = np.r_[ys[0] - 5, ys[0] - 2, ys, ys[-1] + 3]
    hw = np.r_[(xr[0] - xl[0]) * 0.18, (xr[0] - xl[0]) * 0.38, (xr - xl) / 2, (xr[-1] - xl[-1]) * 0.25]
    cx = np.r_[(xl[0] + xr[0]) / 2, (xl[0] + xr[0]) / 2, (xl + xr) / 2, (xl[-1] + xr[-1]) / 2]
    z = np.array([Z(y) for y in ys])
    W = hw * S
    df = W * 0.93
    db = W * 1.0
    head = lib.loft('head_base', z, W, df, db, seg=96, expo=2.05, cx=[X(c) for c in cx])
    surf0 = lib.Surface([head])

    def on(px, py):
        loc, nor = surf0.front(X(px), Z(py))
        return loc, nor

    parts = [head]
    # nose: a round bulb whose outline is the drawing's, rising out of the face (flatter toward its root so it
    # melts into the forehead there, as drawn: no line across its top)
    def nose_h(px, py):
        return 0.35 + 0.65 * min(1.0, max(0.0, (py - 238) / 34))

    nose = hlib.decal(surf0, 'nose', NOSE, height_mm=42.0, round_px=30.0, base_mm=0.0, step=3.0, hscale=nose_h)
    parts.append(nose)
    # pouted lower lip and the chin's bump
    loc, _ = on(622, 425)
    parts.append(lib.metaball_mesh('lip', [lib.ell(loc - FACE_DIR * 0.002, 32 * S, 8 * S, 12 * S)],
                                   resolution=0.003))
    # ear: a flattened disc standing out of the side of the skull
    ear = np.array(PARTS['ear'], float)
    ecx, ecy = ear[:, 0].mean(), ear[:, 1].mean()
    ehx = (ear[:, 0].max() - ear[:, 0].min()) / 2
    ehz = (ear[:, 1].max() - ear[:, 1].min()) / 2
    # the ear stands on the side of the skull: its inner edge sinks into the cheek's side, its rim reaches back
    # and out, so from the drawing's camera we see its inside at a slant
    loc_in, _ = on(ear[:, 0].max() + 6, ecy)
    y_in = loc_in.y if loc_in is not None else -0.25
    xa, xb = X(ear[:, 0].max() + 4), X(ear[:, 0].min() + 2)
    ya, yb = y_in + 0.02, y_in + 0.24
    d = Vector((xb - xa, yb - ya, 0))
    ang = math.atan2(d.y, d.x)
    ear_ob = lib.metaball_mesh('ear', [lib.ell(Vector(((xa + xb) / 2, (ya + yb) / 2, Z(ecy))), d.length / 2,
                                               17 * S, ehz * S * 0.98,
                                               rot=Euler((0, 0, ang)).to_quaternion())], resolution=0.003)
    head = lib.join(parts, 'head')
    lib.remesh_smooth(head, voxel=0.0042, smooth_iter=12, smooth_factor=0.5)
    lib.set_mat(head, mat('skin'))
    lib.add_outline(head, 13.0)
    OBJ['head'] = head
    lib.remesh_smooth(ear_ob, voxel=0.003, smooth_iter=3)
    lib.set_mat(ear_ob, mat('ear'))
    lib.add_outline(ear_ob, 11.0)
    OBJ['ear'] = ear_ob
    return head


def hair_back(thick_mm=1.8, sink_mm=4.0):
    """The hair the drawing can't show. A copy of the skull pushed out thick_mm where there is hair and sunk
    sink_mm under the skin where there isn't, so the hairline is where the copy crosses the skin: a smooth line
    with a small step, that turns with the head. Hair = the drawing's hair shape where the camera sees the
    skull, and above a hairline (nape ~y 500 at the back, rising to the drawn hair's lower end, y ~345, toward
    the face) where it doesn't."""
    import bmesh
    from mathutils.bvhtree import BVHTree
    head = OBJ['head']
    me = head.data
    n = len(me.vertices)
    co = np.empty(n * 3)
    me.vertices.foreach_get('co', co)
    co = co.reshape(-1, 3)
    nr = np.empty(n * 3)
    me.vertices.foreach_get('normal', nr)
    nr = nr.reshape(-1, 3)
    bm = bmesh.new()
    bm.from_mesh(me)
    bvh = BVHTree.FromBMesh(bm)
    bm.free()
    down = Vector((0, -1, 0))
    vis = np.array([bvh.ray_cast(Vector(p) + down * 0.003, down, 50.0)[0] is None for p in co])
    px = co[:, 0] / S + lib.CX
    py = lib.GROUND - co[:, 2] / S
    inmask = np.zeros(n, bool)
    for poly in PARTS['hair']:
        inmask |= hlib._inside(np.c_[px, py], np.asarray(poly, float))
    # angle round the head from the back of the skull (0) to the face (180)
    rows = np.array(PARTS['head_rows'], float)
    cxr = np.interp(py, rows[:, 0], (rows[:, 1] + rows[:, 2]) / 2)
    hx, hy = co[:, 0] - X(cxr), co[:, 1]
    back = np.array([-math.sin(math.radians(30)), math.cos(math.radians(30))])
    cosang = (hx * back[0] + hy * back[1]) / (np.hypot(hx, hy) + 1e-9)
    ang = np.degrees(np.arccos(np.clip(cosang, -1, 1)))
    # which side: the ear side (his right, viewer's left) or the far side
    left = (hx * back[1] - hy * back[0]) < 0

    def ss(v):
        v = np.clip(v, 0, 1)
        return v * v * (3 - 2 * v)
    # the hidden hairline meets the drawn hair's lower end at each silhouette: just over the ear (y ~350) on
    # the ear side, the temple (y ~245) on the far side; the nape (y ~485) at the back
    line = np.where(left, np.interp(ang, [0, 15, 45, 62, 180], [485, 480, 420, 350, 350]),
                    np.interp(ang, [0, 15, 45, 100, 126, 180], [485, 480, 420, 350, 248, 248]))
    hid_hair = (py < line).astype(float)
    h = np.where(vis & (np.abs(nr[:, 1]) > 0.25), inmask.astype(float), hid_hair)
    # smooth the field over the mesh so the crossing line is smooth
    ev = np.empty(len(me.edges) * 2, int)
    me.edges.foreach_get('vertices', ev)
    ev = ev.reshape(-1, 2)
    deg = np.bincount(ev.ravel(), minlength=n).astype(float) + 1e-9
    for _ in range(10):
        acc = np.zeros(n)
        np.add.at(acc, ev[:, 0], h[ev[:, 1]])
        np.add.at(acc, ev[:, 1], h[ev[:, 0]])
        h = 0.5 * h + 0.5 * acc / deg
    off = np.where(h > 0.5, thick_mm, -sink_mm) * np.clip(np.abs(h - 0.5) * 6, 0, 1) * 1e-3
    off = np.where(np.abs(h - 0.5) < 1e-3, 0.0, off)
    new = co + nr * off[:, None]
    shell = bpy.data.meshes.new('hairshell')
    shell.from_pydata([tuple(v) for v in new], [], [tuple(pl.vertices) for pl in me.polygons])
    shell.update()
    ob = bpy.data.objects.new('hairshell', shell)
    lib.link(ob)
    lib.set_smooth(ob)
    hm = hlib.toon('hairback', (20, 15, 16), (9, 7, 8), (4, 3, 4), (44, 40, 48), split=0.45, rim_l=0.75,
                   rim_wl=0.22, rim_r=0.6, rim_wr=0.2)
    # combed straight back: strands run like meridians from the brow over the crown to the nape (the axis
    # tilts up so its back pole sits under the hairline, in the neck)
    ax = Vector((FACE_DIR.x, FACE_DIR.y, 0)).normalized() * 0.62 + Vector((0, 0, 0.78))
    lib.add_streaks(hm, center=P(470, 300, 0.0), axis=tuple(ax.normalized()), count=46, strength=0.32,
                    wiggle=0.35, noise_scale=3.5)
    lib.set_mat(ob, hm)
    lib.add_outline(ob, 11.0)
    OBJ['hairshell'] = ob
    print('hair shell: %d verts, hair %.0f%%, hidden %.0f%%' % (n, 100 * (h > 0.5).mean(), 100 * (~vis).mean()))


def far_ear():
    """The ear the drawing hides behind the face: the near ear and its lines mirrored across the head's middle
    plane (through the skull's axis, along the face direction), then slid along the radius so it sits on the
    skull as deep as the near one does."""
    import bmesh
    from mathutils import Matrix
    from mathutils.bvhtree import BVHTree
    head = OBJ['head']
    bm = bmesh.new()
    bm.from_mesh(head.data)
    bvh = BVHTree.FromBMesh(bm)
    bm.free()
    rows = np.array(PARTS['head_rows'], float)
    ear = np.array(PARTS['ear'], float)
    ecy = ear[:, 1].mean()
    cx = X(np.interp(ecy, rows[:, 0], (rows[:, 1] + rows[:, 2]) / 2))
    C = Vector((cx, 0.0, Z(ecy)))
    n = Vector((math.cos(math.radians(30)), math.sin(math.radians(30)), 0))    # normal of the middle plane
    R = Matrix.Identity(4) - 2 * Matrix(((n.x * n.x, n.x * n.y, n.x * n.z, 0), (n.y * n.x, n.y * n.y, n.y * n.z, 0),
                                         (n.z * n.x, n.z * n.y, n.z * n.z, 0), (0, 0, 0, 0)))
    R[3][3] = 1.0
    M = Matrix.Translation(C) @ R @ Matrix.Translation(-C)

    def surf_r(p):
        d = Vector((p.x - C.x, p.y - C.y, 0)).normalized()
        hit = bvh.ray_cast(Vector((C.x, C.y, p.z)) + d * 0.6, -d, 1.0)
        return (hit[0] - Vector((C.x, C.y, p.z))).length if hit[0] is not None else None

    e0 = sum((OBJ['ear'].matrix_world @ v.co for v in OBJ['ear'].data.vertices), Vector()) / len(OBJ['ear'].data.vertices)
    e1 = M @ e0
    r0, r1 = surf_r(e0), surf_r(e1)
    d1 = Vector((e1.x - C.x, e1.y - C.y, 0)).normalized()
    shift = Matrix.Translation(d1 * ((r1 - r0) if (r0 and r1) else 0.0))
    for k in [k for k in list(OBJ) if k == 'ear' or k.startswith('earink_')]:
        src = OBJ[k]
        me = src.data.copy()
        me.transform(src.matrix_world)
        me.transform(shift @ M)
        bm = bmesh.new()
        bm.from_mesh(me)
        bmesh.ops.reverse_faces(bm, faces=bm.faces)
        bm.to_mesh(me)
        bm.free()
        ob = bpy.data.objects.new(k + '_far', me)
        lib.link(ob)
        if k == 'ear':
            lib.add_outline(ob, 11.0)
        OBJ[ob.name] = ob
    print('far ear: radius near %.3f far %.3f' % (r0 or -1, r1 or -1))


def face_features():
    head, ear = OBJ['head'], OBJ['ear']
    hs = lib.Surface([head])
    es = lib.Surface([ear])
    # hair: a thin cap over the drawing's hair shape, with its sheen streaks
    for i, poly in enumerate(PARTS['hair']):
        hob = hlib.decal(hs, 'hair_%d' % i, lib.chaikin(poly, 1), height_mm=5.0, round_px=8.0, base_mm=0.4,
                         step=3.0)
        lib.set_mat(hob, mat('hair'))
        OBJ[hob.name] = hob
    hsurf = lib.Surface([OBJ[k] for k in OBJ if k.startswith('hair_')] + [head])
    for i, sh in enumerate(PARTS['hair_hi']):
        a = np.array(sh['outer'])
        _, nor = hsurf.front(X(a[:, 0].mean()), Z(a[:, 1].mean()))
        if nor is None or -nor.y < 0.45:        # on the grazing sides a front decal smears when he turns
            continue
        ob = hlib.decal(hsurf, 'hairhi_%d' % i, sh['outer'], height_mm=0.3, round_px=0.6, base_mm=0.5, step=1.2)
        lib.set_mat(ob, hlib.toon('hairhi_%d' % i, tuple(sh['col']), tuple(sh['col']), flat=True))
    # the drawing's soft shade patches inside the face (eye bags, under the nose and lip, the fringe's shadow);
    # the jaw's underside and the left rim come from the 3D shading instead
    for i, poly in enumerate(PARTS['face_shade']):
        a = np.array(poly)
        if a[:, 0].min() < 330 or a[:, 1].max() > 590 or (a[:, 0].max() - a[:, 0].min()) > 300:
            continue
        if a[:, 1].max() < 200 and np.ptp(a[:, 0]) < 50:     # a dab by the brow's end: reads as a stain off-angle
            continue
        ob = hlib.decal(hs, 'shade_%d' % i, poly, height_mm=0.15, round_px=0.5, base_mm=0.3, step=2.0)
        lib.set_mat(ob, mat('shade'))
    hair_back()
    # eye whites
    for i, poly in enumerate(PARTS['eye_white']):
        ob = hlib.decal(hs, 'eyew_%d' % i, poly, height_mm=2.5, round_px=4.0, base_mm=0.3, step=1.4)
        lib.set_mat(ob, mat('eye'))
        OBJ[ob.name] = ob
    eyes = lib.Surface([OBJ[k] for k in OBJ if k.startswith('eyew_')])
    proj = lib.chain(eyes, hs)
    # the drawing's lines on the face: brows, lids, pupils, nose wing, frown, creases
    for i, sh in enumerate(PARTS['face_ink']):
        a = np.array(sh['outer'])
        if a[:, 0].max() < 320:              # bits of the hairline by the ear (the hair/ear draw those)
            continue
        ink_decal(hs, 'ink_%d' % i, sh, proj=proj)
    for i, sh in enumerate(PARTS['ear_ink']):
        ink_decal(es, 'earink_%d' % i, sh, proj=lib.chain(es, hs))
    far_ear()
    # moustache: a stiff dark brush standing off the lip
    mu = hlib.decal(hs, 'moustache', lib.chaikin(PARTS['moustache'], 1), height_mm=9.0, round_px=7.0,
                    base_mm=0.6, step=2.0)
    mm = mat('must')
    mc = P(600, -500, -0.6)
    lib.add_streaks(mm, center=mc, axis=(0, -1, 0), count=900, strength=0.5, wiggle=0.3, noise_scale=14)
    lib.set_mat(mu, mm)
    lib.add_outline(mu, 4.0)
    OBJ['moustache'] = mu


# ------------------------------------------------------------------ body
# The tunic's edges inside its ink (px), measured on the drawing where the sleeves and stick arms hide them
TORSO = [(606, 486, 560), (618, 474, 574), (632, 458, 586), (648, 440, 600), (665, 424, 628), (680, 418, 645),
         (720, 417, 662), (760, 418, 668), (800, 420, 670), (835, 424, 672), (870, 428, 674), (900, 414, 676),
         (940, 396, 684), (980, 380, 690), (1020, 366, 698), (1038, 360, 697), (1046, 362, 695)]
BELT = (842, 894)
SLEEVES = {   # short sleeves as flared tubes: shoulder end, cuff centre (px, px, depth m), radii (px), puff (px)
    'R': ((426, 668, 0.0), (374, 783, -0.005), 27, 38, 4),
    'L': ((646, 682, 0.07), (676, 768, 0.10), 22, 26, 3),
}


def tube(name, pts, r, material, res=0.003):
    """A stick limb: capsules along a polyline (px, depth) with radius r (m), one smooth shell."""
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


def torso_loft(name, rows, grow=0.0, depth=(0.62, 0.66), expo=2.2):
    ys = np.array([r[0] for r in rows], float)
    xl = np.array([r[1] for r in rows], float)
    xr = np.array([r[2] for r in rows], float)
    fine = np.arange(ys[0], ys[-1] + 0.1, 4.0)
    xl, xr = np.interp(fine, ys, xl), np.interp(fine, ys, xr)
    w = (xr - xl) / 2 * S + grow
    cx = [X(c) for c in (xl + xr) / 2]
    return lib.loft(name, [Z(y) for y in fine], w, w * depth[0] + grow, w * depth[1] + grow, seg=96, expo=expo,
                    cx=cx)


def build_body():
    tun = mat('tunic')
    torso = torso_loft('torso', TORSO)
    sub = torso.modifiers.new('sub', 'SUBSURF')
    sub.levels = 1
    lib.apply_mods(torso)
    lib.set_smooth(torso)
    lib.set_mat(torso, tun)
    lib.add_outline(torso, 12.0)
    OBJ['torso'] = torso
    # neck rising out of the collar into the head
    neck = lib.loft('neck', [Z(640), Z(575)], [36 * S, 36 * S], [30 * S, 30 * S], [30 * S, 30 * S], seg=40,
                    cx=[X(522), X(522)])
    lib.set_mat(neck, mat('skin'))
    OBJ['neck'] = neck
    # belt: a band round the waist, a touch proud of the tunic
    rows = [r for r in TORSO if BELT[0] - 40 <= r[0] <= BELT[1] + 40]
    belt = torso_loft('belt_band', [(BELT[0], np.interp(BELT[0], [r[0] for r in rows], [r[1] for r in rows]),
                                     np.interp(BELT[0], [r[0] for r in rows], [r[2] for r in rows])),
                                    (BELT[1], np.interp(BELT[1], [r[0] for r in rows], [r[1] for r in rows]),
                                     np.interp(BELT[1], [r[0] for r in rows], [r[2] for r in rows]))], grow=0.006)
    lib.set_mat(belt, mat('belt'))
    lib.add_outline(belt, 5.0)
    OBJ['belt'] = belt
    # short sleeves: flared tubes hanging from the shoulders, open at the cuff (the stick arm comes out of it)
    for k, (A, B, r0, r1, puff) in SLEEVES.items():
        slv = sleeve_tube('sleeve_' + k, P(*A), P(*B), r0 * S, r1 * S, puff * S, tun, mat('limb'))
        lib.add_outline(slv, 10.0)
        OBJ[slv.name] = slv


def sleeve_tube(name, A, B, r0, r1, puff, outer, inner, ratio=0.92, n_ring=22, n_seg=48):
    """A tube from A (shoulder, closed and rounded, buried in the torso) to B (cuff, open: a dark hollow)."""
    import bmesh
    ax = B - A
    a = ax.normalized()
    v = a.cross(Vector((0, 1, 0))).normalized()
    w = a.cross(v).normalized()
    th = np.linspace(0, 2 * math.pi, n_seg, endpoint=False)

    def ring(c, r):
        return [c + (v * math.cos(t) + w * math.sin(t) * ratio) * r for t in th]
    rings = []
    for t in (-0.10, -0.05):                       # rounded shoulder end
        rings.append(ring(A + ax * t, r0 * (0.55 if t < -0.07 else 0.85)))
    for t in np.linspace(0, 1, n_ring):
        rings.append(ring(A + ax * t, r0 + (r1 - r0) * t + puff * math.sin(math.pi * t)))
    n_out = len(rings)
    rings.append(ring(B - a * 0.006, r1 * 0.84))   # the cuff's lip turning in
    rings.append(ring(B - a * 0.02, r1 * 0.62))
    verts = [p for rg in rings for p in rg]
    c0 = len(verts)
    verts.append(A - ax * 0.12)
    c1 = len(verts)
    verts.append(B - a * 0.04)
    faces, mats = [], []
    for i in range(len(rings) - 1):
        for j in range(n_seg):
            k = (j + 1) % n_seg
            faces.append((i * n_seg + j, i * n_seg + k, (i + 1) * n_seg + k, (i + 1) * n_seg + j))
            mats.append(1 if i >= n_out - 1 else 0)
    for j in range(n_seg):
        k = (j + 1) % n_seg
        faces.append((c0, k, j))
        mats.append(0)
        L = (len(rings) - 1) * n_seg
        faces.append((L + j, L + k, c1))
        mats.append(1)
    ob = lib.mesh_obj(name, verts, faces)
    ob.data.polygons.foreach_set('material_index', mats)
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(ob.data)
    bm.free()
    ob.data.materials.clear()
    ob.data.materials.append(outer)
    ob.data.materials.append(inner)
    sub = ob.modifiers.new('sub', 'SUBSURF')
    sub.levels = 1
    lib.apply_mods(ob)
    lib.set_smooth(ob)
    return ob


def build_limbs():
    ink = mat('limb')
    r_arm = 6.8 * S
    # stick arms: out of the sleeve, a sharp elbow out to the side, then round to the hands behind his back
    tube('arm_R', [(374, 780, -0.005), (352, 806, -0.01), (318, 858, 0.0), (392, 902, 0.10), (440, 908, 0.20), (500, 918, 0.262)],
         r_arm, ink)
    tube('arm_L', [(676, 766, 0.10), (706, 798, 0.07), (734, 858, 0.05), (698, 900, 0.14), (650, 908, 0.22), (594, 914, 0.262)],
         r_arm, ink)
    build_hands()
    # stick legs from the knee cuffs down into the boots
    st = np.array(PARTS['leg_sticks'])
    r_leg = np.median(st[:, 2]) / 2 * S * 0.88
    tube('leg_R', [(st[0, 1] + 1, 1228, 0), (st[-1, 1] - 1, 1312, 0)], r_leg, ink)
    tube('leg_L', [(st[0, 3], 1228, 0), (st[-1, 3], 1312, 0)], r_leg, ink)


def build_hands():
    """Five-finger cartoon hands (saddam3d/hand.py: one mesh per hand with finger joints for the rig), where the
    drawing hides them: clasped behind his back, his left hand a loose fist hanging from the wrist, his right
    hand reaching across and gripping that wrist. Both palms face his back."""
    import copy
    import hand

    class Frame(hand.Frame):           # palm normal given as a vector (hand.Frame only takes a sideways one)
        def __init__(self, wrist, tip, nvec):
            self.o = Vector(wrist)
            self.D = (Vector(tip) - self.o).normalized()
            n = Vector(nvec)
            self.N = (n - self.D * n.dot(self.D)).normalized()
            f = self.D.cross(self.N)
            self.F = -f if f.z < 0 else f        # thumb side up

    hand.Frame = Frame
    hand.S = S
    hand.U = S * HAND_SCALE
    rest = copy.deepcopy(hand.FINGERS)
    poses = (('L', (588, 916, 0.262), (584, 990, 0.262), (0, -1, 0.0), (42, 58, 38)),
             ('R', (506, 920, 0.272), (596, 944, 0.282), (0, -1, 0.0), (30, 44, 34)))
    for side, wrist, tip, nvec, curl in poses:
        for fg, r in zip(hand.FINGERS, rest):
            fg['curl'] = tuple(c + d for c, d in zip(r['curl'], curl))
        ob = hand.build_hand(side, P(*wrist), P(*tip), mat('skin'), nvec)
        OBJ[ob.name] = ob
    hand.FINGERS[:] = rest
    for k in ('hand_L', 'hand_R'):
        ol = lib.OUTLINES.get(k)
        if ol:
            ol.modifiers['push'].strength = 8.0e-3


def build_legs():
    brm = mat('breech')
    br = np.array(PARTS['breech_rows'], float)
    for k, (a, b) in (('R', (1, 2)), ('L', (3, 4))):
        rows = [(y, l, r) for y, l, r in zip(br[:, 0], br[:, a], br[:, b])]
        rows = [(rows[0][0] - 12, rows[0][1], rows[0][2])] + rows + [(rows[-1][0] + 6, rows[-1][1] + 6,
                                                                      rows[-1][2] - 6)]
        leg = torso_loft('breech_' + k, rows, depth=(0.85, 0.85), expo=2.0)
        lib.remesh_smooth(leg, voxel=0.004, smooth_iter=6)
        lib.set_mat(leg, brm)
        lib.add_outline(leg, 11.0)
        OBJ[leg.name] = leg
    bt = np.array(PARTS['boot_rows'], float)
    bm = mat('boot')
    for k, (a, b), foot in (('R', (1, 2), 'foot_L'), ('L', (3, 4), 'foot_R')):
        rows = [(y, l, r) for y, l, r in zip(bt[:, 0], bt[:, a], bt[:, b])]
        shaft = torso_loft('bootshaft_' + k, rows, depth=(0.95, 0.95), expo=2.0)
        f = np.array(PARTS[foot], float)
        sh = hlib.pillow('shoe_' + k, lib.chaikin(f.tolist(), 2), 38, 26, y0=-0.02, step=3.0)
        boot = lib.join([shaft, sh], 'boot_' + k)
        lib.remesh_smooth(boot, voxel=0.004, smooth_iter=6)
        lib.set_mat(boot, bm)
        lib.add_outline(boot, 11.0)
        OBJ[boot.name] = boot


def body_details():
    objs = [OBJ[k] for k in OBJ if k.split('_')[0] in ('torso', 'belt', 'neck', 'sleeve', 'breech', 'boot')]
    bs = lib.Surface(objs)
    # light patches first (shirt, neck, buttons, buckle), then the drawing's lines over them
    for i, sh in enumerate(PARTS['body_paint']):
        a = np.array(sh['outer'])
        w = a[:, 0].max() - a[:, 0].min()
        small = w < 34
        ob = hlib.decal(bs, 'paint_%d' % i, sh, height_mm=4.0 if small else 1.2, round_px=6.0 if small else 2.0,
                        base_mm=0.4, step=1.5)
        c = tuple(sh['col'])
        lib.set_mat(ob, hlib.toon('paint_%d' % i, c, tuple(int(v * 0.8) for v in c), None, None, split=0.35,
                                  rim_l=0.5, rim_r=0.4) if small else hlib.toon('paint_%d' % i, c, c, flat=True))
        OBJ[ob.name] = ob
    ps = lib.Surface([OBJ[k] for k in OBJ if k.startswith('paint_')])
    proj = lib.chain(ps, bs)
    for i, sh in enumerate(PARTS['body_ink']):
        ink_decal(bs, 'bink_%d' % i, sh, proj=proj)
    for i, sh in enumerate(PARTS['boot_paint']):
        ob = hlib.decal(bs, 'bootp_%d' % i, sh, height_mm=0.4, round_px=0.6, base_mm=0.6, step=1.2)
        lib.set_mat(ob, hlib.toon('bootp_%d' % i, tuple(sh['col']), tuple(sh['col']), flat=True))


def build_ground():
    """The drawing's soft oval shadow under his boots."""
    m = hlib.toon('ground', (50, 42, 54), (50, 42, 54), flat=True)
    verts, faces = [(X(512), 0.0, 0.0)], []
    n = 72
    for i in range(n):
        t = 2 * math.pi * i / n
        verts.append((X(512) + math.cos(t) * 360 * S, math.sin(t) * 0.30, 0.0))
    for i in range(n):
        faces.append((0, 1 + i, 1 + (i + 1) % n))
    g = lib.mesh_obj('ground_shadow', verts, faces, smooth=False)
    lib.set_mat(g, m)


def main():
    lib.clear_scene()
    hlib.scene_setup(int(arg('--samples', 16)))
    hlib.front_camera()
    build_head()
    face_features()
    if arg('--only') != 'head':
        build_body()
        build_limbs()
        build_legs()
        body_details()
        build_ground()
    blend = arg('--blend')
    if blend:
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(blend))
    fr = arg('--front')
    if fr:
        border = None
        if arg('--headcrop'):
            border = (0.1, 1 - 640 / 1536, 0.8, 1.0)
        hlib.render(os.path.abspath(fr), border=border)


main()
