"""Build the Saddam cartoon character (NullDynasty) in Blender from code, matched to the creator's GPT drawing.

blender -b --factory-startup -P tools/saddam3d/build.py -- --parts <parts.json> --blend out/saddam.blend
         [--front out/front.png]

All shapes are measured on the reference drawing in its own pixels (350x1024) and mapped with lib.P.
"""
import json
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Euler, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib  # noqa: E402
from lib import P, S, X, Z  # noqa: E402

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []


def arg(name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default


PARTS = json.load(open(arg('--parts', os.path.join(os.path.dirname(__file__), 'parts.json'))))
OBJ = {}

# ------------------------------------------------------------------ palette (sRGB, sampled from the drawing)
C = dict(
    skin=((214, 170, 130), (186, 142, 106), (150, 108, 78), (236, 198, 160)),
    glove=((238, 210, 182), (212, 180, 150), (170, 136, 110), (250, 232, 212)),
    hair=((44, 29, 20), (26, 17, 12), (14, 9, 7), (96, 62, 38)),
    must=((58, 36, 22), (34, 21, 13), (18, 11, 8), (112, 74, 44)),
    tunic=((84, 69, 33), (62, 50, 24), (36, 29, 14), (104, 88, 46)),
    button=((214, 150, 46), (160, 100, 26), (110, 66, 16), (252, 218, 130)),
    legs=((34, 29, 23), (24, 20, 16), (14, 12, 10), (62, 54, 44)),
    shoe=((86, 58, 44), (58, 38, 29), (34, 22, 16), (150, 116, 96)),
    eye=((232, 196, 160), (210, 172, 138), (176, 140, 110), (242, 214, 184)),
    lip=((190, 138, 102), (160, 112, 82), (126, 84, 60), (206, 154, 116)),
    ink=((20, 13, 10),),
)
BG = (162, 142, 130)


def M(key, **kw):
    c = C[key]
    if len(c) == 1:
        return lib.toon(key, c[0], c[0], flat=True)
    return lib.toon(key, c[0], c[1], dark=c[2], hi=c[3], **kw)


# ------------------------------------------------------------------ head
HCX = 177.5
# (py, half width px) of the head under the hair; the lower half is measured on the drawing's face outline
HEAD_W = [(360, 0), (358, 24), (354, 40), (348, 56), (340, 70), (330, 82), (320, 91), (310, 98), (300, 102),
          (290, 104), (280, 104), (270, 103), (260, 101), (250, 98), (240, 94), (230, 91), (220, 89), (200, 87),
          (180, 86), (160, 85), (140, 85), (120, 84), (105, 81), (92, 74), (82, 64), (74, 50), (68, 32), (65, 0)]


def head_rings():
    pys = np.array([p for p, _ in HEAD_W], float)
    hws = np.array([w for _, w in HEAD_W], float)
    order = np.argsort(-pys)                      # bottom (large py) first
    pys, hws = pys[order], hws[order]
    fine = np.linspace(pys[0], pys[-1], 90)
    hw = np.interp(fine[::-1], pys[::-1], hws[::-1])[::-1]
    return fine, hw


def build_head():
    pys, hw = head_rings()
    z = np.array([Z(p) for p in pys])
    w = hw * S
    # front depth: a broad, flattish face; the back of the skull is round, the jaw tucks into the neck
    t = (pys - 65) / (360 - 65)                   # 0 top .. 1 chin
    df = w * (0.86 - 0.10 * np.clip((t - 0.55) / 0.45, 0, 1)) + 6 * S
    db = w * np.where(t < 0.62, 0.98, 0.98 - 0.42 * np.clip((t - 0.62) / 0.3, 0, 1))
    df[0] = db[0] = 0.0
    df[-1] = db[-1] = 0.0
    cx = np.full(len(z), X(HCX))
    head = lib.loft('head_base', z, w, df, db, seg=72, expo=2.25, cx=cx, top_cap=False, bot_cap=False)
    surf0 = lib.Surface([head])

    def front_y(px, py):
        loc, _ = surf0.front(X(px), Z(py))
        return loc.y if loc else -0.15

    parts = [head]
    # nose: bulb, wings and bridge
    ny = front_y(185, 246)
    nose = lib.metaball_mesh('nose', [
        dict(type='ELLIPSOID', co=P(185, 245, ny - 0.004), radius=0.066, size=(1.12, 0.85, 0.72)),
        dict(type='BALL', co=P(163, 253, ny + 0.010), radius=0.034),
        dict(type='BALL', co=P(207, 253, ny + 0.010), radius=0.034),
        dict(type='CAPSULE', co=P(183, 220, front_y(183, 220) + 0.008), radius=0.030, size=(0.022, 0, 0),
             rot=Euler((0, math.radians(90), 0)).to_quaternion()),
    ], resolution=0.003)
    parts.append(nose)
    # cheeks / jowls (the soft bulges either side of the moustache) and the chin ball
    for px, py, r in ((128, 285, 0.050), (232, 285, 0.050), (180, 330, 0.042)):
        b = lib.metaball_mesh('cheek', [dict(type='BALL', co=P(px, py, front_y(px, py) + r * 0.95), radius=r)],
                              resolution=0.004)
        parts.append(b)
    # ears: flattened ellipsoids on the sides
    for px, sgn in ((67, -1), (289, 1)):
        e = lib.metaball_mesh('ear', [dict(type='ELLIPSOID', co=P(px, 262, 0.004), radius=0.100,
                                           size=(0.27, 0.40, 1.0),
                                           rot=Euler((0, 0, math.radians(-18 * sgn))).to_quaternion())],
                              resolution=0.003)
        parts.append(e)
    head = lib.join(parts, 'head')
    lib.remesh_smooth(head, voxel=0.0028, smooth_iter=10, smooth_factor=0.6)
    lib.set_mat(head, M('skin', rim=0.45, ao=0.55, ao_dist=0.03))
    lib.add_outline(head, 8.0)
    OBJ['head'] = head
    # neck
    neck = lib.loft('neck', [Z(395), Z(330)], [17 * S, 17 * S], [15 * S, 15 * S], [15 * S, 15 * S], seg=32,
                    cx=[X(179), X(179)])
    lib.set_mat(neck, M('skin', rim=0.3, ao=0.8, ao_dist=0.05))
    lib.add_outline(neck, 2.5)
    OBJ['neck'] = neck
    return head


# ------------------------------------------------------------------ face features (projected on the head)
def face_features():
    head = OBJ['head']
    surf = lib.Surface([head])
    ink = M('ink')
    # brows: thick pillows
    for i, poly in enumerate(sorted(PARTS['brows'], key=lambda c: -len(c))[:2]):
        b = lib.inflate_on(surf, 'brow_%d' % i, poly, height_mm=6.0, round_px=4.5, base_mm=0.6, step=1.6)
        lib.set_mat(b, lib.toon('brow', (32, 21, 15), (20, 13, 10), dark=(12, 8, 6), hi=(70, 48, 34), rim=0.2,
                                ao=0.0))
        OBJ[b.name] = b
    # eye whites (hand traced: the drawing's whites are the same colour as the skin)
    eyes = {
        'L': [(112, 206), (118, 202), (128, 199), (142, 198), (156, 197), (168, 197), (176, 199), (178, 205),
              (174, 212), (165, 218), (152, 222), (138, 222), (126, 218), (117, 212)],
        'R': [(189, 203), (196, 198), (208, 195), (222, 194), (236, 195), (246, 198), (251, 203), (249, 210),
              (241, 217), (228, 222), (214, 222), (202, 218), (193, 211)],
    }
    for k, poly in eyes.items():
        e = lib.inflate_on(surf, 'eye_' + k, poly, height_mm=2.2, round_px=4.0, base_mm=0.3, step=1.4)
        lib.set_mat(e, M('eye', rim=0.25, ao=0.5, ao_dist=0.015))
        lib.add_outline(e, 1.2)
        OBJ[e.name] = e
    esurf = lib.Surface([OBJ['eye_L'], OBJ['eye_R']])
    # pupils with a catchlight
    for k, (cx, cy, r) in (('L', (162.5, 204.5, 8.2)), ('R', (233.5, 203.5, 7.8))):
        poly = [(cx + r * math.cos(t), cy + r * 1.05 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 28,
                                                                                         endpoint=False)]
        p = lib.inflate_on(esurf, 'pupil_' + k, poly, height_mm=0.8, round_px=3, base_mm=0.25, step=1.2,
                           proj=lib.chain(esurf, surf))
        lib.set_mat(p, lib.toon('pupil', (22, 14, 10), (14, 9, 7), dark=(8, 5, 4), hi=(40, 28, 20), rim=0, ao=0))
        OBJ[p.name] = p
        psurf = lib.Surface([p])
        hl = [(cx + 3.2 + 1.8 * math.cos(t), cy - 3.0 + 1.8 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 12,
                                                                                               endpoint=False)]
        h = lib.inflate_on(psurf, 'glint_' + k, hl, height_mm=0.2, round_px=1, base_mm=0.15, step=0.8)
        lib.set_mat(h, lib.toon('glint', (250, 244, 236), (250, 244, 236), flat=True))
        OBJ[h.name] = h
    # upper lids: heavy lines across the top of each eye, lower lids thin
    lids = {
        'lidU_L': ([(110, 207), (116, 201), (128, 197.5), (145, 196.5), (162, 196), (174, 197.5), (179, 201)], 3.6),
        'lidU_R': ([(188, 203), (196, 197.5), (210, 194), (226, 193.5), (240, 195), (249, 199), (253, 203)], 3.6),
        'lidD_L': ([(118, 212), (128, 219), (142, 222.5), (156, 221.5), (168, 216)], 1.4),
        'lidD_R': ([(196, 213), (206, 219), (220, 222.5), (234, 221), (246, 214)], 1.4),
        'bag_L': ([(122, 226), (136, 231), (152, 232), (164, 228)], 1.1),
        'bag_R': ([(202, 228), (214, 232), (230, 232), (243, 227)], 1.1),
    }
    lsurf = lib.Surface([head, OBJ['eye_L'], OBJ['eye_R']])
    for name, (pts, wpx) in lids.items():
        s = lib.stroke_on(lsurf, name, pts, wpx, off_mm=1.0, taper=(0.15, 0.25), thick_mm=0.8)
        lib.set_mat(s, ink)
        OBJ[name] = s
    # creases: forehead, frown lines, nose, nasolabial folds, chin
    creases = [
        ([(140, 160), (160, 157), (185, 156), (210, 158), (232, 162)], 1.0),
        ([(176, 178), (178, 188), (177, 197)], 1.3),
        ([(190, 176), (189, 188), (190, 196)], 1.3),
        ([(160, 242), (156, 250), (160, 258), (168, 260)], 1.6),
        ([(209, 242), (213, 250), (209, 258), (201, 260)], 1.6),
        ([(172, 262), (178, 264), (184, 263), (190, 264), (197, 262)], 1.2),
        ([(124, 252), (116, 266), (113, 282)], 0.9),
        ([(240, 252), (248, 266), (251, 282)], 0.9),
        ([(168, 330), (176, 333), (186, 333), (194, 330)], 1.0),
        ([(150, 312), (165, 316), (183, 317), (201, 316), (214, 312)], 0.8),
    ]
    for i, (pts, wpx) in enumerate(creases):
        s = lib.stroke_on(surf, 'crease_%d' % i, pts, wpx, off_mm=0.8, taper=(0.35, 0.35), thick_mm=0.5)
        lib.set_mat(s, lib.toon('crease', (120, 82, 58), (120, 82, 58), flat=True))
        OBJ[s.name] = s
    # lower lip
    lip = [(158, 299), (168, 296), (183, 295.5), (198, 296), (208, 299), (200, 305), (183, 307), (166, 305)]
    lp = lib.inflate_on(surf, 'lip', lip, height_mm=3.0, round_px=4, base_mm=0.3, step=1.3)
    lib.set_mat(lp, M('lip', rim=0.2, ao=0.6, ao_dist=0.01))
    OBJ['lip'] = lp
    # moustache: a big pillow with combed strands on top
    mpoly = lib.chaikin(PARTS['moustache'][0], 2)
    def must_h(px, py):
        # thinner where it tucks under the nose, so the nose sits in front of it as in the drawing
        u = max(0.0, 1 - abs(px - 184) / 34)
        v = min(1.0, max(0.0, (py - 250) / 22))
        return 1 - u * (1 - v) * 0.75

    mu = lib.inflate_on(surf, 'moustache', mpoly, height_mm=16.0, round_px=13.0, base_mm=0.8, step=1.6,
                        hscale=must_h)
    mc = P(181, 247, -0.15)
    lib.ridge_displace(mu, center=mc, axis=(0, -1, 0), n_locks=26, amp=0.0018, wob_amp=0.25, wob_freq=4.0,
                       sharp=0.45)
    mm = M('must', rim=0.3, ao=0.45, ao_dist=0.02, hi_pos=0.8)
    lib.add_streaks(mm, center=mc, axis=(0, -1, 0), count=36, strength=0.3, wiggle=0.35, noise_scale=12)
    lib.set_mat(mu, mm)
    lib.add_outline(mu, 5.0)
    OBJ['moustache'] = mu


# ------------------------------------------------------------------ hair
HAIRLINE = [(96, 150), (100, 140), (110, 123), (130, 113), (150, 117), (165, 120), (180, 113), (205, 107),
            (225, 108), (240, 112), (250, 118), (258, 128), (264, 140)]


def hairline_py(px):
    xs = [p for p, _ in HAIRLINE]
    ys = [q for _, q in HAIRLINE]
    if px < xs[0] or px > xs[-1]:
        return 999.0
    return float(np.interp(px, xs, ys))


def build_hair():
    head = OBJ['head']
    surf = lib.Surface([head])
    elems = []
    hc = Vector((X(HCX), 0.0, Z(205)))
    # 1. a close shell of balls over the skull, above the hairline and round the back
    for el in np.linspace(-1.0, 1.5, 28):
        for az in np.linspace(0, 2 * math.pi, 48, endpoint=False):
            d = Vector((math.cos(az) * math.cos(el), math.sin(az) * math.cos(el), math.sin(el)))
            loc, nor = surf.toward(hc + d * 0.6, -d)
            if loc is None:
                continue
            px = loc.x / S + lib.CX
            py = lib.GROUND - loc.z / S
            if loc.y < 0.0 and py > hairline_py(px) - 10:
                continue
            behind = loc.y > 0.02
            if py > 245 and not behind:
                continue
            if py > 322:
                continue
            off = 0.004 + 0.010 * max(0.0, min(1.0, loc.y / 0.12)) * (1 if py < 280 else 0.5)
            r = 0.034 if py < 300 else 0.026
            elems.append(dict(type='BALL', co=loc + nor * off, radius=r, stiffness=2.0))
    # 2. puffs on the sides (behind the face), stacked like the drawing's curls
    puffs = [(50, 148, 24), (40, 176, 24), (42, 204, 23), (50, 230, 21), (60, 254, 17), (66, 275, 13),
             (75, 112, 22), (286, 122, 22), (298, 150, 22), (302, 180, 22), (300, 210, 21), (294, 236, 18),
             (288, 262, 14), (272, 100, 20)]
    for px, py, r in puffs:
        inward = 12 if px < HCX else -12
        yb = 0.022 if py < 235 else 0.045
        elems.append(dict(type='ELLIPSOID', co=P(px + inward, py, yb), radius=r * S * 1.5,
                          size=(0.9, 1.0, 1.1), stiffness=2.0))
    # 3. the top: a wave of locks combed from his right to his left, cresting at the drawing's top line
    crest = [(80, 88), (100, 62), (125, 48), (150, 41), (172, 38), (195, 40), (212, 50), (228, 64), (240, 84),
             (250, 104)]
    for px, py in crest:
        elems.append(dict(type='BALL', co=P(px + (14 if px < HCX else -14), py + 16, 0.0), radius=0.040,
                          stiffness=2.0))
    # 4. the front edge: a rounded roll overhanging the forehead along the hairline
    for px in np.linspace(100, 262, 34):
        py = hairline_py(px) - 9
        loc, nor = surf.front(X(px), Z(py))
        if loc is None:
            continue
        elems.append(dict(type='BALL', co=loc + nor * 0.010, radius=0.024, stiffness=1.6))
    hair = lib.metaball_mesh('hair', elems, resolution=0.005, threshold=0.6)
    lib.remesh_smooth(hair, voxel=0.0032, smooth_iter=16, smooth_factor=0.6)
    crown = P(95, 40, 0.05)
    lib.ridge_displace(hair, center=crown, axis=(0.45, -0.25, 1.0), n_locks=13, amp=0.012, wob_amp=0.55,
                       wob_freq=2.0, sharp=0.4)
    s = hair.modifiers.new('smooth', 'SMOOTH')
    s.iterations = 2
    s.factor = 0.5
    lib.apply_mods(hair)
    hm = M('hair', rim=0.3, ao=0.7, ao_dist=0.025, hi_pos=0.84)
    lib.add_streaks(hm, center=crown, axis=(0.45, -0.25, 1.0), count=55, strength=0.28, wiggle=0.5, noise_scale=7)
    lib.set_mat(hair, hm)
    lib.add_outline(hair, 6.0)
    OBJ['hair'] = hair


def hair_strands():
    """Combed strands: highlight and shadow ribbons following the waves, projected on the hair surface."""
    hair = OBJ['hair']
    hs = lib.Surface([hair])
    hc = Vector((X(HCX), 0.0, Z(190)))
    rng = np.random.default_rng(11)
    hi = lib.toon('hair_hi', (112, 72, 42), (112, 72, 42), flat=True)
    hi2 = lib.toon('hair_hi2', (150, 100, 60), (150, 100, 60), flat=True)
    dk = lib.toon('hair_dk', (12, 8, 6), (12, 8, 6), flat=True)

    def radial(x, z):
        # project from outside toward the head centre (works on the top and sides)
        p = Vector((x, -0.6, z))
        loc, nor = hs.front(x, z)
        return loc, nor

    k = 0
    # front/top strands traced along the drawing's waves (px, py), from his right side over to his left
    waves = []
    for i in range(26):
        y0 = 46 + i * 3.2
        x0 = 92 + rng.uniform(-6, 6) + i * 0.6
        pts = []
        for j in range(9):
            f = j / 8
            x = x0 + f * (150 + rng.uniform(-10, 10))
            y = y0 + 28 * math.sin(f * math.pi * 1.6 + i * 0.35) * (0.4 + 0.6 * f) + f * 18
            pts.append((x, y))
        waves.append(pts)
    for i, pts in enumerate(waves):
        pts = [(x, y) for x, y in pts if y < hairline_py(x) - 6 or hairline_py(x) > 900]
        if len(pts) < 3:
            continue
        mat = hi2 if i % 5 == 0 else (dk if i % 3 == 0 else hi)
        s = lib.stroke_on(hs, 'hstrand_%d' % k, pts, 1.4 + rng.uniform(0, 1.2), off_mm=0.6, taper=(0.35, 0.35),
                          thick_mm=0.4, proj=radial)
        lib.set_mat(s, mat)
        k += 1
    # side curls: arcs on the puffs
    for side in (-1, 1):
        for i in range(14):
            cy = 140 + i * 9
            cx = 48 if side < 0 else 298
            r = 16 + rng.uniform(-3, 3)
            a0 = rng.uniform(0.2, 0.8)
            pts = [(cx + side * 6 + side * r * math.cos(math.pi * (a0 + t)), cy + r * 0.6 * math.sin(math.pi *
                    (a0 + t))) for t in np.linspace(0, 0.9, 8)]
            pts = [(x, y) for x, y in pts if (x < 96 or x > 262)]
            if len(pts) < 3:
                continue
            s = lib.stroke_on(hs, 'hstrand_%d' % k, pts, 1.2 + rng.uniform(0, 1.0), off_mm=0.6,
                              taper=(0.4, 0.4), thick_mm=0.4, proj=radial)
            lib.set_mat(s, hi if i % 3 else dk)
            k += 1


# ------------------------------------------------------------------ body
def capsule_mesh(name, a, b, ra, rb, seg=24, rings=10, cap=True):
    """Tapered tube from a to b (world Vectors) with radii ra/rb, rounded caps."""
    a, b = Vector(a), Vector(b)
    ax = (b - a)
    L = ax.length
    z = ax.normalized()
    t = Vector((1, 0, 0)) if abs(z.x) < 0.9 else Vector((0, 1, 0))
    x = z.cross(t).normalized()
    y = z.cross(x)
    verts, faces = [], []
    prof = []
    if cap:
        for i in range(rings):
            th = math.pi / 2 * (1 - i / rings)
            prof.append((-ra * math.sin(th), ra * math.cos(th)))
    for i in range(rings + 1):
        f = i / rings
        prof.append((f * L, ra + (rb - ra) * f))
    if cap:
        for i in range(1, rings + 1):
            th = math.pi / 2 * i / rings
            prof.append((L + rb * math.sin(th), rb * math.cos(th)))
    for zz, r in prof:
        for j in range(seg):
            an = 2 * math.pi * j / seg
            verts.append(a + z * zz + (x * math.cos(an) + y * math.sin(an)) * max(r, 1e-5))
    nr = len(prof)
    for i in range(nr - 1):
        for j in range(seg):
            p, q = i * seg + j, i * seg + (j + 1) % seg
            faces.append((p, q, q + seg, p + seg))
    return lib.mesh_obj(name, verts, faces)


TORSO = [  # py, half width px, front depth px, back depth px
    (376, 30, 26, 26), (384, 52, 36, 34), (392, 72, 42, 40), (400, 82, 46, 43), (412, 84, 48, 44),
    (440, 81, 49, 44), (500, 77, 50, 43), (560, 76, 50, 42), (620, 76, 50, 42), (660, 77, 50, 42),
    (668, 77, 48, 41), (674, 72, 40, 36)]


def build_body():
    tun = M('tunic', rim=0.35, ao=0.6, ao_dist=0.04, hi_pos=0.86)
    pys = [t[0] for t in TORSO]
    torso = lib.loft('torso', [Z(p) for p in pys], [t[1] * S for t in TORSO], [t[2] * S for t in TORSO],
                     [t[3] * S for t in TORSO], seg=64, expo=2.6, cx=[X(178)] * len(pys))
    sub = torso.modifiers.new('sub', 'SUBSURF')
    sub.levels = 2
    lib.apply_mods(torso)
    lib.set_smooth(torso)
    lib.set_mat(torso, tun)
    lib.add_outline(torso, 7.0)
    OBJ['torso'] = torso
    tsurf = lib.Surface([torso])
    # stand collar round the neck
    col = lib.loft('collar_stand', [Z(388), Z(362)], [26 * S, 23 * S], [24 * S, 21 * S], [24 * S, 21 * S], seg=48,
                   cx=[X(179), X(179)], top_cap=False, bot_cap=False, expo=2.2)
    # keep only the back half: in the drawing the neck shows in the V between the flaps
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(col.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y < -0.012], context='VERTS')
    bm.to_mesh(col.data)
    bm.free()
    sol = col.modifiers.new('thick', 'SOLIDIFY')
    sol.thickness = 0.006
    sol.offset = 1
    lib.apply_mods(col)
    lib.set_smooth(col)
    lib.set_mat(col, tun)
    lib.add_outline(col, 4.0)
    OBJ['collar_stand'] = col
    # collar flaps (pointed, lying on the chest)
    flaps = {
        'L': [(156, 358), (132, 364), (127, 380), (132, 402), (140, 422), (157, 404), (172, 392), (177, 387),
              (168, 372)],
        'R': [(202, 358), (226, 364), (232, 380), (228, 402), (225, 422), (207, 404), (187, 392), (181, 387),
              (190, 372)],
    }
    csurf = lib.Surface([torso, col])
    for k, poly in flaps.items():
        f = lib.inflate_on(csurf, 'collar_' + k, poly, height_mm=4.0, round_px=3.0, base_mm=1.5, step=1.5,
                           proj=lib.chain(csurf, tsurf))
        lib.set_mat(f, M('tunic', rim=0.3, ao=0.5, ao_dist=0.03, hi_pos=0.86))
        lib.add_outline(f, 3.0)
        OBJ[f.name] = f
        fs = lib.Surface([f])
        lib.ink_loop(fs, 'collar_ink_' + k, poly, 2.4, M('ink'), off_mm=0.6, proj=lib.chain(fs, csurf, tsurf))
    # pockets: pointed flaps with a button, the pocket bag drawn with seams
    pockets = {
        'UL': ((113, 163, 443, 465, 475, 515), (136, 466)),
        'UR': ((200, 248, 443, 465, 475, 515), (224, 466)),
        'LL': ((110, 158, 568, 591, 600, 645), (132, 591)),
        'LR': ((202, 250, 568, 591, 600, 645), (228, 591)),
    }
    seam = lib.toon('seam', (22, 17, 8), (22, 17, 8), flat=True)
    for k, ((x0, x1, y0, y1, yt, yb), (bx, by)) in pockets.items():
        xm = (x0 + x1) / 2
        poly = [(x0, y0), (x1, y0), (x1, y1), (xm, yt), (x0, y1)]
        f = lib.inflate_on(tsurf, 'pflap_' + k, poly, height_mm=3.5, round_px=2.5, base_mm=1.2, step=1.6)
        lib.set_mat(f, M('tunic', rim=0.3, ao=0.5, ao_dist=0.03, hi_pos=0.86))
        OBJ[f.name] = f
        fs = lib.Surface([f])
        lib.ink_loop(fs, 'pflap_ink_' + k, poly, 2.0, M('ink'), off_mm=0.6, proj=lib.chain(fs, tsurf))
        for i, pts in enumerate(([(x0 + 2, y1), (x0 + 2, yb), (x1 - 2, yb), (x1 - 2, y1)],
                                 [(xm, yt + 2), (xm, yb - 3)])):
            s = lib.stroke_on(tsurf, 'pseam_%s_%d' % (k, i), pts, 2.4 if i == 0 else 1.2, off_mm=0.8,
                              taper=(0.02, 0.02) if i == 0 else (0.3, 0.3), thick_mm=0.5)
            lib.set_mat(s, seam)
            OBJ[s.name] = s
        button(lib.Surface([f]), 'pbtn_' + k, bx, by, 4.2, proj=lib.chain(lib.Surface([f]), tsurf))
    # placket seam and the front buttons
    s = lib.stroke_on(tsurf, 'placket', [(178.5, 392), (178.5, 672)], 1.4, off_mm=0.8, taper=(0.0, 0.0),
                      thick_mm=0.5)
    lib.set_mat(s, seam)
    for i, by in enumerate((418, 457, 500, 542, 583)):
        button(tsurf, 'btn_%d' % i, 185, by, 5.2)
    # hem line
    s = lib.stroke_on(tsurf, 'hem', [(103, 664), (178, 667), (253, 664)], 1.2, off_mm=0.8, taper=(0.1, 0.1),
                      thick_mm=0.5)
    lib.set_mat(s, seam)


def button(surf, name, px, py, r, proj=None):
    poly = [(px + r * math.cos(t), py + r * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 24, endpoint=False)]
    b = lib.inflate_on(surf, name, poly, height_mm=r * 0.9, round_px=r * 0.9, base_mm=1.0, step=1.0, proj=proj)
    lib.set_mat(b, M('button', rim=0.2, ao=0.0, hi_pos=0.8))
    lib.add_outline(b, 1.4, color=(60, 40, 12))
    OBJ[name] = b
    return b


# arms: shoulder, elbow, wrist (px) per side; sleeves are tapered tubes ending in a turned-back cuff
ARMS = {
    'R': dict(sh=(103, 412), el=(80, 528), wr=(53, 628)),    # his right = viewer's left
    'L': dict(sh=(253, 412), el=(276, 528), wr=(303, 628)),
}


def build_arms():
    tun = lib.toon('sleeve', (70, 57, 27), (52, 42, 20), dark=(30, 24, 11), hi=(92, 77, 40), rim=0.4, ao=0.5,
                   ao_dist=0.04, hi_pos=0.86)
    for k, a in ARMS.items():
        sh, el, wr = (P(*a[n], 0.0) for n in ('sh', 'el', 'wr'))
        up = capsule_mesh('sleeve_up_' + k, sh, el, 22 * S, 21 * S, seg=32, rings=8)
        lo = capsule_mesh('sleeve_lo_' + k, el, el + (wr - el) * 0.08, 21 * S, 22 * S, seg=32, rings=8)
        slv = lib.join([up, lo], 'sleeve_' + k)
        lib.remesh_smooth(slv, voxel=0.003, smooth_iter=6)
        lib.set_mat(slv, tun)
        lib.add_outline(slv, 6.0)
        OBJ[slv.name] = slv
        # cuff: a wide flared band from just below the elbow to the wrist
        c0 = el + (wr - el) * 0.10
        cuff = capsule_mesh('cuff_' + k, c0, wr, 25 * S, 30 * S, seg=40, rings=6, cap=False)
        sol = cuff.modifiers.new('thick', 'SOLIDIFY')
        sol.thickness = 0.006
        lib.apply_mods(cuff)
        lib.set_smooth(cuff)
        lib.set_mat(cuff, tun)
        lib.add_outline(cuff, 6.0)
        OBJ[cuff.name] = cuff
        build_hand(k, wr, (wr - el).normalized())


FIST = {  # the drawing's fists: centre and ink creases (px); his left hand mirrors his right
    'R': dict(c=(66, 690), creases=[[(61, 675), (69, 684), (73, 694)], [(72, 685), (80, 679)],
                                    [(88, 713), (96, 707), (101, 699)]]),
}


def mirror_px(pts):
    return [(2 * 178 - x, y) for x, y in pts]


def wrist_stub(wrist, centre, r_px):
    """A wrist that runs from the hand up into the cuff, so the hand stays attached at any arm angle
    (the drawing shows the wrist going into the sleeve)."""
    d = (centre - wrist).normalized()
    a = wrist + (centre - wrist) * 0.45
    b = wrist - d * (18 * S)
    return dict(type='CAPSULE', co=(a + b) / 2, radius=r_px * S / 0.575, size=((a - b).length / 2, 0, 0),
                rot=Vector((1, 0, 0)).rotation_difference(d))


def build_hand(k, wrist, down):
    """The drawing's mitten fist (a chunky block with the thumb over the front and the fingers rolled under on
    the inner side) plus an open hand for waving, hidden until a shot swaps it in."""
    gl = M('glove', rim=0.35, ao=0.6, ao_dist=0.03, hi_pos=0.82)
    inward = 1 if k == 'R' else -1                # toward the body's centre line
    cpx = FIST['R']['c'] if k == 'R' else (2 * 178 - FIST['R']['c'][0], FIST['R']['c'][1])
    c = P(cpx[0], cpx[1], 0.0)

    def q(dx, dy, dpy):
        return c + Vector((inward * dx * S, dy * S, -dpy * S))

    el = [lib.ell(q(-4, 0, -2), 40 * S, 32 * S, 40 * S)]
    for dx, dy, dpy in ((20, -10, 6), (24, -8, 20), (22, -6, 34), (14, -4, 44)):
        el.append(lib.ell(q(dx, dy, dpy), 17 * S, 18 * S, 13 * S))
    th_a, th_b = q(-22, -26, -14), q(14, -28, 0)
    mid = (th_a + th_b) / 2
    ax = (th_b - th_a)
    rot = Vector((1, 0, 0)).rotation_difference(ax.normalized())
    el.append(dict(type='CAPSULE', co=mid, radius=13 * S / 0.575, size=(ax.length / 2, 0, 0), rot=rot))
    el.append(wrist_stub(wrist, c, 19))
    fist = lib.metaball_mesh('fist_' + k, el, resolution=0.004)
    lib.remesh_smooth(fist, voxel=0.003, smooth_iter=6)
    lib.set_mat(fist, gl)
    lib.add_outline(fist, 7.0)
    OBJ[fist.name] = fist
    fsurf = lib.Surface([fist])
    creases = FIST['R']['creases'] if k == 'R' else [mirror_px(p) for p in FIST['R']['creases']]
    for i, pts in enumerate(creases):
        s = lib.stroke_on(fsurf, 'fistcrease_%s_%d' % (k, i), pts, 3.0, off_mm=0.8, taper=(0.25, 0.35),
                          thick_mm=0.6)
        lib.set_mat(s, M('ink'))
        s.parent = fist
        OBJ[s.name] = s
    # open hand: a flat palm facing the camera, four fat fingers with gaps between them, the thumb out to the side
    side = Vector((inward, 0, 0))
    pc = wrist + down * (34 * S)
    el = [lib.ell(pc, 31 * S, 12 * S, 30 * S)]
    for i, a in enumerate((-0.30, -0.10, 0.10, 0.30)):
        d = (down * math.cos(a) + side * math.sin(a)).normalized()
        base = pc + down * (18 * S) + side * ((i - 1.5) * 18 * S)
        L = (40, 46, 44, 36)[i] * S
        tip = base + d * L
        rot = Vector((1, 0, 0)).rotation_difference(d)
        el.append(dict(type='CAPSULE', co=(base + tip) / 2, radius=8.6 * S / 0.575, size=(L / 2, 0, 0),
                       rot=rot, stiffness=1.6))
    td = (-side * 0.85 + down * 0.35 + Vector((0, -0.25, 0))).normalized()
    tb = pc - side * (22 * S) - down * (8 * S)
    el.append(dict(type='CAPSULE', co=tb + td * (16 * S), radius=9 * S / 0.575, size=(15 * S, 0, 0),
                   rot=Vector((1, 0, 0)).rotation_difference(td), stiffness=1.6))
    el.append(wrist_stub(wrist, pc, 17))
    op = lib.metaball_mesh('open_' + k, el, resolution=0.004)
    lib.remesh_smooth(op, voxel=0.003, smooth_iter=6)
    lib.set_mat(op, gl)
    lib.add_outline(op, 6.0)
    op.hide_render = True
    lib.OUTLINES[op.name].hide_render = True
    OBJ[op.name] = op


LEGS = {'R': ((152, 674), (134, 924)), 'L': ((205, 674), (222, 924))}


def build_legs():
    lm = M('legs', rim=0.25, ao=0.3, ao_dist=0.03, hi_pos=0.88)
    sm = M('shoe', rim=0.3, ao=0.5, ao_dist=0.03, hi_pos=0.8)
    for k, (top, bot) in LEGS.items():
        a, b = P(*top, 0.0), P(*bot, 0.0)
        leg = capsule_mesh('leg_' + k, a, b, 13.5 * S, 12.5 * S, seg=24, rings=6)
        lib.set_mat(leg, lm)
        lib.add_outline(leg, 3.0)
        OBJ[leg.name] = leg
        side = -1 if k == 'R' else 1
        ang = math.radians(32 * side)
        fwd = Vector((math.sin(ang), -math.cos(ang), 0))
        heel = Vector((b.x, b.y + 0.03, Z(948)))
        rq = Euler((0, 0, ang)).to_quaternion()
        shoe = lib.metaball_mesh('shoe_' + k, [
            lib.ell(heel + fwd * 0.040, 26 * S, 36 * S, 24 * S, rot=rq),
            lib.ell(heel + fwd * 0.115 + Vector((0, 0, -0.010)), 27 * S, 34 * S, 17 * S, rot=rq),
        ], resolution=0.004)
        # flatten the sole on the ground
        me = shoe.data
        for v in me.vertices:
            if v.co.z < 0.004:
                v.co.z = 0.004
        lib.remesh_smooth(shoe, voxel=0.003, smooth_iter=4)
        lib.set_mat(shoe, sm)
        lib.add_outline(shoe, 5.0)
        OBJ[shoe.name] = shoe


def build_ground():
    """Soft contact shadows under the shoes (the drawing has them; there is no floor otherwise)."""
    mat = bpy.data.materials.new('contact')
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    em = nt.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = lib.srgb((96, 80, 70))
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    tc = nt.nodes.new('ShaderNodeTexCoord')
    gr = nt.nodes.new('ShaderNodeTexGradient')
    gr.gradient_type = 'SPHERICAL'
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1.0, 1.0, 1.0)
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = (1, 1, 1, 1)
    ramp.color_ramp.elements[1].position = 0.7
    ramp.color_ramp.elements[1].color = (0.35, 0.35, 0.35, 1)
    mix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    nt.links.new(mp.outputs['Vector'], gr.inputs['Vector'])
    nt.links.new(gr.outputs['Fac'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], mix.inputs['Fac'])
    nt.links.new(tr.outputs[0], mix.inputs[1])
    nt.links.new(em.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs['Surface'])
    for k, cx in (('R', 105), ('L', 250)):
        verts = [(-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0)]
        ob = lib.mesh_obj('contact_' + k, verts, [(0, 1, 2, 3)], smooth=False)
        ob.location = (X(cx), 0.0, 0.0015)
        ob.scale = (0.13, 0.09, 1)
        lib.set_mat(ob, mat)


# ------------------------------------------------------------------ scene / camera / render
def scene_setup():
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = 24
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 16
    sc.cycles.diffuse_bounces = 0
    sc.cycles.glossy_bounces = 0
    sc.cycles.transmission_bounces = 0
    sc.cycles.transparent_max_bounces = 24
    sc.view_settings.view_transform = 'Standard'
    sc.view_settings.look = 'None'
    sc.view_settings.exposure = 0
    sc.view_settings.gamma = 1
    w = bpy.data.worlds.get('World') or bpy.data.worlds.new('World')
    sc.world = w
    w.use_nodes = True
    bgn = w.node_tree.nodes.get('Background')
    bgn.inputs['Color'].default_value = lib.srgb(BG)
    bgn.inputs['Strength'].default_value = 1.0


def front_camera(name='CAM_FRONT'):
    cam = bpy.data.cameras.new(name)
    cam.type = 'ORTHO'
    cam.ortho_scale = 1024 * S
    ob = bpy.data.objects.new(name, cam)
    ob.location = (X(175), -5.0, Z(512))
    ob.rotation_euler = (math.radians(90), 0, 0)
    lib.link(ob, 'RIG')
    return ob


def render_front(path, w=700, h=2048, crop=None):
    sc = bpy.context.scene
    sc.camera = bpy.data.objects['CAM_FRONT']
    sc.render.resolution_x = w
    sc.render.resolution_y = h
    sc.render.resolution_percentage = 100
    if crop:
        sc.render.use_border = True
        sc.render.use_crop_to_border = True
        sc.render.border_min_x, sc.render.border_min_y, sc.render.border_max_x, sc.render.border_max_y = crop
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)


def main():
    lib.clear_scene()
    scene_setup()
    front_camera()
    build_head()
    face_features()
    build_hair()
    build_body()
    build_arms()
    build_legs()
    build_ground()
    blend = arg('--blend')
    if blend:
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(blend))
    fr = arg('--front')
    if fr:
        crop = None
        if arg('--headcrop'):
            crop = (0.0, 1 - 380 / 1024, 1.0, 1 - 20 / 1024)
        render_front(os.path.abspath(fr), crop=crop)


main()
