"""Rig the built character: armature, mesh weights, bone parenting, face controls.

blender -b out/saddam/s1.blend -P tools/saddam3d/rig.py -- out/saddam/rigged.blend

Sides: 'R' is his right (the viewer's left, x < 178 px), 'L' his left.
Bones: root, hips, chest, neck, head, jaw, must, hair, brow.R/L, eye.R/L, shoulder/upperarm/forearm/hand .R/.L
Face controls on the armature object (custom props, animatable): jaw_open, mouth_open, blink_R/L.
"""
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib  # noqa: E402
from lib import P, S, X, Z  # noqa: E402

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else 'rigged.blend'
O = bpy.data.objects


def side_of(ob):
    xs = [v.co.x for v in ob.data.vertices]
    return 'R' if (min(xs) + max(xs)) / 2 < X(178) else 'L'


# ------------------------------------------------------------------ armature
BONES = {  # name: (head px+depth, tail px+depth, parent)
    'root': ((178, 973, 0.0), (178, 900, 0.0), None),
    'hips': ((178, 672, 0.0), (178, 600, 0.0), 'root'),
    'chest': ((178, 600, 0.0), (178, 410, 0.0), 'hips'),
    'neck': ((178, 410, 0.0), (178, 352, 0.0), 'chest'),
    'head': ((178, 352, 0.0), (178, 150, 0.0), 'neck'),
    'jaw': ((178, 262, 0.0), (178, 300, -0.17), 'head'),
    'must': ((183, 262, -0.17), (183, 290, -0.20), 'head'),
    'hair': ((178, 160, 0.0), (178, 60, 0.0), 'head'),
    'brow.R': ((140, 184, -0.15), (140, 168, -0.17), 'head'),
    'brow.L': ((222, 182, -0.15), (222, 166, -0.17), 'head'),
    'eye.R': ((145, 209, -0.10), (145, 209, -0.20), 'head'),
    'eye.L': ((220, 208, -0.10), (220, 208, -0.20), 'head'),
    'pupil.R': ((162, 204, -0.12), (162, 204, -0.20), 'eye.R'),
    'pupil.L': ((233, 203, -0.12), (233, 203, -0.20), 'eye.L'),
}
for s, sx in (('R', 1), ('L', -1)):
    def m(px):
        return px if s == 'R' else 2 * 178 - px
    BONES['shoulder.' + s] = ((m(160), 405, 0.0), (m(103), 412, 0.0), 'chest')
    BONES['upperarm.' + s] = ((m(103), 412, 0.0), (m(80), 528, 0.0), 'shoulder.' + s)
    BONES['forearm.' + s] = ((m(80), 528, 0.0), (m(53), 628, 0.0), 'upperarm.' + s)
    BONES['hand.' + s] = ((m(53), 628, 0.0), (m(62), 700, 0.0), 'forearm.' + s)


def build_armature():
    arm_d = bpy.data.armatures.new('RIG')
    arm = bpy.data.objects.new('RIG', arm_d)
    lib.link(arm, 'RIG')
    bpy.context.view_layer.objects.active = arm
    arm.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    eb = arm_d.edit_bones
    for name, (h, t, par) in BONES.items():
        b = eb.new(name)
        b.head = P(h[0], h[1], h[2])
        b.tail = P(t[0], t[1], t[2])
        b.roll = 0.0
        if par:
            b.parent = eb[par]
            if (b.head - eb[par].tail).length < 1e-4:
                b.use_connect = True
    bpy.ops.object.mode_set(mode='OBJECT')
    for pb in arm.pose.bones:
        pb.rotation_mode = 'QUATERNION'
    # face controls as custom properties
    for k in ('jaw_open', 'mouth_open', 'blink_R', 'blink_L'):
        arm[k] = 0.0
    return arm


def parent_to_bone(ob, arm, bone):
    mw = ob.matrix_world.copy()
    ob.parent = arm
    ob.parent_type = 'BONE'
    ob.parent_bone = bone
    bpy.context.view_layer.update()
    ob.matrix_world = mw


def add_deform(ob, arm, groups):
    """groups: {bone: weights array}. Adds vertex groups and an armature modifier to the object and its outline."""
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
        # move to the top of the stack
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
    """Weights for a tube along a polyline of joints pts[0..n] -> one weight array per segment, blended near
    the inner joints."""
    pts = [np.array(p) for p in pts]
    nseg = len(pts) - 1
    tglob = np.zeros(len(co))
    for i in range(nseg):
        a, b = pts[i], pts[i + 1]
        ab = b - a
        t = np.clip(((co - a) @ ab) / (ab @ ab), 0, 1)
        d = np.linalg.norm(co - (a + np.outer(t, ab)), axis=1)
        if i == 0:
            best = d.copy()
            tglob = t + i
        else:
            m = d < best
            best[m] = d[m]
            tglob[m] = t[m] + i
    ws = []
    for i in range(nseg):
        c = i + 0.5
        w = np.clip(1 - np.abs(tglob - c) / 0.5, 0, 1)
        # soften the blend at the joints
        if i > 0:
            w = np.where(tglob < i + 0.15, smoothstep(i - 0.15, i + 0.15, tglob), w)
        if i < nseg - 1:
            w = np.where(tglob > i + 0.85, 1 - smoothstep(i + 0.85, i + 1.15, tglob), w)
        ws.append(w)
    tot = np.sum(ws, axis=0) + 1e-9
    return [w / tot for w in ws]


def main():
    arm = build_armature()
    head = O['head']
    # mouth interior: a dark slit under the moustache that opens with the jaw
    surf = lib.Surface([head])
    mouth_poly = [(158, 290), (170, 288), (184, 287.5), (198, 288), (208, 290), (200, 296), (184, 298),
                  (168, 296)]
    mo = lib.inflate_on(surf, 'mouth', mouth_poly, height_mm=1.2, round_px=2, base_mm=0.4, step=1.0)
    lib.set_mat(mo, lib.toon('mouth', (46, 20, 16), (46, 20, 16), flat=True))
    # pivot at its top edge so scaling Z opens it downwards
    top = Vector((X(183), min(v.co.y for v in mo.data.vertices), Z(288)))
    mo.data.transform(Matrix.Translation(-top))
    mo.location = top
    mo.scale = (1, 1, 0.0)
    # head: jaw region deforms with the jaw bone
    co = verts_world(head)
    py = lib.GROUND - co[:, 2] / S
    wj = smoothstep(284, 304, py) * smoothstep(0.08, -0.02, co[:, 1])
    add_deform(head, arm, {'head': 1 - wj, 'jaw': wj})
    # rigid children of the head
    for name in ('hair', 'eye_L', 'eye_R', 'pupil_L', 'pupil_R', 'glint_L', 'glint_R', 'lidU_L', 'lidU_R', 'lidD_L',
                 'lidD_R', 'bag_L', 'bag_R', 'crease_0', 'crease_1', 'crease_2', 'crease_3', 'crease_4', 'crease_5',
                 'crease_6', 'crease_7', 'mouth'):
        ob = O[name]
        bone = 'head'
        if name == 'hair':
            bone = 'hair'
        elif name.split('_')[0] in ('pupil', 'glint'):
            bone = 'pupil.' + side_of(ob)
        elif name.split('_')[0] in ('eye', 'lidU', 'lidD'):
            bone = 'eye.' + side_of(ob)
        parent_to_bone(ob, arm, bone)
    for name in ('lip', 'crease_8', 'crease_9'):
        parent_to_bone(O[name], arm, 'jaw')
    parent_to_bone(O['moustache'], arm, 'must')
    for name in ('brow_0', 'brow_1'):
        parent_to_bone(O[name], arm, 'brow.' + side_of(O[name]))
    parent_to_bone(O['neck'], arm, 'neck')
    # body: the tunic and everything on it ride the chest
    for ob in list(O):
        n = ob.name
        if n.endswith('_ol') or ob.type != 'MESH' or ob.parent is not None:
            continue
        if n in ('torso', 'collar_stand', 'collar_L', 'collar_R', 'collar_ink_L', 'collar_ink_R', 'placket',
                 'hem') or n.startswith(('btn_', 'pflap', 'pseam', 'pbtn')):
            parent_to_bone(ob, arm, 'chest')
    # sleeves deform along shoulder / upper arm / forearm; cuffs and hands are rigid
    for s in ('R', 'L'):
        slv = O['sleeve_' + s]
        co = verts_world(slv)
        b = arm.data.bones
        pts = [b['shoulder.' + s].head_local, b['upperarm.' + s].head_local, b['forearm.' + s].head_local,
               b['forearm.' + s].tail_local]
        ws = chain_weights(co, [np.array(p) for p in pts])
        add_deform(slv, arm, {'shoulder.' + s: ws[0], 'upperarm.' + s: ws[1], 'forearm.' + s: ws[2]})
        parent_to_bone(O['cuff_' + s], arm, 'forearm.' + s)
        for n in ('fist_' + s, 'open_' + s):
            parent_to_bone(O[n], arm, 'hand.' + s)
    # legs, shoes and contact shadows stay with the root
    for ob in list(O):
        if ob.type == 'MESH' and ob.parent is None and not ob.name.endswith('_ol') and ob.name not in ('head',):
            parent_to_bone(ob, arm, 'root')
    # head mesh itself: armature deform only (no object parent)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(OUT))
    print('RIGGED', len(arm.data.bones), 'bones')


main()
