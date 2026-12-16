"""Rig the built character (build.py's .blend): armature, mesh weights, bone parenting, face bones.

blender -b char.blend -P tools/hitler3d/rig.py -- rigged.blend

Sides: 'R' is his right (the viewer's left), 'L' his left.
Bones: root, hips, chest, neck, head, must (moustache), brow.R/L, upperarm/forearm/hand .R/.L, fingers f0a..f3c
(index..pinky, 3 segments each) and thumb t0..t2 .R/.L, thigh/shin/foot .R/.L.
The tunic, belt and every line and patch painted on them deform with the same hips/chest weights, so they
stay glued together when he bends; the head and everything on it is rigid to the head bone.
"""
import json
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hlib  # noqa: E402
from hlib import P, X, Z, lib  # noqa: E402
import hand  # noqa: E402  (saddam3d/hand.py, on the path through hlib)

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else 'rigged.blend'
PARTS = json.load(open(argv[argv.index('--parts') + 1])) if '--parts' in argv else None
O = bpy.data.objects
S = lib.S
hand.S = S
hand.U = S * 1.3              # build.HAND_SCALE

# name: (head (px, px, depth m), tail, parent)
BONES = {
    'root': ((522, 1496, 0.03), (522, 1420, 0.03), None),
    'hips': ((524, 1050, 0.02), (524, 900, 0.02), 'root'),
    'chest': ((524, 900, 0.02), (524, 640, 0.02), 'hips'),
    'neck': ((522, 640, 0.0), (522, 585, 0.0), 'chest'),
    'head': ((522, 585, 0.0), (500, 300, 0.0), 'neck'),
    'must': ((604, 330, -0.30), (604, 372, -0.33), 'head'),
    'brow.R': ((430, 182, -0.26), (430, 150, -0.27), 'head'),
    'brow.L': ((605, 186, -0.30), (605, 154, -0.31), 'head'),
    'upperarm.R': ((426, 668, 0.0), (318, 858, 0.0), 'chest'),
    'forearm.R': ((318, 858, 0.0), (500, 918, 0.262), 'upperarm.R'),
    'upperarm.L': ((646, 682, 0.07), (734, 858, 0.05), 'chest'),
    'forearm.L': ((734, 858, 0.05), (588, 916, 0.262), 'upperarm.L'),
    'thigh.R': ((470, 1050, 0.0), (415, 1232, 0.0), 'hips'),
    'shin.R': ((415, 1232, 0.0), (410, 1430, 0.0), 'thigh.R'),
    'foot.R': ((410, 1430, 0.0), (330, 1486, -0.02), 'shin.R'),
    'thigh.L': ((580, 1050, 0.0), (569, 1232, 0.0), 'hips'),
    'shin.L': ((569, 1232, 0.0), (569, 1430, 0.0), 'thigh.L'),
    'foot.L': ((569, 1430, 0.0), (650, 1486, -0.02), 'shin.L'),
}
ARM_JOINTS = {'R': ((426, 668, 0.0), (318, 858, 0.0), (500, 918, 0.262)),
              'L': ((646, 682, 0.07), (734, 858, 0.05), (588, 916, 0.262))}


def hand_bones():
    """hand.<s> from the wrist along the hand, then fingers and thumb from the joints stored on the hand mesh."""
    out = {}
    for s in ('R', 'L'):
        ob = O['hand_' + s]
        J = json.loads(ob['joints'])
        fr = json.loads(ob['frame'])
        o, D, N = Vector(fr['o']), Vector(fr['D']), Vector(fr['N'])
        out['hand.' + s] = (o, o + D * 44 * hand.U, 'forearm.' + s, N)
        for k, v in J.items():
            if k[0] == 'f':
                par = 'hand.' + s if k[2] == 'a' else k[:2] + 'ab'['bc'.index(k[2])] + '.' + s
            else:
                par = 'hand.' + s if k == 't0' else 't%d.%s' % (int(k[1]) - 1, s)
            out[k + '.' + s] = (Vector(v[0]), Vector(v[1]), par, N)
    return out


def build_armature():
    extra = hand_bones()
    arm_d = bpy.data.armatures.new('RIG')
    arm = bpy.data.objects.new('RIG', arm_d)
    lib.link(arm, 'RIG')
    bpy.context.view_layer.objects.active = arm
    arm.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    eb = arm_d.edit_bones
    for name, (h, t, par) in BONES.items():
        b = eb.new(name)
        b.head = P(*h)
        b.tail = P(*t)
        b.align_roll(Vector((0, -1, 0)))          # local Z toward the camera for every body bone
        if par:
            b.parent = eb[par]
            b.use_connect = (b.head - eb[par].tail).length < 1e-4
    for name, (h, t, par, nrm) in extra.items():
        b = eb.new(name)
        b.head, b.tail = h, t
        b.align_roll(nrm)
        b.parent = eb[par]
        b.use_connect = (b.head - eb[par].tail).length < 1e-5
    bpy.ops.object.mode_set(mode='OBJECT')
    for pb in arm.pose.bones:
        pb.rotation_mode = 'QUATERNION'
    return arm


def parent_to_bone(ob, arm, bone):
    mw = ob.matrix_world.copy()
    ob.parent = arm
    ob.parent_type = 'BONE'
    ob.parent_bone = bone
    bpy.context.view_layer.update()
    ob.matrix_world = mw


def add_deform(ob, arm, groups):
    """groups: {bone: weights}. Vertex groups and an armature modifier on the object and its outline."""
    for bone, w in groups.items():
        vg = ob.vertex_groups.get(bone) or ob.vertex_groups.new(name=bone)
        for i, wi in enumerate(w):
            if wi > 1e-4:
                vg.add([i], float(wi), 'REPLACE')
    for o in (ob, O.get(ob.name + '_ol')):
        if o is None:
            continue
        m = o.modifiers.new('rig', 'ARMATURE')
        m.object = arm
        m.use_vertex_groups = True
        o.modifiers.move(len(o.modifiers) - 1, 0)


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def verts_world(ob):
    n = len(ob.data.vertices)
    co = np.empty(n * 3)
    ob.data.vertices.foreach_get('co', co)
    co = co.reshape(-1, 3)
    mw = np.array(ob.matrix_world)
    return co @ mw[:3, :3].T + mw[:3, 3]


def chain_weights(co, pts):
    """One weight array per segment of a polyline of joints, blended across the inner joints."""
    pts = [np.array(p) for p in pts]
    nseg = len(pts) - 1
    best = None
    tglob = np.zeros(len(co))
    for i in range(nseg):
        a, b = pts[i], pts[i + 1]
        ab = b - a
        t = np.clip(((co - a) @ ab) / (ab @ ab), 0, 1)
        d = np.linalg.norm(co - (a + np.outer(t, ab)), axis=1)
        if best is None:
            best, tglob = d.copy(), t + i
        else:
            m = d < best
            best[m] = d[m]
            tglob[m] = t[m] + i
    ws = []
    for i in range(nseg):
        w = (tglob >= i) & (tglob <= i + 1)
        w = w.astype(float)
        if i > 0:
            w = np.where(tglob < i + 0.08, smoothstep(i - 0.08, i + 0.08, tglob), w)
        if i < nseg - 1:
            w = np.where(tglob > i + 0.92, 1 - smoothstep(i + 0.92, i + 1.08, tglob), w)
        ws.append(w)
    tot = np.sum(ws, axis=0) + 1e-9
    return [w / tot for w in ws]


def spine_weights(co):
    """Tunic: the skirt below the belt rides the hips, the chest above it; the blend runs across the belt."""
    py = lib.GROUND - co[:, 2] / S
    wh = smoothstep(850, 910, py)
    return {'hips': wh, 'chest': 1 - wh}


def brow_deform(ob, arm):
    """The drawing's brows are one ink stroke with the eye outline. On those two pieces the part well above the
    eye white (the brow) rides brow.<s>, the lid line stays on the head."""
    co = verts_world(ob)
    px = co[:, 0] / S + lib.CX
    py = lib.GROUND - co[:, 2] / S
    if not (py.min() < 175 and py.max() > 240):
        return False
    side = 'R' if px.mean() < 522 else 'L'
    whites = [np.array(w, float) for w in PARTS['eye_white']]
    wt = min(whites, key=lambda a: abs(a[:, 0].mean() - px.mean()))
    xs = np.unique(np.round(wt[:, 0]))
    tops = np.array([wt[np.abs(wt[:, 0] - x) < 3, 1].min() for x in xs])
    top = np.interp(px, xs, tops)
    w = smoothstep(top - 10, top - 24, py)
    add_deform(ob, arm, {'head': 1 - w, 'brow.' + side: w})
    print('brow piece', ob.name, side, int((w > 0.5).sum()), 'of', len(w))
    return True


def main():
    arm = build_armature()
    # tunic and everything lying on it; lines and patches lying on a sleeve go with the sleeve
    from mathutils.bvhtree import BVHTree
    dg = bpy.context.evaluated_depsgraph_get()
    trees = {k: BVHTree.FromObject(O[k], dg) for k in ('torso', 'sleeve_R', 'sleeve_L')}
    on_sleeve = {}
    for ob in list(O):
        n = ob.name
        if ob.type != 'MESH' or n.endswith('_ol'):
            continue
        if n.startswith(('bink_', 'paint_')):
            c = Vector(verts_world(ob).mean(axis=0))
            dist = {k: (t.find_nearest(c)[3] or 9.0) for k, t in trees.items()}
            k = min(dist, key=dist.get)
            if k != 'torso':
                on_sleeve[n] = k[-1]
                continue
        if n in ('torso', 'belt_band') or n.startswith(('bink_', 'paint_')):
            add_deform(ob, arm, spine_weights(verts_world(ob)))
    print('on the sleeves:', on_sleeve)
    parent_to_bone(O['neck'], arm, 'neck')
    # head and everything on it (brow lines and the moustache have their own bones)
    head_parts = ('head', 'hairshell', 'ear', 'ear_far')
    for ob in list(O):
        n = ob.name
        if ob.type != 'MESH' or n.endswith('_ol') or ob.parent is not None:
            continue
        if n in head_parts or n.startswith(('hair_', 'hairhi_', 'shade_', 'eyew_', 'ink_', 'earink_')):
            if n.startswith('ink_') and brow_deform(ob, arm):
                continue
            parent_to_bone(ob, arm, 'head')
    parent_to_bone(O['moustache'], arm, 'must')
    # arms: sleeve rides the upper arm, the stick arm bends at the elbow, the hand has finger bones
    for s in ('R', 'L'):
        # sleeve: its shoulder end stays sewn to the tunic, the rest swings with the upper arm
        slv = O['sleeve_' + s]
        sh, el = P(*ARM_JOINTS[s][0]), P(*ARM_JOINTS[s][1])
        ax = np.array(el - sh)
        for ob in [slv] + [O[n] for n, sd in on_sleeve.items() if sd == s]:
            t = ((verts_world(ob) - np.array(sh)) @ ax) / (ax @ ax) / 0.6     # 0 at the shoulder, 1 at the cuff
            wu = smoothstep(0.05, 0.65, t)
            add_deform(ob, arm, {'upperarm.' + s: wu, 'chest': 1 - wu})
        a = O['arm_' + s]
        ws = chain_weights(verts_world(a), [P(*p) for p in ARM_JOINTS[s]])
        add_deform(a, arm, {'upperarm.' + s: ws[0], 'forearm.' + s: ws[1]})
        h = O['hand_' + s]
        add_deform(h, arm, hand.skin_weights(verts_world(h), h, 'hand.' + s))
    # legs: breeches on the thighs, stick legs and boots on the shins
    for ob in list(O):
        n = ob.name
        if ob.type != 'MESH' or n.endswith('_ol') or ob.parent is not None or ob.modifiers.get('rig'):
            continue
        co = verts_world(ob)
        side = 'R' if co[:, 0].mean() / S + lib.CX < 527 else 'L'
        if n.startswith('breech_'):
            parent_to_bone(ob, arm, 'thigh.' + side)
        elif n.startswith(('leg_', 'boot_', 'bootp_')):
            parent_to_bone(ob, arm, 'shin.' + side)
        else:
            parent_to_bone(ob, arm, 'root')
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(OUT))
    print('RIGGED', len(arm.data.bones), 'bones')


main()
