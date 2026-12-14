"""Articulated cartoon hands: one skinned mesh per hand with real finger joints, so a fist, an open wave, a point
or relaxed fingers are all poses of the same hand.

Hand frame (at rest, arm hanging): D runs down the hand from the wrist, N is the palm normal (the palm faces the
thigh, toward the body), F points to the thumb side (toward the camera). Sizes are in the drawing's px times HS:
the drawing's hands are big cartoon hands (the fist is about a third of the head's height).

build_hand(side, wrist, tip) makes the mesh `hand_<side>` and stores its joints in ob['joints'] (world space):
    {bone: [head, tail]} for f0a f0b f0c (index: proximal, middle, distal) .. f3c (pinky) and t0 t1 t2 (thumb),
rig.py turns them into bones under hand.<side> and skins the mesh with skin_weights().
"""
import json
import math

import numpy as np
from mathutils import Vector

import lib
from lib import S

HS = 1.32                     # hand scale over the drawing's px
U = S * HS                     # metres per hand unit

# fingers: F offset of the knuckle, radius, segment lengths (proximal, middle, distal), rest curls (deg), spread
FINGERS = [
    dict(f=24.0, r=8.0, lens=(21, 14, 12), curl=(12, 16, 10), spread=6),     # index
    dict(f=8.0, r=8.4, lens=(23, 15, 12.5), curl=(14, 18, 10), spread=1),    # middle
    dict(f=-8.0, r=8.0, lens=(21, 14, 11.5), curl=(16, 20, 12), spread=-4),  # ring
    dict(f=-23.0, r=7.2, lens=(17, 11.5, 10), curl=(18, 22, 12), spread=-10),  # pinky
]
KNUCKLE_D = 46.0               # knuckle line, from the wrist
PALM = dict(d0=0.0, d1=44.0, f0=-30.0, f1=31.0)     # palm rectangle for the hand bone's weights
THUMB = dict(base=(8.0, 20.0, 3.0), dirs=((0.55, 0.62, 0.55), (0.80, 0.42, 0.42), (0.92, 0.20, 0.34)),
             lens=(19.0, 15.0, 13.0), r=(10.5, 9.4, 8.6))


class Frame:
    def __init__(self, wrist, tip, inward):
        self.o = Vector(wrist)
        self.D = (Vector(tip) - self.o).normalized()
        n = Vector((inward, 0.0, 0.0))
        self.N = (n - self.D * n.dot(self.D)).normalized()
        f = self.D.cross(self.N)
        self.F = -f if f.y > 0 else f           # toward the camera (-Y)

    def p(self, d, f, n):
        return self.o + (self.D * d + self.F * f + self.N * n) * U

    def v(self, d, f, n):
        return (self.D * d + self.F * f + self.N * n).normalized()


def _dir(theta_deg, spread_deg):
    t, s = math.radians(theta_deg), math.radians(spread_deg)
    return (math.cos(t) * math.cos(s), math.cos(t) * math.sin(s), math.sin(t))   # (d, f, n)


def joints(fr):
    """Rest joints in hand units -> {bone: (head, tail, radius_head, radius_tail)} in world space."""
    J = {}
    for i, fg in enumerate(FINGERS):
        cur = Vector((KNUCKLE_D - 2.0 * abs(fg['f']) / 24.0, fg['f'], 1.5))   # knuckle arc: outer ones a bit higher
        th = 0.0
        for j, (ln, cu) in enumerate(zip(fg['lens'], fg['curl'])):
            th += cu
            d = Vector(_dir(th, fg['spread']))
            nxt = cur + d * ln
            r0 = fg['r'] * (1.0, 0.95, 0.9)[j]
            r1 = fg['r'] * (0.95, 0.9, 0.82)[j]
            J['f%d%s' % (i, 'abc'[j])] = (fr.p(*cur), fr.p(*nxt), r0, r1)
            cur = nxt
    cur = Vector(THUMB['base'])
    for j, (dv, ln) in enumerate(zip(THUMB['dirs'], THUMB['lens'])):
        d = Vector(dv).normalized()
        nxt = cur + d * ln
        r0 = THUMB['r'][j]
        r1 = THUMB['r'][j] * 0.94 if j < 2 else THUMB['r'][j] * 0.85
        J['t%d' % j] = (fr.p(*cur), fr.p(*nxt), r0, r1)
        cur = nxt
    return J


def _capsule(a, b, ra, rb, stiff=2.0):
    """Metaball capsule between a and b; the radius is the mean (metaball capsules are uniform)."""
    ax = b - a
    r = 0.5 * (ra + rb)
    return dict(type='CAPSULE', co=(a + b) / 2, radius=r / 0.575, size=(ax.length / 2, 0, 0),
                rot=Vector((1, 0, 0)).rotation_difference(ax.normalized()), stiffness=stiff)


def _shell(name, elems, res=0.0025):
    return lib.metaball_mesh(name, elems, resolution=res)


def build_hand(side, wrist, tip, mat, inward):
    fr = Frame(wrist, tip, inward)
    J = joints(fr)
    parts = []
    # palm: a soft block, fuller on the palm side, the thumb's fleshy root, the wrist going up into the cuff
    pal = [
        # lib.ell half extents are along the quat's local x/y/z = F/N/D
        lib.ell(fr.p(25, 0.5, 0.5), 31 * U, 12 * U, 23 * U, rot=_quat(fr)),
        lib.ell(fr.p(32, 0, 2.5), 29 * U, 11.5 * U, 15 * U, rot=_quat(fr)),
        lib.ell(fr.p(15, 17, 6), 12 * U, 9 * U, 13 * U, rot=_quat(fr)),        # thenar pad
        lib.ell(fr.p(26, -20, 4.5), 9 * U, 8 * U, 15 * U, rot=_quat(fr)),      # pinky-side pad
    ]
    a, b = fr.p(-9, 0, 0), fr.p(8, 0, 0)
    pal.append(_capsule(a, b, 15.5 * U, 15.5 * U))
    parts.append(_shell('hand_palm_' + side, pal))
    # each finger its own shell (no webbing between them); knuckle balls on the back
    for i in range(4):
        el = []
        for s in 'abc':
            h, t, r0, r1 = J['f%d%s' % (i, s)]
            el.append(_capsule(h, t, r0 * U, r1 * U, stiff=2.4))
        h = J['f%da' % i][0]
        el.append(lib.ell(h - fr.N * (2.5 * U), FINGERS[i]['r'] * 1.05 * U, FINGERS[i]['r'] * 1.05 * U,
                          FINGERS[i]['r'] * 0.95 * U))
        parts.append(_shell('hand_f%d_%s' % (i, side), el))
    el = []
    for j in range(3):
        h, t, r0, r1 = J['t%d' % j]
        el.append(_capsule(h, t, r0 * U, r1 * U, stiff=2.4))
    parts.append(_shell('hand_th_' + side, el))
    ob = lib.join(parts, 'hand_' + side)
    lib.remesh_smooth(ob, voxel=0.0016, smooth_iter=3, smooth_factor=0.5)
    lib.set_mat(ob, mat)
    lib.add_outline(ob, 4.5)
    ob['joints'] = json.dumps({k: [list(v[0]), list(v[1]), v[2] * U, v[3] * U] for k, v in J.items()})
    ob['frame'] = json.dumps(dict(o=list(fr.o), D=list(fr.D), F=list(fr.F), N=list(fr.N)))
    return ob


def _quat(fr):
    from mathutils import Matrix
    x, y, z = fr.F, fr.N, fr.D
    if x.cross(y).dot(z) < 0:
        x = -x
    return Matrix((x, y, z)).transposed().to_quaternion()


# ------------------------------------------------------------------ skinning (used by rig.py)
def _seg_dist(co, a, b):
    ab = b - a
    t = np.clip(((co - a) @ ab) / max(ab @ ab, 1e-12), 0, 1)
    return np.linalg.norm(co - (a + np.outer(t, ab)), axis=1)


def skin_weights(co, ob, hand_bone):
    """{bone: weights} for the hand mesh: the palm rides the hand bone, each finger segment its bone, blended
    smoothly at the joints (inverse distance, high power)."""
    J = {k: (np.array(v[0]), np.array(v[1]), 0.5 * (v[2] + v[3])) for k, v in json.loads(ob['joints']).items()}
    fr = json.loads(ob['frame'])
    o, D, F, N = (np.array(fr[k]) for k in ('o', 'D', 'F', 'N'))
    rel = (co - o) / U
    d, f, n = rel @ D, rel @ F, rel @ N
    # distance to the palm rectangle (in the D-F plane), with its thickness ignored
    dd = np.maximum(np.maximum(PALM['d0'] - d, d - PALM['d1']), 0)
    df = np.maximum(np.maximum(PALM['f0'] - f, f - PALM['f1']), 0)
    dist = {hand_bone: np.hypot(dd, df) * U + 1e-4}
    for k, (a, b, r) in J.items():
        # half the radius off: the knuckles bend with the finger, the palm stays with the hand
        dist[k] = np.maximum(_seg_dist(co, a, b) - 0.5 * r, 0) + 1e-4
    keys = list(dist)
    D2 = np.stack([dist[k] for k in keys])
    best = D2.min(axis=0)
    w = np.exp(-((D2 - best) / (1.6 * U)) ** 2)
    w[D2 > best + 6 * U] = 0
    w /= w.sum(axis=0)
    side = hand_bone.split('.')[-1]
    return {(k if k == hand_bone else k + '.' + side): w[i] for i, k in enumerate(keys)}
